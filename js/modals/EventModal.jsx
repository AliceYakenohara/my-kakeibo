function EventModal({
  cards,
  recentFinanceEntries,
  applyShiftHistoryToForm,
  applyTemplateToForm,
  bulkTargetMonth,
  bulkWeekdayDates,
  editGroupScope,
  editingId,
  handleAddSubItem,
  handleRemoveSubItem,
  handleSaveEvent,
  jobs,
  modalTab,
  month,
  newEvent,
  removeShiftHistoryPattern,
  repeatOption,
  selectedWeekdays,
  setBulkTargetMonth,
  setEditGroupScope,
  setIsModalOpen,
  setNewEvent,
  setRepeatOption,
  setShowScheduleAmount,
  setShowSubItemsPanel,
  setSubItemInput,
  setViewMode,
  goToSettings,
  shiftHistoryPatterns,
  shiftPreviewDetails,
  showScheduleAmount,
  showSubItemsPanel,
  subItemInput,
  switchModalTab,
  templates,
  toggleWeekdayChoice,
}) {
  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center">
      <div className="bg-white w-full max-w-md rounded-t-2xl sm:rounded-2xl p-5 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-slate-800">
            {editingId ? '内容の編集' : '新規登録'}
          </h3>
          <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-lg">✕</button>
        </div>

        {editingId && newEvent.groupId && (
          <div className="bg-amber-50 border border-amber-200 p-2.5 rounded-xl text-xs space-y-1.5">
            <div className="font-bold text-amber-900">🔁 繰り返しグループの編集対象</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setEditGroupScope('single')}
                className={`py-1.5 rounded-lg font-bold border ${
                  editGroupScope === 'single' ? 'bg-amber-700 text-white border-amber-700' : 'bg-white text-slate-700 border-amber-200'
                }`}
              >
                この回のみ変更
              </button>
              <button
                type="button"
                onClick={() => setEditGroupScope('group')}
                className={`py-1.5 rounded-lg font-bold border ${
                  editGroupScope === 'group' ? 'bg-amber-700 text-white border-amber-700' : 'bg-white text-slate-700 border-amber-200'
                }`}
              >
                グループ全体を一括変更
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-3 gap-1 bg-stone-100 p-1 rounded-xl text-xs font-bold">
          <button
            type="button"
            onClick={() => switchModalTab('schedule')}
            className={`py-2 rounded-lg transition ${
              modalTab === 'schedule' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            📅 予定
          </button>
          <button
            type="button"
            onClick={() => switchModalTab('finance')}
            className={`py-2 rounded-lg transition ${
              modalTab === 'finance' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            💰 収支
          </button>
          <button
            type="button"
            onClick={() => switchModalTab('shift')}
            className={`py-2 rounded-lg transition ${
              modalTab === 'shift' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            💼 バイト
          </button>
        </div>

        {!editingId && modalTab === 'finance' && templates.length > 0 && (
          <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar">
            <span className="text-[10px] font-bold text-slate-400 whitespace-nowrap">⚡ 定型:</span>
            {templates.map(tpl => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => applyTemplateToForm(tpl)}
                className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold whitespace-nowrap flex items-center space-x-1 border border-stone-200/70"
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: tpl.color }} />
                <span>{tpl.title} ({tpl.amount}円)</span>
              </button>
            ))}
          </div>
        )}

        {!editingId && modalTab === 'finance' && recentFinanceEntries.length > 0 && (
          <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar">
            <span className="text-[10px] font-bold text-slate-400 whitespace-nowrap">🕘 前回:</span>
            {recentFinanceEntries.map(item => (
              <button
                key={item.key}
                type="button"
                onClick={() => applyTemplateToForm(item)}
                className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold whitespace-nowrap flex items-center space-x-1 border border-stone-200/70"
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                <span>{item.title} ({item.isExpense ? '' : '+'}{Number(item.amount).toLocaleString()}円)</span>
              </button>
            ))}
          </div>
        )}

        <form onSubmit={handleSaveEvent} className="space-y-3 text-xs">
          {modalTab === 'schedule' && (
            <>
              <div>
                <label className="block text-slate-500 font-bold mb-1">予定タイトル</label>
                <input
                  type="text"
                  placeholder="例：大学講義、美容院、1泊2日旅行"
                  value={newEvent.title}
                  onChange={e => setNewEvent({ ...newEvent, title: e.target.value })}
                  className="w-full p-2.5 border border-stone-200 rounded-xl bg-stone-50 font-bold text-slate-800"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-500 mb-1">開始日</label>
                  <input
                    type="date"
                    value={newEvent.date}
                    onChange={e => {
                      const nextStart = e.target.value;
                      const nextEnd = !newEvent.endDate || newEvent.endDate < nextStart ? nextStart : newEvent.endDate;
                      setNewEvent({ ...newEvent, date: nextStart, endDate: nextEnd });
                    }}
                    className="w-full p-2 border border-stone-200 rounded-xl bg-stone-50"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">終了日</label>
                  <input
                    type="date"
                    value={newEvent.endDate || newEvent.date}
                    min={newEvent.date}
                    onChange={e => setNewEvent({ ...newEvent, endDate: e.target.value })}
                    className="w-full p-2 border border-stone-200 rounded-xl bg-stone-50"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center justify-between bg-stone-50 px-3 py-2 rounded-xl border border-stone-200/70">
                <label className="flex items-center space-x-2 cursor-pointer text-slate-700 font-bold">
                  <input
                    type="checkbox"
                    className="accent-slate-800"
                    checked={newEvent.isAllDay}
                    onChange={e => setNewEvent({ ...newEvent, isAllDay: e.target.checked })}
                  />
                  <span>終日（時間指定なし）</span>
                </label>
                {!newEvent.isAllDay && (
                  <div className="flex items-center space-x-1">
                    <input type="time" value={newEvent.startTime} onChange={e => setNewEvent({ ...newEvent, startTime: e.target.value })} className="p-1 border border-stone-200 rounded-lg bg-white" />
                    <span>〜</span>
                    <input type="time" value={newEvent.endTime} onChange={e => setNewEvent({ ...newEvent, endTime: e.target.value })} className="p-1 border border-stone-200 rounded-lg bg-white" />
                  </div>
                )}
              </div>

              <label className="flex items-center justify-between bg-amber-50/70 px-3 py-2.5 rounded-xl border border-amber-200/80 cursor-pointer">
                <span className="font-bold text-amber-900">📌 カレンダー上部にピン止め固定（TODO）</span>
                <input
                  type="checkbox"
                  className="w-4 h-4 accent-amber-600"
                  checked={Boolean(newEvent.isPinned)}
                  onChange={e => setNewEvent({ ...newEvent, isPinned: e.target.checked })}
                />
              </label>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-500 mb-1">🔔 リマインド通知</label>
                  <select
                    value={newEvent.reminder || 'none'}
                    onChange={e => setNewEvent({ ...newEvent, reminder: e.target.value })}
                    className="w-full p-2 border border-stone-200 rounded-xl bg-stone-50 font-bold text-slate-700"
                  >
                    {REMINDER_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
                {!editingId && (
                  <div>
                    <label className="block text-slate-500 mb-1">繰り返し</label>
                    <select value={repeatOption} onChange={e => setRepeatOption(e.target.value)} className="w-full p-2 border border-stone-200 rounded-xl bg-stone-50">
                      <option value="none">今回のみ</option>
                      <option value="weekly_4">毎週（4週間グループ）</option>
                      <option value="monthly_3">毎月（3ヶ月グループ）</option>
                    </select>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-slate-500 mb-1">カラーラベル</label>
                <div className="flex space-x-1.5 overflow-x-auto no-scrollbar py-0.5">
                  {COLOR_PALETTE.map(c => (
                    <button
                      type="button"
                      key={c.color}
                      onClick={() => setNewEvent({ ...newEvent, color: c.color })}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold text-white whitespace-nowrap transition ${newEvent.color === c.color ? 'ring-2 ring-offset-1 ring-slate-700' : 'opacity-65 hover:opacity-100'}`}
                      style={{ backgroundColor: c.color }}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>

              {!showScheduleAmount ? (
                <button
                  type="button"
                  onClick={() => setShowScheduleAmount(true)}
                  className="text-[11px] text-slate-500 hover:text-slate-800 font-bold underline"
                >
                  ＋ この予定に費用・金額も紐づける
                </button>
              ) : (
                <div className="bg-stone-50 p-2.5 rounded-xl border border-stone-200/80 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-600">紐づけ金額</span>
                    <div className="flex space-x-3">
                      <label className="flex items-center space-x-1">
                        <input type="radio" name="sched_exp" checked={newEvent.isExpense} onChange={() => setNewEvent({ ...newEvent, isExpense: true })} />
                        <span className="text-rose-600 font-bold">支出</span>
                      </label>
                      <label className="flex items-center space-x-1">
                        <input type="radio" name="sched_exp" checked={!newEvent.isExpense} onChange={() => setNewEvent({ ...newEvent, isExpense: false })} />
                        <span className="text-emerald-700 font-bold">収入</span>
                      </label>
                    </div>
                  </div>
                  <input
                    type="number"
                    placeholder="金額（円）"
                    value={newEvent.amount || ''}
                    onChange={e => setNewEvent({ ...newEvent, amount: Number(e.target.value) })}
                    className="w-full p-2 border border-stone-200 rounded-lg bg-white font-bold"
                  />
                </div>
              )}

              <div>
                <label className="block text-slate-500 mb-1">メモ</label>
                <textarea placeholder="持ち物や場所のメモ" value={newEvent.memo} onChange={e => setNewEvent({ ...newEvent, memo: e.target.value })} className="w-full p-2 border border-stone-200 rounded-xl h-14 bg-stone-50" />
              </div>
              <div className="bg-stone-50 p-2.5 rounded-xl border border-stone-200/80 space-y-2">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="font-bold text-slate-600">共有カレンダーに予定だけ共有する</span>
                  <input
                    type="checkbox"
                    className="accent-emerald-700 w-5 h-5 shrink-0 ml-2"
                    checked={newEvent.shareSchedule !== false}
                    onChange={e => setNewEvent({ ...newEvent, shareSchedule: e.target.checked })}
                  />
                </label>
                <div className="text-[10px] text-slate-400">金額と通常メモは共有されません。下の共有用メモだけが相手に見えます。</div>
                {newEvent.shareSchedule !== false && (
                  <input
                    type="text"
                    placeholder="共有用メモ（任意）"
                    value={newEvent.sharedMemo || ''}
                    onChange={e => setNewEvent({ ...newEvent, sharedMemo: e.target.value })}
                    className="w-full p-2 border border-stone-200 rounded-xl bg-white"
                  />
                )}
              </div>
            </>
          )}

          {modalTab === 'finance' && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setNewEvent({ ...newEvent, isExpense: true })}
                  className={`py-2.5 rounded-xl font-bold border transition ${
                    newEvent.isExpense ? 'bg-rose-600 border-rose-600 text-white' : 'bg-stone-50 border-stone-200 text-slate-600'
                  }`}
                >
                  支出（使ったお金）
                </button>
                <button
                  type="button"
                  onClick={() => setNewEvent({ ...newEvent, isExpense: false })}
                  className={`py-2.5 rounded-xl font-bold border transition ${
                    !newEvent.isExpense ? 'bg-emerald-700 border-emerald-700 text-white' : 'bg-stone-50 border-stone-200 text-slate-600'
                  }`}
                >
                  収入（入ったお金）
                </button>
              </div>

              {newEvent.isExpense && (
                <div className="space-y-1.5">
                  <label className="block text-slate-500 font-bold">支払方法</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setNewEvent({ ...newEvent, paymentMethod: '', cardId: '' })}
                      className={`py-2 rounded-xl font-bold border transition ${
                        newEvent.paymentMethod !== 'card' ? 'bg-slate-800 border-slate-800 text-white' : 'bg-stone-50 border-stone-200 text-slate-600'
                      }`}
                    >
                      現金・口座
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewEvent({ ...newEvent, paymentMethod: 'card', cardId: newEvent.cardId || (cards[0] ? cards[0].id : '') })}
                      className={`py-2 rounded-xl font-bold border transition ${
                        newEvent.paymentMethod === 'card' ? 'bg-slate-800 border-slate-800 text-white' : 'bg-stone-50 border-stone-200 text-slate-600'
                      }`}
                    >
                      💳 クレカ
                    </button>
                  </div>
                  {newEvent.paymentMethod === 'card' && (() => {
                    const card = cards.find(c => c.id === newEvent.cardId) || cards[0];
                    const billing = getCardBilling(newEvent.date, card);
                    return (
                      <div className="bg-stone-50 border border-stone-200/80 rounded-xl p-2 space-y-1.5">
                        {cards.length > 1 && (
                          <select
                            value={card ? card.id : ''}
                            onChange={e => setNewEvent({ ...newEvent, cardId: e.target.value })}
                            className="w-full p-2 border border-stone-200 rounded-lg bg-white font-bold"
                          >
                            {cards.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                          </select>
                        )}
                        <div className="text-[10px] text-slate-500">
                          {card ? `${card.name}：` : ''}今日の残高からは引かず、{billing ? <b className="text-slate-700">{billing.withdrawDate.replace(/-/g, '/')}</b> : '引き落とし日'} の引き落としにまとめます（予算は利用日で数えます）
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

              <div>
                <label className="block text-slate-500 font-bold mb-1">金額 (円)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={newEvent.amount ? Number(newEvent.amount).toLocaleString() : ''}
                  onChange={e => setNewEvent({ ...newEvent, amount: parseAmountText(e.target.value) })}
                  className="w-full p-3 border border-stone-200 rounded-xl font-bold text-lg bg-stone-50 text-right"
                  required
                />
                <div className="flex items-center gap-1.5 mt-1.5">
                  {[100, 500, 1000, 5000].map(step => (
                    <button
                      key={step}
                      type="button"
                      onClick={() => setNewEvent({ ...newEvent, amount: (Number(newEvent.amount) || 0) + step })}
                      className="flex-1 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-slate-700 text-[11px] font-bold border border-stone-200/70"
                    >
                      +{step.toLocaleString()}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setNewEvent({ ...newEvent, amount: 0 })}
                    className="px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-slate-500 text-[11px] font-bold border border-stone-200/70"
                  >
                    クリア
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="block text-slate-500 mb-1">項目・店名</label>
                  <input
                    type="text"
                    placeholder="例：スーパー、電車代、お小遣い"
                    value={newEvent.title}
                    onChange={e => setNewEvent({ ...newEvent, title: e.target.value })}
                    className="w-full p-2.5 border border-stone-200 rounded-xl bg-stone-50 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">日付</label>
                  <input
                    type="date"
                    value={newEvent.date}
                    onChange={e => setNewEvent({ ...newEvent, date: e.target.value, endDate: e.target.value })}
                    className="w-full p-2.5 border border-stone-200 rounded-xl bg-stone-50"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-500 mb-1">カテゴリ（円グラフ・カテゴリ予算に自動反映）</label>
                <div className="flex space-x-1.5 overflow-x-auto no-scrollbar py-0.5">
                  {COLOR_PALETTE.map(c => (
                    <button
                      type="button"
                      key={c.color}
                      onClick={() => setNewEvent({ ...newEvent, color: c.color })}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold text-white whitespace-nowrap transition ${newEvent.color === c.color ? 'ring-2 ring-offset-1 ring-slate-700' : 'opacity-65 hover:opacity-100'}`}
                      style={{ backgroundColor: c.color }}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setShowSubItemsPanel(!showSubItemsPanel)}
                  className="text-[11px] text-slate-500 hover:text-slate-800 font-bold"
                >
                  {showSubItemsPanel ? '▼ 内訳入力を閉じる' : '▶ レシート内訳を追加して自動合計する'}
                </button>
                {showSubItemsPanel && (
                  <div className="mt-1.5 bg-stone-50 p-2.5 rounded-xl border border-stone-200/70 space-y-2">
                    <div className="flex space-x-1.5">
                      <input type="text" placeholder="品目" value={subItemInput.name} onChange={e => setSubItemInput({ ...subItemInput, name: e.target.value })} className="flex-1 p-1.5 border border-stone-200 rounded-lg bg-white" />
                      <input type="number" placeholder="金額" value={subItemInput.price} onChange={e => setSubItemInput({ ...subItemInput, price: e.target.value })} className="w-20 p-1.5 border border-stone-200 rounded-lg bg-white" />
                      <button type="button" onClick={handleAddSubItem} className="bg-slate-700 text-white px-3 rounded-lg font-bold">追加</button>
                    </div>
                    {newEvent.subItems.length > 0 && (
                      <div className="space-y-1 pt-1">
                        {newEvent.subItems.map(sub => (
                          <div key={sub.id} className="flex justify-between items-center text-[11px] bg-white px-2.5 py-1 rounded-lg border border-stone-200/70">
                            <span>{sub.name}</span>
                            <div className="flex items-center space-x-2">
                              <span className="font-bold">{Number(sub.price).toLocaleString()}円</span>
                              <button type="button" onClick={() => handleRemoveSubItem(sub.id)} className="text-rose-500">✕</button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="bg-stone-50 p-2.5 rounded-xl border border-stone-200/80 space-y-2">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="font-bold text-slate-600">予定として共有カレンダーに出す</span>
                  <input
                    type="checkbox"
                    className="accent-emerald-700 w-5 h-5 shrink-0 ml-2"
                    checked={newEvent.shareSchedule === true}
                    onChange={e => setNewEvent({ ...newEvent, shareSchedule: e.target.checked })}
                  />
                </label>
                <div className="text-[10px] text-slate-400">既定では共有しません。オンにしても金額とメモは共有されません。</div>
                {newEvent.shareSchedule === true && (
                  <input
                    type="text"
                    placeholder="共有用メモ（任意）"
                    value={newEvent.sharedMemo || ''}
                    onChange={e => setNewEvent({ ...newEvent, sharedMemo: e.target.value })}
                    className="w-full p-2 border border-stone-200 rounded-xl bg-white"
                  />
                )}
              </div>

              {!editingId && (
                <div>
                  <label className="block text-slate-500 mb-1">固定費の繰り返し登録</label>
                  <select value={repeatOption} onChange={e => setRepeatOption(e.target.value)} className="w-full p-2 border border-stone-200 rounded-xl bg-stone-50">
                    <option value="none">今回のみ（1回）</option>
                    <option value="monthly_3">毎月同じ日に登録（3ヶ月グループ）</option>
                  </select>
                </div>
              )}
            </>
          )}

          {modalTab === 'shift' && (
            jobs.length === 0 ? (
              <div className="bg-amber-50/80 border border-amber-200 p-4 rounded-xl text-amber-900 space-y-2.5 text-center">
                <div className="font-bold">勤務先がまだ登録されていません</div>
                <div className="text-[11px]">設定タブから時給・交通費・翌月振込日を登録するとシフト計算が使えます。</div>
                <button
                  type="button"
                  onClick={() => { setIsModalOpen(false); goToSettings('set_job'); }}
                  className="bg-amber-700 text-white px-4 py-2 rounded-xl font-bold"
                >
                  設定画面へ移動する
                </button>
              </div>
            ) : (
              <>
                {shiftHistoryPatterns.length > 0 && (
                  <div className="bg-emerald-50/70 border border-emerald-200/80 p-2.5 rounded-xl space-y-1.5">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-emerald-900">⚡ 過去のシフト履歴から時間を自動セット</span>
                      <span className="text-[9px] text-emerald-700">✕で履歴削除</span>
                    </div>
                    <div className="flex space-x-1.5 overflow-x-auto no-scrollbar pb-0.5">
                      {shiftHistoryPatterns.map(pat => (
                        <div
                          key={pat.key}
                          onClick={() => applyShiftHistoryToForm(pat)}
                          className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold whitespace-nowrap flex items-center space-x-1.5 border cursor-pointer transition ${
                            newEvent.jobId === pat.jobId && newEvent.startTime === pat.startTime && newEvent.endTime === pat.endTime
                              ? 'bg-emerald-700 text-white border-emerald-700'
                              : 'bg-white hover:bg-emerald-100/70 text-slate-700 border-emerald-200'
                          }`}
                        >
                          <span>{pat.jobName}</span>
                          <span>{pat.startTime}-{pat.endTime}</span>
                          <button
                            type="button"
                            onClick={(e) => removeShiftHistoryPattern(e, pat.key)}
                            className="opacity-65 hover:opacity-100 pl-0.5"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-slate-500 font-bold mb-1">勤務先を選択</label>
                  <select
                    value={newEvent.jobId}
                    onChange={e => setNewEvent({ ...newEvent, jobId: e.target.value })}
                    className="w-full p-2.5 border border-stone-200 rounded-xl bg-stone-50 font-bold"
                    required
                  >
                    <option value="">選択してください</option>
                    {jobs.map(j => (
                      <option key={j.id} value={j.id}>
                        {j.name} （時給:{j.hourlyWage}円 / 翌月{j.payDay === 31 ? '末日' : `${j.payDay || 25}日`}払）
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-slate-500 mb-1">勤務日</label>
                    <input
                      type="date"
                      value={newEvent.date}
                      onChange={e => setNewEvent({ ...newEvent, date: e.target.value, endDate: e.target.value })}
                      disabled={!editingId && repeatOption === 'weekday_month'}
                      className="w-full p-2 border border-stone-200 rounded-xl bg-stone-50 disabled:opacity-40"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">出勤</label>
                    <input type="time" value={newEvent.startTime} onChange={e => setNewEvent({ ...newEvent, startTime: e.target.value })} className="w-full p-2 border border-stone-200 rounded-xl bg-stone-50" />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">退勤</label>
                    <input type="time" value={newEvent.endTime} onChange={e => setNewEvent({ ...newEvent, endTime: e.target.value })} className="w-full p-2 border border-stone-200 rounded-xl bg-stone-50" />
                  </div>
                </div>

                {newEvent.startTime && newEvent.startTime === newEvent.endTime ? (
                  <div className="bg-rose-50 border border-rose-300 p-3 rounded-xl text-[11px] font-bold text-rose-700">
                    ⚠️ 出勤と退勤が同じ時刻です。このままでは登録できません。
                  </div>
                ) : shiftPreviewDetails && (
                  <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl flex justify-between items-center">
                    <div>
                      <div className="text-[10px] font-bold text-emerald-900">1回あたりの自動計算給与</div>
                      <div className="text-[10px] text-emerald-700 mt-0.5">
                        実働 {shiftPreviewDetails.workHours}h
                        {shiftPreviewDetails.breakMins > 0 ? `（休憩${shiftPreviewDetails.breakMins}分控除）` : ''}
                        {shiftPreviewDetails.transport > 0 ? ` +交通費${shiftPreviewDetails.transport}円` : ''}
                      </div>
                    </div>
                    <div className="text-base font-bold text-emerald-800">
                      +{Number(shiftPreviewDetails.pay).toLocaleString()}円
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-500 mb-1">🔔 出勤リマインド</label>
                    <select
                      value={newEvent.reminder || 'none'}
                      onChange={e => setNewEvent({ ...newEvent, reminder: e.target.value })}
                      className="w-full p-2 border border-stone-200 rounded-xl bg-stone-50"
                    >
                      {REMINDER_OPTIONS.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>
                  {!editingId && (
                    <div>
                      <label className="block text-slate-500 mb-1">シフト登録方法</label>
                      <select value={repeatOption} onChange={e => setRepeatOption(e.target.value)} className="w-full p-2 border border-stone-200 rounded-xl bg-stone-50 font-bold">
                        <option value="none">1日のみ登録</option>
                        <option value="weekday_month">曜日指定で1ヶ月分一括</option>
                        <option value="weekly_4">毎週同じ曜日（4週グループ）</option>
                      </select>
                    </div>
                  )}
                </div>

                {!editingId && repeatOption === 'weekday_month' && (
                  <div className="bg-stone-50 p-3 rounded-xl border border-stone-200/80 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-700">対象月と曜日を選択</span>
                      <div className="flex space-x-1">
                        <button
                          type="button"
                          onClick={() => setBulkTargetMonth('current')}
                          className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                            bulkTargetMonth === 'current' ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-stone-200'
                          }`}
                        >
                          {month}月
                        </button>
                        <button
                          type="button"
                          onClick={() => setBulkTargetMonth('next')}
                          className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                            bulkTargetMonth === 'next' ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-stone-200'
                          }`}
                        >
                          {month === 12 ? 1 : month + 1}月
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-7 gap-1">
                      {WEEKDAY_LABELS.map((label, idx) => {
                        const active = selectedWeekdays.includes(idx);
                        return (
                          <button
                            key={label}
                            type="button"
                            onClick={() => toggleWeekdayChoice(idx)}
                            className={`py-2 rounded-lg font-bold text-xs border transition ${
                              active
                                ? 'bg-emerald-700 text-white border-emerald-700'
                                : 'bg-white text-slate-600 border-stone-200'
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex justify-between items-center text-[11px] pt-1 border-t border-stone-200/70">
                      <span className="text-slate-600">該当日数: <b>{bulkWeekdayDates.length}日分</b></span>
                      {shiftPreviewDetails && newEvent.startTime !== newEvent.endTime && (
                        <span className="font-bold text-emerald-700">
                          合計見込: +{(shiftPreviewDetails.pay * bulkWeekdayDates.length).toLocaleString()}円
                        </span>
                      )}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-slate-500 mb-1">メモ（任意）</label>
                  <input type="text" placeholder="例：早番、ヘルプ出勤" value={newEvent.memo} onChange={e => setNewEvent({ ...newEvent, memo: e.target.value })} className="w-full p-2 border border-stone-200 rounded-xl bg-stone-50" />
                </div>
                <div className="bg-stone-50 p-2.5 rounded-xl border border-stone-200/80 space-y-2">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="font-bold text-slate-600">共有カレンダーに予定だけ共有する</span>
                  <input
                    type="checkbox"
                    className="accent-emerald-700 w-5 h-5 shrink-0 ml-2"
                    checked={newEvent.shareSchedule !== false}
                    onChange={e => setNewEvent({ ...newEvent, shareSchedule: e.target.checked })}
                  />
                </label>
                  <div className="text-[10px] text-slate-400">金額と通常メモは共有されません。下の共有用メモだけが相手に見えます。</div>
                {newEvent.shareSchedule !== false && (
                  <input
                    type="text"
                    placeholder="共有用メモ（任意）"
                    value={newEvent.sharedMemo || ''}
                    onChange={e => setNewEvent({ ...newEvent, sharedMemo: e.target.value })}
                    className="w-full p-2 border border-stone-200 rounded-xl bg-white"
                  />
                )}
              </div>
              </>
            )
          )}

          {!(modalTab === 'shift' && jobs.length === 0) && (
            <button type="submit" className="w-full bg-slate-800 hover:bg-slate-700 text-white p-3 rounded-xl font-bold text-sm transition">
              {editingId
                ? (newEvent.groupId && editGroupScope === 'group' ? 'グループ全体を一括更新する' : '変更を保存する')
                : modalTab === 'shift' && repeatOption === 'weekday_month'
                ? `${bulkWeekdayDates.length}日分のシフトを一括登録する`
                : '登録する'}
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
