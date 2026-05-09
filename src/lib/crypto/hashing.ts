import CryptoJS from "crypto-js";

export const Hashing = {
  sha256: (text: string) => {
    return CryptoJS.SHA256(text).toString();
  },
  
  sha512: (text: string) => {
    return CryptoJS.SHA512(text).toString();
  },
  
  md5: (text: string) => {
    return CryptoJS.MD5(text).toString();
  },

  hashPassword: (password: string) => {
    // Basic SHA256 for demo, in production use bcrypt/argon2 (server-side)
    return CryptoJS.SHA256(password).toString();
  }
};
