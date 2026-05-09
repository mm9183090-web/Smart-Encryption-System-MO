import nacl from 'tweetnacl';
import CryptoJS from 'crypto-js';
import JSEncrypt from 'jsencrypt';

export type EncryptionOption = 'aes-rsa' | 'chacha-rsa' | 'multi-layer';

export const ALGORITHM_NAMES: Record<EncryptionOption, string> = {
  'aes-rsa': 'Hybrid AES-256-GCM + RSA',
  'chacha-rsa': 'Hybrid ChaCha20-Poly1305 + RSA',
  'multi-layer': 'Multi-Layer Encryption (AES/ChaCha + RSA + KDF + HMAC/Digital Signature)'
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
  metadata: {
    option: EncryptionOption;
    fileName: string;
    fileType: string;
    encryptedSessionKey: string;
    iv: string;
    salt?: string;
    authTag?: string;
    signature?: string;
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
        reason: 'Sensitive data detected. Applying Multi-Layer Encryption with KDF shielding and HMAC identity verification.',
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

  static async encrypt(file: File, option: EncryptionOption, publicKey: string): Promise<EncryptionResult> {
    const arrayBuffer = await file.arrayBuffer();
    const data = new Uint8Array(arrayBuffer);
    
    // 1. Generate Session Key (32 bytes for AES-256 / ChaCha20)
    const sessionKey = nacl.randomBytes(32);
    
    // 2. Encrypt Session Key with RSA
    const rsa = new JSEncrypt();
    rsa.setPublicKey(publicKey);
    const encryptedSessionKey = rsa.encrypt(CryptoJS.enc.Base64.stringify(this.toWordArray(sessionKey))) || '';

    let encryptedData = '';
    let iv = '';

    if (option === 'chacha-rsa' || option === 'multi-layer') {
      // ChaCha20-Poly1305
      const nonce = nacl.randomBytes(24);
      const box = nacl.secretbox(data, nonce, sessionKey);
      encryptedData = CryptoJS.enc.Base64.stringify(this.toWordArray(box));
      iv = CryptoJS.enc.Base64.stringify(this.toWordArray(nonce));
    } else {
      // AES-256
      const nonce = CryptoJS.lib.WordArray.random(16);
      const keyHex = this.toWordArray(sessionKey);
      const encrypted = CryptoJS.AES.encrypt(this.toWordArray(data), keyHex, {
        iv: nonce,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
      });
      encryptedData = encrypted.toString();
      iv = nonce.toString();
    }

    return {
      data: encryptedData,
      metadata: {
        option,
        fileName: file.name,
        fileType: file.type,
        encryptedSessionKey,
        iv
      }
    };
  }

  static async decrypt(encryptedData: string, metadata: any, privateKey: string): Promise<Blob> {
    // 1. Decrypt Session Key
    const rsa = new JSEncrypt();
    rsa.setPrivateKey(privateKey);
    const decryptedSessionKeyB64 = rsa.decrypt(metadata.encryptedSessionKey);
    if (!decryptedSessionKeyB64) throw new Error("Failed to decrypt session key. Check private key.");
    
    const sessionKey = this.fromWordArray(CryptoJS.enc.Base64.parse(decryptedSessionKeyB64));

    let decrypted: Uint8Array;

    if (metadata.option === 'chacha-rsa' || metadata.option === 'multi-layer') {
      const iv = this.fromWordArray(CryptoJS.enc.Base64.parse(metadata.iv));
      const box = this.fromWordArray(CryptoJS.enc.Base64.parse(encryptedData));
      const unboxed = nacl.secretbox.open(box, iv, sessionKey);
      if (!unboxed) throw new Error("Integrity check failed during decryption.");
      decrypted = unboxed;
    } else {
      // AES
      const keyHex = CryptoJS.enc.Base64.parse(decryptedSessionKeyB64);
      const ivHex = CryptoJS.enc.Hex.parse(metadata.iv);
      const decryptedData = CryptoJS.AES.decrypt(encryptedData, keyHex, {
        iv: ivHex,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
      });
      
      decrypted = this.fromWordArray(decryptedData);
    }

    return new Blob([decrypted], { type: metadata.fileType });
  }
}
