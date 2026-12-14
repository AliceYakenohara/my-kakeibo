function FinanceView({
  wageAnalysis,
  birthDate,
  setBirthDate,
  accountStats,
  applySubscriptionsToCurrentMonth,
  autoPaydayEvents,
  budgetPercent,
  categoryBudgetStatusList,
  categoryExpenseBreakdown,
  darkMode,
  filteredFinanceList,
  isFoldOpen,
  toggleFold,
  getWithdrawDateOf,
  financeFilter,
  getCategoryNameByColor,
  isNearBudget,
  isOverBudget,
  isViewingShared,
  jobEarnedBreakdown,
  jumpToBudgetSettings,
  maxCompareEarned,
  maxCompareExpense,
  month,
  monthPrefix,
  monthlyBudget,
  monthlyStats,
  monthlySubTotal,
  openEditModal,
  prevMonth,
  setFinanceFilter,
  setIsStatementModalOpen,
  setParsedStatements,
  setReconcileTarget,
  setStatementRawText,
  subscriptions,
  toggleComplete,
  usableRemainingThisMonth,
  year,
  yearlyAnalysis,
}) {
  const yen = (n) => `${Number(n || 0).toLocaleString()}円`;
  const man = (n) => `${Math.round((Number(n) || 0) / 1000) / 10}万円`;
  const fold = (key) => ({ isOpen: isFoldOpen(key), onToggle: () => toggleFold(key) });
  const yearIncome = yearlyAnalysis.monthlySeries.reduce((sum, m) => sum + m.income, 0);
  const yearExpense = yearlyAnalysis.monthlySeries.reduce((sum, m) => sum + m.expense, 0);
  const topCategory = categoryExpenseBreakdown[0];
  const monthPaydays = autoPaydayEvents.filter(p => p.date.startsWith(monthPrefix));
  const unreconciled = monthPaydays.filter(p => p.actualAmount === null).length;

  return (
    <div className="space-y-3.5">
      {!isViewingShared && (
        <Fold
          id="fin-money"
          title={`${month}月のマネー状況（3指標）`}
          summary={`口座 ${yen(accountStats.currentAccountBalance)}・今月使える ${yen(usableRemainingThisMonth)}・稼いだ +${yen(monthlyStats.earnedThisMonth)}`}
          {...fold('fin_money')}
        >
          <div className="flex justify-end">
            <button
              onClick={() => { setStatementRawText(''); setParsedStatements([]); setIsStatementModalOpen(true); }}
              className="text-[11px] bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200/80 px-2.5 py-1 rounded-lg font-bold transition"
            >
              ＋ 明細貼付
            </button>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="bg-slate-800 text-white p-3.5 rounded-xl flex justify-between items-center">
              <div>
                <div className="text-slate-300 text-[11px] font-bold">① 口座内金額（現在の実残高）</div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  今後の給料・予定反映後見込: {accountStats.projectedAccountBalance.toLocaleString()}円
                </div>
              </div>
              <div className={`text-xl font-bold ${accountStats.currentAccountBalance >= 0 ? 'text-white' : 'text-rose-300'}`}>
                {accountStats.currentAccountBalance.toLocaleString()}円
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div
                onClick={jumpToBudgetSettings}
                className={`p-3 rounded-xl border cursor-pointer transition ${
                  isOverBudget ? 'bg-rose-50 border-rose-200' : isNearBudget ? 'bg-amber-50 border-amber-200' : 'bg-stone-50 border-stone-200/80 hover:border-slate-400'
                }`}
              >
                <div className="text-slate-500 text-[11px] font-bold">② 今月使える金額 ⚙</div>
                <div className={`text-lg font-bold mt-1 ${usableRemainingThisMonth >= 0 ? 'text-slate-800' : 'text-rose-600'}`}>
                  {usableRemainingThisMonth >= 0 ? `${usableRemainingThisMonth.toLocaleString()}円` : `-${Math.abs(usableRemainingThisMonth).toLocaleString()}円`}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  予算 {monthlyBudget.toLocaleString()}円 − 支出 {monthlyStats.expense.toLocaleString()}円
                </div>
              </div>

              <div className="bg-emerald-50/70 p-3 rounded-xl border border-emerald-200/80">
                <div className="text-emerald-900 text-[11px] font-bold">③ 今月稼いだ金額</div>
                <div className="text-lg font-bold text-emerald-700 mt-1">
                  +{monthlyStats.earnedThisMonth.toLocaleString()}円
                </div>
                <div className="text-[10px] text-emerald-800/80 mt-0.5">
                  {month === 12 ? 1 : month + 1}月の給料日に口座へ振込
                </div>
              </div>
            </div>
          </div>
        </Fold>
      )}

      {!isViewingShared && (
        <Fold
          id="fin-wall"
          title={`🎓 ${year}年 年収の壁ナビ`}
          summary={`支給済み ${man(wageAnalysis.grossPaid)}・予定シフト込みの着地 ${man(wageAnalysis.grossLanding)}`}
          {...fold('fin_wall')}
        >
          <IncomeWallNavi
            year={year}
            wageAnalysis={wageAnalysis}
            birthDate={birthDate}
            setBirthDate={setBirthDate}
            bare
          />
        </Fold>
      )}

      {!isViewingShared && (
        <Fold
          id="fin-compare"
          title={`📊 前月（${prevMonth}月）との収支比較`}
          summary={`支出 前月比 ${monthlyStats.expenseDiff > 0 ? '+' : ''}${yen(monthlyStats.expenseDiff)}・稼いだ金額 前月比 ${monthlyStats.earnedDiff > 0 ? '+' : ''}${yen(monthlyStats.earnedDiff)}`}
          {...fold('fin_compare')}
        >

          <div className="grid grid-cols-2 gap-2.5">
            <div className="bg-stone-50 p-3 rounded-xl border border-stone-200/60 space-y-1.5">
              <div className="font-bold text-slate-700">支出の比較</div>
              <div className={`text-[11px] font-bold ${monthlyStats.expenseDiff <= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                前月比 {monthlyStats.expenseDiff > 0 ? `+${monthlyStats.expenseDiff.toLocaleString()}円` : `${monthlyStats.expenseDiff.toLocaleString()}円`}
              </div>
              <div className="space-y-1 text-[10px]">
                <div>
                  <div className="flex justify-between"><span>今月</span><b>{monthlyStats.expense.toLocaleString()}円</b></div>
                  <div className="w-full h-1.5 bg-stone-200 rounded-full overflow-hidden">
                    <div className="h-full bg-rose-500" style={{ width: `${Math.round((monthlyStats.expense / maxCompareExpense) * 100)}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-slate-400"><span>先月</span><span>{monthlyStats.prevExpense.toLocaleString()}円</span></div>
                  <div className="w-full h-1.5 bg-stone-200 rounded-full overflow-hidden">
                    <div className="h-full bg-slate-400" style={{ width: `${Math.round((monthlyStats.prevExpense / maxCompareExpense) * 100)}%` }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-stone-50 p-3 rounded-xl border border-stone-200/60 space-y-1.5">
              <div className="font-bold text-slate-700">稼いだ金額の比較</div>
              <div className={`text-[11px] font-bold ${monthlyStats.earnedDiff >= 0 ? 'text-emerald-700' : 'text-amber-700'}`}>
                前月比 {monthlyStats.earnedDiff >= 0 ? `+${monthlyStats.earnedDiff.toLocaleString()}円` : `${monthlyStats.earnedDiff.toLocaleString()}円`}
              </div>
              <div className="space-y-1 text-[10px]">
                <div>
                  <div className="flex justify-between"><span>今月</span><b>+{monthlyStats.earnedThisMonth.toLocaleString()}円</b></div>
                  <div className="w-full h-1.5 bg-stone-200 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-600" style={{ width: `${Math.round((monthlyStats.earnedThisMonth / maxCompareEarned) * 100)}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-slate-400"><span>先月</span><span>+{monthlyStats.prevEarned.toLocaleString()}円</span></div>
                  <div className="w-full h-1.5 bg-stone-200 rounded-full overflow-hidden">
                    <div className="h-full bg-slate-400" style={{ width: `${Math.round((monthlyStats.prevEarned / maxCompareEarned) * 100)}%` }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Fold>
      )}

      {!isViewingShared && (
        <Fold
          id="fin-trend"
          title={`📈 ${year}年 12か月収支推移`}
          summary={`${year}年の収入 ${yen(yearIncome)}・支出 ${yen(yearExpense)}`}
          {...fold('fin_trend')}
        >
          <div className="flex justify-end">
            <div className="flex items-center space-x-2 text-[10px]">
              <span className="flex items-center gap-1"><span className="w-2 h-2 bg-emerald-600 rounded inline-block" />収入</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 bg-rose-500 rounded inline-block" />支出</span>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-1 items-end h-28 pt-3 px-1 bg-stone-50 rounded-xl border border-stone-200/60">
            {yearlyAnalysis.monthlySeries.map(m => {
              const incH = Math.round((m.income / yearlyAnalysis.maxMonthlyVal) * 76);
              const expH = Math.round((m.expense / yearlyAnalysis.maxMonthlyVal) * 76);
              const isCurrentM = m.month === month;
              return (
                <div key={m.month} className="flex flex-col items-center justify-end h-full pb-1">
                  <div className="flex items-end space-x-0.5 h-20">
                    <div
                      title={`${m.month}月収入: ${m.income.toLocaleString()}円`}
                      className="w-1.5 bg-emerald-600 rounded-t transition-all"
                      style={{ height: `${Math.max(incH, m.income > 0 ? 4 : 0)}px` }}
                    />
                    <div
                      title={`${m.month}月支出: ${m.expense.toLocaleString()}円`}
                      className="w-1.5 bg-rose-500 rounded-t transition-all"
                      style={{ height: `${Math.max(expH, m.expense > 0 ? 4 : 0)}px` }}
                    />
                  </div>
                  <span className={`text-[9px] mt-1 ${isCurrentM ? 'font-bold text-slate-900 underline' : 'text-slate-400'}`}>
                    {m.month}
                  </span>
                </div>
              );
            })}
          </div>
        </Fold>
      )}

      {!isViewingShared && (
        <Fold
          id="fin-budget"
          className={`p-4 rounded-2xl shadow-sm border transition ${
            isOverBudget
              ? 'bg-rose-50/70 border-rose-300'
              : isNearBudget
              ? 'bg-amber-50/70 border-amber-300'
              : 'bg-white border-stone-200/80'
          }`}
          title={<>
            <span>{month}月の予算管理</span>
            {isOverBudget && (
              <span className="bg-rose-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                全体超過
              </span>
            )}
          </>}
          summary={monthlyBudget > 0
            ? `支出 ${yen(monthlyStats.expense)} / 予算 ${yen(monthlyBudget)}（${budgetPercent}%）`
            : `支出 ${yen(monthlyStats.expense)}（予算は未設定）`}
          {...fold('fin_budget')}
        >
          <div className="flex justify-end">
            <button
              onClick={jumpToBudgetSettings}
              className="text-[11px] text-slate-600 hover:text-slate-900 bg-stone-100 px-2.5 py-1 rounded-lg font-bold"
            >
              予算設定 ⚙
            </button>
          </div>

          {monthlyBudget > 0 && (
            <div className="space-y-1">
              <div className="flex justify-between items-baseline text-xs">
                <span className="text-slate-500">全体支出消化:</span>
                <span className="font-bold text-slate-800">
                  {monthlyStats.expense.toLocaleString()} / {monthlyBudget.toLocaleString()}円 ({budgetPercent}%)
                </span>
              </div>
              <div className="w-full h-2.5 bg-stone-200/80 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isOverBudget ? 'bg-rose-600' : isNearBudget ? 'bg-amber-500' : 'bg-emerald-700'
                  }`}
                  style={{ width: `${budgetPercent}%` }}
                />
              </div>
            </div>
          )}

          {categoryBudgetStatusList.some(c => c.limit > 0) && (
            <div className="pt-2 border-t border-stone-100 space-y-2 text-xs">
              <div className="text-[11px] font-bold text-slate-500">カテゴリ別の予算状況</div>
              {categoryBudgetStatusList.filter(c => c.limit > 0).map(cat => (
                <div key={cat.name} className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="flex items-center gap-1.5 font-bold text-slate-700">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }} />
                      {cat.name}
                    </span>
                    <span className={`font-bold ${cat.isOver ? 'text-rose-600' : 'text-slate-700'}`}>
                      {cat.spent.toLocaleString()} / {cat.limit.toLocaleString()}円 ({cat.pct}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-stone-200/80 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${cat.pct}%`,
                        backgroundColor: cat.isOver ? '#E11D48' : cat.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Fold>
      )}

      <Fold
        id="fin-category"
        title={`${month}月のカテゴリ別支出内訳`}
        summary={topCategory ? `いちばん多いのは ${topCategory.name} ${yen(topCategory.amount)}（${topCategory.pct}%）` : '今月の支出はまだありません'}
        {...fold('fin_category')}
      >
        <div className="text-right text-[10px] text-slate-400">カテゴリ色別に自動集計</div>
        <CategoryDonutChart
          breakdown={categoryExpenseBreakdown}
          totalExpense={monthlyStats.expense}
          darkMode={darkMode}
        />
      </Fold>

      {!isViewingShared && subscriptions.length > 0 && (
        <Fold
          id="fin-subs"
          title="🔄 毎月の固定費・サブスク"
          summary={`固定費 ${subscriptions.length}件・月${yen(monthlySubTotal)}`}
          {...fold('fin_subs')}
        >
          <div className="flex justify-between items-center">
            <div>
              <div className="text-[11px] text-slate-500">
                登録中 {subscriptions.length}件 / 月額合計: <b className="text-rose-600">{monthlySubTotal.toLocaleString()}円</b>
              </div>
            </div>
            <button
              type="button"
              onClick={applySubscriptionsToCurrentMonth}
              className="bg-slate-800 hover:bg-slate-700 text-white px-3 py-1.5 rounded-xl font-bold text-[11px]"
            >
              {month}月分に反映
            </button>
          </div>
        </Fold>
      )}

      {!isViewingShared && (jobEarnedBreakdown.length > 0 || monthlyStats.paydayThisMonth > 0 || autoPaydayEvents.some(p => p.date.startsWith(monthPrefix))) && (
        <Fold
          id="fin-payroll"
          title="バイト給与・振込額照合"
          summary={`今月の給料日 ${monthPaydays.length}件${unreconciled > 0 ? `（未照合 ${unreconciled}件）` : ''}・今月稼働 +${yen(monthlyStats.earnedThisMonth)}`}
          {...fold('fin_payroll')}
        >

          {autoPaydayEvents.filter(p => p.date.startsWith(monthPrefix)).map(p => {
            const diff = p.actualAmount !== null ? p.actualAmount - p.calculatedAmount : 0;
            return (
              <div key={p.id} className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <div>
                    <div className="font-bold text-emerald-950">{p.title}（{p.date.slice(5)}）</div>
                    <div className="text-[10px] text-emerald-800 mt-0.5">
                      計算上の見込額: <b>{Number(p.calculatedAmount).toLocaleString()}円</b>
                      {p.actualAmount !== null && (
                        <span className={`ml-2 font-bold ${diff === 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                          （差額: {diff > 0 ? `+${diff.toLocaleString()}` : diff.toLocaleString()}円）
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-base font-bold text-emerald-700">
                      +{Number(p.amount).toLocaleString()}円
                    </div>
                    <div className="text-[9px] text-emerald-700">
                      {p.actualAmount !== null ? '実振込額を反映中' : '計算見込額'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setReconcileTarget({
                    key: p.paydayKey,
                    title: p.title,
                    calculated: p.calculatedAmount,
                    actualInput: p.actualAmount !== null ? p.actualAmount : p.calculatedAmount,
                  })}
                  className="w-full bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 py-1.5 rounded-lg font-bold text-[11px]"
                >
                  {p.actualAmount !== null ? '実際の振込額を修正する' : '実際の振込額を入力して照合する'}
                </button>
              </div>
            );
          })}

          {jobEarnedBreakdown.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-slate-500">{month}月稼働分の勤務先別内訳（翌月振込）</div>
              {jobEarnedBreakdown.map(jb => (
                <div key={jb.id} className="flex justify-between items-center text-xs bg-stone-50 p-2.5 rounded-xl border border-stone-200/60">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: jb.color }} />
                      <span className="font-bold text-slate-700">{jb.name}</span>
                      <span className="text-slate-400 text-[10px]">({jb.count}回 / {jb.totalHours}h)</span>
                    </div>
                    <div className="text-[10px] text-slate-500 ml-4 mt-0.5">
                      振込予定日: <b>{jb.paydayStr}</b>（翌月{jb.payDay === 31 ? '末日' : `${jb.payDay}日`}）
                    </div>
                  </div>
                  <span className="font-bold text-emerald-700">+{Number(jb.totalPay).toLocaleString()}円</span>
                </div>
              ))}
            </div>
          )}
        </Fold>
      )}

      <Fold
        id="fin-history"
        title={`${month}月の履歴一覧`}
        summary={`${filteredFinanceList.length}件（${financeFilter === 'income' ? '収入・稼働' : financeFilter === 'expense' ? '支出' : 'すべて'}）`}
        {...fold('fin_history')}
      >
        <div className="flex justify-end">
          <div className="flex space-x-1 text-[11px] bg-stone-100 p-1 rounded-lg">
            <button onClick={() => setFinanceFilter('all')} className={`px-2.5 py-0.5 rounded-md ${financeFilter === 'all' ? 'bg-white shadow-sm font-bold text-slate-800' : 'text-slate-500'}`}>すべて</button>
            <button onClick={() => setFinanceFilter('income')} className={`px-2.5 py-0.5 rounded-md ${financeFilter === 'income' ? 'bg-white shadow-sm font-bold text-emerald-700' : 'text-slate-500'}`}>収入・稼働</button>
            <button onClick={() => setFinanceFilter('expense')} className={`px-2.5 py-0.5 rounded-md ${financeFilter === 'expense' ? 'bg-white shadow-sm font-bold text-rose-600' : 'text-slate-500'}`}>支出</button>
          </div>
        </div>

        <div className="divide-y divide-stone-100">
          {filteredFinanceList.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400">該当するデータがありません</div>
          ) : (
            filteredFinanceList.map(ev => (
              <div key={ev.id} className="py-2.5 flex justify-between items-center">
                <div className="flex items-center space-x-2.5">
                  {!isViewingShared && !ev.isAutoPayday && !ev.isCardWithdrawal && (
                    <button onClick={() => toggleComplete(ev.id)} className="text-base text-slate-400 hover:text-slate-700">
                      {isEffectivelyDone(ev) ? '☑' : '☐'}
                    </button>
                  )}
                  <div>
                    <div className="text-xs font-bold text-slate-800">{ev.title}</div>
                    <div className="text-[10px] text-slate-400">
                      {ev.date.slice(5)} ・ {ev.isAutoPayday ? '給料振込' : ev.isCardWithdrawal ? `口座から引き落とし・支出の集計外` : ev.isShift ? '稼働分(翌月払)' : getCategoryNameByColor(ev.color)}
                      {isCardExpense(ev) && !isViewingShared ? ` ・💳${getWithdrawDateOf(ev).slice(5).replace('-', '/')}引き落とし` : ''}
                      {isEffectivelyDone(ev) ? '・確定済' : '・予定'}
                    </div>
                    {ev.isCardWithdrawal && (
                      <details className="text-[10px] text-slate-500 mt-0.5">
                        <summary className="cursor-pointer font-bold">内訳（{ev.cardItems.length}件）</summary>
                        {ev.cardItems.map(item => (
                          <div key={item.id} className="flex justify-between gap-3">
                            <span className="truncate">{item.date.slice(5).replace('-', '/')} {item.title}</span>
                            <span className="shrink-0">{item.amount.toLocaleString()}円</span>
                          </div>
                        ))}
                      </details>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className={`text-sm font-bold ${ev.isExpense ? 'text-rose-600' : 'text-emerald-700'}`}>
                    {ev.isExpense ? '-' : '+'}{Number(ev.amount).toLocaleString()}円
                  </div>
                  {!isViewingShared && !ev.isAutoPayday && !ev.isCardWithdrawal && (
                    <button onClick={() => openEditModal(ev)} className="text-[11px] text-slate-600 hover:text-slate-900 font-bold">編集</button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </Fold>
    </div>
  );
}
