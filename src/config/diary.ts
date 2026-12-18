/**
 * Pure GitHub end-to-end encrypted storage configuration for 陈孝正日记 (/chin_kosei/).
 *
 * Security model:
 * - Zero plaintext passwords are stored here.
 * - Both viewer and admin envelopes wrap the same 256-bit random AES-GCM Data Encryption Key (DEK)
 *   using PBKDF2-SHA256 (300,000 iterations).
 * - Diary entries are stored encrypted in `diary.enc.json` on the isolated `chin-kosei-data` branch
 *   so writing entries never pollutes `main` or triggers GitHub Pages rebuilds.
 *
 * To rotate passwords later, run:
 *   node scripts/generate-diary-keys.mjs "<newViewerPassword>" "<newAdminPassword>"
 */

export interface WrappedKeyEnvelope {
  salt: string;
  iv: string;
  ciphertext: string;
}

export const DIARY_GITHUB_CONFIG = {
  owner: 'failedfailure',
  repo: 'failedfailure.github.io',
  branch: 'chin-kosei-data',
  filePath: 'diary.enc.json',
} as const;

export const DIARY_KEY_CONFIG: {
  iterations: number;
  viewerEnvelope: WrappedKeyEnvelope;
  adminEnvelope: WrappedKeyEnvelope;
} = {
  iterations: 300000,
  viewerEnvelope: {
    salt: 'vgy+zLFVKV9XKXl4ZM/Cig==',
    iv: 'JbfKsorbT6PsEAqQ',
    ciphertext:
      'a58Lqz4DMn+knVVnS5YEPY7udyD/H+u5Q5q8R3mojsDRYynAlEq8HV4Hg3YH5Td11CSWVyGILrqNR7TPWXXr3nPamUQm6oY2iKQSg16t1xD9Drq+mCQ=',
  },
  adminEnvelope: {
    salt: 'guv7XmyY6QB9b47jas7y8A==',
    iv: 'qsxCMgTUXDHXa2rD',
    ciphertext:
      '94UE3Ceg3wp1P594ZNO9wBGL6g5TAOfnM3JnQJWoyZk/CL3hMRSTFSMjISca4vDY/PJ/S/ZazksIvMeWXYJi2h+/HredMv94vZkse9k/czEsIJK+cQ==',
  },
};
