function getLocalDateStr(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseDateLocal(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return new Date();
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return new Date();
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

// n か月後の同じ日。その月に同じ日がなければ月末に丸める（1/31 → 2/28 または 2/29）
function addMonthsClamped(date, n) {
  const y = date.getFullYear();
  const m = date.getMonth() + n;
  const lastDay = new Date(y, m + 1, 0).getDate();
  return new Date(y, m, Math.min(date.getDate(), lastDay));
}

function formatPaydayDate(workYear, workMonth, payDay) {
  const nextYear = workMonth === 12 ? workYear + 1 : workYear;
  const nextMonth = workMonth === 12 ? 1 : workMonth + 1;
  const maxDay = new Date(nextYear, nextMonth, 0).getDate();
  const clampedDay = Math.min(Number(payDay) || 25, maxDay);
  return `${nextYear}-${String(nextMonth).padStart(2, '0')}-${String(clampedDay).padStart(2, '0')}`;
}

function calcShiftDetails(startTime, endTime, job) {
  if (!job || !startTime || !endTime) {
    return { workHours: 0, nightHours: 0, breakMins: 0, transport: 0, pay: 0 };
  }
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  if ([sh, sm, eh, em].some(isNaN)) {
    return { workHours: 0, nightHours: 0, breakMins: 0, transport: 0, pay: 0 };
  }
  const startMins = sh * 60 + sm;
  let endMins = eh * 60 + em;
  if (endMins <= startMins) endMins += 1440;
  const totalMins = endMins - startMins;
  if (totalMins <= 0) {
    return { workHours: 0, nightHours: 0, breakMins: 0, transport: 0, pay: 0 };
  }

  const breakMins = job.autoBreak ? (totalMins > 480 ? 60 : totalMins > 360 ? 45 : 0) : 0;
  const netMins = Math.max(0, totalMins - breakMins);

  let rawNightMins = 0;
  for (let m = startMins; m < endMins; m++) {
    const mod = m % 1440;
    if (mod >= 1320 || mod < 300) rawNightMins++;
  }
  const nightMins = totalMins > 0 ? Math.round(rawNightMins * (netMins / totalMins)) : 0;

  const hourly = Number(job.hourlyWage) || 0;
  const transport = Number(job.transportFee) || 0;
  const basePay = (netMins / 60) * hourly;
  const nightExtra = job.nightBonus !== false ? (nightMins / 60) * hourly * 0.25 : 0;
  const pay = Math.round(basePay + nightExtra + transport);

  return {
    workHours: Math.round((netMins / 60) * 100) / 100,
    nightHours: Math.round((nightMins / 60) * 100) / 100,
    breakMins,
    transport,
    pay,
  };
}

// 実在する日付か（2026-02-31 のような日付を弾く）
function isValidDateStr(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

function safeTimeStr(s) {
  if (typeof s !== 'string' || !/^\d{2}:\d{2}$/.test(s)) return '';
  const [h, m] = s.split(':').map(Number);
  return h <= 23 && m <= 59 ? s : '';
}

function safeAmount(v) {
  const n = Number(v);
  if (!isFinite(n) || n <= 0) return 0;
  return Math.min(Math.round(n), 100000000);
}

function safeStr(v, max) {
  return typeof v === 'string' ? v.slice(0, max) : '';
}

// シフト計算の付随情報。勤務先を消したり締め日を変えても
// 給料日の所属月が動かないよう、登録時の締め日・給料日・勤務先名も残す
function sanitizeShiftMeta(meta) {
  if (!meta || typeof meta !== 'object' || Array.isArray(meta)) return null;
  const num = (v) => (isFinite(Number(v)) ? Number(v) : 0);
  const out = {
    workHours: num(meta.workHours),
    nightHours: num(meta.nightHours),
    breakMins: num(meta.breakMins),
    transport: num(meta.transport),
    pay: num(meta.pay),
  };
  if (meta.closingDay !== undefined) out.closingDay = Math.max(0, Math.min(31, num(meta.closingDay)));
  if (meta.payDay !== undefined) out.payDay = Math.max(1, Math.min(31, num(meta.payDay) || 25));
  if (typeof meta.jobName === 'string') out.jobName = meta.jobName.slice(0, 100);
  return out;
}

function sanitizeEvent(ev, idx = 0) {
  if (!ev || typeof ev !== 'object' || Array.isArray(ev)) return null;
  const safeDate = isValidDateStr(ev.date) ? ev.date : getLocalDateStr();
  const safeEnd = isValidDateStr(ev.endDate) ? ev.endDate : safeDate;
  return {
    id: typeof ev.id === 'string' && ev.id ? ev.id.slice(0, 128) : `ev_san_${Date.now()}_${idx}`,
    title: typeof ev.title === 'string' && ev.title ? ev.title.slice(0, 200) : '無題の予定',
    date: safeDate,
    endDate: safeEnd < safeDate ? safeDate : safeEnd,
    isAllDay: Boolean(ev.isAllDay),
    startTime: safeTimeStr(ev.startTime),
    endTime: safeTimeStr(ev.endTime),
    color: /^#[0-9A-Fa-f]{6}$/.test(ev.color || '') ? ev.color : '#3E7B67',
    amount: safeAmount(ev.amount),
    isExpense: ev.isExpense !== false,
    isShift: Boolean(ev.isShift),
    jobId: safeStr(ev.jobId, 128),
    shiftMeta: sanitizeShiftMeta(ev.shiftMeta),
    completed: Boolean(ev.completed),
    memo: safeStr(ev.memo, 2000),
    subItems: Array.isArray(ev.subItems)
      ? ev.subItems.slice(0, 50).filter(s => s && typeof s === 'object').map((s, i) => ({
          id: typeof s.id === 'string' && s.id ? s.id.slice(0, 128) : `sub_san_${i}`,
          name: safeStr(s.name, 100),
          price: safeAmount(s.price),
        }))
      : [],
    reminder: ['none', '0', '15', '30', '60', '1440'].includes(String(ev.reminder)) ? String(ev.reminder) : 'none',
    isPinned: Boolean(ev.isPinned),
    groupId: typeof ev.groupId === 'string' && ev.groupId ? ev.groupId.slice(0, 128) : null,
    isSharedImport: Boolean(ev.isSharedImport),
    sharedBadge: safeStr(ev.sharedBadge, 20),
    subscriptionId: safeStr(ev.subscriptionId, 128),
    balanceExcluded: Boolean(ev.balanceExcluded),
    // 登録したタブ（'finance' = 収支 / 'schedule' = 予定）。以前のデータには無い
    entryKind: ev.entryKind === 'finance' || ev.entryKind === 'schedule' ? ev.entryKind : '',
    // 支払方法（'card' = クレカ。空なら現金・口座）
    paymentMethod: ev.paymentMethod === 'card' ? 'card' : '',
    cardId: safeStr(ev.cardId, 128),
    // 引き落とし済みになった日（設定を変えても動かさないために記録する）
    cardBilledDate: isValidDateStr(ev.cardBilledDate) ? ev.cardBilledDate : '',
    // オンライン同期用（追加項目）。updatedAt は最終更新、deletedAt は削除の墓標
    updatedAt: safeStr(ev.updatedAt, 40),
    deletedAt: typeof ev.deletedAt === 'string' ? ev.deletedAt.slice(0, 40) : null,
    // 予定だけ共有の対象にするか。未設定（null）なら予定・シフトは共有、収支は非共有
    shareSchedule: typeof ev.shareSchedule === 'boolean' ? ev.shareSchedule : null,
    // 共有相手に見せるメモ（通常の memo は見せない）
    sharedMemo: safeStr(ev.sharedMemo, 1000),
  };
}

// 収入・支出の項目か（月表示・週表示では出さない）。予定・シフト・給料日は対象外
function isMoneyEntry(ev) {
  if (!ev || ev.isShift || ev.isAutoPayday) return false;
  if (ev.isCardWithdrawal) return true;
  if (!(Number(ev.amount) > 0)) return false;
  if (ev.entryKind === 'finance') return true;
  if (ev.entryKind === 'schedule') return false;
  // 以前のデータ：編集画面で「収支」タブとして開くものと同じ条件
  const isMultiDay = Boolean(ev.endDate) && ev.endDate > ev.date;
  return Boolean(ev.isAllDay) && !ev.isPinned && !isMultiDay;
}

// クレカ支出か
function isCardExpense(ev) {
  return Boolean(ev) && ev.isExpense && ev.paymentMethod === 'card' && !ev.isShift && Number(ev.amount) > 0;
}

// ===== クレジットカード =====
// 締め日・引き落とし日の 31 は「末日」を表す
const CARD_DEFAULTS = { closingDay: 31, withdrawMonthOffset: 1, withdrawDay: 27 };

function clampDayOfMonth(y, m, day) {
  const maxDay = new Date(y, m, 0).getDate();
  const d = Number(day) || 1;
  return d >= 31 ? maxDay : Math.min(d, maxDay);
}

function ymdStr(y, m, d) {
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function shiftYearMonth(y, m, delta) {
  const idx = y * 12 + (m - 1) + delta;
  return { y: Math.floor(idx / 12), m: (idx % 12) + 1 };
}

// 利用日から、その利用が入る締め日と引き落とし日を求める
function getCardBilling(dateStr, card) {
  const c = { ...CARD_DEFAULTS, ...(card || {}) };
  const [y, m, d] = String(dateStr).split('-').map(Number);
  if (!y || !m || !d) return null;
  let cm = { y, m };
  if (d > clampDayOfMonth(y, m, c.closingDay)) cm = shiftYearMonth(y, m, 1);
  const closingDate = ymdStr(cm.y, cm.m, clampDayOfMonth(cm.y, cm.m, c.closingDay));
  const wm = shiftYearMonth(cm.y, cm.m, Number(c.withdrawMonthOffset) === 0 ? 0 : 1);
  const withdrawDate = ymdStr(wm.y, wm.m, clampDayOfMonth(wm.y, wm.m, c.withdrawDay));
  return { closingDate, withdrawDate };
}

function formatCardDay(day) {
  return Number(day) >= 31 ? '末日' : `${Number(day) || 1}日`;
}

// 残高ルールの対象：金額があり、シフト・自動給料日以外の予定
function usesBalanceRule(ev) {
  return Boolean(ev) && !ev.isShift && !ev.isAutoPayday && Number(ev.amount) > 0;
}

// 完了扱いか（チェック表示と残高反映に使う）
// 金額付きの予定は、今日以前なら自動で反映。チェックを外した（balanceExcluded）ものは外す。
function isEffectivelyDone(ev, todayStr = getLocalDateStr()) {
  if (!ev) return false;
  if (!usesBalanceRule(ev)) return Boolean(ev.completed);
  if (ev.completed) return true;
  return typeof ev.date === 'string' && ev.date <= todayStr && !ev.balanceExcluded;
}

// 全角数字・全角記号を半角にそろえる
function toHalfWidth(str) {
  return String(str || '')
    .replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0))
    .replace(/[，]/g, ',')
    .replace(/[．]/g, '.')
    .replace(/[／]/g, '/')
    .replace(/[－−]/g, '-');
}

// 「¥650」「￥1,280」「650円」などの金額文字列を数値にする（読めなければ 0）
function parseAmountText(str) {
  const cleaned = toHalfWidth(str).replace(/[¥￥円,\s]/g, '');
  const n = Math.abs(Number(cleaned));
  return isFinite(n) ? Math.round(n) : 0;
}

// CSV テキストを行・列に分ける（"..." 内のカンマ・改行・"" に対応）
function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  const src = String(text || '').replace(/^﻿/, '');
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (inQuotes) {
      if (c === '"') {
        if (src[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ',') {
      row.push(field); field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some(v => v.trim() !== '')) rows.push(row);
      row = [];
    } else {
      field += c;
    }
  }
  row.push(field);
  if (row.some(v => v.trim() !== '')) rows.push(row);
  return rows.map(r => r.map(v => v.trim()));
}

// 明細テキストから日付・店名・金額を取り出す
// ・日付と金額が別の行にあるときは、直前に出てきた日付を使う
// ・店名だけの行があれば、次の金額行の店名に使う
function parseStatementText(text, todayStr, currentYear) {
  const LABEL_RE = /^(ご?利用日|ご?利用先|ご?利用店舗?名?|店名|加盟店名?|ご?利用金額|金額|お支払い?金額|日付|内容)\s*[:：]?\s*/;
  const FULL_DATE_RE = /(20\d{2})[\/\-年.](\d{1,2})[\/\-月.](\d{1,2})日?/;
  const SHORT_DATE_RE = /(?:^|[^\d])(\d{1,2})[\/月](\d{1,2})日?/;
  const AMOUNT_RES = [
    /[¥￥]\s*([0-9][0-9,]*)/,
    /([0-9][0-9,]*)\s*円/,
    /,\s*([0-9][0-9,]*)\s*$/,
  ];
  const results = [];
  let lastDate = null;
  let lastText = '';

  String(text || '').split('\n').forEach((rawLine, idx) => {
    let line = toHalfWidth(rawLine).replace(/"/g, '').trim();
    if (!line) return;

    let date = null;
    const full = line.match(FULL_DATE_RE);
    if (full) {
      date = `${full[1]}-${String(full[2]).padStart(2, '0')}-${String(full[3]).padStart(2, '0')}`;
      line = line.replace(full[0], ' ');
    } else {
      const short = line.match(SHORT_DATE_RE);
      if (short && Number(short[1]) >= 1 && Number(short[1]) <= 12) {
        date = `${currentYear}-${String(short[1]).padStart(2, '0')}-${String(short[2]).padStart(2, '0')}`;
        line = line.replace(short[0].replace(/^[^\d]/, ''), ' ');
      }
    }
    if (date) lastDate = date;

    let amountMatch = null;
    for (const re of AMOUNT_RES) {
      amountMatch = line.match(re);
      if (amountMatch) break;
    }

    const cleanText = (s) => s
      .replace(LABEL_RE, '')
      .replace(/[,\t]+/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/^[\s:：\-・]+|[\s:：\-・]+$/g, '')
      .trim();

    if (!amountMatch) {
      const t = cleanText(line);
      if (t) lastText = t;
      return;
    }

    const amount = Number(amountMatch[1].replace(/,/g, ''));
    if (!amount) return;
    let title = cleanText(line.replace(amountMatch[0], ' '));
    if (!title && lastText) title = lastText;
    lastText = '';
    results.push({ idx, date: date || lastDate || todayStr, amount, title });
  });
  return results;
}

// 勤務日がどの締め月に入るか。closingDay が 0・未設定・31 以上なら月末締め（勤務月そのまま）。
// 例：15日締めなら 11/16〜12/15 の勤務が「12月締め分」
function getPayCycle(dateStr, closingDay) {
  const [y, m, d] = String(dateStr).split('-').map(Number);
  const c = Number(closingDay) || 0;
  if (c <= 0 || c >= 31 || d <= c) return { year: y, month: m };
  return m === 12 ? { year: y + 1, month: 1 } : { year: y, month: m + 1 };
}

// ===== 共有リンク（短い形式） =====
// 1件を配列 [日付, 終了日, 開始, 終了, タイトル, 色, 支出なら1, 金額, メモ] にまとめ、
// 圧縮（対応ブラウザのみ）して URL で使える base64 にする。先頭1文字で形式を区別する。
//   z = 圧縮あり / j = 圧縮なし
function bytesToBase64Url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(str) {
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '==='.slice((b64.length + 3) % 4));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function pipeBytes(bytes, stream) {
  const res = new Response(new Blob([bytes]).stream().pipeThrough(stream));
  return new Uint8Array(await res.arrayBuffer());
}

async function encodeSharePayload(list) {
  const rows = list.map(ev => {
    const row = [
      ev.date,
      ev.endDate && ev.endDate !== ev.date ? ev.endDate : '',
      ev.isAllDay ? '' : (ev.startTime || ''),
      ev.isAllDay ? '' : (ev.endTime || ''),
      ev.title || '',
      ev.color || '',
      ev.isExpense ? 1 : 0,
      Number(ev.amount) || 0,
      ev.memo || '',
    ];
    // 末尾の空の値は省く
    while (row.length > 5 && (row[row.length - 1] === '' || row[row.length - 1] === 0)) row.pop();
    return row;
  });
  const bytes = new TextEncoder().encode(JSON.stringify(rows));
  if (typeof CompressionStream === 'function') {
    try {
      return 'z' + bytesToBase64Url(await pipeBytes(bytes, new CompressionStream('deflate-raw')));
    } catch (e) { /* 圧縮できなければ圧縮なしで作る */ }
  }
  return 'j' + bytesToBase64Url(bytes);
}

async function decodeSharePayload(str) {
  if (typeof str !== 'string' || str.length > 200000) throw new Error('share payload too large');
  const kind = str.charAt(0);
  let bytes = base64UrlToBytes(str.slice(1));
  if (bytes.length > 1000000) throw new Error('share payload too large');
  if (kind === 'z') bytes = await pipeBytes(bytes, new DecompressionStream('deflate-raw'));
  else if (kind !== 'j') throw new Error('unknown share format');
  if (bytes.length > 1000000) throw new Error('share payload too large');
  const rows = JSON.parse(new TextDecoder().decode(bytes));
  if (!Array.isArray(rows)) return [];
  return rows.filter(Array.isArray).slice(0, 1000).map(r => {
    const ev = {
      date: typeof r[0] === 'string' ? r[0] : '',
      endDate: typeof r[1] === 'string' && r[1] ? r[1] : (typeof r[0] === 'string' ? r[0] : ''),
      isAllDay: !r[2] && !r[3],
      startTime: typeof r[2] === 'string' ? r[2] : '',
      endTime: typeof r[3] === 'string' ? r[3] : '',
      title: typeof r[4] === 'string' ? r[4].slice(0, 200) : '',
      color: typeof r[5] === 'string' ? r[5] : '#3E7B67',
      isExpense: r[6] === 1,
      amount: safeAmount(r[7]),
    };
    if (typeof r[8] === 'string' && r[8]) ev.memo = r[8].slice(0, 2000);
    return ev;
  });
}

// 共有リンク（またはそれを含む文章）から予定の配列を取り出す。共有データが無ければ null
async function parseShareLinkText(text) {
  const str = String(text || '').trim();
  if (str.length > 300000) throw new Error('share link too large');
  const short = str.match(/[#?&]s=([A-Za-z0-9_-]+)/);
  if (short) return decodeSharePayload(short[1]);
  const old = str.match(/[#?&]share=([A-Za-z0-9%+/=_-]+)/);
  if (old) {
    let raw = old[1];
    if (raw.length > 200000) throw new Error('share payload too large');
    try { raw = decodeURIComponent(raw); } catch (e) { /* そのまま使う */ }
    raw = raw.replace(/ /g, '+');
    const decoded = JSON.parse(decodeURIComponent(escape(atob(raw))));
    if (!Array.isArray(decoded)) return [];
    // 旧形式も許可した項目だけに写像する（支払方法・残高除外などの細工を通さない）
    return decoded.slice(0, 1000).filter(ev => ev && typeof ev === 'object').map(ev => ({
      date: typeof ev.date === 'string' ? ev.date : '',
      endDate: typeof ev.endDate === 'string' ? ev.endDate : '',
      isAllDay: Boolean(ev.isAllDay),
      startTime: typeof ev.startTime === 'string' ? ev.startTime : '',
      endTime: typeof ev.endTime === 'string' ? ev.endTime : '',
      title: typeof ev.title === 'string' ? ev.title.slice(0, 200) : '',
      color: typeof ev.color === 'string' ? ev.color : '#3E7B67',
      isExpense: ev.isExpense !== false,
      amount: safeAmount(ev.amount),
      memo: safeStr(ev.memo, 2000),
    }));
  }
  return null;
}

// ホーム画面に追加したアプリとして開いているか
function isStandaloneApp() {
  try {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  } catch (e) {
    return false;
  }
}
