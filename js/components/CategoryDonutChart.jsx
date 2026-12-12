function CategoryDonutChart({ breakdown, totalExpense, darkMode }) {
  if (!breakdown || breakdown.length === 0 || totalExpense <= 0) {
    return (
      <div className="text-center py-6 text-xs text-slate-400">
        今月の支出データはまだありません
      </div>
    );
  }

  const size = 140;
  const stroke = 22;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  let cumulativePct = 0;

  return (
    <div className="flex items-center justify-between gap-4 pt-1">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          {breakdown.map((item) => {
            const dash = (item.pct / 100) * circumference;
            const offset = -((cumulativePct / 100) * circumference);
            cumulativePct += item.pct;
            return (
              <circle
                key={item.name}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="transparent"
                stroke={item.color}
                strokeWidth={stroke}
                strokeDasharray={`${dash} ${circumference}`}
                strokeDashoffset={offset}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[9px] text-slate-400 font-bold">支出合計</span>
          <span className={`text-xs font-bold ${darkMode ? 'text-slate-100' : 'text-slate-800'}`}>
            {totalExpense.toLocaleString()}円
          </span>
        </div>
      </div>

      <div className="flex-1 space-y-1.5 text-xs">
        {breakdown.map((item) => (
          <div key={item.name} className="flex items-center justify-between">
            <div className="flex items-center space-x-1.5 truncate">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
              <span className="font-bold text-slate-700 truncate">{item.name}</span>
            </div>
            <div className="text-right shrink-0 ml-2">
              <span className="font-bold text-slate-800">{item.amount.toLocaleString()}円</span>
              <span className="text-[10px] text-slate-400 ml-1">({item.pct}%)</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
