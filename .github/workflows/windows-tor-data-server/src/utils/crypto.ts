import CryptoJS from 'crypto-js';

const MASTER_KEY = 'torvault-master-key-2024';

export function encrypt(data: string, password?: string): string {
  const key = password || MASTER_KEY;
  return CryptoJS.AES.encrypt(data, key).toString();
}

export function decrypt(data: string, password?: string): string {
  const key = password || MASTER_KEY;
  const bytes = CryptoJS.AES.decrypt(data, key);
  return bytes.toString(CryptoJS.enc.Utf8);
}

export function hashPassword(password: string): string {
  return CryptoJS.SHA256(password).toString();
}

export function generateId(): string {
  return CryptoJS.lib.WordArray.random(16).toString();
}

export function generateOnionAddress(): string {
  const random = CryptoJS.lib.WordArray.random(28).toString();
  return random.substring(0, 56) + '.onion';
}
