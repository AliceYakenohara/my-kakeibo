function ShareModal({
  copyShareUrl,
  createShareLink,
  openSharedFromText,
  generatedShareUrl,
  month,
  selectedDate,
  setIsShareModalOpen,
  setGeneratedShareUrl,
  setShareOptions,
  shareOptions,
  year,
}) {
  const [receivedText, setReceivedText] = useState('');
  const [isReading, setIsReading] = useState(false);
  const [pasteError, setPasteError] = useState('');

  // オプションを変えたら生成済みURLは古い内容になるので消す（金額入りのままコピー防止）
  const updateShareOptions = (next) => {
    setShareOptions(next);
    if (setGeneratedShareUrl) setGeneratedShareUrl('');
  };

  const loadReceived = async (text) => {
    if (!String(text || '').trim()) return;
    setIsReading(true);
    await openSharedFromText(text);
    setIsReading(false);
  };

  const pasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setReceivedText(text);
      await loadReceived(text);
    } catch (e) {
      // 読み取りを許可されなかった場合は、入力欄へ長押しで貼り付けてもらう
      setReceivedText('');
      setPasteError('自動で貼り付けできませんでした。下の欄を長押しして貼り付けてください。');
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center">
      <div className="bg-white w-full max-w-md rounded-t-2xl sm:rounded-2xl p-5 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center border-b border-stone-100 pb-2.5">
          <h3 className="font-bold text-slate-800">予定の共有リンク作成</h3>
          <button onClick={() => setIsShareModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-lg">✕</button>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="block font-bold text-slate-600 mb-1.5">1. 共有する範囲</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => updateShareOptions({ ...shareOptions, scope: 'month' })}
                className={`p-2.5 rounded-xl border font-bold transition ${shareOptions.scope === 'month' ? 'bg-slate-800 border-slate-800 text-white' : 'border-stone-200 text-slate-600'}`}
              >
                {year}年{month}月 全体
              </button>
              <button
                type="button"
                onClick={() => updateShareOptions({ ...shareOptions, scope: 'day' })}
                className={`p-2.5 rounded-xl border font-bold transition ${shareOptions.scope === 'day' ? 'bg-slate-800 border-slate-800 text-white' : 'border-stone-200 text-slate-600'}`}
              >
                選択日のみ ({selectedDate.slice(5)})
              </button>
            </div>
          </div>

          <div className="bg-stone-50 p-3.5 rounded-xl border border-stone-200/80 space-y-2.5 text-slate-700">
            <div className="font-bold text-slate-800">2. プライバシー保護オプション</div>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                className="accent-slate-800"
                checked={shareOptions.hideMoney}
                onChange={e => updateShareOptions({ ...shareOptions, hideMoney: e.target.checked })}
              />
              <span>給料・支出金額を隠す（URLデータから金額を完全削除）</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                className="accent-slate-800"
                checked={shareOptions.hideMemo}
                onChange={e => updateShareOptions({ ...shareOptions, hideMemo: e.target.checked })}
              />
              <span>メモ・内訳を隠す（URLデータから完全削除）</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                className="accent-slate-800"
                checked={shareOptions.maskTitle}
                onChange={e => updateShareOptions({ ...shareOptions, maskTitle: e.target.checked })}
              />
              <span>予定名を隠す（「予定あり / バイト」に置換）</span>
            </label>
            <div className="text-[10px] text-rose-700 bg-rose-50 p-2 rounded-lg border border-rose-200/70">
              ※ 生理周期ログ・口座残高・勤務先時給などの個人情報は常に除外されます。共有URLは暗号化されておらず期限もないため、リンクを知っている人は内容を見られます。
            </div>
          </div>

          <button
            type="button"
            onClick={createShareLink}
            className="w-full bg-slate-800 hover:bg-slate-700 text-white py-2.5 rounded-xl font-bold transition"
          >
            共有URLを生成する
          </button>

          {generatedShareUrl && (
            <div className="space-y-2 pt-2 border-t border-stone-100">
              <div className="text-[11px] font-bold text-emerald-700">共有URLが完成しました</div>
              <input
                type="text"
                readOnly
                value={generatedShareUrl}
                className="w-full p-2 border border-stone-200 rounded-xl bg-stone-50 text-[10px] font-mono text-slate-600"
              />
              <button
                type="button"
                onClick={copyShareUrl}
                className="w-full bg-emerald-800 hover:bg-emerald-700 text-white py-2.5 rounded-xl font-bold transition"
              >
                URLをコピーして送る
              </button>
            </div>
          )}

          <div className="pt-3 border-t border-stone-200 space-y-2">
            <div className="font-bold text-slate-800">受け取った共有リンクを取り込む</div>
            <div className="text-[10px] text-slate-500">
              LINEなどで届いたリンクをコピーして、ここに貼り付けてください。ホーム画面のアプリにはリンクから直接入れないため、この方法を使います。
            </div>
            {pasteError && (
              <div className="text-[10px] text-rose-700 bg-rose-50 p-2 rounded-lg border border-rose-200/70">{pasteError}</div>
            )}
            <textarea
              value={receivedText}
              onChange={e => setReceivedText(e.target.value)}
              placeholder="ここに共有リンクを貼り付け"
              rows={2}
              className="w-full p-2 border border-stone-200 rounded-xl bg-stone-50 text-[10px] font-mono text-slate-600"
            />
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={pasteFromClipboard}
                disabled={isReading}
                className="bg-stone-100 hover:bg-stone-200 text-slate-700 py-2.5 rounded-xl font-bold transition"
              >
                コピーしたリンクを貼り付け
              </button>
              <button
                type="button"
                onClick={() => loadReceived(receivedText)}
                disabled={isReading || !receivedText.trim()}
                className={`py-2.5 rounded-xl font-bold text-white transition ${receivedText.trim() ? 'bg-emerald-800 hover:bg-emerald-700' : 'bg-stone-300'}`}
              >
                読み込む
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
