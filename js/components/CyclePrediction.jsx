// 生理周期の予測（次回の予定日・あと何日・周期の平均とばらつき）。データは端末内のみ
function CyclePrediction({ cycleAnalysis, todayStr, compact = false }) {
  const { cycleStats, nextStart, effectiveCycleDays } = cycleAnalysis;
  const disclaimer = '予測は目安です。避妊や病気の診断には使えません。';

  if (!nextStart) {
    return (
      <div className="bg-white/80 border border-rose-200/70 rounded-xl p-2.5 text-[11px] text-rose-900 space-y-1">
        <div>生理が始まった日を「日詳細」で記録すると、次回の予定日を予測します。</div>
        <div className="text-[10px] text-rose-700/80">{disclaimer}</div>
      </div>
    );
  }

  const daysLeft = Math.round((parseDateLocal(nextStart) - parseDateLocal(todayStr)) / 86400000);
  const nextLabel = nextStart.slice(5).replace('-', '/');
  const countdown = daysLeft > 0
    ? `あと${daysLeft}日`
    : daysLeft === 0
    ? '今日'
    : `予定日から${-daysLeft}日経過`;

  const basisNote = cycleStats.usingConfigCycle
    ? `記録がまだ少ないため、設定した周期（${effectiveCycleDays}日）で計算しています（周期が${cycleStats.minCyclesForAverage}回分たまると記録から計算します）`
    : `記録した周期の平均（${effectiveCycleDays}日）で計算しています`;

  if (compact) {
    return (
      <div className="bg-white/80 border border-rose-200/70 rounded-xl p-2.5 text-[11px] text-rose-900 space-y-0.5">
        <div>
          次回の予定日 <b>{nextLabel}</b>（{countdown}）
        </div>
        <div className="text-[10px] text-rose-700/80">
          {cycleStats.usingConfigCycle ? `設定の周期（${effectiveCycleDays}日）で計算中・` : ''}{disclaimer}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white/80 border border-rose-200/70 rounded-xl p-3 space-y-2 text-[11px] text-rose-900">
      <div className="flex items-baseline justify-between">
        <span className="font-bold">次回の予定日</span>
        <span>
          <b className="text-base">{nextStart.replace(/-/g, '/')}</b>
          <span className="ml-1.5 font-bold">{countdown}</span>
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 text-[10px]">
        <div className="bg-rose-50/80 rounded-lg p-2 border border-rose-100">
          <div className="text-rose-700/80">周期の平均</div>
          <div className="font-bold text-[12px]">
            {cycleStats.average !== null ? `${cycleStats.average}日` : '—'}
          </div>
          <div className="text-rose-700/70">記録した周期 {cycleStats.count}回分</div>
        </div>
        <div className="bg-rose-50/80 rounded-lg p-2 border border-rose-100">
          <div className="text-rose-700/80">ばらつき</div>
          <div className="font-bold text-[12px]">
            {cycleStats.stdDev !== null ? `±${cycleStats.stdDev}日` : '—'}
          </div>
          <div className="text-rose-700/70">
            {cycleStats.min !== null ? `最短${cycleStats.min}日・最長${cycleStats.max}日` : '周期の記録なし'}
          </div>
        </div>
      </div>
      <div className="text-[10px] text-rose-800">{basisNote}</div>
      <div className="text-[10px] text-rose-700/80">{disclaimer} データはこの端末の中だけに保存し、共有URLには含めません。</div>
    </div>
  );
}
