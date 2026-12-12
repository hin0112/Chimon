// sync.js — Google 學校帳戶登入（@blcwc.edu.hk）＋ 榮譽榜與教師端雲端同步模組
import { validateStudentProfile } from './nameFilter.js?v=24';

export const API_URL =
  'https://script.google.com/macros/s/AKfycbyL8laGP-OgT1Gcb11om_bQvZO_L03u7aGEq-T7z9TWOKIlekwhy3CK1asPPinFC-Iq7g/exec';

// 請於 Google Cloud Console 建立 OAuth 2.0 網頁應用程式用戶端 ID 後填入此處
// （留空時在本地測試模式會顯示 @blcwc.edu.hk 模擬登入欄，正式部署請務必填入真實 Client ID）
export const GOOGLE_CLIENT_ID = '';

// 只允許本校電郵網域登入
export const ALLOWED_EMAIL_DOMAIN = 'blcwc.edu.hk';

const PROFILE_STORAGE_KEY = 'chinesemon_student_profile_v1';
const GOOGLE_AUTH_STORAGE_KEY = 'chinesemon_google_auth_v1';

// ==================== Google Identity Services 電郵驗證 ====================
export function isAllowedSchoolEmail(rawEmail) {
  const email = String(rawEmail || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return false;
  return email.endsWith(`@${ALLOWED_EMAIL_DOMAIN}`);
}

export function decodeJwtPayload(token) {
  try {
    const parts = String(token || '').split('.');
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const jsonStr = new TextDecoder('utf-8').decode(bytes);
    return JSON.parse(jsonStr);
  } catch {
    return null;
  }
}

export function loadGoogleAuth() {
  try {
    const raw = localStorage.getItem(GOOGLE_AUTH_STORAGE_KEY);
    if (!raw) return { email: '', googleName: '', picture: '', idToken: '', isLocalDemo: false };
    const parsed = JSON.parse(raw);
    return {
      email: String(parsed.email || '').trim().toLowerCase(),
      googleName: String(parsed.googleName || '').trim(),
      picture: String(parsed.picture || '').trim(),
      idToken: String(parsed.idToken || '').trim(),
      isLocalDemo: Boolean(parsed.isLocalDemo)
    };
  } catch {
    return { email: '', googleName: '', picture: '', idToken: '', isLocalDemo: false };
  }
}

export function saveGoogleAuth(auth) {
  const email = String(auth?.email || '').trim().toLowerCase();
  if (!isAllowedSchoolEmail(email)) {
    return {
      ok: false,
      error: `只限本校電郵（@${ALLOWED_EMAIL_DOMAIN}）登入，請切換學校 Google 帳戶！`
    };
  }
  const clean = {
    email,
    googleName: String(auth?.googleName || '').trim(),
    picture: String(auth?.picture || '').trim(),
    idToken: String(auth?.idToken || '').trim(),
    isLocalDemo: Boolean(auth?.isLocalDemo)
  };
  try {
    localStorage.setItem(GOOGLE_AUTH_STORAGE_KEY, JSON.stringify(clean));
  } catch {
    // ignore storage errors
  }
  return { ok: true, ...clean };
}

export function clearGoogleAuth() {
  try {
    localStorage.removeItem(GOOGLE_AUTH_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function hasValidGoogleAuth(auth = loadGoogleAuth()) {
  return isAllowedSchoolEmail(auth?.email);
}

/**
 * 驗證 Google Identity Services 回傳的 ID Token (JWT)
 */
export function verifyGoogleCredential(credential) {
  const payload = decodeJwtPayload(credential);
  if (!payload || !payload.email) {
    return { ok: false, error: '無法讀取 Google 帳戶電郵，請重新登入。' };
  }
  if (payload.email_verified === false) {
    return { ok: false, error: '此 Google 電郵尚未完成驗證，請使用已驗證的學校帳戶。' };
  }
  if (!isAllowedSchoolEmail(payload.email)) {
    return {
      ok: false,
      error: `偵測到非本校電郵（${payload.email}）。只限 @${ALLOWED_EMAIL_DOMAIN} 帳戶登入！`
    };
  }
  return saveGoogleAuth({
    email: payload.email,
    googleName: payload.name || '',
    picture: payload.picture || '',
    idToken: credential,
    isLocalDemo: false
  });
}

// ==================== 學生資料（班別／學號／姓名） ====================
export function loadStudentProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return { className: '', studentNo: '', name: '' };
    const parsed = JSON.parse(raw);
    return {
      className: String(parsed.className || '').trim().toUpperCase(),
      studentNo: String(parsed.studentNo || '').trim(),
      name: String(parsed.name || '').trim()
    };
  } catch {
    return { className: '', studentNo: '', name: '' };
  }
}

export function saveStudentProfile(profile) {
  const check = validateStudentProfile(profile);
  if (!check.ok) {
    return { ok: false, error: check.error, field: check.field, code: check.code };
  }
  const clean = {
    className: check.className,
    studentNo: check.studentNo,
    name: check.name
  };
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(clean));
  } catch {
    // ignore storage errors
  }
  return { ok: true, ...clean };
}

export function hasStudentProfile(profile = loadStudentProfile()) {
  return validateStudentProfile(profile).ok;
}

function normalizeRow(item) {
  const badgesNum = Number(
    item.clearedCount ?? item.badges ?? item.badgeCount ?? item.mainBadges ?? 0
  );
  const totalCorrectNum = Number(
    item.totalCorrect ?? item.correctTotal ?? item.correctCount ?? 0
  );
  const accNum = Number(
    item.avgAcc ?? item.avgAccuracy ?? item.accuracy ?? item.bestAccuracy ?? 0
  );
  const hiddenCleared = Boolean(
    item.hiddenCleared === true ||
      item.hiddenCleared === '已通關' ||
      item.clearedHidden ||
      item.hasCrown ||
      item.championCleared
  );
  return {
    className: String(item.className ?? item.class ?? '').trim().toUpperCase(),
    studentNo: String(item.classNo ?? item.studentNo ?? item.no ?? item.seatNo ?? '').trim(),
    name: String(item.name ?? item.studentName ?? '匿名訓練家').trim(),
    badges: Number.isFinite(badgesNum) ? badgesNum : 0,
    totalCorrect: Number.isFinite(totalCorrectNum) ? totalCorrectNum : 0,
    hiddenCleared,
    avgAccuracy: Number.isFinite(accNum) ? Math.round(accNum) : 0,
    isLocalFallback: Boolean(item.isLocalFallback)
  };
}

/**
 * 向 ${API_URL}?mode=leaderboard 拉取全級或本班排行榜
 * @param {{ className?: string }} [options]
 */
export async function fetchLeaderboard({ className = '' } = {}) {
  const endpoint = String(API_URL || '').trim();
  if (!endpoint) {
    return { ok: false, reason: 'NO_API_URL', rows: [] };
  }

  const sep = endpoint.includes('?') ? '&' : '?';
  let url = `${endpoint}${sep}mode=leaderboard`;
  if (className && className.trim()) {
    url += `&className=${encodeURIComponent(className.trim())}`;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(url, { method: 'GET', signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = await res.json();
    const rawList = Array.isArray(data)
      ? data
      : Array.isArray(data?.data)
        ? data.data
        : Array.isArray(data?.leaderboard)
          ? data.leaderboard
          : Array.isArray(data?.records)
            ? data.records
            : [];

    const rows = rawList
      .map(normalizeRow)
      .filter((row) =>
        validateStudentProfile({
          className: row.className,
          studentNo: row.studentNo,
          name: row.name
        }).ok
      );
    // 排序優先順序：1. 徽章數目 → 2. 答對總題數 → 3. 平均答對率（同分再比隱藏道館）
    rows.sort((a, b) => {
      if (b.badges !== a.badges) return b.badges - a.badges;
      if (b.totalCorrect !== a.totalCorrect) return b.totalCorrect - a.totalCorrect;
      if (b.avgAccuracy !== a.avgAccuracy) return b.avgAccuracy - a.avgAccuracy;
      return (b.hiddenCleared ? 1 : 0) - (a.hiddenCleared ? 1 : 0);
    });

    return { ok: true, reason: null, rows };
  } catch (err) {
    return { ok: false, reason: 'OFFLINE', error: String(err), rows: [] };
  }
}

/**
 * 通關道館後自動同步成績至雲端排行榜（附帶 @blcwc.edu.hk 登入電郵與 ID Token）
 */
export async function syncScoreToLeaderboard(payload) {
  const endpoint = String(API_URL || '').trim();
  if (!endpoint) {
    return { ok: false, synced: false, reason: 'NO_API_URL' };
  }

  const googleAuth = loadGoogleAuth();
  const requireGoogleAuth = Boolean(String(GOOGLE_CLIENT_ID || '').trim());
  const email = String(payload?.email || googleAuth.email || '').trim().toLowerCase();
  if (requireGoogleAuth && !isAllowedSchoolEmail(email)) {
    return {
      ok: false,
      synced: false,
      reason: 'INVALID_EMAIL',
      error: `請先以本校電郵（@${ALLOWED_EMAIL_DOMAIN}）登入 Google 帳戶`
    };
  }
  if (email && !isAllowedSchoolEmail(email)) {
    return {
      ok: false,
      synced: false,
      reason: 'INVALID_EMAIL',
      error: `只限本校電郵（@${ALLOWED_EMAIL_DOMAIN}）同步成績`
    };
  }

  const check = validateStudentProfile({
    className: payload?.className,
    studentNo: payload?.studentNo ?? payload?.classNo,
    name: payload?.name
  });
  if (!check.ok) {
    return { ok: false, synced: false, reason: 'INVALID_PROFILE', error: check.error };
  }

  const sanitizedPayload = {
    ...payload,
    email,
    idToken: googleAuth.idToken || '',
    className: check.className,
    classNo: check.studentNo,
    studentNo: check.studentNo,
    name: check.name
  };

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    const res = await fetch(endpoint, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ mode: 'submit', ...sanitizedPayload }),
      signal: controller.signal
    });
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const text = await res.text();
    try {
      const json = JSON.parse(text);
      if (json && json.ok === false) {
        return {
          ok: false,
          synced: false,
          reason: 'SERVER_ERROR',
          error: json.error || '伺服器拒絕寫入'
        };
      }
    } catch {
      // 部分 GAS 轉址回應非 JSON 時不阻擋成功判定
    }
    return { ok: true, synced: true, reason: null };
  } catch (err) {
    return { ok: false, synced: false, reason: 'OFFLINE', error: String(err) };
  }
}

/**
 * 教師端拉取全班／全級詳細成績紀錄（GET ${API_URL}?pwd=...）
 * @param {string} password 教師查閱密碼
 */
export async function fetchTeacherRecords(password) {
  const endpoint = String(API_URL || '').trim();
  if (!endpoint) {
    return { ok: false, reason: 'NO_API_URL', data: null };
  }

  const sep = endpoint.includes('?') ? '&' : '?';
  const url = `${endpoint}${sep}pwd=${encodeURIComponent(String(password || ''))}`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    const res = await fetch(url, { method: 'GET', signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = await res.json();
    return { ok: true, reason: null, data };
  } catch (err) {
    return { ok: false, reason: 'OFFLINE', error: String(err), data: null };
  }
}
