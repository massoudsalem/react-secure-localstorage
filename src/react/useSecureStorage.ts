import { useState, useEffect, useCallback } from 'react';
import { secureLocalStorage, secureSessionStorage, SecureStorageCore } from '../core/storage';

type StorageType = 'localStorage' | 'sessionStorage';

interface StorageChangeEventDetail {
  storageType: StorageType;
  key: string | null;
  value: any;
}

function useSecureStorageHook<T>(
  key: string, 
  initialValue: T | (() => T), 
  storageType: StorageType = 'localStorage'
): [T, (value: T | ((val: T) => T)) => void] {
  
  const storage: SecureStorageCore = storageType === 'localStorage' ? secureLocalStorage : secureSessionStorage;

  // Initial state function to lazy load encryption
  const readValue = useCallback((): T => {
    if (typeof window === 'undefined') {
      return initialValue instanceof Function ? initialValue() : initialValue;
    }
    
    try {
      const item = storage.getItem<T>(key);
      if (item === null) {
        return initialValue instanceof Function ? initialValue() : initialValue;
      }
      return item;
    } catch (error) {
      console.warn(`Error reading ${key} from secure storage:`, error);
      return initialValue instanceof Function ? initialValue() : initialValue;
    }
  }, [key, storage, initialValue]);

  const [storedValue, setStoredValue] = useState<T>(readValue);

  // Function to set value
  const setValue = useCallback((value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      storage.setItem(key, valueToStore);
    } catch (error) {
      console.warn(`Error setting ${key} to secure storage:`, error);
    }
  }, [key, storage, storedValue]);

  // Listen for changes
  useEffect(() => {
    // Sync with external updates
    const handleStorageChange = (event: Event) => {
      const customEvent = event as CustomEvent<StorageChangeEventDetail>;
      if (
        customEvent.detail.storageType === storageType && 
        (customEvent.detail.key === key || customEvent.detail.key === null) // key match or clear
      ) {
        // If the change came from another source, update local state
        // Re-read from storage to ensure consistency
        const visibleValue = storage.getItem<T>(key);
        // If removed (visibleValue null), revert to initial? Or keep null?
        // Standard useLocalStorage hooks often reset to default or undefined.
        // Here we just set what we found, or if null and we have initial, maybe we strictly follow storage state.
        
        // Let's adopt a strategy: if it's null in storage, we might interpret that as "reset" or "removed".
        // Use readValue logic again?
        // If we strictly follow storage, it's null. But storedValue might have a default.
        // readValue falls back to initialValue if null.
        
        // Let's simply re-run readValue which handles the fallback logic nicely
         // NOTE: We cannot call 'readValue' directly efficiently inside effect without deps issues
         // But we can replicate the logic:
         
         const newItem = storage.getItem<T>(key);
         if (newItem === null) {
             setStoredValue(initialValue instanceof Function ? initialValue() : initialValue);
         } else {
             setStoredValue(newItem);
         }
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('onSecureStorageChange', handleStorageChange);
      // Optional: Listen to 'storage' event for cross-tab sync (though localStorage event doesn't contain the decrypted value)
      // Since our keys are encrypted, the raw 'storage' event gives us hashed keys.
      // Implementing cross-tab sync is complex with encrypted keys because we need to know WHICH hash corresponds to OUR key 'key'.
      // However, we know 'key' -> 'hash'. 
      // So we can listen to 'storage' event, check if e.key === hashedKey, and reload.
    }
    
    return () => {
       if (typeof window !== 'undefined') {
        window.removeEventListener('onSecureStorageChange', handleStorageChange);
      }
    };
  }, [key, storageType, storage, initialValue]);

  return [storedValue, setValue];
}

export function useSecureLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((val: T) => T)) => void] {
  return useSecureStorageHook<T>(key, initialValue, 'localStorage');
}

export function useSecureSessionStorage<T>(key: string, initialValue: T): [T, (value: T | ((val: T) => T)) => void] {
  return useSecureStorageHook<T>(key, initialValue, 'sessionStorage');
}
