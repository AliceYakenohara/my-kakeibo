// クレジットカードの締め日・引き落とし日の設定と、[クレカ] 付き支出の一括変更
const CARD_DAY_OPTIONS = [...Array.from({ length: 30 }, (_, i) => i + 1), 31];

function CardSettings({ cards, setCards, events, setEvents, showToast }) {
  const [newCardName, setNewCardName] = useState('');
  const [bulkCardId, setBulkCardId] = useState('');
  const [bulkSelected, setBulkSelected] = useState([]);

  const updateCard = (id, patch) => {
    setCards(prev => prev.map(c => (c.id === id ? { ...c, ...patch } : c)));
  };

  const addCard = () => {
    const name = newCardName.trim() || `カード${cards.length + 1}`;
    setCards(prev => [...prev, { id: 'card_' + Date.now(), name, ...CARD_DEFAULTS }]);
    setNewCardName('');
    showToast(`「${name}」を追加しました（末日締め・翌月27日引き落とし）`);
  };

  const deleteCard = (card) => {
    if (cards.length <= 1) {
      showToast('カードは1枚以上必要です');
      return;
    }
    const used = events.filter(ev => isCardExpense(ev) && ev.cardId === card.id).length;
    const fallback = cards.find(c => c.id !== card.id);
    const msg = used > 0
      ? `「${card.name}」を削除しますか？\nこのカードの利用 ${used}件 は「${fallback.name}」の設定で計算します。`
      : `「${card.name}」を削除しますか？`;
    if (!window.confirm(msg)) return;
    setCards(prev => prev.filter(c => c.id !== card.id));
    if (used > 0) {
      setEvents(prev => prev.map(ev => (isCardExpense(ev) && ev.cardId === card.id ? { ...ev, cardId: fallback.id } : ev)));
    }
    showToast(`「${card.name}」を削除しました`);
  };

  // 一括変更の候補：タイトルに [クレカ] が付いた、現金・口座扱いの支出
  const candidates = useMemo(
    () => events
      .filter(ev => ev && ev.isExpense && !ev.isShift && Number(ev.amount) > 0 && ev.paymentMethod !== 'card'
        && /[\[［]クレカ[\]］]/.test(ev.title || ''))
      .sort((a, b) => b.date.localeCompare(a.date)),
    [events]
  );

  const toggleBulk = (id) => {
    setBulkSelected(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  };

  const applyBulk = () => {
    const targetCard = cards.find(c => c.id === bulkCardId) || cards[0];
    const ids = bulkSelected.filter(id => candidates.some(ev => ev.id === id));
    if (!targetCard || ids.length === 0) return;
    if (!window.confirm(`選んだ ${ids.length}件 を「${targetCard.name}」のクレカ支出に変更しますか？\n口座残高からは利用日ではなく引き落とし日に引かれるようになります。`)) return;
    setEvents(prev => prev.map(ev => (ids.includes(ev.id)
      ? { ...ev, paymentMethod: 'card', cardId: targetCard.id, cardBilledDate: '' }
      : ev)));
    setBulkSelected([]);
    showToast(`${ids.length}件をクレカ支出に変更しました`);
  };

  const selectClass = 'w-full p-1.5 border border-stone-200 rounded-lg bg-white font-bold text-[11px]';

  return (
    <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-200/80 space-y-3 text-xs">
      <div>
        <h2 className="text-sm font-bold text-slate-800">💳 クレジットカード（締め日・引き落とし日）</h2>
        <p className="text-[10px] text-slate-500 mt-0.5">
          クレカの支出は利用日には口座残高から引かず、引き落とし日にまとめて引きます。予算とカテゴリは利用日で数えます。
        </p>
      </div>

      <div className="space-y-2.5">
        {cards.map(card => {
          const sample = getCardBilling(getLocalDateStr(), card);
          return (
            <div key={card.id} className="bg-stone-50 p-2.5 rounded-xl border border-stone-200/70 space-y-2">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={card.name}
                  onChange={e => updateCard(card.id, { name: e.target.value })}
                  className="flex-1 p-1.5 border border-stone-200 rounded-lg bg-white font-bold"
                />
                <button type="button" onClick={() => deleteCard(card)} className="text-[11px] text-rose-600 font-bold px-1">
                  削除
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <div>
                  <label className="block text-[10px] text-slate-500 font-bold mb-0.5">締め日</label>
                  <select
                    value={Number(card.closingDay) >= 31 ? 31 : Number(card.closingDay) || 31}
                    onChange={e => updateCard(card.id, { closingDay: Number(e.target.value) })}
                    className={selectClass}
                  >
                    {CARD_DAY_OPTIONS.map(d => <option key={d} value={d}>{formatCardDay(d)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 font-bold mb-0.5">引き落とし月</label>
                  <select
                    value={Number(card.withdrawMonthOffset) === 0 ? 0 : 1}
                    onChange={e => updateCard(card.id, { withdrawMonthOffset: Number(e.target.value) })}
                    className={selectClass}
                  >
                    <option value={0}>当月</option>
                    <option value={1}>翌月</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 font-bold mb-0.5">引き落とし日</label>
                  <select
                    value={Number(card.withdrawDay) >= 31 ? 31 : Number(card.withdrawDay) || 27}
                    onChange={e => updateCard(card.id, { withdrawDay: Number(e.target.value) })}
                    className={selectClass}
                  >
                    {CARD_DAY_OPTIONS.map(d => <option key={d} value={d}>{formatCardDay(d)}</option>)}
                  </select>
                </div>
              </div>
              {sample && (
                <div className="text-[10px] text-slate-500">
                  例：今日の利用 → {sample.closingDate.replace(/-/g, '/')} 締め → <b className="text-slate-700">{sample.withdrawDate.replace(/-/g, '/')}</b> 引き落とし
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          placeholder="カード名（例：楽天カード）"
          value={newCardName}
          onChange={e => setNewCardName(e.target.value)}
          className="flex-1 p-2 border border-stone-200 rounded-xl bg-stone-50"
        />
        <button type="button" onClick={addCard} className="bg-slate-800 hover:bg-slate-700 text-white px-3 rounded-xl font-bold">
          ＋ 追加
        </button>
      </div>
      <p className="text-[10px] text-slate-400">
        設定を変えると、まだ引き落とし日が来ていない分だけ計算し直します。引き落とし済みの分は変わりません。
      </p>

      {candidates.length > 0 && (
        <div className="pt-2 border-t border-stone-100 space-y-2">
          <div className="text-[11px] font-bold text-slate-700">
            「[クレカ]」が付いた支出（{candidates.length}件）をクレカ扱いに変更できます
          </div>
          <div className="text-[10px] text-slate-500">自動では変更しません。変更するものを選んでください。</div>
          <div className="max-h-40 overflow-y-auto divide-y divide-stone-100 border border-stone-200 rounded-xl bg-stone-50">
            {candidates.map(ev => (
              <label key={ev.id} className="flex items-center justify-between p-2 cursor-pointer">
                <span className="flex items-center gap-2 min-w-0">
                  <input
                    type="checkbox"
                    checked={bulkSelected.includes(ev.id)}
                    onChange={() => toggleBulk(ev.id)}
                    className="accent-slate-800"
                  />
                  <span className="truncate text-slate-700">{ev.date.slice(5).replace('-', '/')} {ev.title}</span>
                </span>
                <span className="shrink-0 ml-2 font-bold text-slate-600">{Number(ev.amount).toLocaleString()}円</span>
              </label>
            ))}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setBulkSelected(bulkSelected.length === candidates.length ? [] : candidates.map(ev => ev.id))}
              className="bg-stone-100 hover:bg-stone-200 text-slate-700 px-2.5 rounded-xl font-bold text-[11px]"
            >
              {bulkSelected.length === candidates.length ? 'すべて解除' : 'すべて選択'}
            </button>
            {cards.length > 1 && (
              <select value={bulkCardId || cards[0].id} onChange={e => setBulkCardId(e.target.value)} className="p-1.5 border border-stone-200 rounded-xl bg-white font-bold text-[11px]">
                {cards.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            )}
            <button
              type="button"
              onClick={applyBulk}
              disabled={bulkSelected.length === 0}
              className={`flex-1 py-2 rounded-xl font-bold text-white text-[11px] ${bulkSelected.length === 0 ? 'bg-stone-300' : 'bg-slate-800 hover:bg-slate-700'}`}
            >
              選んだ {bulkSelected.length}件 をクレカにする
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
