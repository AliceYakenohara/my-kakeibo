function MonthView({
  calendarDays,
  darkMode,
  getDateCycleStatus,
  getEventsForDate,
  selectedDate,
  setSelectedDate,
  setViewMode,
  slideAnimClass,
  slideKey,
  todayStr,
}) {
  return (
    <div key={slideKey} className={`space-y-3 ${slideAnimClass}`}>
      <div className="bg-white rounded-2xl shadow-sm border border-stone-200/80 overflow-hidden">
        <div className="flex items-center justify-between px-3 py-1.5 bg-stone-50/70 border-b border-stone-100 text-[10px] text-slate-400">
          <span>‹ 前月へスワイプ</span>
          <span className="font-bold text-slate-500">左右スワイプで月切替</span>
          <span>次月へスワイプ ›</span>
        </div>

        <div className="grid grid-cols-7 text-center text-[11px] font-bold py-2 border-b border-stone-100 bg-stone-50/40">
          <div className="text-rose-500">日</div>
          <div className="text-slate-600">月</div>
          <div className="text-slate-600">火</div>
          <div className="text-slate-600">水</div>
          <div className="text-slate-600">木</div>
          <div className="text-slate-600">金</div>
          <div className="text-sky-600">土</div>
        </div>

        <div className="grid grid-cols-7">
          {calendarDays.map((dateStr, idx) => {
            if (!dateStr) {
              return <div key={`empty_${idx}`} className="min-h-[78px] border-b border-r border-stone-100 bg-stone-50/30" />;
            }
            const dayNum = Number(dateStr.split('-')[2]);
            const isToday = dateStr === todayStr;
            const isSelected = dateStr === selectedDate;
            const cellEvents = getEventsForDate(dateStr);
            const cycleStatus = getDateCycleStatus(dateStr);

            let cellBg = darkMode ? 'bg-slate-800' : 'bg-white';
            if (cycleStatus?.type === 'actual') cellBg = darkMode ? 'bg-rose-950/40' : 'bg-rose-50/70';
            else if (cycleStatus?.type === 'predicted') cellBg = darkMode ? 'bg-pink-950/25' : 'bg-pink-50/40';
            if (isSelected) cellBg = darkMode ? 'bg-amber-950/40' : 'bg-amber-50/70';

            return (
              <div
                key={dateStr}
                onClick={() => {
                  setSelectedDate(dateStr);
                  setViewMode('day');
                }}
                className={`min-h-[78px] p-1 border-b border-r border-stone-100 cursor-pointer transition flex flex-col justify-between ${cellBg}`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[11px] font-bold w-5 h-5 flex items-center justify-center rounded-full ${
                        isToday
                          ? 'bg-slate-800 text-white'
                          : idx % 7 === 0
                          ? 'text-rose-500'
                          : idx % 7 === 6
                          ? 'text-sky-600'
                          : 'text-slate-700'
                      }`}
                    >
                      {dayNum}
                    </span>
                    {cycleStatus && (
                      <span
                        className={`text-[8px] font-bold px-1 rounded ${
                          cycleStatus.type === 'actual'
                            ? 'bg-rose-500 text-white'
                            : 'border border-dashed border-rose-400 text-rose-600'
                        }`}
                      >
                        {cycleStatus.type === 'actual' ? (cycleStatus.isStart ? '開始' : '🌸') : '予測'}
                      </span>
                    )}
                  </div>

                  <div className="mt-1 space-y-0.5">
                    {cellEvents.slice(0, 2).map(ev => (
                      <div
                        key={ev.id}
                        className="text-[9px] leading-tight px-1 py-0.5 rounded truncate font-bold text-white"
                        style={
                          ev.isSharedSchedule
                            ? { backgroundColor: SHARED_EVENT_COLOR, border: '1px dashed rgba(255,255,255,0.9)' }
                            : { backgroundColor: ev.color }
                        }
                      >
                        {ev.isSharedSchedule ? `👥${ev.title}` : ev.isPinned ? `📌${ev.title}` : ev.title}
                      </div>
                    ))}
                    {cellEvents.length > 2 && (
                      <div className="text-[9px] text-slate-400 font-bold pl-0.5">
                        +{cellEvents.length - 2}件
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        {calendarDays.some(d => d && getEventsForDate(d).some(ev => ev.isSharedSchedule)) && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 border-t border-stone-100 text-[10px] text-slate-500">
            <span
              className="inline-block w-3 h-3 rounded shrink-0"
              style={{ backgroundColor: SHARED_EVENT_COLOR, border: '1px dashed rgba(255,255,255,0.9)' }}
            />
            <span>紫＋👥 は相手から共有された予定（読み取り専用）</span>
          </div>
        )}
      </div>
    </div>
  );
}
