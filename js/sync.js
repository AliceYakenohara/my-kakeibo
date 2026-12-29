// オンライン保存・リアルタイム共有（Firebase）の補助関数。
// 方針：予定だけ共有、家計は個人。生理周期・プロフィールはクラウドに上げない。
// SDK が読めない／オフラインでもアプリ本体はローカルで起動できるよう、
// 読み込みは動的に行い、失敗したら null を返すだけにする。

const SCHEDULE_PROJECTION_KEYS = [
  'title', 'date', 'endDate', 'isAllDay', 'startTime', 'endTime',
  'color', 'isShift', 'completed', 'sharedMemo',
  'ownerId', 'sourceEventId', 'updatedAt', 'deletedAt', 'version',
];

// 本体イベント → 共有用の「予定の写し」。金額・通常メモ・内訳・支払方法・
// カード・勤務先・固定費紐付けは絶対に含めない。
function toScheduleProjection(ev, ownerId, nowIso) {
  if (!ev || typeof ev !== 'object') return null;
  // 家計だけの記録（収支タブ登録で共有指定なし）は写しを作らない
  if (ev.entryKind === 'finance' && ev.shareSchedule !== true) return null;
  if (ev.shareSchedule === false) return null;

  return {
    title: String(ev.title || '予定').slice(0, 200),
    date: ev.date,
    endDate: ev.endDate || ev.date,
    isAllDay: Boolean(ev.isAllDay),
    startTime: ev.isAllDay ? '' : String(ev.startTime || '').slice(0, 5),
    endTime: ev.isAllDay ? '' : String(ev.endTime || '').slice(0, 5),
    color: /^#[0-9A-Fa-f]{6}$/.test(ev.color || '') ? ev.color : '#3E7B67',
    isShift: Boolean(ev.isShift),
    completed: Boolean(ev.completed),
    // 通常メモ（ev.memo）は含めない。共有用メモだけを渡す
    sharedMemo: String(ev.sharedMemo || '').slice(0, 1000),
    ownerId: String(ownerId || ''),
    sourceEventId: String(ev.id || ''),
    updatedAt: nowIso,
    deletedAt: ev.deletedAt || null,
    version: Number.isInteger(ev.version) && ev.version >= 1 ? ev.version : 1,
  };
}

// 他メンバーの写し → 表示用の読み取り専用イベント
function projectionToDisplayEvent(proj, spaceId) {
  if (!proj || proj.deletedAt) return null;
  return {
    id: `shared_${spaceId}_${proj.ownerId}_${proj.sourceEventId}`,
    title: String(proj.title || '予定'),
    date: proj.date,
    endDate: proj.endDate || proj.date,
    isAllDay: Boolean(proj.isAllDay),
    startTime: proj.startTime || '',
    endTime: proj.endTime || '',
    color: /^#[0-9A-Fa-f]{6}$/.test(proj.color || '') ? proj.color : '#3E7B67',
    amount: 0,
    isExpense: true,
    isShift: Boolean(proj.isShift),
    jobId: '',
    shiftMeta: null,
    completed: Boolean(proj.completed),
    memo: proj.sharedMemo || '',
    subItems: [],
    reminder: 'none',
    isPinned: false,
    groupId: null,
    isSharedImport: true,
    sharedBadge: '共有',
    isSharedSchedule: true,
    sharedSpaceId: spaceId,
    sharedOwnerId: proj.ownerId || '',
  };
}

function syncNowIso() {
  return new Date().toISOString();
}

// updatedAt の比較（無ければ最古として扱う）
function syncTimeValue(iso) {
  const t = Date.parse(iso || '');
  return isNaN(t) ? 0 : t;
}

// Firestore に書けない undefined を取り除く
function stripUndefined(obj) {
  const out = {};
  Object.keys(obj || {}).forEach(k => {
    if (obj[k] !== undefined) out[k] = obj[k];
  });
  return out;
}

// 本体イベントをクラウド保存用に整える（sanitizeEvent を通し、墓標項目を足す）
function eventToCloudDoc(ev) {
  const clean = sanitizeEvent(ev);
  if (!clean) return null;
  return stripUndefined({
    ...clean,
    updatedAt: ev.updatedAt || syncNowIso(),
    deletedAt: ev.deletedAt || null,
    shareSchedule: typeof ev.shareSchedule === 'boolean' ? ev.shareSchedule : null,
    sharedMemo: String(ev.sharedMemo || ''),
  });
}

// イベント内容の比較用文字列（updatedAt を除く）
function eventContentKey(ev) {
  const copy = { ...ev };
  delete copy.updatedAt;
  return JSON.stringify(copy);
}

// 同期する設定類のキー（周期・プロフィール・ダークモードは含めない）
const SYNC_SETTINGS_KEYS = [
  'jobs', 'monthlyBudget', 'categoryBudgets', 'baseBalance', 'templates',
  'subscriptions', 'paydayActuals', 'hiddenShiftKeys', 'pinnedShiftKeys',
  'autoApplySubscriptions', 'subscriptionAutoLog', 'cards',
];

function loadScriptOnce(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      if (existing.dataset.loaded === '1') resolve();
      else {
        existing.addEventListener('load', () => resolve());
        existing.addEventListener('error', () => reject(new Error(`load failed: ${src}`)));
      }
      return;
    }
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    const timer = setTimeout(() => reject(new Error(`load timeout: ${src}`)), 15000);
    s.onload = () => { clearTimeout(timer); s.dataset.loaded = '1'; resolve(); };
    s.onerror = () => { clearTimeout(timer); reject(new Error(`load failed: ${src}`)); };
    document.head.appendChild(s);
  });
}

let firebaseInitPromise = null;

// Firebase compat SDK を CDN から読み込んで初期化する。
// 失敗したら null（アプリはローカルのみで動き続ける）。
function initFirebaseSync() {
  if (firebaseInitPromise) return firebaseInitPromise;
  firebaseInitPromise = (async () => {
    try {
      const base = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}`;
      await loadScriptOnce(`${base}/firebase-app-compat.js`);
      await loadScriptOnce(`${base}/firebase-auth-compat.js`);
      await loadScriptOnce(`${base}/firebase-firestore-compat.js`);
      if (typeof firebase === 'undefined' || !firebase.initializeApp) return null;
      const app = firebase.apps && firebase.apps.length
        ? firebase.app()
        : firebase.initializeApp(FIREBASE_CONFIG);
      const auth = firebase.auth(app);
      // ログイン状態を端末に保持する（既定でも保持されるが明示する）
      try { await auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL); } catch (e) { console.warn('Auth persistence:', e && e.code); }
      const db = firebase.firestore(app);
      // オフライン永続化（失敗しても起動を止めない）
      try {
        await db.enablePersistence({ synchronizeTabs: true });
      } catch (e) {
        console.warn('Firestore persistence disabled:', e && e.code);
      }
      return { app, auth, db, firebase };
    } catch (e) {
      console.warn('Firebase SDK load failed:', e);
      firebaseInitPromise = null; // 次回ログイン試行で再読み込みできるように
      return null;
    }
  })();
  return firebaseInitPromise;
}

// 招待コード（推測されにくい長いランダム文字列）
function makeInviteId() {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let out = '';
  const buf = new Uint8Array(32);
  if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(buf);
  else for (let i = 0; i < buf.length; i++) buf[i] = Math.floor(Math.random() * 256);
  buf.forEach(b => { out += chars[b % chars.length]; });
  return out;
}
