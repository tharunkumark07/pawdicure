// Safe Storage Utility to prevent SecurityErrors in sandboxed iframes or cross-origin environments
const memoryStorage: Record<string, string> = {};
const memorySessionStorage: Record<string, string> = {};

function getBrowserLocalStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && 'localStorage' in window && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // Access denied in sandboxed iframe
  }
  return null;
}

function getBrowserSessionStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && 'sessionStorage' in window && window.sessionStorage) {
      return window.sessionStorage;
    }
  } catch {
    // Access denied in sandboxed iframe
  }
  return null;
}

export const safeStorage = {
  getItem(key: string): string | null {
    try {
      const storage = getBrowserLocalStorage();
      if (storage) {
        return storage.getItem(key);
      }
    } catch (e) {
      console.warn(`[SafeStorage] Blocked reading key "${key}":`, e);
    }
    return memoryStorage[key] || null;
  },

  setItem(key: string, value: string): void {
    try {
      const storage = getBrowserLocalStorage();
      if (storage) {
        storage.setItem(key, value);
      }
    } catch (e) {
      console.warn(`[SafeStorage] Blocked writing key "${key}":`, e);
    }
    memoryStorage[key] = value;
  },

  removeItem(key: string): void {
    try {
      const storage = getBrowserLocalStorage();
      if (storage) {
        storage.removeItem(key);
      }
    } catch (e) {
      console.warn(`[SafeStorage] Blocked removing key "${key}":`, e);
    }
    delete memoryStorage[key];
  },

  clear(): void {
    try {
      const storage = getBrowserLocalStorage();
      if (storage) {
        storage.clear();
      }
    } catch (e) {
      console.warn('[SafeStorage] Blocked clearing storage:', e);
    }
    for (const key in memoryStorage) {
      delete memoryStorage[key];
    }
  }
};

export const safeSessionStorage = {
  getItem(key: string): string | null {
    try {
      const storage = getBrowserSessionStorage();
      if (storage) {
        return storage.getItem(key);
      }
    } catch (e) {
      console.warn(`[SafeSessionStorage] Blocked reading key "${key}":`, e);
    }
    return memorySessionStorage[key] || null;
  },

  setItem(key: string, value: string): void {
    try {
      const storage = getBrowserSessionStorage();
      if (storage) {
        storage.setItem(key, value);
      }
    } catch (e) {
      console.warn(`[SafeSessionStorage] Blocked writing key "${key}":`, e);
    }
    memorySessionStorage[key] = value;
  },

  removeItem(key: string): void {
    try {
      const storage = getBrowserSessionStorage();
      if (storage) {
        storage.removeItem(key);
      }
    } catch (e) {
      console.warn(`[SafeSessionStorage] Blocked removing key "${key}":`, e);
    }
    delete memorySessionStorage[key];
  },

  clear(): void {
    try {
      const storage = getBrowserSessionStorage();
      if (storage) {
        storage.clear();
      }
    } catch (e) {
      console.warn('[SafeSessionStorage] Blocked clearing storage:', e);
    }
    for (const key in memorySessionStorage) {
      delete memorySessionStorage[key];
    }
  }
};
