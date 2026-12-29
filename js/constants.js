const { useState, useEffect, useMemo, useRef } = React;

const STORAGE_KEY = 'cal_budget_app_v3';

// 画面の開閉状態など、見た目だけの設定の保存先（本体データとは分ける）
const UI_STATE_KEY = 'cal_budget_app_v3_ui';

// 最初から開いておく箱（収支タブは「マネー状況」だけ。設定タブはすべて閉じる）
const DEFAULT_OPEN_FOLDS = { fin_money: true };

const COLOR_PALETTE = [
  { name: '食費・カフェ', color: '#C28540' },
  { name: '日用品・買物', color: '#3E7B67' },
  { name: '交通・バイク', color: '#3B6E8C' },
  { name: '交際・趣味', color: '#8C5E83' },
  { name: '固定費・学業', color: '#5B6270' },
  { name: '収入・バイト', color: '#2E7D5B' },
];

const REMINDER_OPTIONS = [
  { value: 'none', label: 'なし' },
  { value: '0', label: '開始時刻' },
  { value: '15', label: '15分前' },
  { value: '30', label: '30分前' },
  { value: '60', label: '1時間前' },
  { value: '1440', label: '前日' },
];

const IMPORT_COLOR_PRESETS = [
  { name: '元の色のまま', color: 'ORIGINAL' },
  { name: 'グリーン', color: '#2E7D5B' },
  { name: 'ブルー', color: '#3B6E8C' },
  { name: 'パープル', color: '#7C5295' },
  { name: 'ローズ', color: '#BE4B6A' },
];

// 相手から共有された予定の専用色（自分の予定の色と混同しない紫）
const SHARED_EVENT_COLOR = '#7C3AED';

const WEEKDAY_LABELS = ['日', '月', '火', '水', '木', '金', '土'];
