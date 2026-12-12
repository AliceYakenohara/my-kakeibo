function NavBar({
  setViewMode,
  viewMode,
}) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/95 backdrop-blur border-t border-stone-200 grid grid-cols-6 z-10 text-[10px]">
      <button onClick={() => setViewMode('month')} className={`py-2.5 flex flex-col items-center transition ${viewMode === 'month' ? 'text-slate-900 font-bold' : 'text-slate-400'}`}>
        <span className="text-base mb-0.5">📅</span>月表示
      </button>
      <button onClick={() => setViewMode('week')} className={`py-2.5 flex flex-col items-center transition ${viewMode === 'week' ? 'text-slate-900 font-bold' : 'text-slate-400'}`}>
        <span className="text-base mb-0.5">🗓️</span>週表示
      </button>
      <button onClick={() => setViewMode('day')} className={`py-2.5 flex flex-col items-center transition ${viewMode === 'day' ? 'text-slate-900 font-bold' : 'text-slate-400'}`}>
        <span className="text-base mb-0.5">⏰</span>日詳細
      </button>
      <button onClick={() => setViewMode('finance')} className={`py-2.5 flex flex-col items-center transition ${viewMode === 'finance' ? 'text-slate-900 font-bold' : 'text-slate-400'}`}>
        <span className="text-base mb-0.5">💰</span>収支
      </button>
      <button onClick={() => setViewMode('search')} className={`py-2.5 flex flex-col items-center transition ${viewMode === 'search' ? 'text-slate-900 font-bold' : 'text-slate-400'}`}>
        <span className="text-base mb-0.5">🔍</span>検索
      </button>
      <button onClick={() => setViewMode('settings')} className={`py-2.5 flex flex-col items-center transition ${viewMode === 'settings' ? 'text-slate-900 font-bold' : 'text-slate-400'}`}>
        <span className="text-base mb-0.5">⚙️</span>設定
      </button>
    </nav>
  );
}
