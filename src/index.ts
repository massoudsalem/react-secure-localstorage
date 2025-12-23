import { secureLocalStorage, secureSessionStorage } from './core/storage';
import { useSecureLocalStorage, useSecureSessionStorage } from './react/useSecureStorage';

// For backward compatibility (if the user wants the default export to be local storage wrapper)
// The user's previous request had "export default localStorageSecureWrapper".
// We can export the local storage instance as default.
export default secureLocalStorage;

// Named exports
export { 
  secureLocalStorage, 
  secureSessionStorage,
  useSecureLocalStorage,
  useSecureSessionStorage 
};
