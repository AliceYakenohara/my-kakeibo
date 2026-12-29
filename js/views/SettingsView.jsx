function SettingsView({
  addJob,
  autoApplySubscriptions,
  setAutoApplySubscriptions,
  addSubscription,
  addTemplate,
  applySubscriptionsToCurrentMonth,
  backupText,
  baseAppUrl,
  baseBalance,
  categoryBudgets,
  isFoldOpen,
  toggleFold,
  cards,
  setCards,
  events,
  setEvents,
  csvImportText,
  cycleAnalysis,
  cycleConfig,
  cycleLogs,
  todayStr,
  darkMode,
  deferredPrompt,
  deleteJob,
  editingJobId,
  startEditJob,
  cancelJobEdit,
  saveJobEdit,
  deleteSubscription,
  deleteTemplate,
  exportBackup,
  exportCSV,
  handleImportCSV,
  handleInstallPWA,
  hiddenShiftKeys,
  highlightBudgetCard,
  importBackup,
  isStandalone,
  jobs,
  month,
  monthlyBudget,
  monthlySubTotal,
  newJob,
  newSub,
  newTemplate,
  notifPermission,
  requestNotificationPermission,
  setBackupText,
  setBaseBalance,
  setCategoryBudgets,
  setCsvImportText,
  setCycleConfig,
  setCycleLogs,
  setDarkMode,
  setHiddenShiftKeys,
  setMonthlyBudget,
  setNewJob,
  setNewSub,
  setNewTemplate,
  showToast,
  subscriptions,
  templates,
  updateJobPayDay,
  usableRemainingThisMonth,
  syncUser,
  syncStatus,
  syncError,
  syncSpaces,
  inviteUrl,
  onSyncLogin,
  onSyncLogout,
  onCreateSpace,
  onCreateInvite,
  onDeleteSpace,
  onJoinByInviteText,
  onForceSync,
}) {
  return (
    <div className="space-y-3.5">
      <SyncSettings
        syncUser={syncUser}
        syncStatus={syncStatus}
        syncError={syncError}
        syncSpaces={syncSpaces}
        inviteUrl={inviteUrl}
        onLogin={onSyncLogin}
        onLogout={onSyncLogout}
        onCreateSpace={onCreateSpace}
        onCreateInvite={onCreateInvite}
        onDeleteSpace={onDeleteSpace}
        onJoinByInviteText={onJoinByInviteText}
        onForceSync={onForceSync}
      />
      <Fold
        id="settings-money"
        variant="group"
        title="💰 お金（予算・残高、クレカ、固定費）"
        summary={`予算 月${Number(monthlyBudget || 0).toLocaleString()}円・カード${cards.length}枚・固定費 ${subscriptions.length}件・月${Number(monthlySubTotal || 0).toLocaleString()}円`}
        isOpen={isFoldOpen('set_money')}
        onToggle={() => toggleFold('set_money')}
      >
        <div
          id="budget-settings-card"
          className={`bg-white p-4 rounded-2xl shadow-sm border space-y-3 text-xs transition-all duration-300 ${
            highlightBudgetCard ? 'border-amber-500 ring-2 ring-amber-400/50 bg-amber-50/30' : 'border-stone-200/80'
          }`}
        >
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-bold text-slate-800">予算上限・口座初期残高設定</h2>
            <span className="text-[10px] text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full font-bold">
              今月残り: {usableRemainingThisMonth.toLocaleString()}円
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] text-slate-500 font-bold mb-1">毎月の全体予算上限 (円)</label>
              <input
                type="number"
                value={monthlyBudget}
                onChange={e => setMonthlyBudget(Number(e.target.value))}
                className="w-full p-2.5 border border-stone-200 rounded-xl font-bold text-sm bg-stone-50 focus:bg-white focus:border-slate-700"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-500 font-bold mb-1">開始時の口座残高 (円)</label>
              <input
                type="number"
                value={baseBalance}
                onChange={e => setBaseBalance(Number(e.target.value))}
                className="w-full p-2.5 border border-stone-200 rounded-xl font-bold text-sm bg-stone-50 focus:bg-white focus:border-slate-700"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-stone-100 space-y-2">
            <div className="text-[11px] font-bold text-slate-600">カテゴリごとの月間予算上限（0で未設定）</div>
            <div className="grid grid-cols-2 gap-2">
              {COLOR_PALETTE.filter(c => c.name !== '収入・バイト').map(cat => (
                <div key={cat.name} className="bg-stone-50 p-2 rounded-xl border border-stone-200/70">
                  <div className="flex items-center space-x-1.5 text-[10px] font-bold text-slate-700 mb-1">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }} />
                    <span>{cat.name}</span>
                  </div>
                  <input
                    type="number"
                    placeholder="0"
                    value={categoryBudgets[cat.name] || ''}
                    onChange={e => setCategoryBudgets({ ...categoryBudgets, [cat.name]: Number(e.target.value) })}
                    className="w-full p-1.5 border border-stone-200 rounded-lg bg-white font-bold text-xs text-right"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        <CardSettings cards={cards} setCards={setCards} events={events} setEvents={setEvents} showToast={showToast} />

        <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-200/80 space-y-3 text-xs">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-sm font-bold text-slate-800">🔄 固定費・サブスク管理</h2>
              <p className="text-[10px] text-slate-500 mt-0.5">毎月の固定支払を一覧管理し、月合計を自動計算します</p>
            </div>
            <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200">
              月額合計: {monthlySubTotal.toLocaleString()}円
            </span>
          </div>

          <label className="flex items-center justify-between bg-stone-50 border border-stone-200/70 rounded-xl p-2.5 mb-3 cursor-pointer text-xs">
            <span>
              <span className="font-bold text-slate-700">毎月自動で反映する</span>
              <span className="block text-[10px] text-slate-500">アプリを開いたときに今月分を登録します（反映済み・削除済みの分は登録しません）</span>
            </span>
            <input
              type="checkbox"
              className="accent-slate-700 w-4 h-4 shrink-0 ml-2"
              checked={autoApplySubscriptions}
              onChange={e => setAutoApplySubscriptions(e.target.checked)}
            />
          </label>

          {subscriptions.length > 0 && (
            <div className="space-y-1.5">
              {subscriptions.map(sub => (
                <div key={sub.id} className="flex justify-between items-center p-2.5 bg-stone-50 rounded-xl border border-stone-200/70">
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: sub.color }} />
                    <span className="font-bold text-slate-800">{sub.name}</span>
                    <span className="text-[10px] text-slate-400">毎月{sub.dayOfMonth}日</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <span className="font-bold text-rose-600">{Number(sub.amount).toLocaleString()}円</span>
                    <button onClick={() => deleteSubscription(sub.id)} className="text-slate-400 hover:text-rose-600">削除</button>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={applySubscriptionsToCurrentMonth}
                className="w-full bg-slate-800 hover:bg-slate-700 text-white py-2 rounded-xl font-bold"
              >
                {month}月分の家計簿へ一括反映する
              </button>
            </div>
          )}

          <div className="border-t border-stone-100 pt-2.5 space-y-2">
            <div className="font-bold text-slate-600">新しい固定費・サブスクを追加</div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="名称（例：スマホ代、Spotify）"
                value={newSub.name}
                onChange={e => setNewSub({ ...newSub, name: e.target.value })}
                className="col-span-2 p-2 border border-stone-200 rounded-xl bg-stone-50"
              />
              <input
                type="number"
                placeholder="月額(円)"
                value={newSub.amount || ''}
                onChange={e => setNewSub({ ...newSub, amount: Number(e.target.value) })}
                className="p-2 border border-stone-200 rounded-xl bg-stone-50"
              />
            </div>
            <div className="flex items-center space-x-2">
              <select
                value={newSub.dayOfMonth}
                onChange={e => setNewSub({ ...newSub, dayOfMonth: Number(e.target.value) })}
                className="p-2 border border-stone-200 rounded-xl bg-stone-50 font-bold"
              >
                {Array.from({ length: 31 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>毎月 {i + 1}日</option>
                ))}
              </select>
              <select
                value={newSub.color}
                onChange={e => setNewSub({ ...newSub, color: e.target.value })}
                className="flex-1 p-2 border border-stone-200 rounded-xl bg-stone-50"
              >
                {COLOR_PALETTE.filter(c => c.name !== '収入・バイト').map(c => (
                  <option key={c.color} value={c.color}>{c.name}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={addSubscription}
                className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-xl font-bold"
              >
                追加
              </button>
            </div>
          </div>
        </div>
      </Fold>

      <Fold
        id="settings-job"
        variant="group"
        title="💼 バイト（勤務先、定型文）"
        summary={`勤務先 ${jobs.length}件・定型文 ${templates.length}件`}
        isOpen={isFoldOpen('set_job')}
        onToggle={() => toggleFold('set_job')}
      >
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-200/80">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-sm font-bold text-slate-800">バイト先・給料振込日設定</h2>
            {hiddenShiftKeys.length > 0 && (
              <button
                type="button"
                onClick={() => { setHiddenShiftKeys([]); showToast('削除したシフト履歴候補を復元しました'); }}
                className="text-[10px] text-slate-500 hover:text-slate-800 underline"
              >
                非表示履歴を復元 ({hiddenShiftKeys.length})
              </button>
            )}
          </div>
          <p className="text-[11px] text-slate-500 mb-3">
            設定した「翌月の振込日」に合わせて、前月分の給料日がカレンダーへ自動記入され、入金日に口座残高へ反映されます。
          </p>
          {jobs.length === 0 ? (
            <div className="text-xs text-slate-400 bg-stone-50 p-3 rounded-xl mb-3 text-center">
              勤務先はまだ登録されていません
            </div>
          ) : (
            <div className="space-y-2 mb-4">
              {jobs.map(j => (
                <div key={j.id} className="p-3 bg-stone-50 rounded-xl border border-stone-200/60 space-y-2">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: j.color }} />
                      <span className="font-bold text-xs text-slate-800">{j.name}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <button onClick={() => startEditJob(j.id)} className="text-xs text-slate-600 font-medium">編集</button>
                      <button onClick={() => deleteJob(j.id)} className="text-xs text-rose-600 font-medium">削除</button>
                    </div>
                  </div>
                  <div className="text-[10px] text-slate-500 ml-5">
                    時給: {j.hourlyWage}円 / 交通費: {j.transportFee || 0}円 / {Number(j.closingDay) > 0 ? `${j.closingDay}日締め` : '月末締め'} / 休憩控除: {j.autoBreak ? 'ON' : 'OFF'} / 深夜割増: {j.nightBonus !== false ? 'ON' : 'OFF'}
                  </div>
                  <div className="ml-5 flex items-center space-x-2 text-xs">
                    <span className="text-[11px] font-bold text-slate-600">翌月の給料振込日:</span>
                    <select
                      value={j.payDay || 25}
                      onChange={e => updateJobPayDay(j.id, e.target.value)}
                      className="p-1 border border-stone-200 rounded-lg bg-white font-bold text-emerald-800 text-xs"
                    >
                      {Array.from({ length: 30 }).map((_, i) => (
                        <option key={i + 1} value={i + 1}>翌月 {i + 1}日</option>
                      ))}
                      <option value={31}>翌月 末日</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div id="job-form" className="border-t border-stone-100 pt-3 space-y-2.5 text-xs">
            <div className="font-bold text-slate-600">{editingJobId ? '勤務先を編集' : '新しい勤務先を追加'}</div>
            {editingJobId && (
              <div className="text-[11px] text-slate-500">
                変更はこれから登録するシフトに使われます。登録済みシフトの金額と照合済みの振込額は変わりません。
              </div>
            )}
            <input type="text" placeholder="勤務先名（例：カフェ）" value={newJob.name} onChange={e => setNewJob({ ...newJob, name: e.target.value })} className="w-full p-2 border border-stone-200 rounded-xl bg-stone-50" />
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[10px] text-slate-400">時給 (円)</label>
                <input type="number" value={newJob.hourlyWage} onChange={e => setNewJob({ ...newJob, hourlyWage: Number(e.target.value) })} className="w-full p-2 border border-stone-200 rounded-xl bg-stone-50" />
              </div>
              <div>
                <label className="text-[10px] text-slate-400">交通費/回 (円)</label>
                <input type="number" value={newJob.transportFee} onChange={e => setNewJob({ ...newJob, transportFee: Number(e.target.value) })} className="w-full p-2 border border-stone-200 rounded-xl bg-stone-50" />
              </div>
              <div>
                <label className="text-[10px] text-slate-400">翌月振込日</label>
                <select
                  value={newJob.payDay}
                  onChange={e => setNewJob({ ...newJob, payDay: Number(e.target.value) })}
                  className="w-full p-2 border border-stone-200 rounded-xl bg-stone-50 font-bold"
                >
                  {Array.from({ length: 30 }).map((_, i) => (
                    <option key={i + 1} value={i + 1}>翌月{i + 1}日</option>
                  ))}
                  <option value={31}>翌月末日</option>
                </select>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <label className="text-[10px] text-slate-400 shrink-0">締め日</label>
              <select
                value={newJob.closingDay || 0}
                onChange={e => setNewJob({ ...newJob, closingDay: Number(e.target.value) })}
                className="flex-1 p-2 border border-stone-200 rounded-xl bg-stone-50 font-bold"
              >
                <option value={0}>月末締め</option>
                {Array.from({ length: 28 }).map((_, i) => (
                  <option key={i + 1} value={i + 1}>{i + 1}日締め</option>
                ))}
              </select>
            </div>
            {Number(newJob.closingDay) > 0 && (
              <div className="text-[10px] text-slate-500">
                例：{newJob.closingDay}日締めなら、前月{Number(newJob.closingDay) + 1}日〜当月{newJob.closingDay}日の勤務分が、翌月{newJob.payDay >= 31 ? '末日' : `${newJob.payDay}日`}に振り込まれます。
              </div>
            )}
            <div className="space-y-1.5 pt-1 text-slate-700">
              <label className="flex items-center space-x-1.5 cursor-pointer">
                <input type="checkbox" className="accent-slate-700" checked={newJob.autoBreak} onChange={e => setNewJob({ ...newJob, autoBreak: e.target.checked })} />
                <span>6h超で45分・8h超で60分休憩を自動控除</span>
              </label>
              <div className="flex items-center justify-between">
                <label className="flex items-center space-x-1.5 cursor-pointer">
                  <input type="checkbox" className="accent-slate-700" checked={newJob.nightBonus} onChange={e => setNewJob({ ...newJob, nightBonus: e.target.checked })} />
                  <span>深夜割増（22:00〜翌5:00は時給1.25倍）</span>
                </label>
                <input type="color" value={newJob.color} onChange={e => setNewJob({ ...newJob, color: e.target.value })} className="w-8 h-7 p-0 border border-stone-200 rounded" />
              </div>
            </div>
            {editingJobId ? (
              <div className="grid grid-cols-2 gap-2 mt-2">
                <button onClick={cancelJobEdit} className="w-full bg-stone-100 hover:bg-stone-200 text-slate-700 py-2.5 rounded-xl font-bold transition">キャンセル</button>
                <button onClick={saveJobEdit} className="w-full bg-slate-800 hover:bg-slate-700 text-white py-2.5 rounded-xl font-bold transition">変更を保存</button>
              </div>
            ) : (
              <button onClick={addJob} className="w-full bg-slate-800 hover:bg-slate-700 text-white py-2.5 rounded-xl font-bold mt-2 transition">勤務先を追加</button>
            )}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-200/80 space-y-3 text-xs">
          <div>
            <h2 className="text-sm font-bold text-slate-800">⚡ ワンタップ定型文（よく使う支出・予定）</h2>
            <p className="text-[11px] text-slate-500 mt-0.5">右下の「⚡」ボタンから1タップで即登録できるプリセットを管理できます。</p>
          </div>

          <div className="space-y-1.5">
            {templates.map(tpl => (
              <div key={tpl.id} className="flex justify-between items-center p-2.5 bg-stone-50 rounded-xl border border-stone-200/60">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: tpl.color }} />
                  <span className="font-bold text-slate-800">{tpl.title}</span>
                  <span className={`font-bold ${tpl.isExpense !== false ? 'text-rose-600' : 'text-emerald-700'}`}>
                    {tpl.isExpense !== false ? '-' : '+'}{Number(tpl.amount).toLocaleString()}円
                  </span>
                </div>
                <button onClick={() => deleteTemplate(tpl.id)} className="text-rose-600 font-medium">削除</button>
              </div>
            ))}
          </div>

          <div className="border-t border-stone-100 pt-2.5 space-y-2">
            <div className="font-bold text-slate-600">新しい定型文を追加</div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="項目名（例：学食）"
                value={newTemplate.title}
                onChange={e => setNewTemplate({ ...newTemplate, title: e.target.value })}
                className="col-span-2 p-2 border border-stone-200 rounded-xl bg-stone-50"
              />
              <input
                type="number"
                placeholder="金額"
                value={newTemplate.amount || ''}
                onChange={e => setNewTemplate({ ...newTemplate, amount: Number(e.target.value) })}
                className="p-2 border border-stone-200 rounded-xl bg-stone-50"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <select
                value={newTemplate.color}
                onChange={e => setNewTemplate({ ...newTemplate, color: e.target.value })}
                className="flex-1 p-2 border border-stone-200 rounded-xl bg-stone-50"
              >
                {COLOR_PALETTE.map(c => (
                  <option key={c.color} value={c.color}>{c.name}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={addTemplate}
                className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-xl font-bold"
              >
                追加
              </button>
            </div>
          </div>
        </div>
      </Fold>

      <Fold
        id="settings-display"
        variant="group"
        title="🌙 表示と通知（ダークモード、通知、生理周期）"
        summary={`ダークモード ${darkMode ? 'オン' : 'オフ'}・通知 ${notifPermission === 'granted' ? '許可済み' : '未許可'}・生理周期 ${cycleConfig.enabled ? 'オン' : 'オフ'}`}
        isOpen={isFoldOpen('set_display')}
        onToggle={() => toggleFold('set_display')}
      >
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-200/80 flex items-center justify-between text-xs">
          <div>
            <h2 className="text-sm font-bold text-slate-800">🌙 ダークモード表示</h2>
            <p className="text-[10px] text-slate-500 mt-0.5">夜間や暗い場所で見やすい配色に切り替えます</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={darkMode}
              onChange={e => setDarkMode(e.target.checked)}
            />
            <div className="w-10 h-5 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-slate-700"></div>
          </label>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-200/80 space-y-2.5 text-xs">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-bold text-slate-800">🔔 リマインド通知設定</h2>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
              notifPermission === 'granted' ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-100 text-slate-600'
            }`}>
              {notifPermission === 'granted' ? '通知許可済' : '未許可'}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            予定登録時にリマインド時間を指定すると、指定時刻に通知でお知らせします。ただし通知が届くのはこのアプリを開いている間だけです。閉じていても通知したい予定は、各予定の「通知」ボタンから.icsファイルを保存し、スマホ標準のカレンダーに追加してください（リマインド時間のアラーム付き）。
          </p>
          {notifPermission !== 'granted' && (
            <button
              type="button"
              onClick={requestNotificationPermission}
              className="w-full bg-slate-800 hover:bg-slate-700 text-white py-2.5 rounded-xl font-bold transition"
            >
              ブラウザ通知を許可する
            </button>
          )}
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-200/80 space-y-3 text-xs">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-sm font-bold text-slate-800">🌸 生理周期のメモ・予測（端末内限定）</h2>
              <p className="text-[10px] text-slate-500 mt-0.5">このデータは共有URLには一切含まれません</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={cycleConfig.enabled}
                onChange={e => setCycleConfig({ ...cycleConfig, enabled: e.target.checked })}
              />
              <div className="w-10 h-5 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-rose-500"></div>
            </label>
          </div>

          {cycleConfig.enabled && (
            <div className="pt-2 border-t border-stone-100 space-y-2.5">
              <CyclePrediction cycleAnalysis={cycleAnalysis} todayStr={todayStr} />
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] text-slate-500 font-bold mb-1">基準周期日数（日）</label>
                  <input
                    type="number"
                    min="20"
                    max="45"
                    value={cycleConfig.avgCycleDays}
                    onChange={e => setCycleConfig({ ...cycleConfig, avgCycleDays: Number(e.target.value) || 28 })}
                    className="w-full p-2 border border-stone-200 rounded-xl bg-stone-50 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 font-bold mb-1">平均生理期間（日）</label>
                  <input
                    type="number"
                    min="2"
                    max="10"
                    value={cycleConfig.avgPeriodDays}
                    onChange={e => setCycleConfig({ ...cycleConfig, avgPeriodDays: Number(e.target.value) || 5 })}
                    className="w-full p-2 border border-stone-200 rounded-xl bg-stone-50 font-bold"
                  />
                </div>
              </div>
              {cycleLogs.length > 0 && (
                <div className="bg-rose-50/70 p-2.5 rounded-xl border border-rose-200/70 space-y-1">
                  <div className="text-[10px] font-bold text-rose-900">記録履歴（予測に使う周期: {cycleAnalysis.effectiveCycleDays}日）</div>
                  {[...cycleLogs].sort((a, b) => b.startDate.localeCompare(a.startDate)).slice(0, 4).map(l => (
                    <div key={l.id} className="flex justify-between items-center text-[11px] text-slate-700">
                      <span>開始: {l.startDate} {l.endDate ? `〜 終了: ${l.endDate}` : '（未終了）'}</span>
                      <button
                        onClick={() => setCycleLogs(cycleLogs.filter(item => item.id !== l.id))}
                        className="text-rose-600 text-[10px]"
                      >
                        削除
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </Fold>

      <Fold
        id="settings-data"
        variant="group"
        title="📄 データ（CSV、バックアップ）"
        summary={'CSVの書き出し・取り込み、全データのバックアップ・復元'}
        isOpen={isFoldOpen('set_data')}
        onToggle={() => toggleFold('set_data')}
      >
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-200/80 space-y-3 text-xs">
          <h2 className="text-sm font-bold text-slate-800">📄 CSVの書き出し・取り込み（Excel / 家計簿移行）</h2>
          <button
            type="button"
            onClick={exportCSV}
            className="w-full bg-emerald-800 hover:bg-emerald-700 text-white py-2.5 rounded-xl font-bold transition"
          >
            全データをCSVファイルでダウンロード
          </button>
          <div className="pt-2 border-t border-stone-100 space-y-2">
            <div className="text-[11px] text-slate-500">
              CSV形式（<code>日付,終了日,種別,タイトル,金額</code>）のテキストを貼り付けて一括取り込みできます。
            </div>
            <textarea
              placeholder={"2026-11-15,2026-11-15,支出,カフェ代,550\n2026-11-16,2026-11-16,収入,臨時収入,3000"}
              value={csvImportText}
              onChange={e => setCsvImportText(e.target.value)}
              className="w-full p-2.5 border border-stone-200 rounded-xl h-20 text-[11px] font-mono bg-stone-50"
            />
            <button
              type="button"
              onClick={handleImportCSV}
              className="w-full bg-stone-100 hover:bg-stone-200 text-slate-800 border border-stone-200 py-2 rounded-xl font-bold"
            >
              CSVテキストからインポートする
            </button>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-200/80 space-y-3 text-xs">
          <h2 className="text-sm font-bold text-slate-800">JSONデータのバックアップ・復元</h2>
          <button onClick={exportBackup} className="w-full bg-stone-800 hover:bg-stone-700 text-white py-2.5 rounded-xl font-bold transition">
            現在の全データを書き出し＆コピー
          </button>
          <textarea
            placeholder="ここにバックアップ文字列を貼り付けて復元"
            value={backupText}
            onChange={e => setBackupText(e.target.value)}
            className="w-full p-2.5 border border-stone-200 rounded-xl h-20 text-[10px] font-mono bg-stone-50"
          />
          <button onClick={importBackup} className="w-full bg-stone-100 hover:bg-stone-200 text-slate-800 border border-stone-200 py-2.5 rounded-xl font-bold transition">
            貼り付けたデータから復元する
          </button>
        </div>
      </Fold>

      <Fold
        id="settings-help"
        variant="group"
        title="📱 使い方（ホーム画面追加、ショートカット連携）"
        summary={`${isStandalone ? 'ホーム画面のアプリで使用中' : 'ホーム画面への追加方法'}・iPhoneショートカット連携`}
        isOpen={isFoldOpen('set_help')}
        onToggle={() => toggleFold('set_help')}
      >
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-200/80 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-800">📱 スマホアプリ化（PWAホーム画面固定）</h2>
            {isStandalone && (
              <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                アプリモード起動中
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            ホーム画面に追加すると、ブラウザのURLバーが消えて通常のスマホアプリと同じ全画面表示・オフライン起動が可能になります。
          </p>
          {deferredPrompt ? (
            <button
              onClick={handleInstallPWA}
              className="w-full bg-emerald-800 hover:bg-emerald-700 text-white py-2.5 rounded-xl font-bold transition"
            >
              ホーム画面にアプリをインストールする
            </button>
          ) : (
            <div className="bg-stone-50 p-2.5 rounded-xl border border-stone-200/70 text-[11px] text-slate-600 space-y-1">
              <div>・<b>iPhone (Safari):</b> 下部の共有ボタン [↑] →「ホーム画面に追加」</div>
              <div>・<b>Android (Chrome):</b> 右上のメニュー [⋮] →「アプリをインストール」</div>
            </div>
          )}
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-200/80 space-y-2.5 text-xs">
          <h2 className="text-sm font-bold text-slate-800">🔗 iPhoneショートカット連携（Suica / Apple Pay）</h2>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            iPhone「ショートカット」のオートメーション（トリガー：<b>ウォレットで取引が行われたとき</b>）に以下を設定すると、タッチ決済した瞬間に金額と店名を自動記録できます。
          </p>
          <div className="bg-stone-50 p-3 rounded-xl border border-stone-200/80 space-y-2 text-[11px]">
            <div className="font-bold text-slate-700">自動即記録用URL:</div>
            <div className="font-mono text-[10px] bg-white p-2 rounded border border-stone-200 break-all text-slate-600">
              {baseAppUrl}?add_expense=[金額]&title=[加盟店]&method=ApplePay&auto=1
            </div>
          </div>
        </div>
      </Fold>
    </div>
  );
}
