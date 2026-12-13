function ImportModal({
  executeCustomImport,
  importBadgeLabel,
  importCustomColor,
  importIncludeMoney,
  selectedImportIds,
  setImportBadgeLabel,
  setImportCustomColor,
  setImportIncludeMoney,
  setIsImportModalOpen,
  sharedEvents,
  toggleImportSelection,
  toggleSelectAllImport,
}) {
  const showAppHint = !isStandaloneApp();

  // ホーム画面のアプリへ渡せるよう、表示中の予定から共有リンクを作り直してコピーする
  const copyLinkForApp = async () => {
    try {
      const encoded = await encodeSharePayload(sharedEvents);
      const url = `${window.location.origin}${window.location.pathname}#s=${encoded}`;
      await navigator.clipboard.writeText(url);
      alert('リンクをコピーしました。ホーム画面のアプリを開き、右上の「共有URL」→「受け取った共有リンクを取り込む」に貼り付けてください。');
    } catch (e) {
      alert('コピーできませんでした。届いたリンクを長押ししてコピーし、アプリに貼り付けてください。');
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center">
      <div className="bg-white w-full max-w-md rounded-t-2xl sm:rounded-2xl p-5 space-y-4 max-h-[90vh] flex flex-col shadow-2xl">
        <div className="flex justify-between items-center border-b border-stone-100 pb-2.5">
          <h3 className="font-bold text-slate-800">共有予定の取り込み設定</h3>
          <button onClick={() => setIsImportModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-lg">✕</button>
        </div>

        <div className="overflow-y-auto flex-1 space-y-4 text-xs pr-1">
          {showAppHint && (
            <div className="bg-amber-50 border border-amber-200 text-amber-900 p-3 rounded-2xl space-y-2">
              <div className="text-[11px]">
                ホーム画面に追加したアプリを使っている場合、ここで取り込んでもアプリ側には入りません（保存場所が別のため）。アプリに入れるときは、リンクをコピーしてアプリで貼り付けてください。
              </div>
              <button
                type="button"
                onClick={copyLinkForApp}
                className="w-full bg-amber-600 hover:bg-amber-700 text-white py-2 rounded-xl font-bold transition"
              >
                アプリ用にリンクをコピー
              </button>
            </div>
          )}
          <div className="bg-stone-50 border border-stone-200/80 p-3.5 rounded-2xl space-y-3">
            <div className="font-bold text-slate-800">1. カレンダーでの表示スタイル</div>

            <div>
              <label className="block text-[11px] text-slate-500 mb-1.5">識別カラー（自分の予定と区別する色）</label>
              <div className="flex flex-wrap gap-1.5 items-center">
                {IMPORT_COLOR_PRESETS.map(p => (
                  <button
                    key={p.color}
                    type="button"
                    onClick={() => setImportCustomColor(p.color)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center space-x-1 border transition ${
                      importCustomColor === p.color ? 'ring-2 ring-offset-1 ring-slate-700 border-transparent' : 'border-stone-200 bg-white text-slate-700'
                    }`}
                    style={p.color !== 'ORIGINAL' && importCustomColor === p.color ? { backgroundColor: p.color, color: '#FFF' } : {}}
                  >
                    {p.color !== 'ORIGINAL' && (
                      <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: p.color }} />
                    )}
                    <span>{p.name}</span>
                  </button>
                ))}
                <label className="flex items-center space-x-1 text-[10px] text-slate-600 bg-white px-2.5 py-1 rounded-lg border border-stone-200 cursor-pointer">
                  <span>自由色</span>
                  <input
                    type="color"
                    value={importCustomColor === 'ORIGINAL' ? '#3E7B67' : importCustomColor}
                    onChange={e => setImportCustomColor(e.target.value)}
                    className="w-4 h-4 p-0 border-0"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 items-center">
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">識別バッジ名（例: 友人A、彼女）</label>
                <input
                  type="text"
                  value={importBadgeLabel}
                  onChange={e => setImportBadgeLabel(e.target.value)}
                  placeholder="共有"
                  className="w-full p-2 border border-stone-200 rounded-xl bg-white font-bold text-slate-800"
                />
              </div>
              <div className="pt-4">
                <label className="flex items-center space-x-1.5 cursor-pointer text-slate-700">
                  <input
                    type="checkbox"
                    className="accent-slate-700"
                    checked={importIncludeMoney}
                    onChange={e => setImportIncludeMoney(e.target.checked)}
                  />
                  <span className="text-[11px]">金額も家計簿に合算</span>
                </label>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-bold text-slate-800">
                2. 取り込む予定を選択（{selectedImportIds.length} / {sharedEvents.length}件）
              </span>
              <button
                type="button"
                onClick={toggleSelectAllImport}
                className="text-[11px] bg-stone-100 hover:bg-stone-200 text-slate-700 px-2.5 py-1 rounded-lg font-bold transition"
              >
                {selectedImportIds.length === sharedEvents.length ? 'すべて解除' : 'すべて選択'}
              </button>
            </div>

            <div className="divide-y divide-stone-100 border border-stone-200 rounded-2xl max-h-48 overflow-y-auto bg-stone-50/40">
              {sharedEvents.map(ev => {
                const checked = selectedImportIds.includes(ev.id);
                return (
                  <label
                    key={ev.id}
                    className={`flex items-center justify-between p-2.5 cursor-pointer transition ${checked ? 'bg-slate-100/80' : 'hover:bg-white'}`}
                  >
                    <div className="flex items-center space-x-2.5">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleImportSelection(ev.id)}
                        className="w-4 h-4 accent-slate-800"
                      />
                      <div>
                        <div className="font-bold text-slate-800">{ev.title}</div>
                        <div className="text-[10px] text-slate-500">
                          {ev.date}{ev.endDate && ev.endDate > ev.date ? ` 〜 ${ev.endDate}` : ''} / {ev.isAllDay ? '終日' : `${ev.startTime}-${ev.endTime}`}
                        </div>
                      </div>
                    </div>
                    {ev.amount > 0 && (
                      <span className="text-[11px] font-bold text-slate-500">
                        {Number(ev.amount).toLocaleString()}円
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        <div className="pt-2 border-t border-stone-100 flex space-x-2">
          <button
            type="button"
            onClick={() => setIsImportModalOpen(false)}
            className="px-4 py-2.5 bg-stone-100 text-slate-700 rounded-xl font-bold text-xs"
          >
            キャンセル
          </button>
          <button
            type="button"
            onClick={executeCustomImport}
            disabled={selectedImportIds.length === 0}
            className={`flex-1 py-2.5 rounded-xl font-bold text-xs text-white transition ${
              selectedImportIds.length === 0 ? 'bg-stone-300' : 'bg-emerald-800 hover:bg-emerald-700'
            }`}
          >
            選択した {selectedImportIds.length} 件を取り込む
          </button>
        </div>
      </div>
    </div>
  );
}
