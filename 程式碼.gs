// ==================== Google Apps Script：山海小精靈・榮譽榜與教師端後端（程式碼.gs） ====================
// 部署方式：部署 → 管理部署作業 → 編輯 → 版本選「新版本」→ 誰可以存取「所有人」→ 部署

// 留空時自動讀取 Google Sheet 第一個工作表（保留你原本所有學生的舊紀錄！）
// 若想指定某個分頁名稱，可直接填入分頁名（例如 "工作表1"）
const SHEET_NAME = "";
const TEACHER_PASSWORD = "24676672";
const ALLOWED_EMAIL_DOMAIN = "blcwc.edu.hk";

// 請填入 Google Cloud Console OAuth 2.0 網頁用戶端 ID，後端會向 Google 驗證登入憑證（ID Token）
const GOOGLE_CLIENT_ID = "";

const ALLOWED_CLASSES = [
  "4A", "4B", "4C", "4D", "4E",
  "5A", "5B", "5C", "5D", "5E",
  "6A", "6B", "6C", "6D"
];

const BANNED_WORDS = [
  "屌", "撚", "鳩", "柒", "閪", "屄", "仆街", "咸家鏟", "冚家鏟", "含家鏟",
  "全家鏟", "杏加橙", "屌你", "老母", "老味", "臭西", "臭閪", "死八婆", "八婆",
  "賤人", "賤格", "傻閪", "傻仔", "白痴", "智障", "弱智", "腦殘", "廢柴", "廢物",
  "垃圾", "死開", "收皮", "收爹", "含撚", "奶共", "dllm", "dklm", "diu", "lan",
  "gau", "chat", "hai", "pk", "on9", "on99", "pukgai", "hamgachan", "7頭", "9up",
  "撚樣", "鳩屎", "食屎", "去食屎",
  "操", "肏", "草泥馬", "草你媽", "操你媽", "他媽的", "你媽", "媽的", "媽逼",
  "傻逼", "煞筆", "沙比", "裝逼", "牛逼", "逼樣", "狗娘", "王八蛋", "混蛋",
  "滾蛋", "去你的", "賤貨", "騷貨", "妓女", "雞巴", "jb", "sb", "nmsl", "cnm",
  "tmd", "nmb", "wdnmd", "mlgb",
  "fuck", "fuk", "fck", "shit", "bitch", "asshole", "dick", "cock", "pussy",
  "cunt", "bastard", "slut", "whore", "wtf", "stfu",
  "死", "自殺", "輕生", "跳樓", "割脈", "割腕", "燒炭", "上吊", "吊頸", "服毒",
  "尋死", "想死", "去死", "該死", "殺", "殺人", "斬人", "血腥", "屍", "屍體",
  "跳海", "跳軌", "die", "dead", "death", "suicide", "kill", "murder"
];

const DEFAULT_HEADERS = [
  "最後更新時間",   // col 0
  "班別",           // col 1
  "學號",           // col 2
  "姓名",           // col 3
  "主道館徽章數",   // col 4
  "隱藏道館",       // col 5
  "平均答對率(%)",  // col 6
  "累積答對總題數", // col 7
  "登入電郵",       // col 8
  "已通關道館JSON", // col 9
  "各館答對率JSON"  // col 10
];

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * 優先讀取你原本的第一個工作表（保留舊紀錄），避免誤開空白新分頁！
 */
function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = SHEET_NAME ? ss.getSheetByName(SHEET_NAME) : ss.getSheets()[0];
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME || "山海小精靈成績紀錄");
    sheet.appendRow(DEFAULT_HEADERS);
    sheet.setFrozenRows(1);
    return sheet;
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(DEFAULT_HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

/**
 * 自動尋找或補齊「累積答對總題數」與「登入電郵」欄位（0-based index），完全兼容舊試算表結構！
 */
function ensureExtraColumns(sheet) {
  const lastCol = Math.max(sheet.getLastColumn(), 7);
  const headerRow = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) {
    return String(h || "").trim();
  });

  let totalCorrectIdx = headerRow.indexOf("累積答對總題數");
  if (totalCorrectIdx === -1) {
    totalCorrectIdx = headerRow.length;
    headerRow.push("累積答對總題數");
    sheet.getRange(1, totalCorrectIdx + 1).setValue("累積答對總題數");
  }

  let emailIdx = headerRow.indexOf("登入電郵");
  if (emailIdx === -1) {
    emailIdx = headerRow.length;
    headerRow.push("登入電郵");
    sheet.getRange(1, emailIdx + 1).setValue("登入電郵");
  }

  let gymStatusIdx = headerRow.indexOf("已通關道館JSON");
  let gymAccsIdx = headerRow.indexOf("各館答對率JSON");
  // 兼容舊版第 21、22 欄（0-based 20, 21）
  if (gymStatusIdx === -1 && headerRow.length > 20) gymStatusIdx = 20;
  if (gymAccsIdx === -1 && headerRow.length > 21) gymAccsIdx = 21;

  return {
    totalCols: headerRow.length,
    totalCorrectIdx: totalCorrectIdx,
    emailIdx: emailIdx,
    gymStatusIdx: gymStatusIdx,
    gymAccsIdx: gymAccsIdx
  };
}

function isAllowedSchoolEmail(rawEmail) {
  const email = String(rawEmail || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return false;
  return email.endsWith("@" + ALLOWED_EMAIL_DOMAIN);
}

function verifyGoogleIdTokenIfNeeded(idToken, claimedEmail) {
  const email = String(claimedEmail || "").trim().toLowerCase();
  if (!GOOGLE_CLIENT_ID) {
    if (email && !isAllowedSchoolEmail(email)) {
      return { ok: false, error: "只限本校電郵（@" + ALLOWED_EMAIL_DOMAIN + "）提交成績" };
    }
    return { ok: true, email: email };
  }
  if (!isAllowedSchoolEmail(email)) {
    return { ok: false, error: "只限本校電郵（@" + ALLOWED_EMAIL_DOMAIN + "）提交成績" };
  }
  if (!idToken) {
    return { ok: false, error: "缺少 Google 官方登入憑證，請經「Sign in with Google」按鈕登入" };
  }
  try {
    const res = UrlFetchApp.fetch(
      "https://oauth2.googleapis.com/tokeninfo?id_token=" + encodeURIComponent(idToken),
      { muteHttpExceptions: true }
    );
    if (res.getResponseCode() !== 200) {
      return { ok: false, error: "Google 登入憑證已過期或無效，請重新登入" };
    }
    const info = JSON.parse(res.getContentText());
    const tokenEmail = String(info.email || "").trim().toLowerCase();
    if (info.aud !== GOOGLE_CLIENT_ID) {
      return { ok: false, error: "Google 用戶端 ID 不符" };
    }
    if (info.email_verified !== "true" && info.email_verified !== true) {
      return { ok: false, error: "Google 電郵尚未驗證" };
    }
    if (!isAllowedSchoolEmail(tokenEmail)) {
      return { ok: false, error: "只限本校電郵（@" + ALLOWED_EMAIL_DOMAIN + "）提交成績" };
    }
    return { ok: true, email: tokenEmail };
  } catch (err) {
    return { ok: false, error: "驗證 Google 憑證失敗：" + String(err) };
  }
}

function isValidStudentRecord(className, classNo, name) {
  const cls = String(className || "").trim().toUpperCase();
  if (ALLOWED_CLASSES.indexOf(cls) === -1) return false;

  const noNum = Number(String(classNo || "").trim());
  if (!Number.isInteger(noNum) || noNum < 1 || noNum > 30) return false;

  const trimmed = String(name || "").trim();
  if (!trimmed) return false;

  const compact = trimmed.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff\u3400-\u4dbf]/g, "");
  for (let i = 0; i < BANNED_WORDS.length; i++) {
    if (compact.indexOf(BANNED_WORDS[i]) !== -1) return false;
  }

  if (!/^[\u4e00-\u9fff\u3400-\u4dbfA-Za-z]+(?: [\u4e00-\u9fff\u3400-\u4dbfA-Za-z]+)*$/.test(trimmed)) {
    return false;
  }

  const hasCjk = /[\u4e00-\u9fff\u3400-\u4dbf]/.test(trimmed);
  const len = Array.from(trimmed).length;
  if ((hasCjk && len > 5) || (!hasCjk && len > 10)) return false;

  return true;
}

/**
 * 處理 POST 請求：寫入／更新學生成績並記錄登入電郵（完全兼容舊試算表欄位）
 */
function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : "{}";
    const data = JSON.parse(raw);

    const cls = String(data.className || "").trim().toUpperCase();
    const no = String(data.classNo || data.studentNo || "").trim().padStart(2, "0");
    const name = String(data.name || "").trim();

    const authCheck = verifyGoogleIdTokenIfNeeded(data.idToken || "", data.email || "");
    if (!authCheck.ok) {
      return jsonResponse({ ok: false, error: authCheck.error });
    }
    const verifiedEmail = authCheck.email;

    if (!isValidStudentRecord(cls, no, name)) {
      return jsonResponse({ ok: false, error: "學生班別、學號或姓名不合規，已拒絕寫入" });
    }

    const clearedCount = Number(data.clearedCount ?? data.badges ?? 0) || 0;
    const hiddenCleared = data.hiddenCleared ? "已通關" : "未通關";
    const avgAcc = Number(data.avgAcc ?? data.avgAccuracy ?? 0) || 0;
    const totalCorrect = Number(data.totalCorrect ?? 0) || 0;
    const gymStatusJson = JSON.stringify(data.clearedGyms || data.gymStatus || []);
    const gymAccsJson = JSON.stringify(data.bestAccuracyByGym || data.gymAccs || {});
    const nowStr = Utilities.formatDate(new Date(), "Asia/Hong_Kong", "yyyy-MM-dd HH:mm:ss");

    const sheet = getOrCreateSheet();
    const cols = ensureExtraColumns(sheet);
    const rows = sheet.getDataRange().getValues();

    let targetRow = -1;
    for (let i = 1; i < rows.length; i++) {
      const rEmail = String(rows[i][cols.emailIdx] || "").trim().toLowerCase();
      const rCls = String(rows[i][1] || "").trim().toUpperCase();
      const rNo = String(rows[i][2] || "").trim().padStart(2, "0");
      const rName = String(rows[i][3] || "").trim();
      if ((rEmail && rEmail === verifiedEmail) || (rCls === cls && rNo === no && rName === name)) {
        targetRow = i + 1;
        break;
      }
    }

    const rowValues =
      targetRow > 0
        ? rows[targetRow - 1].slice(0, cols.totalCols)
        : new Array(cols.totalCols).fill("");
    while (rowValues.length < cols.totalCols) rowValues.push("");

    const prevBadges = targetRow > 0 ? Number(rowValues[4]) || 0 : 0;
    const prevCorrect = targetRow > 0 ? Number(rowValues[cols.totalCorrectIdx]) || 0 : 0;

    rowValues[0] = nowStr;
    rowValues[1] = cls;
    rowValues[2] = no;
    rowValues[3] = name;
    rowValues[4] = Math.max(prevBadges, clearedCount);
    rowValues[5] = hiddenCleared;
    rowValues[6] = avgAcc;
    rowValues[cols.totalCorrectIdx] = Math.max(prevCorrect, totalCorrect);
    rowValues[cols.emailIdx] = verifiedEmail;
    if (cols.gymStatusIdx >= 0 && cols.gymStatusIdx < cols.totalCols) {
      rowValues[cols.gymStatusIdx] = gymStatusJson;
    }
    if (cols.gymAccsIdx >= 0 && cols.gymAccsIdx < cols.totalCols) {
      rowValues[cols.gymAccsIdx] = gymAccsJson;
    }

    if (targetRow > 0) {
      sheet.getRange(targetRow, 1, 1, rowValues.length).setValues([rowValues]);
    } else {
      sheet.appendRow(rowValues);
    }

    return jsonResponse({ ok: true, email: verifiedEmail, updatedAt: nowStr });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

/**
 * 處理 GET 請求：
 * 1. 公開榮譽榜：API_URL?mode=leaderboard&className=4A
 * 2. 教師模式：API_URL?pwd=24676672
 */
function doGet(e) {
  const params = (e && e.parameter) ? e.parameter : {};
  const sheet = getOrCreateSheet();
  const cols = ensureExtraColumns(sheet);
  const rows = sheet.getDataRange().getValues();

  // === 模式 1：公開榮譽榜 ===
  if (params.mode === "leaderboard") {
    const filterClass = String(params.className || "").trim().toUpperCase();
    const list = [];

    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      if (!r[3]) continue;
      const cls = String(r[1] || "").trim().toUpperCase();
      const no = String(r[2] || "").trim().padStart(2, "0");
      const name = String(r[3] || "").trim();
      if (filterClass && cls !== filterClass) continue;
      if (!isValidStudentRecord(cls, no, name)) continue;

      list.push({
        className: cls,
        classNo: no,
        name: name,
        clearedCount: Number(r[4]) || 0,
        hiddenCleared: r[5] === "已通關",
        avgAcc: Number(r[6]) || 0,
        totalCorrect: Number(r[cols.totalCorrectIdx]) || 0,
        updatedAt: String(r[0] || "")
      });
    }

    list.sort(function (a, b) {
      if (b.clearedCount !== a.clearedCount) return b.clearedCount - a.clearedCount;
      if (b.totalCorrect !== a.totalCorrect) return b.totalCorrect - a.totalCorrect;
      if (b.avgAcc !== a.avgAcc) return b.avgAcc - a.avgAcc;
      return (b.hiddenCleared ? 1 : 0) - (a.hiddenCleared ? 1 : 0);
    });

    return jsonResponse({ ok: true, leaderboard: list.slice(0, 50) });
  }

  // === 模式 2：教師驗收模式（須驗證密碼，含登入電郵）===
  if (params.pwd !== TEACHER_PASSWORD) {
    return jsonResponse({ ok: false, error: "教師密碼錯誤" });
  }

  const records = [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (!r[3]) continue;
    let gymStatus = [];
    let gymAccs = [];
    try {
      if (cols.gymStatusIdx >= 0) gymStatus = JSON.parse(r[cols.gymStatusIdx] || "[]");
    } catch (err) {}
    try {
      if (cols.gymAccsIdx >= 0) gymAccs = JSON.parse(r[cols.gymAccsIdx] || "[]");
    } catch (err) {}

    records.push({
      updatedAt: String(r[0] || ""),
      className: String(r[1] || ""),
      classNo: String(r[2] || ""),
      name: String(r[3] || ""),
      clearedCount: Number(r[4]) || 0,
      hiddenCleared: r[5] === "已通關",
      avgAcc: Number(r[6]) || 0,
      totalCorrect: Number(r[cols.totalCorrectIdx]) || 0,
      email: String(r[cols.emailIdx] || ""),
      gymStatus: gymStatus,
      gymAccs: gymAccs
    });
  }

  return jsonResponse({ ok: true, count: records.length, records: records });
}
