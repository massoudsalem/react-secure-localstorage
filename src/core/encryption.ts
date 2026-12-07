import CryptoJS from 'crypto-js';

export const PREFIX = 'lsSecWrap_';

export class EncryptionUtils {
  private static _secretKey: string | null = null;

  static getSecretKey(): string {
    if (this._secretKey) return this._secretKey;
    
    if (typeof window === 'undefined') {
      return 'ssr-generated-secret-key-placeholder';
    }

    try {
      const userAgent = window.navigator.userAgent || '';
      const hardwareConcurrency = window.navigator.hardwareConcurrency || 1;
      const language = window.navigator.language || 'en';
      const fingerprint = `${userAgent}:${hardwareConcurrency}:${language}:react-secure-localstorage`;
      this._secretKey = CryptoJS.SHA256(fingerprint).toString(CryptoJS.enc.Hex);
    } catch (e) {
      this._secretKey = CryptoJS.SHA256("fallback-secret-key").toString(CryptoJS.enc.Hex);
    }
    
    return this._secretKey;
  }

  static getEncryptedKey(key: string): string {
    return PREFIX + CryptoJS.MD5(key).toString(CryptoJS.enc.Hex);
  }

  static encrypt(data: any): string {
    const secret = this.getSecretKey();
    return CryptoJS.AES.encrypt(JSON.stringify(data), secret).toString();
  }

  static decrypt(ciphertext: string): any | null {
    try {
      const secret = this.getSecretKey();
      const bytes = CryptoJS.AES.decrypt(ciphertext, secret);
      const decryptedString = bytes.toString(CryptoJS.enc.Utf8);
      if (!decryptedString) return null;
      return JSON.parse(decryptedString);
    } catch (e) {
      return null;
    }
  }
}
