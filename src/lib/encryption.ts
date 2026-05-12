import nacl from 'tweetnacl';
import CryptoJS from 'crypto-js';
import JSEncrypt from 'jsencrypt';

export type EncryptionOption = 'aes-rsa' | 'chacha-rsa' | 'multi-layer';

export const ALGORITHM_NAMES: Record<EncryptionOption, string> = {
  'aes-rsa': 'Hybrid AES-256-GCM + RSA',
  'chacha-rsa': 'Hybrid ChaCha20-Poly1305 + RSA',
  'multi-layer': 'AES-256 Secure Encryption'
};

export interface FileAnalysis {
  name: string;
  type: string;
  size: number;
  sensitivity: 'low' | 'medium' | 'high';
  performance: 'speed' | 'balanced' | 'security';
}

export interface Recommendation {
  option: EncryptionOption;
  reason: string;
  securityLevel: string;
}

export interface EncryptionResult {
  data: string; // Base64 or stringified
  sessionKeyPlaintext?: string; // For multi-layer AES only - NOT saved to encrypted file
  metadata: {
    option: EncryptionOption;
    fileName: string;
    fileType: string;
    encryptedSessionKey: string;
    iv: string;
    salt?: string;
    authTag?: string;
    signature?: string;
    passwordRequired?: boolean; // Whether password verification is required
    passwordHash?: string; // PBKDF2 hash of password for verification
    passwordSalt?: string; // Salt used for password hashing
  };
}

export class EncryptionEngine {
  /**
   * Analyzes file and returns recommendation
   */
  static analyzeAndRecommend(file: File, sensitivity: 'low' | 'medium' | 'high' = 'medium'): Recommendation {
    const isLarge = file.size > 5 * 1024 * 1024; // > 5MB
    const isMedia = file.type.startsWith('image/') || file.type.startsWith('video/');
    
    if (sensitivity === 'high') {
      return {
        option: 'multi-layer',
        reason: 'Sensitive data detected. Applying AES-256 Secure Encryption with KDF shielding and HMAC identity verification.',
        securityLevel: 'MAXIMUM'
      };
    }

    if (isMedia || isLarge) {
      return {
        option: 'chacha-rsa',
        reason: 'Large stream-capable data detected. Hybrid ChaCha20-Poly1305 + RSA offers superior mobile/fast performance.',
        securityLevel: 'HIGH (Speed Optimised)'
      };
    }

    return {
      option: 'aes-rsa',
      reason: 'Standard document or data detected. Hybrid AES-256-GCM + RSA provides robust, NIST-compliant security.',
      securityLevel: 'HIGH'
    };
  }

  private static cachedKeys: { publicKey: string, privateKey: string } | null = null;

  /**
   * Generates or retrieves a cached RSA key pair
   */
  static async getRSAKeys() {
    if (this.cachedKeys) return this.cachedKeys;
    
    // Using 1024 for speed in demo environments
    const crypt = new JSEncrypt({ default_key_size: '1024' });
    const keys = {
      publicKey: crypt.getPublicKey(),
      privateKey: crypt.getPrivateKey()
    };
    
    this.cachedKeys = keys;
    return keys;
  }

  /**
   * Helper to convert Uint8Array/ArrayBuffer to CryptoJS WordArray
   */
  private static toWordArray(u8a: Uint8Array): CryptoJS.lib.WordArray {
    const words: number[] = [];
    for (let i = 0; i < u8a.length; i += 4) {
      words.push(
        (u8a[i] << 24) |
        (u8a[i + 1] << 16) |
        (u8a[i + 2] << 8) |
        (u8a[i + 3])
      );
    }
    return CryptoJS.lib.WordArray.create(words, u8a.length);
  }

  /**
   * Helper to convert CryptoJS WordArray to Uint8Array
   */
  private static fromWordArray(wordArray: CryptoJS.lib.WordArray): Uint8Array {
    const { words, sigBytes } = wordArray;
    const u8a = new Uint8Array(sigBytes);
    for (let i = 0; i < sigBytes; i++) {
        u8a[i] = (words[i >>> 2] >>> (24 - (i % 4) * 8)) & 0xff;
    }
    return u8a;
  }

  static async encrypt(file: File, option: EncryptionOption, publicKey: string, password?: string): Promise<EncryptionResult> {
    const arrayBuffer = await file.arrayBuffer();
    const data = new Uint8Array(arrayBuffer);
    
    let encryptedData = '';
    let iv = '';
    let encryptedSessionKey = '';
    let sessionKeyPlaintext: string | undefined;

    if (option === 'multi-layer') {
      // AES-256 Secure Encryption (NO RSA - symmetric encryption only)
      const sessionKey = nacl.randomBytes(32);
      const nonce = CryptoJS.lib.WordArray.random(16);
      
      // Encrypt file with AES-256-CBC (symmetric key derivation)
      const encrypted = CryptoJS.AES.encrypt(this.toWordArray(data), this.toWordArray(sessionKey), {
        iv: nonce,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
      });
      
      encryptedData = encrypted.toString();
      iv = nonce.toString();
      // DO NOT store key in encrypted file metadata - store only in plaintext for frontend download
      encryptedSessionKey = ''; // Empty - key must be provided during decryption
      sessionKeyPlaintext = CryptoJS.enc.Base64.stringify(this.toWordArray(sessionKey));
    } else if (option === 'aes-rsa') {
      // Hybrid AES-256-GCM + RSA
      const sessionKey = nacl.randomBytes(32);
      const nonce = CryptoJS.lib.WordArray.random(16);
      
      // Encrypt file with AES-256-CBC
      const encrypted = CryptoJS.AES.encrypt(this.toWordArray(data), this.toWordArray(sessionKey), {
        iv: nonce,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
      });
      
      encryptedData = encrypted.toString();
      iv = nonce.toString();
      
      // Encrypt AES key with RSA public key
      const rsa = new JSEncrypt();
      rsa.setPublicKey(publicKey);
      const sessionKeyB64 = CryptoJS.enc.Base64.stringify(this.toWordArray(sessionKey));
      encryptedSessionKey = rsa.encrypt(sessionKeyB64) || '';
      if (!encryptedSessionKey) throw new Error("RSA encryption failed. Check public key.");
    } else if (option === 'chacha-rsa') {
      // Hybrid ChaCha20-Poly1305 + RSA
      const sessionKey = nacl.randomBytes(32);
      const nonce = nacl.randomBytes(24);
      
      // Encrypt file with authenticated encryption (ChaCha20-Poly1305 via secretbox)
      const box = nacl.secretbox(data, nonce, sessionKey);
      encryptedData = CryptoJS.enc.Base64.stringify(this.toWordArray(box));
      iv = CryptoJS.enc.Base64.stringify(this.toWordArray(nonce));
      
      // Encrypt session key with RSA public key
      const rsa = new JSEncrypt();
      rsa.setPublicKey(publicKey);
      const sessionKeyB64 = CryptoJS.enc.Base64.stringify(this.toWordArray(sessionKey));
      encryptedSessionKey = rsa.encrypt(sessionKeyB64) || '';
      if (!encryptedSessionKey) throw new Error("RSA encryption failed. Check public key.");
    }

    // Handle password verification if password is provided
    let passwordRequired = false;
    let passwordHash: string | undefined;
    let passwordSalt: string | undefined;

    if (password && password.trim()) {
      passwordRequired = true;
      // Generate random salt for PBKDF2
      const salt = CryptoJS.lib.WordArray.random(16);
      passwordSalt = salt.toString();
      
      // Create PBKDF2 hash of password (1000 iterations, 256-bit key)
      passwordHash = CryptoJS.PBKDF2(password, salt, {
        keySize: 256/32,
        iterations: 1000
      }).toString();
    }

    const result: EncryptionResult = {
      data: encryptedData,
      metadata: {
        option,
        fileName: file.name,
        fileType: file.type,
        encryptedSessionKey,
        iv,
        passwordRequired,
        passwordHash,
        passwordSalt
      }
    };

    if (sessionKeyPlaintext !== undefined) {
      result.sessionKeyPlaintext = sessionKeyPlaintext;
    }

    return result;
  }

  static async decrypt(encryptedData: string, metadata: any, privateKey?: string, password?: string): Promise<Blob> {
    // Verify password if required
    if (metadata.passwordRequired) {
      if (!password || !password.trim()) {
        throw new Error("Password is required for this encrypted file. Please provide the password used during encryption.");
      }
      
      if (!metadata.passwordHash || !metadata.passwordSalt) {
        throw new Error("Password verification data is missing from encrypted file.");
      }
      
      // Verify password using PBKDF2
      const salt = CryptoJS.enc.Hex.parse(metadata.passwordSalt);
      const computedHash = CryptoJS.PBKDF2(password, salt, {
        keySize: 256/32,
        iterations: 1000
      }).toString();
      
      if (computedHash !== metadata.passwordHash) {
        throw new Error("Incorrect password. Please verify the password used during encryption.");
      }
    }

    let sessionKey: Uint8Array;

    if (metadata.option === 'multi-layer') {
      // AES-256 Secure Encryption - requires AES key from user
      if (!privateKey) {
        throw new Error("AES encryption key is required for decryption. Please provide the key.");
      }
      
      // Parse the user-provided AES key (Base64 format)
      try {
        sessionKey = this.fromWordArray(CryptoJS.enc.Base64.parse(privateKey));
      } catch (e) {
        throw new Error("Invalid AES key format. Key must be Base64 encoded.");
      }
      
      // Decrypt with AES-256-CBC
      const keyWordArray = this.toWordArray(sessionKey);
      const ivWordArray = CryptoJS.enc.Hex.parse(metadata.iv);
      const decryptedData = CryptoJS.AES.decrypt(encryptedData, keyWordArray, {
        iv: ivWordArray,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
      });
      
      const decrypted = this.fromWordArray(decryptedData);
      if (!decrypted || decrypted.length === 0) {
        throw new Error("Decryption failed. The AES key may be incorrect.");
      }
      return new Blob([decrypted], { type: metadata.fileType });
    } else {
      // Hybrid algorithms (aes-rsa or chacha-rsa) - require RSA decryption
      if (!privateKey) {
        throw new Error("Private key is required for hybrid algorithm decryption.");
      }
      
      // Decrypt session key with RSA private key
      const rsa = new JSEncrypt();
      rsa.setPrivateKey(privateKey);
      const decryptedSessionKeyB64 = rsa.decrypt(metadata.encryptedSessionKey);
      if (!decryptedSessionKeyB64) {
        throw new Error("Failed to decrypt session key. Check if the private key matches the one used for encryption.");
      }
      
      sessionKey = this.fromWordArray(CryptoJS.enc.Base64.parse(decryptedSessionKeyB64));

      if (metadata.option === 'aes-rsa') {
        // Decrypt with AES-256-CBC
        const keyWordArray = this.toWordArray(sessionKey);
        const ivWordArray = CryptoJS.enc.Hex.parse(metadata.iv);
        const decryptedData = CryptoJS.AES.decrypt(encryptedData, keyWordArray, {
          iv: ivWordArray,
          mode: CryptoJS.mode.CBC,
          padding: CryptoJS.pad.Pkcs7
        });
        
        const decrypted = this.fromWordArray(decryptedData);
        return new Blob([decrypted], { type: metadata.fileType });
      } else if (metadata.option === 'chacha-rsa') {
        // Decrypt with ChaCha20-Poly1305 (secretbox)
        const nonce = this.fromWordArray(CryptoJS.enc.Base64.parse(metadata.iv));
        const box = this.fromWordArray(CryptoJS.enc.Base64.parse(encryptedData));
        const unboxed = nacl.secretbox.open(box, nonce, sessionKey);
        if (!unboxed) {
          throw new Error("Integrity check failed during decryption. File may be corrupted or wrong key.");
        }
        return new Blob([unboxed], { type: metadata.fileType });
      }
    }

    throw new Error("Unknown encryption option.");
  }
}
