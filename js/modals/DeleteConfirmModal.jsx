function DeleteConfirmModal({
  deleteConfirmModal,
  executeDeleteEvent,
  setDeleteConfirmModal,
}) {
  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-sm rounded-2xl p-5 space-y-4 shadow-2xl text-xs">
        <div className="font-bold text-sm text-slate-800">予定の削除確認</div>
        <p className="text-slate-600 leading-relaxed">
          「<b>{deleteConfirmModal.ev.title}</b>」（{deleteConfirmModal.ev.date}）を削除しますか？
          {deleteConfirmModal.isGroup && (
            <span className="block mt-1 text-amber-800 font-bold">
              ※ この予定は {deleteConfirmModal.groupCount}件の繰り返しグループに属しています。
            </span>
          )}
        </p>
        <div className="space-y-2 pt-1">
          <button
            type="button"
            onClick={() => executeDeleteEvent('single')}
            className="w-full bg-rose-600 hover:bg-rose-500 text-white py-2.5 rounded-xl font-bold"
          >
            この予定のみ削除する
          </button>
          {deleteConfirmModal.isGroup && (
            <button
              type="button"
              onClick={() => executeDeleteEvent('group')}
              className="w-full bg-rose-800 hover:bg-rose-700 text-white py-2.5 rounded-xl font-bold"
            >
              繰り返しグループ全体（{deleteConfirmModal.groupCount}件）を削除
            </button>
          )}
          <button
            type="button"
            onClick={() => setDeleteConfirmModal(null)}
            className="w-full bg-stone-100 hover:bg-stone-200 text-slate-700 py-2.5 rounded-xl font-bold"
          >
            キャンセル
          </button>
        </div>
      </div>
    </div>
  );
}
