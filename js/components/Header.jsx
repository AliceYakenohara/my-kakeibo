function Header({
  accountStats,
  changeMonth,
  darkMode,
  isNearBudget,
  isOverBudget,
  isViewingShared,
  jumpToBudgetSettings,
  month,
  monthlyStats,
  setCurrentDate,
  setDarkMode,
  setGeneratedShareUrl,
  setIsImportModalOpen,
  setIsShareModalOpen,
  setIsViewingShared,
  setSelectedDate,
  setSharedEvents,
  setViewMode,
  sharedEvents,
  todayStr,
  usableRemainingThisMonth,
  year,
}) {
  return (
    <>
      {isViewingShared && sharedEvents && (
        <div className="bg-emerald-800 text-white px-4 py-2.5 text-xs flex items-center justify-between">
          <span className="font-bold">共有カレンダー閲覧中（{sharedEvents.length}件）</span>
          <div className="space-x-1.5">
            <button
              onClick={() => setIsImportModalOpen(true)}
              className="bg-white text-emerald-900 px-2.5 py-1 rounded-lg font-bold"
            >
              取り込む
            </button>
            <button
              onClick={() => {
                setIsViewingShared(false);
                setSharedEvents(null);
                window.history.replaceState({}, '', window.location.pathname);
              }}
              className="bg-emerald-950/60 px-2 py-1 rounded-lg"
            >
              閉じる
            </button>
          </div>
        </div>
      )}

      <header className="bg-white border-b border-stone-200/80 px-4 pt-3.5 pb-3 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1.5">
            <button
              onClick={() => changeMonth(-1)}
              className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-slate-600 font-bold"
            >
              ‹
            </button>
            <h1 className="text-base font-bold text-slate-800 px-1">
              {year}年 {month}月
            </h1>
            <button
              onClick={() => changeMonth(1)}
              className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-slate-600 font-bold"
            >
              ›
            </button>
            <button
              onClick={() => {
                setCurrentDate(new Date());
                setSelectedDate(todayStr);
              }}
              className="text-[11px] bg-stone-100 hover:bg-stone-200 text-slate-700 px-2.5 py-1 rounded-lg font-bold ml-1"
            >
              今日
            </button>
          </div>

          <div className="flex items-center space-x-1.5">
            <button
              onClick={() => setDarkMode(!darkMode)}
              title={darkMode ? 'ライトモードへ' : 'ダークモードへ'}
              className="w-8 h-8 rounded-xl bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-sm transition"
            >
              {darkMode ? '☀️' : '🌙'}
            </button>
            {!isViewingShared && (
              <button
                onClick={() => { setGeneratedShareUrl(''); setIsShareModalOpen(true); }}
                className="text-[11px] bg-slate-800 hover:bg-slate-700 text-white px-3 py-1.5 rounded-xl font-bold transition"
              >
                共有URL
              </button>
            )}
          </div>
        </div>

        {!isViewingShared && (
          <div className="grid grid-cols-3 gap-2 mt-3 text-center">
            <div
              onClick={() => setViewMode('finance')}
              className="bg-stone-50 hover:bg-stone-100 border border-stone-200/80 rounded-xl p-2 cursor-pointer transition"
            >
              <div className="text-[10px] text-slate-500 font-bold">口座内金額</div>
              <div className={`text-xs font-bold mt-0.5 ${accountStats.currentAccountBalance >= 0 ? 'text-slate-800' : 'text-rose-600'}`}>
                {accountStats.currentAccountBalance.toLocaleString()}円
              </div>
            </div>

            <div
              onClick={jumpToBudgetSettings}
              title="タップで予算上限を設定"
              className={`rounded-xl p-2 border cursor-pointer transition active:scale-95 ${
                isOverBudget
                  ? 'bg-rose-50 border-rose-300'
                  : isNearBudget
                  ? 'bg-amber-50 border-amber-300'
                  : 'bg-slate-800 border-slate-800 text-white'
              }`}
            >
              <div className={`text-[10px] font-bold flex items-center justify-center gap-0.5 ${
                isOverBudget ? 'text-rose-700' : isNearBudget ? 'text-amber-800' : 'text-slate-300'
              }`}>
                <span>今月使える金額</span>
                <span className="text-[9px]">⚙</span>
              </div>
              <div className={`text-xs font-bold mt-0.5 ${
                isOverBudget ? 'text-rose-700' : isNearBudget ? 'text-amber-900' : 'text-white'
              }`}>
                {usableRemainingThisMonth.toLocaleString()}円
              </div>
            </div>

            <div
              onClick={() => setViewMode('finance')}
              className="bg-emerald-50/70 hover:bg-emerald-100/70 border border-emerald-200/80 rounded-xl p-2 cursor-pointer transition"
            >
              <div className="text-[10px] text-emerald-800 font-bold">今月稼いだ金額</div>
              <div className="text-xs font-bold text-emerald-700 mt-0.5">
                +{monthlyStats.earnedThisMonth.toLocaleString()}円
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
