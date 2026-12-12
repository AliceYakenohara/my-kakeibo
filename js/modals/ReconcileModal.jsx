function ReconcileModal({
  paydayActuals,
  reconcileTarget,
  setPaydayActuals,
  setReconcileTarget,
  showToast,
}) {
  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-sm rounded-2xl p-5 space-y-4 shadow-2xl text-xs">
        <div className="flex justify-between items-center border-b border-stone-100 pb-2">
          <h3 className="font-bold text-sm text-slate-800">実振込額の照合（{reconcileTarget.title}）</h3>
          <button onClick={() => setReconcileTarget(null)} className="text-slate-400 text-base">✕</button>
        </div>
        <div className="space-y-3">
          <div className="bg-stone-50 p-3 rounded-xl border border-stone-200 flex justify-between">
            <span className="text-slate-500">シフト計算上の給与見込:</span>
            <span className="font-bold text-slate-800">{Number(reconcileTarget.calculated).toLocaleString()}円</span>
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">実際に口座へ振り込まれた金額 (円)</label>
            <input
              type="number"
              value={reconcileTarget.actualInput}
              onChange={e => setReconcileTarget({ ...reconcileTarget, actualInput: Number(e.target.value) })}
              className="w-full p-2.5 border border-stone-200 rounded-xl font-bold text-base text-right bg-stone-50"
            />
          </div>
          <div className="flex justify-between items-center bg-emerald-50 p-2.5 rounded-xl border border-emerald-200">
            <span className="text-emerald-900 font-bold">計算額との差額:</span>
            <span className={`font-bold text-sm ${
              reconcileTarget.actualInput - reconcileTarget.calculated === 0 ? 'text-emerald-700' : 'text-rose-600'
            }`}>
              {reconcileTarget.actualInput - reconcileTarget.calculated > 0 ? '+' : ''}
              {(reconcileTarget.actualInput - reconcileTarget.calculated).toLocaleString()}円
            </span>
          </div>
        </div>
        <div className="flex space-x-2 pt-1">
          {paydayActuals[reconcileTarget.key] !== undefined && (
            <button
              type="button"
              onClick={() => {
                const next = { ...paydayActuals };
                delete next[reconcileTarget.key];
                setPaydayActuals(next);
                setReconcileTarget(null);
                showToast('計算見込額に戻しました');
              }}
              className="px-3 py-2.5 bg-stone-100 text-slate-600 rounded-xl font-bold"
            >
              照合解除
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setPaydayActuals(prev => ({ ...prev, [reconcileTarget.key]: Number(reconcileTarget.actualInput) }));
              setReconcileTarget(null);
              showToast('実振込額を保存し口座残高に反映しました');
            }}
            className="flex-1 bg-emerald-800 hover:bg-emerald-700 text-white py-2.5 rounded-xl font-bold"
          >
            この実振込額で確定する
          </button>
        </div>
      </div>
    </div>
  );
}
