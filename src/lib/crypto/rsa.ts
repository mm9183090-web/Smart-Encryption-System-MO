import JSEncrypt from "jsencrypt";

export const RSACrypto = {
  generateKeyPair: () => {
    const crypt = new JSEncrypt({ default_key_size: "2048" });
    const privateKey = crypt.getPrivateKey();
    const publicKey = crypt.getPublicKey();
    return { privateKey, publicKey };
  },

  encrypt: (text: string, publicKey: string) => {
    const encrypt = new JSEncrypt();
    encrypt.setPublicKey(publicKey);
    const encrypted = encrypt.encrypt(text);
    if (!encrypted) throw new Error("Encryption failed. Check your public key.");
    return encrypted;
  },

  decrypt: (cipherText: string, privateKey: string) => {
    const decrypt = new JSEncrypt();
    decrypt.setPrivateKey(privateKey);
    const decrypted = decrypt.decrypt(cipherText);
    if (!decrypted) throw new Error("Decryption failed. Ensure your private key is valid for this message.");
    return decrypted;
  }
};
