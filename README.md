# React Secure LocalStorage

Wrapper for `localStorage` and `sessionStorage` with built-in encryption and React hooks support.

## Features

- 🔒 **AES Encryption**: Securely stores data using AES encryption.
- 🔑 **Secure Key Management**: Generates device-specific keys to prevent simple key lookup.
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
- `key(index: number): string | null`

### Hooks

- `useSecureLocalStorage(key, initialValue)`
- `useSecureSessionStorage(key, initialValue)`

## License

MIT
