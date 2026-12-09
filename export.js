// export.js — 全題庫特訓錯題溫習報告匯出模組（純前端 .txt 與 Canvas .png）

function formatDateStamp(isoOrDate) {
  const d = isoOrDate ? new Date(isoOrDate) : new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return {
    compact: `${y}${m}${day}`,
    readable: `${y}-${m}-${day} ${hh}:${mm}`
  };
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

// ==================== 1. 匯出純文字檔 (.txt) ====================
export function buildMistakeText(report) {
  const stamp = formatDateStamp(report.timestamp);
  const lines = [
    '========================================',
    `《中文小精寶》DSE 文言範文錯題溫習報告`,
    `篇章：${report.title}（${report.author}）`,
    `模式：全題庫特訓`,
    `日期：${stamp.readable}`,
    `成績：答對 ${report.correctCount} / ${report.answeredCount} 題（答對率 ${report.accuracy}%）｜錯題數：${report.mistakes.length} 題`,
    '========================================',
    ''
  ];

  if (report.mistakes.length === 0) {
    lines.push('🏆 恭喜！本次全題庫特訓達成 0 錯題完美通關！');
    lines.push('繼續保持，熟讀名句與論證手法，DSE 必勝！');
  } else {
    report.mistakes.forEach((m, idx) => {
      lines.push(`【錯題 ${idx + 1}】${m.tag}`);
      lines.push(`題目：${m.question}`);
      lines.push(`你的選擇：${m.userAnswer}`);
      lines.push(`正確答案：${m.correctAnswer}`);
      lines.push(`DSE 解析：${m.explanation}`);
      lines.push('----------------------------------------');
    });
  }

  return lines.join('\n');
}

export function exportMistakesAsTxt(report) {
  const content = buildMistakeText(report);
  const stamp = formatDateStamp(report.timestamp);
  // 加上 UTF-8 BOM，確保 Windows 記事本及手機開啟繁體中文不亂碼
  const blob = new Blob(['\uFEFF' + content], { type: 'text/plain;charset=utf-8' });
  const filename = `${report.shortName || '勸學'}_錯題溫習筆記_${stamp.compact}.txt`;
  triggerDownload(blob, filename);
  return filename;
}

// ==================== 2. 匯出復古溫習卡圖片 (.png) ====================
function wrapCjkLines(ctx, text, maxWidth) {
  const paragraphs = String(text || '').split('\n');
  const result = [];

  for (const para of paragraphs) {
    if (!para) {
      result.push('');
      continue;
    }
    let current = '';
    for (const ch of para) {
      const test = current + ch;
      if (ctx.measureText(test).width > maxWidth && current.length > 0) {
        result.push(current);
        current = ch;
      } else {
        current = test;
      }
    }
    if (current) result.push(current);
  }
  return result;
}

function drawDoublePixelBox(ctx, x, y, w, h, fill = '#fbfaf2', outer = '#18202c', inner = '#5a6d85') {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);

  ctx.strokeStyle = outer;
  ctx.lineWidth = 4;
  ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);

  ctx.strokeStyle = inner;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 8, y + 8, w - 16, h - 16);
}

export function exportMistakesAsPng(report) {
  const stamp = formatDateStamp(report.timestamp);
  const WIDTH = 960;
  const PAD = 36;
  const CARD_W = WIDTH - PAD * 2;
  const INNER_W = CARD_W - 44;

  const FONT_STACK = '"Noto Sans TC", "PingFang HK", "Microsoft JhengHei", sans-serif';
  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');

  // 第一階段：預先排版並計算每個錯題卡的實際高度（避免長清單截斷）
  const HEADER_H = 148;
  const FOOTER_H = 54;
  const CARD_GAP = 18;
  const LINE_H_Q = 30;
  const LINE_H_BODY = 26;

  const laidOutCards = report.mistakes.map((m, idx) => {
    mctx.font = `700 20px ${FONT_STACK}`;
    const qLines = wrapCjkLines(mctx, `${idx + 1}. ${m.question}`, INNER_W);

    mctx.font = `600 18px ${FONT_STACK}`;
    const wrongLines = wrapCjkLines(mctx, `你的選擇：${m.userAnswer}`, INNER_W - 16);
    const rightLines = wrapCjkLines(mctx, `正確答案：${m.correctAnswer}`, INNER_W - 16);

    mctx.font = `500 17px ${FONT_STACK}`;
    const expLines = wrapCjkLines(mctx, `【DSE 解析】${m.explanation}`, INNER_W - 20);

    const tagH = 30;
    const qH = qLines.length * LINE_H_Q + 10;
    const ansBoxH = (wrongLines.length + rightLines.length) * LINE_H_BODY + 24;
    const expBoxH = expLines.length * LINE_H_BODY + 24;
    const totalH = 22 + tagH + qH + ansBoxH + 10 + expBoxH + 20;

    return {
      tag: m.tag,
      qLines,
      wrongLines,
      rightLines,
      expLines,
      tagH,
      qH,
      ansBoxH,
      expBoxH,
      totalH
    };
  });

  const bodyH =
    laidOutCards.length === 0
      ? 160
      : laidOutCards.reduce((sum, c) => sum + c.totalH + CARD_GAP, 0);

  const TOTAL_H = PAD + HEADER_H + 22 + bodyH + FOOTER_H + PAD;

  // 第二階段：高解析度繪製（限制單張高度不超過瀏覽器安全上限）
  const scale = TOTAL_H > 7000 ? 1 : 2;
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH * scale;
  canvas.height = TOTAL_H * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  ctx.textBaseline = 'top';

  // 背景
  ctx.fillStyle = '#f2eedc';
  ctx.fillRect(0, 0, WIDTH, TOTAL_H);

  // 標題卡
  let cursorY = PAD;
  drawDoublePixelBox(ctx, PAD, cursorY, CARD_W, HEADER_H, '#18202c', '#18202c', '#59759c');

  ctx.fillStyle = '#93c5fd';
  ctx.font = `700 16px ${FONT_STACK}`;
  ctx.fillText('中文小精寶・DSE 十二篇指定文言範文｜全題庫特訓溫習卡', PAD + 26, cursorY + 22);

  ctx.fillStyle = '#ffffff';
  ctx.font = `700 30px ${FONT_STACK}`;
  ctx.fillText(`${report.title}（${report.author}）錯題整理`, PAD + 26, cursorY + 50);

  ctx.fillStyle = '#fef08a';
  ctx.font = `700 18px ${FONT_STACK}`;
  const summaryLine = `答對 ${report.correctCount} / ${report.answeredCount} 題（${report.accuracy}%）   ｜   錯題數：${report.mistakes.length} 題   ｜   ${stamp.readable}`;
  ctx.fillText(summaryLine, PAD + 26, cursorY + 100);

  cursorY += HEADER_H + 22;

  if (laidOutCards.length === 0) {
    drawDoublePixelBox(ctx, PAD, cursorY, CARD_W, 140, '#f0fdf4', '#18202c', '#15803d');
    ctx.fillStyle = '#15803d';
    ctx.font = `700 26px ${FONT_STACK}`;
    ctx.fillText('🏆 恭喜！本次全題庫特訓 0 錯題完美通關！', PAD + 28, cursorY + 34);
    ctx.fillStyle = '#3b485e';
    ctx.font = `500 19px ${FONT_STACK}`;
    ctx.fillText('你已全面掌握《勸學》字詞、思想內容與論證手法，繼續保持！', PAD + 28, cursorY + 82);
    cursorY += 160;
  } else {
    for (const card of laidOutCards) {
      drawDoublePixelBox(ctx, PAD, cursorY, CARD_W, card.totalH, '#fbfaf2', '#18202c', '#5a6d85');
      let y = cursorY + 20;
      const x = PAD + 22;

      // 題目標籤
      ctx.fillStyle = '#dbeafe';
      ctx.fillRect(x, y, 220, 26);
      ctx.strokeStyle = '#21599c';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 220, 26);
      ctx.fillStyle = '#1e3a8a';
      ctx.font = `700 15px ${FONT_STACK}`;
      ctx.fillText(card.tag, x + 10, y + 5);
      y += card.tagH + 4;

      // 題目
      ctx.fillStyle = '#18202c';
      ctx.font = `700 20px ${FONT_STACK}`;
      for (const line of card.qLines) {
        ctx.fillText(line, x, y);
        y += LINE_H_Q;
      }
      y += 6;

      // 答案對照區
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x, y, INNER_W, card.ansBoxH);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, INNER_W, card.ansBoxH);

      let ay = y + 10;
      ctx.font = `600 18px ${FONT_STACK}`;
      ctx.fillStyle = '#b91c1c';
      for (const line of card.wrongLines) {
        ctx.fillText(line, x + 10, ay);
        ay += LINE_H_BODY;
      }
      ctx.fillStyle = '#15803d';
      for (const line of card.rightLines) {
        ctx.fillText(line, x + 10, ay);
        ay += LINE_H_BODY;
      }
      y += card.ansBoxH + 10;

      // 解析區
      ctx.fillStyle = '#fffbeb';
      ctx.fillRect(x, y, INNER_W, card.expBoxH);
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, INNER_W, card.expBoxH);

      let ey = y + 10;
      ctx.fillStyle = '#78350f';
      ctx.font = `500 17px ${FONT_STACK}`;
      for (const line of card.expLines) {
        ctx.fillText(line, x + 10, ey);
        ey += LINE_H_BODY;
      }

      cursorY += card.totalH + CARD_GAP;
    }
  }

  // 頁尾
  ctx.fillStyle = '#475569';
  ctx.font = `600 16px ${FONT_STACK}`;
  ctx.fillText('中文小精寶｜DSE 十二道館復古像素溫習工具 — 學不可以已！', PAD + 6, cursorY + 14);

  const filename = `${report.shortName || '勸學'}_錯題溫習卡_${stamp.compact}.png`;
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (blob) {
        triggerDownload(blob, filename);
      }
      resolve({ filename, width: canvas.width, height: canvas.height });
    }, 'image/png');
  });
}
