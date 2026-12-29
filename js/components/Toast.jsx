function Toast({
  handleUndoDelete,
  toastMsg,
  undoSnapshot,
}) {
  return (
    <>
      {toastMsg && (
        <div role="status" aria-live="polite" className="fixed top-4 left-1/2 -translate-x-1/2 z-[70] bg-slate-900/95 text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-lg flex items-center space-x-3 border border-slate-700 max-w-[92vw]">
          <span className="truncate">{toastMsg}</span>
          {undoSnapshot && (
            <button
              type="button"
              onClick={handleUndoDelete}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 px-3 py-1.5 rounded-full text-[11px] font-bold shrink-0"
            >
              元に戻す
            </button>
          )}
        </div>
      )}
    </>
  );
}
