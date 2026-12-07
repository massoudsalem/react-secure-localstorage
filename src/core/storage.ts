import { EncryptionUtils, PREFIX } from './encryption';

type StorageType = 'localStorage' | 'sessionStorage';

export class SecureStorageCore {
  private type: StorageType;

  constructor(type: StorageType) {
    this.type = type;
  }

  private get storage(): Storage | null {
    try {
      return typeof window !== 'undefined' ? window[this.type] : null;
    } catch (e) {
      return null;
    }
  }

  setItem(key: string, value: unknown): void {
    if (!this.storage) return;
    try {
      const storeKey = EncryptionUtils.getEncryptedKey(key);
      const encryptedValue = EncryptionUtils.encrypt(value);
      this.storage.setItem(storeKey, encryptedValue);
      this.dispatchChange(key, value);
    } catch (e) {
      console.error(`SecureStorage (${this.type}): setItem error`, e);
    }
  }

  getItem<T = any>(key: string): T | null {
    if (!this.storage) return null;
    try {
      const storeKey = EncryptionUtils.getEncryptedKey(key);
      const encryptedValue = this.storage.getItem(storeKey);
      if (!encryptedValue) return null;
      return EncryptionUtils.decrypt(encryptedValue);
    } catch (e) {
      return null;
    }
  }

  removeItem(key: string): void {
    if (!this.storage) return;
    try {
      const storeKey = EncryptionUtils.getEncryptedKey(key);
      this.storage.removeItem(storeKey);
      this.dispatchChange(key, null);
    } catch (e) {
      console.error(`SecureStorage (${this.type}): removeItem error`, e);
    }
  }

  clear(): void {
    const storage = this.storage;
    if (!storage) return;
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < storage.length; i++) {
        const k = storage.key(i);
        if (k?.startsWith(PREFIX)) keysToRemove.push(k);
      }
      keysToRemove.forEach((k) => storage.removeItem(k));
      this.dispatchChange(null, null); // Clear event
    } catch (e) {
      console.error(`SecureStorage (${this.type}): clear error`, e);
    }
  }

  key(index: number): string | null {
    if (!this.storage) return null;
    const k = this.storage.key(index);
    // This returns the raw hashed key, which might not be useful to the user directly
    // but maintains compatibility with the Storage interface.
    return k; 
  }

  // --- Reactivity Support ---

  private dispatchChange(key: string | null, value: any) {
    if (typeof window === 'undefined') return;
    // Dispatch a custom event so hooks can listen
    // Event name: 'onSecureStorageChange'
    const event = new CustomEvent('onSecureStorageChange', {
        detail: {
            storageType: this.type,
            key,
            value,
        }
    });
    window.dispatchEvent(event);
  }
}

// Export singleton instances to act as "Static" accessors
export const secureLocalStorage = new SecureStorageCore('localStorage');
export const secureSessionStorage = new SecureStorageCore('sessionStorage');
