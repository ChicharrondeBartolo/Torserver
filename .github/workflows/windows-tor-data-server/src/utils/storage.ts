import { encrypt, decrypt } from './crypto';

const STORAGE_PREFIX = 'torvault_';

export function saveData(key: string, data: unknown, encrypted = true): void {
  const json = JSON.stringify(data);
  const value = encrypted ? encrypt(json) : json;
  localStorage.setItem(STORAGE_PREFIX + key, value);
}

export function loadData<T>(key: string, encrypted = true): T | null {
  const raw = localStorage.getItem(STORAGE_PREFIX + key);
  if (!raw) return null;
  try {
    const json = encrypted ? decrypt(raw) : raw;
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

export function removeData(key: string): void {
  localStorage.removeItem(STORAGE_PREFIX + key);
}

export function getAllKeys(): string[] {
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith(STORAGE_PREFIX)) {
      keys.push(key.replace(STORAGE_PREFIX, ''));
    }
  }
  return keys;
}

export function getStorageUsage(): { used: number; total: number } {
  let used = 0;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key) {
      used += (localStorage.getItem(key) || '').length * 2; // UTF-16
    }
  }
  return { used, total: 5 * 1024 * 1024 }; // ~5MB limit
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}
