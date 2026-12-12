function WeekView({
  changeSelectedDay,
  getDateCycleStatus,
  getEventsForDate,
  setSelectedDate,
  setViewMode,
  slideAnimClass,
  slideKey,
  todayStr,
  weekDaysList,
}) {
  return (
    <div key={slideKey} className={`space-y-2.5 ${slideAnimClass}`}>
      <div className="bg-white p-3.5 rounded-2xl shadow-sm border border-stone-200/80 flex items-center justify-between">
        <button
          onClick={() => changeSelectedDay(-7)}
          className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-xs font-bold text-slate-700"
        >
          ‹ 前週
        </button>
        <div className="text-center">
          <div className="text-xs font-bold text-slate-800">
            {weekDaysList[0].slice(5).replace('-', '/')} 〜 {weekDaysList[6].slice(5).replace('-', '/')}
          </div>
          <div className="text-[10px] text-slate-400">左右スワイプで週移動</div>
        </div>
        <button
          onClick={() => changeSelectedDay(7)}
          className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-xs font-bold text-slate-700"
        >
          翌週 ›
        </button>
      </div>

      <div className="space-y-2">
        {weekDaysList.map((dStr, idx) => {
          const evs = getEventsForDate(dStr);
          const isToday = dStr === todayStr;
          const dayExpense = evs.filter(e => e.isExpense).reduce((s, e) => s + (Number(e.amount) || 0), 0);
          const dayIncome = evs.filter(e => !e.isExpense).reduce((s, e) => s + (Number(e.amount) || 0), 0);
          const cycleStatus = getDateCycleStatus(dStr);

          return (
            <div
              key={dStr}
              onClick={() => {
                setSelectedDate(dStr);
                setViewMode('day');
              }}
              className={`p-3 rounded-2xl border shadow-sm cursor-pointer transition ${
                isToday
                  ? 'bg-amber-50/60 border-amber-300'
                  : 'bg-white border-stone-200/80 hover:bg-stone-50'
              }`}
            >
              <div className="flex items-center justify-between border-b border-stone-100 pb-1.5 mb-2">
                <div className="flex items-center space-x-2">
                  <span className={`text-xs font-bold ${
                    idx === 0 ? 'text-rose-500' : idx === 6 ? 'text-sky-600' : 'text-slate-800'
                  }`}>
                    {dStr.slice(5).replace('-', '/')} ({WEEKDAY_LABELS[idx]})
                  </span>
                  {isToday && (
                    <span className="text-[9px] bg-slate-800 text-white px-1.5 py-0.5 rounded font-bold">TODAY</span>
                  )}
                  {cycleStatus && (
                    <span className="text-[9px] bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded font-bold">
                      {cycleStatus.type === 'actual' ? '🌸記録' : '🌸予測'}
                    </span>
                  )}
                </div>
                <div className="flex items-center space-x-2 text-[11px] font-bold">
                  {dayIncome > 0 && <span className="text-emerald-700">+{dayIncome.toLocaleString()}円</span>}
                  {dayExpense > 0 && <span className="text-rose-600">-{dayExpense.toLocaleString()}円</span>}
                </div>
              </div>

              {evs.length === 0 ? (
                <div className="text-[11px] text-slate-400">予定なし</div>
              ) : (
                <div className="space-y-1">
                  {evs.map(ev => (
                    <div key={ev.id} className="flex items-center justify-between text-xs">
                      <div className="flex items-center space-x-2 truncate">
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: ev.color }} />
                        <span className="text-[10px] text-slate-400 shrink-0">
                          {ev.isAllDay ? '終日' : ev.startTime}
                        </span>
                        <span className={`font-bold truncate ${isEffectivelyDone(ev) && !ev.isAutoPayday ? 'line-through text-slate-400' : 'text-slate-700'}`}>
                          {ev.title}
                        </span>
                      </div>
                      {ev.amount > 0 && (
                        <span className={`text-[11px] font-bold shrink-0 ml-2 ${ev.isExpense ? 'text-rose-600' : 'text-emerald-700'}`}>
                          {ev.isExpense ? '-' : '+'}{Number(ev.amount).toLocaleString()}円
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
