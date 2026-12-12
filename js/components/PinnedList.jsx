function PinnedList({
  darkMode,
  isViewingShared,
  pinnedEventsList,
  setCurrentDate,
  setSelectedDate,
  setViewMode,
  toggleComplete,
  togglePinEvent,
  viewMode,
}) {
  return (
    <>
      {!isViewingShared && pinnedEventsList.length > 0 && (viewMode === 'month' || viewMode === 'week' || viewMode === 'day') && (
        <div className="px-3.5 pt-3">
          <div className={`p-3 rounded-2xl border space-y-2 ${
            darkMode ? 'bg-amber-950/30 border-amber-800/60' : 'bg-amber-50/90 border-amber-200/90'
          }`}>
            <div className="flex items-center justify-between">
              <span className={`text-[11px] font-bold flex items-center gap-1 ${darkMode ? 'text-amber-300' : 'text-amber-900'}`}>
                📌 ピン止め中の予定・TODO（{pinnedEventsList.length}件）
              </span>
              <span className="text-[10px] text-slate-400">チェックで完了</span>
            </div>
            <div className="space-y-1.5 max-h-32 overflow-y-auto no-scrollbar">
              {pinnedEventsList.map(ev => (
                <div
                  key={ev.id}
                  className={`flex items-center justify-between px-2.5 py-1.5 rounded-xl border text-xs ${
                    darkMode ? 'bg-slate-900/90 border-slate-700' : 'bg-white border-amber-200/70'
                  } ${isEffectivelyDone(ev) ? 'opacity-55' : ''}`}
                >
                  <div className="flex items-center space-x-2 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => toggleComplete(ev.id)}
                      className="text-base text-slate-400 hover:text-emerald-600 shrink-0"
                    >
                      {isEffectivelyDone(ev) ? '☑' : '☐'}
                    </button>
                    <div
                      onClick={() => {
                        setSelectedDate(ev.date);
                        const [y, m] = ev.date.split('-').map(Number);
                        setCurrentDate(new Date(y, m - 1, 1));
                        setViewMode('day');
                      }}
                      className="truncate cursor-pointer flex items-center gap-1.5"
                    >
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded text-white shrink-0" style={{ backgroundColor: ev.color }}>
                        {ev.date.slice(5)}
                      </span>
                      <span className={`font-bold truncate ${isEffectivelyDone(ev) ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                        {ev.title}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => togglePinEvent(ev.id)}
                    className="text-[10px] text-amber-600 hover:text-slate-500 font-bold ml-2 shrink-0"
                  >
                    解除
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
