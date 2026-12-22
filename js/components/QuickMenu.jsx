function QuickMenu({
  darkMode,
  handleQuickShiftRegister,
  handleQuickTemplateRegister,
  isQuickMenuOpen,
  isViewingShared,
  openCreateModal,
  removeShiftHistoryPattern,
  selectedDate,
  setIsQuickMenuOpen,
  setViewMode,
  goToSettings,
  shiftHistoryPatterns,
  templates,
  togglePinShiftHistory,
  viewMode,
}) {
  return (
    <>
      {!isViewingShared && isQuickMenuOpen && (
        <div className="fixed inset-0 bg-slate-900/30 z-30" onClick={() => setIsQuickMenuOpen(false)}>
          <div
            className="fixed bottom-32 right-3.5 w-76 max-w-[90vw] bg-white rounded-2xl shadow-2xl border border-stone-200 p-3.5 space-y-3 z-40 max-h-[70vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b border-stone-100 pb-1.5">
              <span className="text-xs font-bold text-slate-800">
                ⚡ 1タップ即登録（{viewMode === 'day' || viewMode === 'week' ? selectedDate.slice(5) : '今日'}）
              </span>
              <button
                onClick={() => { setIsQuickMenuOpen(false); goToSettings('set_job'); }}
                className="text-[10px] text-slate-500 hover:text-slate-800 underline"
              >
                設定へ
              </button>
            </div>

            {shiftHistoryPatterns.length > 0 && (
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold text-emerald-800">💼 過去のバイト時間履歴から登録</span>
                  <span className="text-[9px] text-slate-400">📌固定 / ✕削除</span>
                </div>
                {shiftHistoryPatterns.map(pat => (
                  <div
                    key={pat.key}
                    onClick={() => handleQuickShiftRegister(pat)}
                    className={`w-full flex justify-between items-center p-2.5 rounded-xl border text-xs cursor-pointer transition ${
                      pat.isPinned
                        ? darkMode
                          ? 'bg-amber-950/40 border-amber-500/80'
                          : 'bg-amber-50/90 border-amber-400'
                        : darkMode
                        ? 'bg-emerald-950/30 hover:bg-emerald-900/40 border-emerald-800/70'
                        : 'bg-emerald-50/70 hover:bg-emerald-100/80 border-emerald-200/80'
                    }`}
                  >
                    <div className="flex items-center space-x-2 text-left min-w-0 flex-1">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: pat.color }} />
                      <div className="truncate">
                        <div className="font-bold text-slate-800 truncate">{pat.jobName}</div>
                        <div className="text-[11px] text-emerald-700 font-bold">{pat.startTime} 〜 {pat.endTime}</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1.5 ml-2 shrink-0">
                      <span className="font-bold text-emerald-700 text-[11px]">
                        +{Number(pat.pay).toLocaleString()}円
                      </span>
                      <button
                        type="button"
                        onClick={(e) => togglePinShiftHistory(e, pat.key)}
                        className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                          pat.isPinned
                            ? 'bg-amber-500 text-white'
                            : 'bg-stone-100 text-slate-400 grayscale opacity-60'
                        }`}
                      >
                        📌{pat.isPinned ? '固定' : ''}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => removeShiftHistoryPattern(e, pat.key)}
                        className="text-[11px] text-slate-400 hover:text-rose-600 px-1"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-1.5">
              <div className="text-[10px] font-bold text-slate-500">💰 定型支出・予定から登録</div>
              {templates.length === 0 ? (
                <div className="text-[11px] text-slate-400 text-center py-2">定型文が未登録です</div>
              ) : (
                templates.map(tpl => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleQuickTemplateRegister(tpl)}
                    className="w-full flex justify-between items-center p-2 rounded-xl bg-stone-50 hover:bg-slate-100 border border-stone-200/70 text-xs transition"
                  >
                    <div className="flex items-center space-x-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: tpl.color }} />
                      <span className="font-bold text-slate-800">{tpl.title}</span>
                    </div>
                    <span className={`font-bold ${tpl.isExpense !== false ? 'text-rose-600' : 'text-emerald-700'}`}>
                      {tpl.isExpense !== false ? '-' : '+'}{Number(tpl.amount).toLocaleString()}円
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {!isViewingShared && (
        <div className="fixed bottom-16 right-3.5 flex items-center space-x-2 z-20">
          <button
            onClick={() => setIsQuickMenuOpen(!isQuickMenuOpen)}
            className="w-10 h-10 bg-amber-600 hover:bg-amber-500 text-white rounded-full shadow-md flex items-center justify-center text-sm font-bold transition"
            title="過去のシフト履歴・定型文で即登録"
          >
            ⚡
          </button>
          <button
            onClick={() => openCreateModal(viewMode === 'finance' ? 'finance' : 'schedule')}
            className="h-11 px-4 bg-slate-800 hover:bg-slate-700 text-white rounded-full shadow-lg flex items-center justify-center space-x-1 text-sm font-bold transition"
            title="予定・収支を追加"
          >
            <span className="text-lg leading-none">＋</span>
            <span>追加</span>
          </button>
        </div>
      )}
    </>
  );
}
