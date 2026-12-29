function DayView({
  changeSelectedDay,
  cycleAnalysis,
  cycleConfig,
  todayStr,
  cycleNoteInput,
  darkMode,
  dayEvents,
  downloadICS,
  getWithdrawDateOf,
  getDateCycleStatus,
  handleQuickShiftRegister,
  handleSaveCycleNote,
  handleSetCycleEndOnSelectedDate,
  handleStartCycleOnSelectedDate,
  isViewingShared,
  openEditModal,
  removeShiftHistoryPattern,
  requestDeleteEvent,
  selectedDate,
  selectedDayCycleLog,
  setCycleNoteInput,
  setReconcileTarget,
  shiftHistoryPatterns,
  slideAnimClass,
  slideKey,
  toggleComplete,
  togglePinEvent,
  togglePinShiftHistory,
}) {
  return (
    <div key={slideKey} className={`space-y-3 ${slideAnimClass}`}>
      <div className="bg-white p-3.5 rounded-2xl shadow-sm border border-stone-200/80 flex items-center justify-between">
        <button
          onClick={() => changeSelectedDay(-1)}
          className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-xs font-bold text-slate-700"
        >
          ‹ 前日
        </button>
        <div className="text-center">
          <div className="text-sm font-bold text-slate-800">
            {selectedDate.replace(/-/g, '/')}
          </div>
          <div className="text-[10px] text-slate-400">左右スワイプで日付移動</div>
        </div>
        <button
          onClick={() => changeSelectedDay(1)}
          className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-xs font-bold text-slate-700"
        >
          翌日 ›
        </button>
      </div>

      {!isViewingShared && shiftHistoryPatterns.length > 0 && (
        <div
          onTouchStart={(e) => e.stopPropagation()}
          onTouchEnd={(e) => e.stopPropagation()}
          className={`no-swipe-nav p-3 rounded-2xl border space-y-2 ${
            darkMode ? 'bg-emerald-950/30 border-emerald-800/60' : 'bg-emerald-50/70 border-emerald-200/80'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-xs font-bold ${darkMode ? 'text-emerald-300' : 'text-emerald-900'}`}>
              💼 履歴から1タップでシフト追加
            </span>
            <span className={`text-[10px] ${darkMode ? 'text-emerald-400' : 'text-emerald-700'}`}>
              横スクロール可 / 📌で先頭固定
            </span>
          </div>
          <div className="flex space-x-2.5 overflow-x-auto pb-1.5 pt-0.5">
            {shiftHistoryPatterns.map(pat => (
              <div
                key={pat.key}
                onClick={() => handleQuickShiftRegister(pat, selectedDate)}
                className={`min-w-[156px] max-w-[172px] shrink-0 p-2.5 rounded-xl border cursor-pointer transition active:scale-95 flex flex-col justify-between space-y-1.5 ${
                  pat.isPinned
                    ? darkMode
                      ? 'bg-amber-950/40 border-amber-500/80 shadow-sm'
                      : 'bg-amber-50/90 border-amber-400 shadow-sm'
                    : darkMode
                    ? 'bg-slate-900 border-emerald-800/70 hover:bg-slate-800'
                    : 'bg-white border-emerald-200 hover:bg-emerald-100/60 shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-center space-x-1.5 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: pat.color }} />
                    <span className={`text-[11px] font-bold truncate ${darkMode ? 'text-slate-100' : 'text-slate-800'}`}>
                      {pat.jobName}
                    </span>
                  </div>
                  <div className="flex items-center space-x-1 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => togglePinShiftHistory(e, pat.key)}
                      title={pat.isPinned ? '固定を解除' : '先頭に固定'}
                      className={`text-[10px] px-1.5 py-0.5 rounded font-bold transition ${
                        pat.isPinned
                          ? 'bg-amber-500 text-white'
                          : 'bg-stone-100 text-slate-400 grayscale opacity-60 hover:opacity-100'
                      }`}
                    >
                      📌{pat.isPinned ? '固定' : ''}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => removeShiftHistoryPattern(e, pat.key)}
                      title="履歴から削除"
                      className="text-[11px] text-slate-400 hover:text-rose-500 px-1 py-0.5"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                <div className={`text-xs font-bold tracking-tight ${darkMode ? 'text-emerald-300' : 'text-emerald-800'}`}>
                  {pat.startTime} 〜 {pat.endTime}
                </div>

                <div className="flex items-center justify-between text-[10px] pt-0.5 border-t border-stone-100">
                  <span className="text-slate-400">＋タップで追加</span>
                  <span className={`font-bold ${darkMode ? 'text-emerald-400' : 'text-emerald-700'}`}>
                    +{Number(pat.pay).toLocaleString()}円
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {cycleConfig.enabled && !isViewingShared && (
        <div className="bg-rose-50/80 border border-rose-200/90 p-3.5 rounded-2xl space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-rose-900">🌸 生理周期ログ・体調メモ（端末内限定）</span>
            {getDateCycleStatus(selectedDate)?.type === 'predicted' && (
              <span className="bg-white text-rose-700 border border-rose-300 text-[10px] font-bold px-2 py-0.5 rounded-full">
                次回予測期間内
              </span>
            )}
          </div>

          <CyclePrediction cycleAnalysis={cycleAnalysis} todayStr={todayStr} compact />

          {selectedDayCycleLog ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] text-rose-800">
                <span>開始日: <b>{selectedDayCycleLog.startDate}</b> 〜 終了日: <b>{selectedDayCycleLog.endDate || '未設定'}</b></span>
                <button
                  type="button"
                  onClick={handleSetCycleEndOnSelectedDate}
                  className="bg-rose-600 text-white px-2.5 py-1 rounded-lg text-[10px] font-bold"
                >
                  この日を終了日にする
                </button>
              </div>
              <div className="flex space-x-1.5">
                <input
                  type="text"
                  placeholder="体調メモ（例：腹痛あり、薬服用、眠気）"
                  value={cycleNoteInput}
                  onChange={e => setCycleNoteInput(e.target.value)}
                  className="flex-1 p-2 border border-rose-200 rounded-xl bg-white text-xs"
                />
                <button
                  type="button"
                  onClick={handleSaveCycleNote}
                  className="bg-rose-700 text-white px-3 rounded-xl font-bold text-xs"
                >
                  保存
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-rose-800">この日の記録はまだありません</span>
              <button
                type="button"
                onClick={handleStartCycleOnSelectedDate}
                className="bg-rose-600 hover:bg-rose-500 text-white px-3 py-1.5 rounded-xl font-bold text-xs"
              >
                ＋ 生理開始日として記録
              </button>
            </div>
          )}
        </div>
      )}

      <div className="space-y-2.5">
        {dayEvents.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-stone-200/80 text-slate-400 text-xs">
            この日の予定や支出はありません
          </div>
        ) : (
          dayEvents.map(ev => {
            const isMultiDay = ev.endDate && ev.endDate > ev.date;
            const isShared = ev.isSharedImport;
            const isPayday = ev.isAutoPayday;
            const isWithdrawal = ev.isCardWithdrawal;
            const isFixed = isPayday || isWithdrawal || ev.isSharedSchedule;
            const hasReminder = ev.reminder && ev.reminder !== 'none';
            const diffPay = isPayday && ev.actualAmount !== null ? ev.actualAmount - ev.calculatedAmount : 0;

            return (
              <div
                key={ev.id}
                className={`p-3.5 rounded-2xl shadow-sm transition ${isEffectivelyDone(ev) && !isFixed ? 'opacity-55' : ''}`}
                style={
                  isPayday
                    ? {
                        backgroundColor: darkMode ? '#064E3B' : '#ECFDF5',
                        border: '1px solid #6EE7B7',
                        borderLeft: `4px solid ${ev.color}`,
                      }
                    : ev.isSharedSchedule
                    ? {
                        backgroundColor: darkMode ? 'rgba(124,58,237,0.22)' : 'rgba(124,58,237,0.08)',
                        border: `1px dashed ${SHARED_EVENT_COLOR}`,
                        borderLeft: `4px solid ${SHARED_EVENT_COLOR}`,
                      }
                    : isShared
                    ? {
                        backgroundColor: `${ev.color}18`,
                        border: `1px solid ${ev.color}40`,
                        borderLeft: `4px solid ${ev.color}`,
                      }
                    : {
                        backgroundColor: darkMode ? '#1E293B' : '#FFFFFF',
                        border: darkMode ? '1px solid #334155' : '1px solid #E7E5E4',
                        borderLeft: `4px solid ${ev.color}`,
                      }
                }
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3 flex-1">
                    {!isViewingShared && !isFixed && (
                      <button onClick={() => toggleComplete(ev.id)} className="text-slate-400 hover:text-slate-700 text-lg mt-0.5">
                        {isEffectivelyDone(ev) ? '☑' : '☐'}
                      </button>
                    )}
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {ev.isPinned && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-900">
                            📌 ピン留め
                          </span>
                        )}
                        {ev.groupId && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                            🔁 グループ
                          </span>
                        )}
                        {isPayday && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-700 text-white tracking-wide">
                            自動給料日
                          </span>
                        )}
                        {isWithdrawal && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-600 text-white tracking-wide">
                            💳 引き落とし
                          </span>
                        )}
                        {isCardExpense(ev) && !isViewingShared && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                            💳 クレカ・{getWithdrawDateOf(ev).slice(5).replace('-', '/')}引き落とし
                          </span>
                        )}
                        {isShared && (
                          <span
                            className="text-[10px] font-bold px-2 py-0.5 rounded-md text-white tracking-wide"
                            style={{ backgroundColor: ev.isSharedSchedule ? SHARED_EVENT_COLOR : ev.color }}
                          >
                            {ev.isSharedSchedule ? '👥 共有（相手）' : ev.sharedBadge || '共有'}
                          </span>
                        )}
                        <span className={`font-bold text-sm ${isEffectivelyDone(ev) && !isFixed ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                          {ev.title}
                        </span>
                        {hasReminder && (
                          <span className="text-[10px] bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded font-bold">
                            🔔 {REMINDER_OPTIONS.find(r => r.value === ev.reminder)?.label}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 mt-1">
                        {isMultiDay && (
                          <span className="bg-stone-100 text-slate-700 px-1.5 py-0.5 rounded text-[10px] font-bold">
                            {ev.date.slice(5)} 〜 {ev.endDate.slice(5)}
                          </span>
                        )}
                        {ev.isAllDay ? (
                          <span className="bg-stone-100 text-slate-600 px-1.5 py-0.5 rounded text-[10px] font-bold">終日</span>
                        ) : (
                          ev.startTime && <span>{ev.startTime} - {ev.endTime}</span>
                        )}
                        {ev.shiftMeta && (
                          <span className="bg-emerald-50 text-emerald-800 border border-emerald-200/70 px-1.5 py-0.5 rounded text-[10px]">
                            実働{ev.shiftMeta.workHours}h
                            {ev.shiftMeta.nightHours > 0 ? ` / 深夜${ev.shiftMeta.nightHours}h` : ''}
                            {ev.shiftMeta.breakMins > 0 ? ` / 休憩${ev.shiftMeta.breakMins}分` : ''}
                            {ev.shiftMeta.transport > 0 ? ` +交通費${ev.shiftMeta.transport}円` : ''}
                          </span>
                        )}
                      </div>

                      {isPayday && (
                        <div className="mt-2 bg-white/90 p-2 rounded-xl border border-emerald-200 text-[11px] space-y-1">
                          <div className="flex justify-between">
                            <span className="text-slate-500">シフト計算見込:</span>
                            <span className="font-bold text-slate-700">{Number(ev.calculatedAmount).toLocaleString()}円</span>
                          </div>
                          {ev.actualAmount !== null && (
                            <div className="flex justify-between">
                              <span className="text-slate-500">実振込額との差額:</span>
                              <span className={`font-bold ${diffPay === 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                                {diffPay === 0 ? '一致 (0円)' : `${diffPay > 0 ? '+' : ''}${diffPay.toLocaleString()}円`}
                              </span>
                            </div>
                          )}
                          {!isViewingShared && (
                            <button
                              type="button"
                              onClick={() => setReconcileTarget({
                                key: ev.paydayKey,
                                title: ev.title,
                                calculated: ev.calculatedAmount,
                                actualInput: ev.actualAmount !== null ? ev.actualAmount : ev.calculatedAmount,
                              })}
                              className="w-full mt-1 bg-emerald-700 hover:bg-emerald-600 text-white py-1 rounded-lg font-bold text-[10px]"
                            >
                              {ev.actualAmount !== null ? '実振込額を修正する' : '実振込額を入力して照合'}
                            </button>
                          )}
                        </div>
                      )}

                      {isWithdrawal && (
                        <details className="mt-2 bg-white/80 rounded-xl border border-stone-200/70 text-[11px]">
                          <summary className="cursor-pointer px-2.5 py-1.5 font-bold text-slate-600">
                            内訳を見る（{ev.cardItems.length}件）
                          </summary>
                          <div className="px-2.5 pb-2 space-y-1">
                            {ev.cardItems.map(item => (
                              <div key={item.id} className="flex justify-between text-slate-600">
                                <span className="truncate">{item.date.slice(5).replace('-', '/')} {item.title}</span>
                                <span className="shrink-0 ml-2">
                                {item.amount.toLocaleString()}円{item.balanceExcluded ? '（残高除外）' : ''}
                              </span>
                              </div>
                            ))}
                            <div className="text-[10px] text-slate-400 pt-1 border-t border-stone-100">
                              支出は利用日に数えているので、この行は支出の集計に入りません
                            </div>
                          </div>
                        </details>
                      )}

                      {ev.memo && (
                        <div className="text-xs text-slate-600 bg-white/80 p-2.5 rounded-lg mt-2 border border-stone-200/70 leading-relaxed">
                          {ev.memo}
                        </div>
                      )}
                      {ev.subItems && ev.subItems.length > 0 && (
                        <div className="mt-2 border-t border-stone-100 pt-1.5 space-y-1">
                          <div className="text-[10px] font-bold text-slate-400">内訳:</div>
                          {ev.subItems.map(sub => (
                            <div key={sub.id} className="flex justify-between text-xs text-slate-600">
                              <span>・{sub.name}</span>
                              <span>{Number(sub.price).toLocaleString()}円</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end space-y-2 ml-2">
                    {ev.amount > 0 && (
                      <span className={`text-sm font-bold ${ev.isExpense ? 'text-rose-600' : 'text-emerald-700'}`}>
                        {ev.isExpense ? '-' : '+'}{Number(ev.amount).toLocaleString()}円
                      </span>
                    )}
                    <div className="flex space-x-2 text-[11px]">
                      {!isViewingShared && !isFixed && (
                        <button
                          onClick={() => togglePinEvent(ev.id)}
                          className={`${ev.isPinned ? 'text-amber-600 font-bold' : 'text-slate-400 hover:text-amber-600'}`}
                        >
                          {ev.isPinned ? '📌解除' : '📌固定'}
                        </button>
                      )}
                      <button onClick={() => downloadICS(ev)} className="text-slate-400 hover:text-slate-700">通知</button>
                      {!isViewingShared && !isFixed && (
                        <>
                          <button onClick={() => openEditModal(ev)} className="text-slate-700 hover:underline font-bold">編集</button>
                          <button onClick={() => requestDeleteEvent(ev)} className="text-slate-400 hover:text-rose-600">削除</button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
