import { secureLocalStorage, secureSessionStorage } from '../../src/core/storage';
import { EncryptionUtils } from '../../src/core/encryption';

describe('SecureStorageCore', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    jest.clearAllMocks();
  });

  describe('localStorage', () => {
    test('should set item encrypted', () => {
      const key = 'testKey';
      const value = 'testValue';
      secureLocalStorage.setItem(key, value);

      // Check if localStorage.setItem was called with encrypted key and value
      expect(localStorage.setItem).toHaveBeenCalledTimes(1);
      
      const [calledKey, calledValue] = (localStorage.setItem as jest.Mock).mock.calls[0];
      
      expect(calledKey).toBe(EncryptionUtils.getEncryptedKey(key));
      expect(calledValue).not.toBe(value);
      expect(calledValue).not.toBe(JSON.stringify(value));
    });

    test('should get item decrypted', () => {
      const key = 'testKey';
      const value = { foo: 'bar' };
      
      secureLocalStorage.setItem(key, value);
      const retrieved = secureLocalStorage.getItem(key);
      
      expect(retrieved).toEqual(value);
    });

    test('should return null if item does not exist', () => {
      const retrieved = secureLocalStorage.getItem('nonexistent');
      expect(retrieved).toBeNull();
    });

    test('should remove item', () => {
      const key = 'removeMe';
      secureLocalStorage.setItem(key, 'value');
      secureLocalStorage.removeItem(key);
      
      expect(localStorage.removeItem).toHaveBeenCalledWith(EncryptionUtils.getEncryptedKey(key));
      expect(secureLocalStorage.getItem(key)).toBeNull();
    });

    test('should clear storage', () => {
      secureLocalStorage.setItem('k1', 'v1');
      secureLocalStorage.clear();
      expect(secureLocalStorage.getItem('k1')).toBeNull();
      expect(localStorage.clear).not.toHaveBeenCalled();
    });

    test('should only clear keys written through the wrapper', () => {
      localStorage.setItem('foreignKey', 'foreignValue');
      secureLocalStorage.setItem('k1', 'v1');
      secureLocalStorage.setItem('k2', 'v2');

      secureLocalStorage.clear();

      expect(secureLocalStorage.getItem('k1')).toBeNull();
      expect(secureLocalStorage.getItem('k2')).toBeNull();
      expect(localStorage.getItem('foreignKey')).toBe('foreignValue');
    });

    test('should resolve storage lazily on each access', () => {
      const original = window.localStorage;
      const replacement = {
        getItem: jest.fn(() => null),
        setItem: jest.fn(),
        removeItem: jest.fn(),
        clear: jest.fn(),
        key: jest.fn(() => null),
        length: 0,
      };
      Object.defineProperty(window, 'localStorage', { value: replacement, configurable: true });
      try {
        secureLocalStorage.setItem('lazy', 'v');
        expect(replacement.setItem).toHaveBeenCalledTimes(1);
      } finally {
        Object.defineProperty(window, 'localStorage', { value: original, configurable: true });
      }
    });

    test('should retrieve key by index', () => {
      // Mocking key behavior in JSDOM/Jest mock is tricky because our mock implementation 
      // in setup.ts needs to be robust. 
      // Let's verify our setup mock works first.
      secureLocalStorage.setItem('key1', 'val1');
      // The key stored in actual localStorage is HASHED.
      // So secureLocalStorage.key(0) should return the HASHED key.
      
      const rawKeyIndex0 = secureLocalStorage.key(0);
      expect(rawKeyIndex0).toBe(EncryptionUtils.getEncryptedKey('key1'));
    });
  });

  describe('sessionStorage', () => {
    test('should work independently of localStorage', () => {
      const key = 'sessionKey';
      const value = 'sessionValue';
      
      secureSessionStorage.setItem(key, value);
      
      expect(sessionStorage.setItem).toHaveBeenCalled();
      expect(localStorage.setItem).not.toHaveBeenCalled();
      
      const retrieved = secureSessionStorage.getItem(key);
      expect(retrieved).toBe(value);
      
      // Ensure it's not in localStorage
      expect(secureLocalStorage.getItem(key)).toBeNull();
    });
  });
});
