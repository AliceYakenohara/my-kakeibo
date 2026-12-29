// 設定画面の「オンライン保存・共有」欄。
// Google ログイン、同期状態、共有スペース作成・招待リンク発行。
// 共有されるのは予定の写しだけ（金額・通常メモ・支払方法・勤務先は出ない）。
function SyncSettings({
  syncUser,
  syncStatus,
  syncError,
  syncSpaces,
  inviteUrl,
  onLogin,
  onLogout,
  onCreateSpace,
  onCreateInvite,
  onDeleteSpace,
  onJoinByInviteText,
  onForceSync,
}) {
  const inviteRef = useRef(null);
  const [inviteCopied, setInviteCopied] = useState(false);
  const [joinText, setJoinText] = useState('');
  useEffect(() => {
    if (inviteUrl && inviteRef.current) {
      inviteRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [inviteUrl]);
  const statusLabel = {
    'signed-out': '未ログイン（この端末だけに保存中）',
    syncing: '同期中…',
    synced: '同期済み',
    error: '同期エラー',
    unavailable: 'オンライン機能を読み込めませんでした（オフライン？）',
  }[syncStatus] || syncStatus;

  return (
    <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-200/80 space-y-3 text-xs">
      <div className="flex justify-between items-center">
        <h2 className="text-sm font-bold text-slate-800">☁️ オンライン保存・予定の共有</h2>
        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
          syncStatus === 'synced'
            ? 'bg-emerald-100 text-emerald-800'
            : syncStatus === 'error' || syncStatus === 'unavailable'
            ? 'bg-rose-100 text-rose-700'
            : 'bg-stone-100 text-slate-600'
        }`}>
          {statusLabel}
        </span>
      </div>

      <p className="text-[11px] text-slate-500 leading-relaxed">
        ログインすると、予定・家計・設定がオンラインに保存され、他の端末とリアルタイムに同期します。
        共有相手に見えるのは予定のタイトルと時間だけで、金額・メモ・残高・生理周期は共有されません。
        相手の予定はカレンダーで紫色＋👥で表示されます。
      </p>

      {syncError && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-xl p-2.5 text-[11px] break-all">
          {syncError}
        </div>
      )}

      {!syncUser ? (
        <button
          type="button"
          onClick={onLogin}
          className="w-full bg-slate-800 hover:bg-slate-700 text-white py-2.5 rounded-xl font-bold"
        >
          Google でログイン
        </button>
      ) : (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between bg-stone-50 border border-stone-200/70 rounded-xl p-2.5">
            <span className="font-bold text-slate-700 truncate">
              {syncUser.displayName || syncUser.email || 'ログイン中'}
            </span>
            <button
              type="button"
              onClick={onLogout}
              className="shrink-0 ml-2 text-slate-500 hover:text-rose-600 font-bold"
            >
              ログアウト
            </button>
          </div>

          {syncSpaces.length === 0 ? (
            <button
              type="button"
              onClick={onCreateSpace}
              className="w-full bg-emerald-700 hover:bg-emerald-600 text-white py-2.5 rounded-xl font-bold"
            >
              共有カレンダーを作る
            </button>
          ) : (
            syncSpaces.map(space => (
              <div key={space.id} className="bg-stone-50 border border-stone-200/70 rounded-xl p-2.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-700">{space.name || '共有カレンダー'}</span>
                  <span className="text-[10px] text-slate-400">
                    メンバー {(space.memberIds || []).length}人
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onCreateInvite(space.id)}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-white py-2 rounded-xl font-bold"
                >
                  招待リンクを作ってコピー
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteSpace(space)}
                  className="w-full bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 py-2 rounded-xl font-bold"
                >
                  {syncUser && space.ownerId === syncUser.uid ? '共有カレンダーを削除' : '共有から抜ける'}
                </button>
              </div>
            ))
          )}

          {inviteUrl && (
            <div ref={inviteRef} className="space-y-1.5 bg-emerald-50 border border-emerald-200 rounded-xl p-2.5">
              <div className="text-[11px] text-emerald-800 font-bold">
                招待リンク（7日間有効。相手が開いてログインすると参加できます）
              </div>
              <textarea
                readOnly
                rows={3}
                value={inviteUrl}
                onFocus={e => e.target.select()}
                className="w-full p-2 border border-emerald-200 rounded-xl bg-white text-[11px] break-all"
              />
              <button
                type="button"
                onClick={async () => {
                  try { await navigator.clipboard.writeText(inviteUrl); setInviteCopied(true); } catch (e) { setInviteCopied(false); }
                }}
                className="w-full bg-emerald-700 hover:bg-emerald-600 text-white py-2 rounded-xl font-bold"
              >
                {inviteCopied ? 'コピーしました' : '招待リンクをコピー'}
              </button>
            </div>
          )}
        </div>
      )}
      {syncUser && (
        <button
          type="button"
          onClick={onForceSync}
          className="w-full bg-emerald-700 hover:bg-emerald-600 text-white py-2 rounded-xl font-bold"
        >
          今すぐ同期する
        </button>
      )}

      <div className="space-y-1.5 bg-stone-50 border border-stone-200 rounded-xl p-2.5">
        <div className="text-[11px] text-stone-600 font-bold">招待リンクから参加</div>
        <div className="text-[11px] text-stone-500">ホーム画面アプリではリンクを開かず、ここに貼ってください。未ログインの場合はログイン後に参加します。</div>
        <textarea
          rows={2}
          value={joinText}
          onChange={e => setJoinText(e.target.value)}
          placeholder="招待リンクを貼り付け"
          className="w-full p-2 border border-stone-200 rounded-xl bg-white text-[11px] break-all"
        />
        <button
          type="button"
          onClick={() => { if (onJoinByInviteText(joinText)) setJoinText(''); }}
          className="w-full bg-stone-800 hover:bg-stone-700 text-white py-2 rounded-xl font-bold"
        >
          この招待で参加する
        </button>
      </div>
    </div>
  );
}
