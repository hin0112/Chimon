// sync.js — 榮譽榜與教師端雲端同步模組
import { validateStudentProfile } from './nameFilter.js?v=22';

export const API_URL =
  'https://script.google.com/macros/s/AKfycbyL8laGP-OgT1Gcb11om_bQvZO_L03u7aGEq-T7z9TWOKIlekwhy3CK1asPPinFC-Iq7g/exec';

const PROFILE_STORAGE_KEY = 'chinesemon_student_profile_v1';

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
      .filter((row) => validateStudentProfile({
        className: row.className,
        studentNo: row.studentNo,
        name: row.name
      }).ok);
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
 * 通關道館後自動同步成績至雲端排行榜
 * @param {{ className: string, studentNo: string, name: string, badges: number, hiddenCleared: boolean, avgAccuracy: number, gymId: string, gymTitle: string, gymAccuracy: number }} payload
 */
export async function syncScoreToLeaderboard(payload) {
  const endpoint = String(API_URL || '').trim();
  if (!endpoint) {
    return { ok: false, synced: false, reason: 'NO_API_URL' };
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
        return { ok: false, synced: false, reason: 'SERVER_ERROR', error: json.error || '伺服器拒絕寫入' };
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
    const timer = setTimeout(() => controller.abort(), 10000);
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

