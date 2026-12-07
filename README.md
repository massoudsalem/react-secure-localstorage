# React Secure LocalStorage

Wrapper for `localStorage` and `sessionStorage` with built-in encryption and React hooks support.

## Features

- 🔒 **AES Encryption**: Values are AES-encrypted so they are not readable as plain text in DevTools or storage dumps.
- 🔑 **Hashed Keys**: Key names are stored as `lsSecWrap_` + MD5 of the name. See [Security Notes](#security-notes).
- 📦 **Multiple Storage Support**: Supports both `localStorage` and `sessionStorage`.
- 🎣 **React Hooks**: Built-in `useSecureLocalStorage` and `useSecureSessionStorage` hooks for reactive updates.
- 🌐 **SSR Safe**: Safely runs in server-side environments (Next.js, etc.).
- 🕊️ **Lightweight**: independent of React for core functionality (React is optional).

## Installation

```bash
npm install react-secure-localstorage
# or
yarn add react-secure-localstorage
```

## Basic Usage (Vanilla JS / Non-React)

You can use the exported instances directly.

```typescript
import { secureLocalStorage, secureSessionStorage } from 'react-secure-localstorage';

// Local Storage
secureLocalStorage.setItem('token', 'secret-auth-token-123');
const token = secureLocalStorage.getItem('token'); 
console.log(token); // 'secret-auth-token-123'

// Session Storage
secureSessionStorage.setItem('tempID', 'session-123');
```

## React Hooks Usage

The hooks automatically update when the value changes in the same tab/window context.

```typescript
import { useSecureLocalStorage } from 'react-secure-localstorage';

function App() {
  const [token, setToken] = useSecureLocalStorage('authToken', null);

  return (
    <div>
      <p>Current Token: {token}</p>
      <button onClick={() => setToken('new-token-value')}>
        Update Token
      </button>
    </div>
  );
}
```

## API

### `secureLocalStorage` / `secureSessionStorage`

- `setItem(key: string, value: any): void`
- `getItem(key: string): any | null`
- `removeItem(key: string): void`
- `clear(): void`
- `key(index: number): string | null`: returns the stored key (`lsSecWrap_` + MD5 of the original name). Original key names cannot be listed, so keep track of them in your code.

### Hooks

- `useSecureLocalStorage(key, initialValue)`
- `useSecureSessionStorage(key, initialValue)`

## Security Notes

This library obfuscates stored data. It does not protect data from code running on the same page.

- The AES passphrase is a SHA-256 of `navigator.userAgent`, `navigator.hardwareConcurrency`, `navigator.language` and a fixed string. Any script on the page can recompute it, and `getItem` returns decrypted values to any caller.
- The passphrase is not unique per user. Users with the same browser build, CPU core count and language share it.
- If any of those values change, for example when a browser update changes the user agent, existing entries can no longer be decrypted and `getItem` returns `null`.
- Key names are hashed with MD5. This hides them from casual inspection, but common names can be matched by hashing guesses.
- Do not store anything here that you would not store in plain `localStorage`.

## License

MIT
