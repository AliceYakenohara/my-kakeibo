// 画面と Service Worker の両方から読む、アプリのファイル一覧とバージョン。
// ファイルを更新したら、ここと index.html の ?v= を同じ新しい値にそろえる。
self.APP_VERSION = '20261230-10';

// 読み込む順番どおりに並べる（JSX）
self.APP_JSX_FILES = [
  'js/components/ErrorBoundary.jsx',
  'js/components/Fold.jsx',
  'js/components/CategoryDonutChart.jsx',
  'js/components/Toast.jsx',
  'js/components/Header.jsx',
  'js/components/PinnedList.jsx',
  'js/components/NavBar.jsx',
  'js/components/QuickMenu.jsx',
  'js/components/IncomeWallNavi.jsx',
  'js/components/CardSettings.jsx',
  'js/components/CyclePrediction.jsx',
  'js/components/SyncSettings.jsx',
  'js/views/MonthView.jsx',
  'js/views/WeekView.jsx',
  'js/views/DayView.jsx',
  'js/views/FinanceView.jsx',
  'js/views/SearchView.jsx',
  'js/views/SettingsView.jsx',
  'js/modals/EventModal.jsx',
  'js/modals/ShareModal.jsx',
  'js/modals/ImportModal.jsx',
  'js/modals/StatementModal.jsx',
  'js/modals/ReconcileModal.jsx',
  'js/modals/DeleteConfirmModal.jsx',
  'js/App.jsx',
  'js/main.jsx',
];

// オフライン用に保存するファイル（バージョン付きで読むもの）
self.APP_VERSIONED_FILES = [
  'css/style.css',
  'js/boot.js',
  'js/constants.js',
  'js/utils.js',
  'js/firebase-config.js',
  'js/sync.js',
  'js/app-files.js',
  'js/loader.js',
].concat(self.APP_JSX_FILES);

// バージョンなしで読むもの（中身が変わらない）
self.APP_FIXED_FILES = [
  'vendor/tailwindcss.js',
  'vendor/react.production.min.js',
  'vendor/react-dom.production.min.js',
  'vendor/babel.min.js',
  'manifest.json',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
];
