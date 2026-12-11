// nameFilter.js — 學生資料輸入限制與禁語過濾模組（班別／學號鎖定＋姓名格式與多語敏感詞檢查）

export const ALLOWED_CLASSES = Object.freeze([
  '4A', '4B', '4C', '4D', '4E',
  '5A', '5B', '5C', '5D', '5E',
  '6A', '6B', '6C', '6D'
]);

export const ALLOWED_STUDENT_NOS = Object.freeze(
  Array.from({ length: 30 }, (_, i) => String(i + 1).padStart(2, '0'))
);

// 禁語清單（廣東話粗口及諧音／拼音、普通話粗口及縮寫、英文粗口、死亡／自殺／暴力相關詞）
export const BANNED_WORDS = Object.freeze([
  // 廣東話粗口及常見諧音／拼音
  '屌', '撚', '鳩', '柒', '閪', '屄', '仆街', '咸家鏟', '冚家鏟', '含家鏟',
  '全家鏟', '杏加橙', '屌你', '老母', '老味', '臭西', '臭閪', '死八婆', '八婆',
  '賤人', '賤格', '傻閪', '傻仔', '白痴', '智障', '弱智', '腦殘', '廢柴', '廢物',
  '垃圾', '死開', '收皮', '收爹', '含撚', '奶共', 'dllm', 'dklm', 'diu', 'lan',
  'gau', 'chat', 'hai', 'pk', 'on9', 'on99', 'pukgai', 'hamgachan', '7頭', '9up',
  '撚樣', '鳩屎', '食屎', '去食屎',

  // 普通話粗口及常見網絡縮寫
  '操', '肏', '草泥馬', '草你媽', '操你媽', '他媽的', '你媽', '媽的', '媽逼',
  '傻逼', '煞筆', '沙比', '裝逼', '牛逼', '逼樣', '狗娘', '王八蛋', '混蛋',
  '滾蛋', '去你的', '賤貨', '騷貨', '妓女', '雞巴', 'jb', 'sb', 'nmsl', 'cnm',
  'tmd', 'nmb', 'wdnmd', 'mlgb',

  // 英文常見粗口
  'fuck', 'fuk', 'fck', 'shit', 'bitch', 'asshole', 'dick', 'cock', 'pussy',
  'cunt', 'bastard', 'slut', 'whore', 'wtf', 'stfu',

  // 死亡、自殺、自殘及暴力相關詞
  '死', '自殺', '輕生', '跳樓', '割脈', '割腕', '燒炭', '上吊', '吊頸', '服毒',
  '尋死', '想死', '去死', '該死', '殺', '殺人', '斬人', '血腥', '屍', '屍體',
  '跳海', '跳軌', 'die', 'dead', 'death', 'suicide', 'kill', 'murder'
]);

const CJK_REGEX = /[\u4e00-\u9fff\u3400-\u4dbf]/;
// 只允許中文字、英文字母及單一空格（禁止數字、Emoji、標點、符號及連續空格）
const ALLOWED_NAME_CHARS_REGEX =
  /^[\u4e00-\u9fff\u3400-\u4dbfA-Za-z]+(?: [\u4e00-\u9fff\u3400-\u4dbfA-Za-z]+)*$/;

/**
 * 防繞過預處理：轉小寫並移除所有空白與干擾符號（保留中文字、英文字母與數字以攔截 on9 / 7頭 / F.u.c.k / 自 殺）
 */
function normalizeForProfanityCheck(input) {
  return String(input ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fff\u3400-\u4dbf]/g, '');
}

export function validateClassName(rawClass) {
  const cls = String(rawClass ?? '').trim().toUpperCase();
  if (!cls) {
    return { ok: false, code: 'empty_class', value: '', error: '請選擇班別。' };
  }
  if (!ALLOWED_CLASSES.includes(cls)) {
    return { ok: false, code: 'invalid_class', value: '', error: '請從下拉選單選擇有效班別（4A–6D）。' };
  }
  return { ok: true, code: 'ok', value: cls, error: '' };
}

export function validateStudentNo(rawNo) {
  const raw = String(rawNo ?? '').trim();
  if (!raw) {
    return { ok: false, code: 'empty_no', value: '', error: '請選擇學號。' };
  }
  if (!/^\d{1,2}$/.test(raw)) {
    return { ok: false, code: 'invalid_no', value: '', error: '請從下拉選單選擇有效學號（01–30）。' };
  }
  const padded = raw.padStart(2, '0');
  if (!ALLOWED_STUDENT_NOS.includes(padded)) {
    return { ok: false, code: 'invalid_no', value: '', error: '請從下拉選單選擇有效學號（01–30）。' };
  }
  return { ok: true, code: 'ok', value: padded, error: '' };
}

/**
 * 檢查學生姓名是否符合長度、字元格式及禁語過濾規則
 * @param {string} rawName
 * @returns {{ ok: boolean, code: string, value: string, error: string }}
 */
export function validateStudentName(rawName) {
  const trimmed = String(rawName ?? '').trim();
  if (!trimmed) {
    return { ok: false, code: 'empty_name', value: '', error: '請輸入真實姓名。' };
  }

  // 1. 禁語過濾（防繞過：先轉小寫並移除所有空格與干擾符號，任何子字串命中即攔截）
  const normalized = normalizeForProfanityCheck(trimmed);
  for (const word of BANNED_WORDS) {
    if (normalized.includes(word)) {
      return {
        ok: false,
        code: 'banned',
        value: '',
        error: '姓名包含不當或敏感字詞，請使用真實姓名。'
      };
    }
  }

  // 2. 嚴格字元檢查：只允許中文字、英文字母與單一空格
  if (!ALLOWED_NAME_CHARS_REGEX.test(trimmed)) {
    return {
      ok: false,
      code: 'chars',
      value: '',
      error: '請只輸入中文字或英文字母。'
    };
  }

  // 3. 字數上限檢查：含中文限 5 字內；純英文限 10 個字元內
  const hasChinese = CJK_REGEX.test(trimmed);
  const charCount = [...trimmed].length;
  if ((hasChinese && charCount > 5) || (!hasChinese && charCount > 10)) {
    return {
      ok: false,
      code: 'length',
      value: '',
      error: '中文姓名限 5 字內；英文姓名限 10 個字元內。'
    };
  }

  return { ok: true, code: 'ok', value: trimmed, error: '' };
}

/**
 * 完整驗證學生資料（班別、學號、姓名）
 */
export function validateStudentProfile(profile) {
  const clsRes = validateClassName(profile?.className);
  if (!clsRes.ok) {
    return { ok: false, field: 'className', code: clsRes.code, error: clsRes.error };
  }

  const noRes = validateStudentNo(profile?.studentNo ?? profile?.classNo);
  if (!noRes.ok) {
    return { ok: false, field: 'studentNo', code: noRes.code, error: noRes.error };
  }

  const nameRes = validateStudentName(profile?.name);
  if (!nameRes.ok) {
    return { ok: false, field: 'name', code: nameRes.code, error: nameRes.error };
  }

  return {
    ok: true,
    field: null,
    code: 'ok',
    className: clsRes.value,
    studentNo: noRes.value,
    name: nameRes.value,
    error: ''
  };
}

/**
 * 填充班別下拉選單（4A–6D）
 */
export function populateClassSelect(selectEl, selectedValue = '') {
  if (!selectEl) return;
  selectEl.innerHTML = '';
  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = '選擇班別';
  selectEl.appendChild(placeholder);

  for (const cls of ALLOWED_CLASSES) {
    const opt = document.createElement('option');
    opt.value = cls;
    opt.textContent = cls;
    selectEl.appendChild(opt);
  }
  const clean = String(selectedValue || '').trim().toUpperCase();
  selectEl.value = ALLOWED_CLASSES.includes(clean) ? clean : '';
}

/**
 * 填充學號下拉選單（01–30）
 */
export function populateStudentNoSelect(selectEl, selectedValue = '') {
  if (!selectEl) return;
  selectEl.innerHTML = '';
  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = '選擇學號';
  selectEl.appendChild(placeholder);

  for (const no of ALLOWED_STUDENT_NOS) {
    const opt = document.createElement('option');
    opt.value = no;
    opt.textContent = no;
    selectEl.appendChild(opt);
  }
  const res = validateStudentNo(selectedValue);
  selectEl.value = res.ok ? res.value : '';
}
