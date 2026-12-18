import { DIARY_KEY_CONFIG, type WrappedKeyEnvelope } from '../config/diary';

export type DiaryRole = 'viewer' | 'admin';

export interface EncryptedBlob {
  version: 1;
  iv: string;
  ciphertext: string;
  updatedAt?: string;
}

export interface UnlockedKeyMaterial {
  role: DiaryRole;
  dekBase64: string;
  /** Only populated in admin mode, used to encrypt/decrypt the local GitHub PAT at rest */
  adminKekBase64?: string;
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export function base64ToBytes(b64: string): Uint8Array {
  const clean = b64.replace(/\s+/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

export async function importAesKeyFromBase64(base64Key: string): Promise<CryptoKey> {
  const raw = base64ToBytes(base64Key);
  return crypto.subtle.importKey('raw', toArrayBuffer(raw), { name: 'AES-GCM', length: 256 }, false, [
    'encrypt',
    'decrypt',
  ]);
}

async function deriveKek(
  password: string,
  saltBase64: string,
  iterations: number,
  extractable: boolean,
): Promise<CryptoKey> {
  const baseKey = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveKey'],
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: toArrayBuffer(base64ToBytes(saltBase64)),
      iterations,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    extractable,
    ['encrypt', 'decrypt'],
  );
}

async function tryUnwrapEnvelope(
  password: string,
  envelope: WrappedKeyEnvelope,
  iterations: number,
  exportKek: boolean,
): Promise<{ role: DiaryRole; dekBase64: string; kekBase64?: string } | null> {
  try {
    const kek = await deriveKek(password, envelope.salt, iterations, exportKek);
    const plaintext = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: toArrayBuffer(base64ToBytes(envelope.iv)) },
      kek,
      toArrayBuffer(base64ToBytes(envelope.ciphertext)),
    );
    const parsed = JSON.parse(decoder.decode(plaintext)) as {
      role?: DiaryRole;
      dek?: string;
    };
    if (!parsed.dek || (parsed.role !== 'viewer' && parsed.role !== 'admin')) {
      return null;
    }

    let kekBase64: string | undefined;
    if (exportKek) {
      const exported = new Uint8Array(await crypto.subtle.exportKey('raw', kek));
      kekBase64 = bytesToBase64(exported);
    }

    return { role: parsed.role, dekBase64: parsed.dek, kekBase64 };
  } catch {
    return null;
  }
}

/**
 * Verifies a password against the wrapped admin & viewer key envelopes.
 * Returns the decrypted DEK and role without ever storing plaintext passwords in source code.
 */
export async function unlockKeyMaterial(password: string): Promise<UnlockedKeyMaterial> {
  if (!password) {
    throw new Error('请输入密码。');
  }

  // Try admin envelope first
  const adminResult = await tryUnwrapEnvelope(
    password,
    DIARY_KEY_CONFIG.adminEnvelope,
    DIARY_KEY_CONFIG.iterations,
    true,
  );
  if (adminResult && adminResult.role === 'admin') {
    return {
      role: 'admin',
      dekBase64: adminResult.dekBase64,
      adminKekBase64: adminResult.kekBase64,
    };
  }

  // Try viewer envelope
  const viewerResult = await tryUnwrapEnvelope(
    password,
    DIARY_KEY_CONFIG.viewerEnvelope,
    DIARY_KEY_CONFIG.iterations,
    false,
  );
  if (viewerResult && viewerResult.role === 'viewer') {
    return {
      role: 'viewer',
      dekBase64: viewerResult.dekBase64,
    };
  }

  throw new Error('密码不正确，请重试。');
}

export async function encryptJsonWithKey(data: unknown, base64Key: string): Promise<EncryptedBlob> {
  const key = await importAesKeyFromBase64(base64Key);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const plainBytes = encoder.encode(JSON.stringify(data));
  const cipherBuf = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: toArrayBuffer(iv) },
    key,
    plainBytes,
  );
  return {
    version: 1,
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(cipherBuf)),
    updatedAt: new Date().toISOString(),
  };
}

export async function decryptJsonWithKey<T>(blob: EncryptedBlob, base64Key: string): Promise<T> {
  const key = await importAesKeyFromBase64(base64Key);
  const plainBuf = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: toArrayBuffer(base64ToBytes(blob.iv)) },
    key,
    toArrayBuffer(base64ToBytes(blob.ciphertext)),
  );
  return JSON.parse(decoder.decode(plainBuf)) as T;
}
