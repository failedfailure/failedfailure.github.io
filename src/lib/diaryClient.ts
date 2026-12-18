import { DIARY_GITHUB_CONFIG } from '../config/diary';
import {
  base64ToBytes,
  bytesToBase64,
  decryptJsonWithKey,
  encryptJsonWithKey,
  unlockKeyMaterial,
  type DiaryRole,
  type EncryptedBlob,
  type UnlockedKeyMaterial,
} from './diaryCrypto';

export type { DiaryRole };

export interface DiaryEntry {
  id: string;
  title: string;
  content: string;
  date: string;
  mood: string;
  weather: string;
  location: string;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DiaryDraftPayload {
  title: string;
  content: string;
  date: string;
  mood: string;
  weather: string;
  location: string;
  pinned: boolean;
}

const SESSION_KEY = 'chin_kosei_session_v2';
const ENCRYPTED_PAT_STORAGE_KEY = 'chin_kosei_gh_pat_enc_v1';

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function sortEntries(entries: DiaryEntry[]): DiaryEntry[] {
  return [...entries].sort((a, b) => {
    const pinDiff = (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0);
    if (pinDiff !== 0) return pinDiff;
    const dateDiff = (b.date || '').localeCompare(a.date || '');
    if (dateDiff !== 0) return dateDiff;
    return (b.createdAt || '').localeCompare(a.createdAt || '');
  });
}

function encodeUtf8ToBase64(text: string): string {
  return bytesToBase64(encoder.encode(text));
}

function decodeBase64ToUtf8(b64: string): string {
  return decoder.decode(base64ToBytes(b64));
}

export class GitHubDiaryClient {
  readonly owner: string;
  readonly repo: string;
  readonly branch: string;
  readonly filePath: string;
  private lastFileSha: string | null = null;
  private readonly fetchImpl: typeof fetch;

  constructor(
    config: {
      owner?: string;
      repo?: string;
      branch?: string;
      filePath?: string;
    } = {},
    fetchImpl: typeof fetch = (...args) => globalThis.fetch(...args),
  ) {
    this.owner = config.owner ?? DIARY_GITHUB_CONFIG.owner;
    this.repo = config.repo ?? DIARY_GITHUB_CONFIG.repo;
    this.branch = config.branch ?? DIARY_GITHUB_CONFIG.branch;
    this.filePath = config.filePath ?? DIARY_GITHUB_CONFIG.filePath;
    this.fetchImpl = fetchImpl;
  }

  private get apiBase(): string {
    return `https://api.github.com/repos/${this.owner}/${this.repo}`;
  }

  private get rawUrl(): string {
    return `https://raw.githubusercontent.com/${this.owner}/${this.repo}/${this.branch}/${this.filePath}`;
  }

  // ---------- Session Management (sessionStorage — auto-locks when tab closes) ----------

  getSavedSession(): UnlockedKeyMaterial | null {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as UnlockedKeyMaterial;
      if (parsed && parsed.dekBase64 && (parsed.role === 'viewer' || parsed.role === 'admin')) {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  }

  private saveSession(session: UnlockedKeyMaterial): void {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch {
      // ignore storage restrictions
    }
  }

  clearSession(): void {
    this.lastFileSha = null;
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
  }

  async login(password: string): Promise<UnlockedKeyMaterial> {
    const material = await unlockKeyMaterial(password);
    this.saveSession(material);
    return material;
  }

  // ---------- Encrypted Local GitHub PAT Management (Admin Only) ----------

  async getAdminPat(sessionOverride?: UnlockedKeyMaterial): Promise<string | null> {
    const session = sessionOverride ?? this.getSavedSession();
    if (!session || session.role !== 'admin' || !session.adminKekBase64) return null;
    try {
      const raw = localStorage.getItem(ENCRYPTED_PAT_STORAGE_KEY);
      if (!raw) return null;
      const blob = JSON.parse(raw) as EncryptedBlob;
      const decrypted = await decryptJsonWithKey<{ pat: string }>(blob, session.adminKekBase64);
      return decrypted?.pat?.trim() || null;
    } catch {
      return null;
    }
  }

  async saveAdminPat(
    pat: string,
    sessionOverride?: UnlockedKeyMaterial,
  ): Promise<{ login?: string }> {
    const session = sessionOverride ?? this.getSavedSession();
    if (!session || session.role !== 'admin' || !session.adminKekBase64) {
      throw new Error('仅超管模式可配置 GitHub 写入凭证。');
    }

    const trimmed = pat.trim();
    if (!trimmed) {
      throw new Error('请输入有效的 GitHub Fine-Grained Token。');
    }

    // Verify token has access to the repository before saving
    const verifyRes = await this.fetchImpl(this.apiBase, {
      method: 'GET',
      cache: 'no-store',
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${trimmed}`,
      },
    });

    if (!verifyRes.ok) {
      if (verifyRes.status === 401) {
        throw new Error('Token 无效或已过期，请检查是否完整复制后重试。');
      }
      if (verifyRes.status === 403 || verifyRes.status === 404) {
        throw new Error(
          `该 Token 无权访问 ${this.owner}/${this.repo}，请在 Repository access 勾选该仓库并添加 Contents: Read and write 权限。`,
        );
      }
      throw new Error(`验证 Token 失败 (HTTP ${verifyRes.status})。`);
    }

    const repoData = (await verifyRes.json().catch(() => ({}))) as {
      permissions?: { push?: boolean };
      owner?: { login?: string };
    };
    if (repoData.permissions && repoData.permissions.push === false) {
      throw new Error(
        '该 Token 仅有只读权限，请在 Permissions 中点 + Add permissions 添加 Contents 并设为 Read and write。',
      );
    }

    const encrypted = await encryptJsonWithKey({ pat: trimmed }, session.adminKekBase64);
    try {
      localStorage.setItem(ENCRYPTED_PAT_STORAGE_KEY, JSON.stringify(encrypted));
    } catch {
      throw new Error('浏览器禁止写入本地存储，无法保存加密凭证。');
    }

    return { login: repoData.owner?.login };
  }

  clearAdminPat(): void {
    try {
      localStorage.removeItem(ENCRYPTED_PAT_STORAGE_KEY);
    } catch {
      // ignore
    }
  }

  // ---------- GitHub Read (Viewers & Admins — No Token Needed for Viewers) ----------

  private async fetchEncryptedBlobFromGitHub(
    pat: string | null,
  ): Promise<{ blob: EncryptedBlob | null; sha: string | null }> {
    const contentsUrl = `${this.apiBase}/contents/${encodeURIComponent(this.filePath)}?ref=${encodeURIComponent(this.branch)}`;
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
    };
    if (pat) {
      headers.Authorization = `Bearer ${pat}`;
    }

    const apiRes = await this.fetchImpl(contentsUrl, {
      method: 'GET',
      cache: 'no-store',
      headers,
    });

    if (apiRes.status === 404) {
      return { blob: null, sha: null };
    }

    if (apiRes.ok) {
      const json = (await apiRes.json()) as { content?: string; sha?: string };
      if (!json.content) {
        return { blob: null, sha: json.sha ?? null };
      }
      const decoded = decodeBase64ToUtf8(json.content);
      const blob = JSON.parse(decoded) as EncryptedBlob;
      return { blob, sha: json.sha ?? null };
    }

    // Fallback to raw.githubusercontent.com if unauthenticated API hits rate limit (403)
    if (apiRes.status === 403 && !pat) {
      const rawRes = await this.fetchImpl(`${this.rawUrl}?t=${Date.now()}`, {
        method: 'GET',
        cache: 'no-store',
      });
      if (rawRes.status === 404) {
        return { blob: null, sha: null };
      }
      if (rawRes.ok) {
        const blob = (await rawRes.json()) as EncryptedBlob;
        return { blob, sha: null };
      }
    }

    const errJson = (await apiRes.json().catch(() => ({}))) as { message?: string };
    throw new Error(errJson.message || `读取 GitHub 日记数据失败 (HTTP ${apiRes.status})`);
  }

  async fetchEntries(
    sessionOverride?: UnlockedKeyMaterial,
  ): Promise<{ role: DiaryRole; entries: DiaryEntry[]; hasGitHubToken: boolean }> {
    const session = sessionOverride ?? this.getSavedSession();
    if (!session) {
      throw new Error('请先输入密码解锁。');
    }

    const pat = session.role === 'admin' ? await this.getAdminPat(session) : null;
    const { blob, sha } = await this.fetchEncryptedBlobFromGitHub(pat);
    this.lastFileSha = sha;

    if (!blob) {
      return { role: session.role, entries: [], hasGitHubToken: Boolean(pat) };
    }

    const entries = await decryptJsonWithKey<DiaryEntry[]>(blob, session.dekBase64);
    return {
      role: session.role,
      entries: Array.isArray(entries) ? sortEntries(entries) : [],
      hasGitHubToken: Boolean(pat),
    };
  }

  // ---------- GitHub Write (Admin Only — Auto-Creates Isolated Orphan Branch) ----------

  private async githubJson<T>(
    url: string,
    pat: string,
    method: string,
    body?: unknown,
  ): Promise<{ status: number; data: T }> {
    const res = await this.fetchImpl(url, {
      method,
      cache: 'no-store',
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${pat}`,
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    const data = (await res.json().catch(() => ({}))) as T;
    return { status: res.status, data };
  }

  private async createOrphanDataBranch(
    pat: string,
    fileContentStr: string,
    commitMessage: string,
  ): Promise<void> {
    // 1. Create blob
    const blobRes = await this.githubJson<{ sha?: string; message?: string }>(
      `${this.apiBase}/git/blobs`,
      pat,
      'POST',
      { content: encodeUtf8ToBase64(fileContentStr), encoding: 'base64' },
    );
    if (blobRes.status < 200 || blobRes.status >= 300 || !blobRes.data.sha) {
      throw new Error(blobRes.data.message || '创建 GitHub 数据对象失败。');
    }

    // 2. Create root tree containing ONLY diary.enc.json
    const treeRes = await this.githubJson<{ sha?: string; message?: string }>(
      `${this.apiBase}/git/trees`,
      pat,
      'POST',
      {
        tree: [
          {
            path: this.filePath,
            mode: '100644',
            type: 'blob',
            sha: blobRes.data.sha,
          },
        ],
      },
    );
    if (treeRes.status < 200 || treeRes.status >= 300 || !treeRes.data.sha) {
      throw new Error(treeRes.data.message || '创建 GitHub 数据目录树失败。');
    }

    // 3. Create orphan commit (parents: [])
    const commitRes = await this.githubJson<{ sha?: string; message?: string }>(
      `${this.apiBase}/git/commits`,
      pat,
      'POST',
      {
        message: commitMessage,
        tree: treeRes.data.sha,
        parents: [],
      },
    );
    if (commitRes.status < 200 || commitRes.status >= 300 || !commitRes.data.sha) {
      throw new Error(commitRes.data.message || '创建 GitHub 初始提交失败。');
    }

    // 4. Create branch ref refs/heads/chin_kosei_data
    const refRes = await this.githubJson<{ message?: string }>(
      `${this.apiBase}/git/refs`,
      pat,
      'POST',
      {
        ref: `refs/heads/${this.branch}`,
        sha: commitRes.data.sha,
      },
    );
    if (refRes.status < 200 || refRes.status >= 300) {
      throw new Error(refRes.data.message || `创建分支 ${this.branch} 失败。`);
    }

    this.lastFileSha = blobRes.data.sha;
  }

  private async commitEncryptedEntries(
    entries: DiaryEntry[],
    commitMessage: string,
    sessionOverride?: UnlockedKeyMaterial,
  ): Promise<DiaryEntry[]> {
    const session = sessionOverride ?? this.getSavedSession();
    if (!session || session.role !== 'admin') {
      throw new Error('仅超管权限可执行写入操作。');
    }

    const pat = await this.getAdminPat(session);
    if (!pat) {
      throw new Error('请先点击右上角「GitHub 凭证」填入 Fine-Grained Token，即可写入仓库。');
    }

    const sorted = sortEntries(entries);
    const encrypted = await encryptJsonWithKey(sorted, session.dekBase64);
    const fileContentStr = JSON.stringify(encrypted, null, 2) + '\n';

    // Check whether the isolated data branch exists yet
    const refCheck = await this.githubJson<{ object?: { sha?: string }; message?: string }>(
      `${this.apiBase}/git/ref/heads/${encodeURIComponent(this.branch)}`,
      pat,
      'GET',
    );

    if (refCheck.status === 404) {
      await this.createOrphanDataBranch(pat, fileContentStr, commitMessage);
      return sorted;
    }

    if (refCheck.status < 200 || refCheck.status >= 300) {
      throw new Error(refCheck.data.message || `检查数据分支失败 (HTTP ${refCheck.status})`);
    }

    // Ensure we have latest file SHA before PUT
    let sha = this.lastFileSha;
    if (!sha) {
      const latest = await this.fetchEncryptedBlobFromGitHub(pat);
      sha = latest.sha;
    }

    const putPayload: Record<string, string> = {
      message: commitMessage,
      content: encodeUtf8ToBase64(fileContentStr),
      branch: this.branch,
    };
    if (sha) {
      putPayload.sha = sha;
    }

    let putRes = await this.githubJson<{ content?: { sha?: string }; message?: string }>(
      `${this.apiBase}/contents/${encodeURIComponent(this.filePath)}`,
      pat,
      'PUT',
      putPayload,
    );

    // Handle SHA conflict (409) by refreshing SHA once and retrying
    if (putRes.status === 409) {
      const latest = await this.fetchEncryptedBlobFromGitHub(pat);
      if (latest.sha) {
        putPayload.sha = latest.sha;
        putRes = await this.githubJson<{ content?: { sha?: string }; message?: string }>(
          `${this.apiBase}/contents/${encodeURIComponent(this.filePath)}`,
          pat,
          'PUT',
          putPayload,
        );
      }
    }

    if (putRes.status < 200 || putRes.status >= 300) {
      throw new Error(putRes.data.message || `同步到 GitHub 失败 (HTTP ${putRes.status})`);
    }

    this.lastFileSha = putRes.data.content?.sha ?? null;
    return sorted;
  }

  async createEntry(
    payload: DiaryDraftPayload,
    currentEntries: DiaryEntry[],
    sessionOverride?: UnlockedKeyMaterial,
  ): Promise<DiaryEntry[]> {
    const nowIso = new Date().toISOString();
    const entry: DiaryEntry = {
      id: crypto.randomUUID(),
      title: payload.title.trim().slice(0, 120),
      content: payload.content.trim().slice(0, 50000),
      date: payload.date,
      mood: payload.mood.trim().slice(0, 24),
      weather: payload.weather.trim().slice(0, 24),
      location: payload.location.trim().slice(0, 40),
      pinned: Boolean(payload.pinned),
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    return this.commitEncryptedEntries(
      [...currentEntries, entry],
      `diary: add entry (${entry.date})`,
      sessionOverride,
    );
  }

  async updateEntry(
    id: string,
    payload: DiaryDraftPayload,
    currentEntries: DiaryEntry[],
    sessionOverride?: UnlockedKeyMaterial,
  ): Promise<DiaryEntry[]> {
    const next = currentEntries.map((item) =>
      item.id === id
        ? {
            ...item,
            title: payload.title.trim().slice(0, 120),
            content: payload.content.trim().slice(0, 50000),
            date: payload.date,
            mood: payload.mood.trim().slice(0, 24),
            weather: payload.weather.trim().slice(0, 24),
            location: payload.location.trim().slice(0, 40),
            pinned: Boolean(payload.pinned),
            updatedAt: new Date().toISOString(),
          }
        : item,
    );
    return this.commitEncryptedEntries(
      next,
      `diary: update entry (${payload.date})`,
      sessionOverride,
    );
  }

  async togglePin(
    id: string,
    pinned: boolean,
    currentEntries: DiaryEntry[],
    sessionOverride?: UnlockedKeyMaterial,
  ): Promise<DiaryEntry[]> {
    const next = currentEntries.map((item) =>
      item.id === id ? { ...item, pinned, updatedAt: new Date().toISOString() } : item,
    );
    return this.commitEncryptedEntries(
      next,
      `diary: ${pinned ? 'pin' : 'unpin'} entry`,
      sessionOverride,
    );
  }

  async deleteEntry(
    id: string,
    currentEntries: DiaryEntry[],
    sessionOverride?: UnlockedKeyMaterial,
  ): Promise<DiaryEntry[]> {
    const next = currentEntries.filter((item) => item.id !== id);
    return this.commitEncryptedEntries(next, 'diary: delete entry', sessionOverride);
  }
}
