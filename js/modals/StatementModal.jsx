function StatementModal({
  duplicateCountInModal,
  handleAnalyzeStatement,
  handleCommitStatements,
  parsedStatements,
  setIsStatementModalOpen,
  setParsedStatements,
  setStatementMethodLabel,
  setStatementRawText,
  statementMethodLabel,
  statementRawText,
}) {
  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center">
      <div className="bg-white w-full max-w-md rounded-t-2xl sm:rounded-2xl p-5 space-y-4 max-h-[90vh] flex flex-col shadow-2xl">
        <div className="flex justify-between items-center border-b border-stone-100 pb-2.5">
          <h3 className="font-bold text-slate-800">明細・利用通知メールの自動解析取込</h3>
          <button onClick={() => setIsStatementModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-lg">✕</button>
        </div>

        <div className="overflow-y-auto flex-1 space-y-3.5 text-xs pr-1">
          <div className="bg-stone-50 p-3 rounded-xl border border-stone-200/80 space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-bold text-slate-700">決済手段タグ（任意）</label>
              <div className="flex space-x-1">
                {['クレカ', 'Suica', 'PayPay', 'デビット'].map(tag => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setStatementMethodLabel(tag)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                      statementMethodLabel === tag ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-stone-200'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
            <input
              type="text"
              value={statementMethodLabel}
              onChange={e => setStatementMethodLabel(e.target.value)}
              placeholder="例：楽天カード、モバイルSuica（空欄でタグなし）"
              className="w-full p-2 border border-stone-200 rounded-lg bg-white text-xs"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              利用通知メール文面 または CSV明細を貼り付け
            </label>
            <textarea
              value={statementRawText}
              onChange={e => setStatementRawText(e.target.value)}
              placeholder={"【対応フォーマット例】\n・カード利用速報メールの本文をそのままコピペ\n・CSV明細のコピペ：\n2026/11/10,Amazon.co.jp,3480\n2026/11/12,JR東日本,420"}
              className="w-full p-2.5 border border-stone-200 rounded-xl h-28 text-xs bg-stone-50 focus:bg-white"
            />
            <button
              type="button"
              onClick={handleAnalyzeStatement}
              className="w-full mt-2 bg-slate-800 hover:bg-slate-700 text-white py-2.5 rounded-xl font-bold transition"
            >
              テキストから日付・店名・金額を抽出（重複チェック付）
            </button>
          </div>

          {parsedStatements.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-stone-100">
              <div className="flex justify-between items-center">
                <span className="font-bold text-emerald-800">
                  抽出結果（{parsedStatements.filter(i => i.selected).length}件選択中）
                </span>
                {duplicateCountInModal > 0 && (
                  <span className="bg-amber-100 text-amber-900 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    重複候補 {duplicateCountInModal}件を自動除外中
                  </span>
                )}
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {parsedStatements.map((item, idx) => (
                  <div
                    key={item.id}
                    className={`p-2.5 rounded-xl border space-y-1.5 ${
                      item.isDuplicate ? 'bg-amber-50/70 border-amber-300' : 'bg-stone-50 border-stone-200/80'
                    }`}
                  >
                    {item.isDuplicate && (
                      <div className="text-[10px] font-bold text-amber-800 flex items-center justify-between">
                        <span>⚠️ {item.duplicateReason}</span>
                        <span>二重計上防止のため初期OFF</span>
                      </div>
                    )}
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={item.selected}
                        onChange={e => {
                          const next = [...parsedStatements];
                          next[idx].selected = e.target.checked;
                          setParsedStatements(next);
                        }}
                        className="w-4 h-4 accent-slate-800"
                      />
                      <input
                        type="date"
                        value={item.date}
                        onChange={e => {
                          const next = [...parsedStatements];
                          next[idx].date = e.target.value;
                          setParsedStatements(next);
                        }}
                        className="p-1 border border-stone-200 rounded bg-white text-[11px]"
                      />
                      <input
                        type="number"
                        value={item.amount}
                        onChange={e => {
                          const next = [...parsedStatements];
                          next[idx].amount = Number(e.target.value);
                          setParsedStatements(next);
                        }}
                        className="w-24 p-1 border border-stone-200 rounded bg-white text-[11px] font-bold text-rose-600 text-right"
                      />
                      <span className="text-[11px] font-bold">円</span>
                    </div>
                    <input
                      type="text"
                      value={item.title}
                      onChange={e => {
                        const next = [...parsedStatements];
                        next[idx].title = e.target.value;
                        setParsedStatements(next);
                      }}
                      className="w-full p-1.5 border border-stone-200 rounded bg-white text-xs font-bold"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="pt-2 border-t border-stone-100 flex space-x-2">
          <button
            type="button"
            onClick={() => setIsStatementModalOpen(false)}
            className="px-4 py-2.5 bg-stone-100 text-slate-700 rounded-xl font-bold text-xs"
          >
            閉じる
          </button>
          <button
            type="button"
            onClick={handleCommitStatements}
            disabled={parsedStatements.filter(i => i.selected).length === 0}
            className={`flex-1 py-2.5 rounded-xl font-bold text-xs text-white transition ${
              parsedStatements.filter(i => i.selected).length === 0 ? 'bg-stone-300' : 'bg-emerald-800 hover:bg-emerald-700'
            }`}
          >
            選択した明細を支出として一括登録
          </button>
        </div>
      </div>
    </div>
  );
}
