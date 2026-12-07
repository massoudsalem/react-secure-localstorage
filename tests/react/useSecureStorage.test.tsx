import React from 'react';
import { renderHook, act } from '@testing-library/react';
import { useSecureLocalStorage, useSecureSessionStorage } from '../../src/react/useSecureStorage';
import { secureLocalStorage, secureSessionStorage } from '../../src/core/storage';

describe('useSecureStorage Hooks', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    jest.clearAllMocks();
  });

  describe('useSecureLocalStorage', () => {
    test('should return initial value if storage is empty', () => {
      const { result } = renderHook(() => useSecureLocalStorage('hookKey', 'initial'));
      expect(result.current[0]).toBe('initial');
    });

    test('should read existing value from storage', () => {
      secureLocalStorage.setItem('hookKey', 'existing');
      const { result } = renderHook(() => useSecureLocalStorage('hookKey', 'initial'));
      expect(result.current[0]).toBe('existing');
    });

    test('should update storage when setter is called', () => {
      const { result } = renderHook(() => useSecureLocalStorage('hookKey', 'initial'));
      
      act(() => {
        result.current[1]('updated');
      });

      expect(result.current[0]).toBe('updated');
      expect(secureLocalStorage.getItem('hookKey')).toBe('updated');
    });

    test('should sync across hooks with same key', () => {
      const { result: hook1 } = renderHook(() => useSecureLocalStorage('syncKey', 'init'));
      const { result: hook2 } = renderHook(() => useSecureLocalStorage('syncKey', 'init'));

      act(() => {
        hook1.current[1]('changed');
      });

      expect(hook1.current[0]).toBe('changed');
      // Events need to propagate. DOM events are synchronous in JSDOM usually but 
      // let's ensure the event loop processes it if needed.
      expect(hook2.current[0]).toBe('changed');
    });

    test('should accept function as argument for setter', () => {
        const { result } = renderHook(() => useSecureLocalStorage<number>('count', 0));
        
        act(() => {
            result.current[1]((prev: number) => prev + 1);
        });
        
        expect(result.current[0]).toBe(1);
        expect(secureLocalStorage.getItem('count')).toBe(1);
    });
  });

  describe('useSecureSessionStorage', () => {
    test('should use sessionStorage', () => {
        const { result } = renderHook(() => useSecureSessionStorage('sessKey', 'sessVal'));
        
        act(() => {
            result.current[1]('newSessVal');
        });

        expect(secureSessionStorage.getItem('sessKey')).toBe('newSessVal');
        // Local storage should remain empty
        expect(secureLocalStorage.getItem('sessKey')).toBeNull();
    });
  });
});
