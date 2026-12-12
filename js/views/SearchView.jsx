function SearchView({
  searchQuery,
  searchResults,
  setCurrentDate,
  setSearchQuery,
  setSelectedDate,
  setViewMode,
}) {
  return (
    <div className="space-y-3">
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-200/80 space-y-2">
        <h2 className="text-sm font-bold text-slate-800">全期間の予定・メモ検索</h2>
        <input
          type="text"
          placeholder="キーワードを入力（例：給料日、クレカ、Suica、ランチ）"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="w-full p-2.5 border border-stone-200 rounded-xl text-xs bg-stone-50 focus:bg-white focus:outline-none focus:border-slate-500"
          autoFocus
        />
      </div>

      <div className="space-y-2">
        {searchQuery.trim() === '' ? (
          <div className="text-center py-10 text-xs text-slate-400">
            タイトル・給料日・共有ラベル・メモ・内訳から検索できます
          </div>
        ) : searchResults.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-2xl border border-stone-200/80 text-xs text-slate-400">
            一致する予定が見つかりませんでした
          </div>
        ) : (
          searchResults.map(ev => (
            <div
              key={ev.id}
              onClick={() => {
                setSelectedDate(ev.date);
                const [y, m] = ev.date.split('-').map(Number);
                setCurrentDate(new Date(y, m - 1, 1));
                setViewMode('day');
              }}
              className="bg-white p-3.5 rounded-2xl shadow-sm border border-stone-200/80 border-l-4 flex justify-between items-center cursor-pointer hover:bg-stone-50 transition"
              style={{ borderLeftColor: ev.color }}
            >
              <div>
                <div className="text-[11px] text-slate-400 font-bold">{ev.date}</div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  {ev.isPinned && <span className="text-[10px]">📌</span>}
                  {ev.isSharedImport && (
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded text-white" style={{ backgroundColor: ev.color }}>
                      {ev.sharedBadge || '共有'}
                    </span>
                  )}
                  <span className="text-sm font-bold text-slate-800">{ev.title}</span>
                </div>
                {ev.memo && <div className="text-xs text-slate-500 truncate max-w-[200px] mt-0.5">{ev.memo}</div>}
              </div>
              <div className="text-right">
                {ev.amount > 0 && (
                  <div className={`text-sm font-bold ${ev.isExpense ? 'text-rose-600' : 'text-emerald-700'}`}>
                    {ev.isExpense ? '-' : '+'}{Number(ev.amount).toLocaleString()}円
                  </div>
                )}
                <div className="text-[10px] text-slate-500 mt-1">詳細へ ▶</div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
