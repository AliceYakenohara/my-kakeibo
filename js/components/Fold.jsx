// 見出しをタップして開閉する箱。閉じているときは要点（summary）を1行で出す
//   variant="card"  : 中身ごと1枚のカードにする（収支タブ）
//   variant="group" : 見出しだけカードにして、中のカードをその下に並べる（設定タブ）
function Fold({ id, title, summary, isOpen, onToggle, variant = 'card', className, children }) {
  const header = (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={isOpen}
      className="w-full flex items-center justify-between gap-2 text-left"
    >
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 text-sm font-bold text-slate-800">{title}</span>
        {!isOpen && summary && (
          <span className="block text-[11px] text-slate-500 truncate mt-0.5">{summary}</span>
        )}
      </span>
      <span className="text-slate-400 text-[11px] shrink-0">{isOpen ? '閉じる ▲' : '開く ▼'}</span>
    </button>
  );

  if (variant === 'group') {
    return (
      <section id={id} className="space-y-2.5">
        <div className="bg-white px-4 py-3 rounded-2xl shadow-sm border border-stone-200/80">{header}</div>
        {isOpen && <div className="space-y-3.5 pl-2 border-l-2 border-stone-200/80">{children}</div>}
      </section>
    );
  }

  return (
    <div id={id} className={className || 'bg-white p-4 rounded-2xl shadow-sm border border-stone-200/80'}>
      {header}
      {isOpen && <div className="mt-3 space-y-3 text-xs">{children}</div>}
    </div>
  );
}
