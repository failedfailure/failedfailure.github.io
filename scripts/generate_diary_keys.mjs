/**
 * Utility script to rotate viewer/admin passwords for 陈孝正日记 (/chin_kosei/).
 * Usage:
 *   node scripts/generate_diary_keys.mjs "<viewerPassword>" "<adminPassword>"
 *
 * Outputs wrapped AES-256-GCM key envelopes (zero plaintext passwords) to paste into src/config/diary.ts.
 */
import { webcrypto as crypto } from 'node:crypto';

const PBKDF2_ITERATIONS = 300_000;
const encoder = new TextEncoder();

function toBase64(bytes) {
  return Buffer.from(bytes).toString('base64');
}

async function wrapKeyWithPassword(rawDekBytes, password, role) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));

  const baseKey = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveKey'],
  );

  const kek = await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt'],
  );

  const payload = encoder.encode(
    JSON.stringify({
      role,
      dek: toBase64(rawDekBytes),
    }),
  );

  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, kek, payload),
  );

  return {
    salt: toBase64(salt),
    iv: toBase64(iv),
    ciphertext: toBase64(ciphertext),
  };
}

const [, , viewerPass, adminPass] = process.argv;
if (!viewerPass || !adminPass) {
  console.error('Usage: node scripts/generate_diary_keys.mjs "<viewerPassword>" "<adminPassword>"');
  process.exit(1);
}

const dek = crypto.getRandomValues(new Uint8Array(32));
const [viewerEnvelope, adminEnvelope] = await Promise.all([
  wrapKeyWithPassword(dek, viewerPass, 'viewer'),
  wrapKeyWithPassword(dek, adminPass, 'admin'),
]);

console.log(
  JSON.stringify(
    {
      iterations: PBKDF2_ITERATIONS,
      viewerEnvelope,
      adminEnvelope,
    },
    null,
    2,
  ),
);
