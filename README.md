# 予定＆家計簿・バイト管理

スマホ向けの個人用 Web アプリ（予定管理・家計簿・バイト給与計算）です。
React 18（UMD）+ Babel Standalone + Tailwind（Play CDN 版）で動き、ビルドは不要です。ライブラリは `vendor/` に同梱しているので、外部の CDN には接続しません。データはブラウザの `localStorage`（キー `cal_budget_app_v3`）にだけ保存されます。収支・設定タブの開閉状態だけは別のキー `cal_budget_app_v3_ui` に保存します。

## 起動方法

`index.html` をダブルクリックして `file://` で直接開くと**動きません**（分割した `.jsx` をブラウザが読み込めないため）。必ず Web サーバー経由で開いてください。

```
python3 -m http.server 8000
```

Windows で `python3` がない場合は `python -m http.server 8000`。起動後、ブラウザで http://localhost:8000/ を開きます。

## GitHub Pages での公開

このフォルダの中身をリポジトリに置き、GitHub Pages を有効にすれば動きます（`https://ユーザー名.github.io/リポジトリ名/` のようなサブフォルダでも動きます）。`.nojekyll` は Jekyll の処理を止めるためのファイルなので消さないでください。

- **オフライン**：一度開くと `sw.js`（Service Worker）が必要なファイルを保存し、通信がなくても起動します。https か localhost でのみ動きます
- **ホーム画面に追加**：`manifest.json` とアイコン（`icons/`）により、アプリとして追加できます
- **起動の速さ**：初回は Babel で JSX を変換し、変換済みコードをブラウザに保存します。2回目以降は Babel（約2.8MB）を読み込まずに起動します（`js/loader.js`）

## ファイル構成

```
index.html              読み込みのみ
manifest.json           ホーム画面用の設定
sw.js                   オフライン対応（Service Worker）
icons/                  アプリのアイコン
vendor/                 React・ReactDOM・Babel・Tailwind（同梱）
css/style.css
js/boot.js              起動失敗時の表示
js/constants.js         定数と React フックの取り出し
js/utils.js             日付・給料日・給与計算・sanitizeEvent・明細/CSV の読み取り
js/app-files.js         バージョンと、JSX の一覧・読み込み順
js/loader.js            JSX の変換と、変換済みコードの保存
js/components/*.jsx     ErrorBoundary, Fold, CategoryDonutChart, Header, PinnedList, NavBar, Toast, QuickMenu, IncomeWallNavi, CardSettings, CyclePrediction
js/views/*.jsx          Month, Week, Day, Finance, Search, Settings
js/modals/*.jsx         Event, Share, Import, Statement, Reconcile, DeleteConfirm
js/App.jsx              state と操作ロジック
js/main.jsx             描画の開始
```

## 編集するときの注意

- `import` / `export` は使えません。ファイル間はグローバルスコープを共有し、`js/app-files.js` の `APP_JSX_FILES` の順に読み込まれます。JSX ファイルを足したら、ここにも足してください
- `const { useState, ... } = React;` は `js/constants.js` の1か所だけに書きます
- state は `App` に置き、各コンポーネントへは props で渡します
- コンポーネントを別のコンポーネントの中で定義しないでください（入力中にフォーカスが外れます）
- イベントに項目を足すときは `js/utils.js` の `sanitizeEvent` にも足してください（足さないと再読み込みで消えます）
- **ファイルを更新したら、バージョンを上げてください。** `index.html` の `?v=…` と `js/app-files.js` の `APP_VERSION` を、同じ新しい値（例：`20261214-1`）にそろえます。上げないと、保存済みの古いファイルや変換済みコードが使われ続けます
- 年収の壁ナビの基準額（`js/components/IncomeWallNavi.jsx`）は令和8・9年分（2026・2027年）のものです。制度が変わったら見直してください

## 既知の制限

- 通知はアプリを開いている間しか届きません（サーバーがないため）。確実に通知したい予定は「通知」ボタンの .ics をスマホのカレンダーに追加してください
- iPhone ではホーム画面に追加したアプリと Safari の保存領域が別です。ショートカット連携の自動記録が、どちらに入るかは実機で確認が必要です

## オンライン保存・予定の共有（Firebase）

- 設定画面から Google ログインすると、予定・家計・設定が Firestore に保存され、他の端末とリアルタイムに同期します。未ログイン時は従来どおり端末内（`localStorage`）だけで動きます
- 共有カレンダーで相手に見えるのは予定のタイトルと時間だけです。金額・通常メモ・支払方法・勤務先は共有されません（共有用メモだけが見えます）。収支タブの記録は既定で共有されず、予定編集でオンにしたものだけ出ます
- 生理周期とプロフィール（生年月日）はクラウドに上げません。ダークモードと折りたたみ状態も端末ローカルのままです
- 接続設定は `js/firebase-config.js`、同期処理は `js/sync.js` と `js/App.jsx`、セキュリティルールは `firestore.rules` です
- **ルールの反映が必要です**：Firebase コンソール → Firestore Database → ルール に `firestore.rules` の内容を貼って公開してください。反映前は本番モードの既定ルールで読み書きが拒否されます
