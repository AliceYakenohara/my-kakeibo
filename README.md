# 予定＆家計簿・バイト管理

スマホ向けの個人用 Web アプリ（予定管理・家計簿・バイト給与計算）です。
React 18（UMD）+ Babel Standalone + Tailwind Play CDN で動き、ビルドは不要です。データはブラウザの `localStorage`（キー `cal_budget_app_v3`）にだけ保存されます。

## 起動方法

`index.html` をダブルクリックして `file://` で直接開くと**動きません**（分割した `.jsx` をブラウザが読み込めないため）。必ず Web サーバー経由で開いてください。

```
python3 -m http.server 8000
```

Windows で `python3` がない場合は `python -m http.server 8000`。起動後、ブラウザで http://localhost:8000/ を開きます。

公開は GitHub Pages で、このフォルダをそのまま置けば動きます。

## ファイル構成

```
index.html              読み込みのみ
css/style.css
js/boot.js              起動失敗時の表示
js/constants.js         定数と React フックの取り出し
js/utils.js             日付・給料日・給与計算・sanitizeEvent
js/components/*.jsx     ErrorBoundary, CategoryDonutChart, Header, PinnedList, NavBar, Toast, QuickMenu, IncomeWallNavi
js/views/*.jsx          Month, Week, Day, Finance, Search, Settings
js/modals/*.jsx         Event, Share, Import, Statement, Reconcile, DeleteConfirm
js/App.jsx              state と操作ロジック
js/main.jsx             描画の開始
```

## 編集するときの注意

- `import` / `export` は使えません。ファイル間はグローバルスコープを共有し、`index.html` の `<script>` の並び順で読み込まれます
- `const { useState, ... } = React;` は `js/constants.js` の1か所だけに書きます
- state は `App` に置き、各コンポーネントへは props で渡します
- コンポーネントを別のコンポーネントの中で定義しないでください（入力中にフォーカスが外れます）
- イベントに項目を足すときは `js/utils.js` の `sanitizeEvent` にも足してください（足さないと再読み込みで消えます）
- ファイルを更新したら、`index.html` の読み込み URL の `?v=日付` を新しい日付に書き換えてください（古いキャッシュとの混在を防ぎます）
