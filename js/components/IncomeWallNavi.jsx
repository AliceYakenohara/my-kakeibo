// 年収の壁ナビ
// 基準額は国税庁「令和８年度税制改正による所得税の基礎控除の引上げ等について」（令和8・9年分）と
// 日本年金機構「19歳以上23歳未満の方の被扶養者認定における年間収入要件」（令和7年10月〜）で確認した値。
// 住民税は国の一律の基準ではないため、自治体の案内による目安として表示する。

const WALL_RULES_YEARS = [2026, 2027];

// 親が受けられる控除額（子の給与収入＝通勤手当を除く、19〜22歳）。国税庁の特定親族特別控除の表
function parentDeductionFor(age, taxableSalary) {
  if (age === null) return null;
  if (age < 16) return { amount: 0, label: '16歳未満は扶養控除の対象外' };
  const man = taxableSalary / 10000;
  if (age >= 19 && age <= 22) {
    if (man <= 136) return { amount: 63, label: '特定扶養控除' };
    const table = [[159, 63], [164, 61], [169, 51], [174, 41], [179, 31], [184, 21], [189, 11], [194, 6], [197, 3]];
    for (const [limit, amount] of table) {
      if (man <= limit) return { amount, label: '特定親族特別控除' };
    }
    return { amount: 0, label: '控除なし' };
  }
  if (man <= 136) return { amount: 38, label: '一般の扶養控除' };
  return { amount: 0, label: '控除なし' };
}

function ageAtYearEnd(birthDate, year) {
  if (!birthDate || !/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) return null;
  // 12月31日時点の年齢（その年の誕生日は必ず迎えている）
  return year - Number(birthDate.slice(0, 4));
}

function WallBar({ title, sub, value, limit, unitNote, color, landing }) {
  const pct = Math.min(100, Math.round((value / limit) * 100));
  const landPct = Math.min(100, Math.round((landing / limit) * 100));
  const over = landing > limit;
  return (
    <div className="bg-stone-50 p-3 rounded-xl border border-stone-200/70 space-y-1.5">
      <div className="flex justify-between items-start gap-2">
        <div>
          <div className="font-bold text-slate-700">{title}</div>
          {sub && <div className="text-[10px] text-slate-500">{sub}</div>}
        </div>
        <span className={`font-bold text-[11px] shrink-0 ${over ? 'text-rose-600' : 'text-emerald-700'}`}>
          {over ? `見込みで ${(landing - limit).toLocaleString()}円 超過` : `あと ${(limit - landing).toLocaleString()}円`}
        </span>
      </div>
      <div className="relative w-full h-2.5 bg-stone-200 rounded-full overflow-hidden">
        <div className={`absolute inset-y-0 left-0 rounded-full opacity-35 ${over ? 'bg-rose-600' : color}`} style={{ width: `${landPct}%` }} />
        <div className={`absolute inset-y-0 left-0 rounded-full ${pct >= 100 ? 'bg-rose-600' : color}`} style={{ width: `${pct}%` }} />
      </div>
      <div className="flex justify-between text-[10px] text-slate-500">
        <span>支給済 {value.toLocaleString()}円 / 年末見込 {landing.toLocaleString()}円</span>
        <span>{unitNote}</span>
      </div>
    </div>
  );
}

// bare: 外側の枠と見出しを付けない（収支タブの開閉できる箱の中で使う）
function IncomeWallNavi({ year, wageAnalysis, birthDate, setBirthDate, bare = false }) {
  const age = ageAtYearEnd(birthDate, year);
  const rulesKnown = WALL_RULES_YEARS.includes(year);
  const a = wageAnalysis;
  const parentNow = parentDeductionFor(age, a.taxableLanding);
  const isStudentAge = age !== null && age >= 19 && age <= 22;
  const insuranceLimit = isStudentAge ? 1500000 : 1300000;

  return (
    <div className={bare ? 'space-y-3 text-xs' : 'bg-white p-4 rounded-2xl shadow-sm border border-stone-200/80 space-y-3 text-xs'}>
      <div className={`flex items-center ${bare ? 'justify-end' : 'justify-between'}`}>
        {!bare && <h2 className="text-sm font-bold text-slate-800">🎓 {year}年 年収の壁ナビ</h2>}
        <span className="text-[10px] bg-stone-100 text-slate-600 px-2 py-0.5 rounded-full font-bold">支給日基準</span>
      </div>

      <div className="flex items-center gap-2 bg-stone-50 border border-stone-200/70 rounded-xl p-2.5">
        <label className="text-[11px] font-bold text-slate-600 shrink-0">生年月日</label>
        <input
          type="date"
          value={birthDate || ''}
          onChange={e => setBirthDate(e.target.value)}
          className="flex-1 p-1.5 border border-stone-200 rounded-lg bg-white text-xs"
        />
        <span className="text-[11px] font-bold text-slate-700 shrink-0">
          {age === null ? '未設定' : `${year}年末 ${age}歳`}
        </span>
      </div>

      {age === null ? (
        <div className="text-[11px] text-slate-500 bg-stone-50 rounded-xl p-3">
          生年月日を入れると、年齢に合った基準で表示します（年齢は12月31日時点で判定）。
        </div>
      ) : !rulesKnown ? (
        <div className="text-[11px] text-amber-900 bg-amber-50 border border-amber-200/80 rounded-lg px-2.5 py-1.5">
          {year}年の基準額は未対応です（対応は2026・2027年）。
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="bg-stone-50 border border-stone-200/70 rounded-xl p-2">
              <div className="text-[10px] text-slate-500 font-bold">支給済みの給与</div>
              <div className="text-sm font-bold text-slate-800">{a.grossPaid.toLocaleString()}円</div>
            </div>
            <div className="bg-stone-50 border border-stone-200/70 rounded-xl p-2">
              <div className="text-[10px] text-slate-500 font-bold">年末見込（予定シフト含む）</div>
              <div className="text-sm font-bold text-slate-800">{a.grossLanding.toLocaleString()}円</div>
            </div>
          </div>

          <WallBar
            title="所得税（あなた本人）"
            sub="給与収入178万円までは所得税がかかりません"
            value={a.taxablePaid}
            landing={a.taxableLanding}
            limit={1780000}
            unitNote="通勤手当を除く"
            color="bg-emerald-600"
          />

          <WallBar
            title={age < 16 ? '親の控除（16歳未満は対象外）' : isStudentAge ? '親の控除（満額で受けられる上限）' : '親の扶養控除'}
            sub={
              age < 16 ? '所得税では16歳未満の子に扶養控除はありません'
                : isStudentAge ? '136万円以下は特定扶養控除、159万円以下は特定親族特別控除で、どちらも親は63万円の控除'
                : '136万円以下なら親は扶養控除（38万円）を受けられます'
            }
            value={a.taxablePaid}
            landing={a.taxableLanding}
            limit={isStudentAge ? 1590000 : 1360000}
            unitNote="通勤手当を除く"
            color="bg-sky-600"
          />
          {parentNow && age >= 16 && (
            <div className="text-[11px] text-slate-600 -mt-1 px-1">
              年末見込のときの親の控除：<b>{parentNow.amount}万円</b>（{parentNow.label}）
              {isStudentAge && a.taxableLanding > 1590000 && '　※197万円を超えると0円'}
            </div>
          )}

          <WallBar
            title="社会保険（親の健康保険の扶養）"
            sub={isStudentAge
              ? '19〜22歳は年収150万円未満（月12.5万円未満）が目安'
              : '年収130万円未満（月約10.8万円未満）が目安'}
            value={a.grossPaid}
            landing={a.grossLanding}
            limit={insuranceLimit}
            unitNote="通勤手当を含む"
            color="bg-violet-600"
          />

          <div className="text-[10px] text-slate-500 bg-stone-50 rounded-lg px-2.5 py-2 space-y-1 leading-relaxed">
            <div>
              参考・住民税：{year}年の給与収入がおおむね119万円以下なら翌年度の住民税はかかりません（単身の目安。自治体によって異なります）。
              年末見込（通勤手当除く）{a.taxableLanding.toLocaleString()}円は{a.taxableLanding <= 1190000 ? '目安以下' : '目安を超えています'}。
            </div>
            <div>
              ※ 金額はシフトから計算した見込みの総支給額で、給料日がその年に入る分を集計しています。社会保険の扶養は本来「これから1年間の収入見込み」で判断されます。
              税の基準は令和8・9年分（国税庁）、社会保険は日本年金機構の基準です。最終判断は勤務先・保険者・税務署にご確認ください。
            </div>
          </div>
        </>
      )}
    </div>
  );
}
