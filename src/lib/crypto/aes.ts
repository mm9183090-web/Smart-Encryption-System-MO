import CryptoJS from "crypto-js";

export const AESCrypto = {
  encrypt: (text: string, key: string) => {
    try {
      return CryptoJS.AES.encrypt(text, key).toString();
    } catch (error) {
      console.error("AES Encryption Error:", error);
      throw new Error("Failed to encrypt text.");
    }
  },

  decrypt: (cipherText: string, key: string) => {
    try {
      const bytes = CryptoJS.AES.decrypt(cipherText, key);
      const originalText = bytes.toString(CryptoJS.enc.Utf8);
      if (!originalText) throw new Error();
      return originalText;
    } catch (error) {
      console.error("AES Decryption Error:", error);
      throw new Error("Failed to decrypt. Ensure your key is correct.");
    }
  },

  generateKey: (length: number = 32) => {
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+";
    let retVal = "";
    for (let i = 0, n = charset.length; i < length; ++i) {
      retVal += charset.charAt(Math.floor(Math.random() * n));
    }
    return retVal;
  }
};
