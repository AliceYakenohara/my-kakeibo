function App() {
  // 開いたまま日付をまたいでも「今日」が更新されるようにする
  const [todayStr, setTodayStr] = useState(() => getLocalDateStr(new Date()));
  useEffect(() => {
    const refresh = () => {
      const now = getLocalDateStr(new Date());
      setTodayStr(prev => (prev === now ? prev : now));
    };
    const timer = setInterval(refresh, 60000);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  // 読み込みに失敗したときは元の文字列を別キーに退避し、空データで上書きしない
  const initialLoad = useMemo(() => {
    let raw = null;
    try {
      raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { data: {}, error: null };
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('保存データの形式が正しくありません');
      }
      // 型がずれた項目を初期値で上書きしない。数値文字列は数値化して受け入れ、
      // 受け入れられない型があれば読み込みエラーとして元のデータを残す
      const arrayKeys = ['events', 'jobs', 'templates', 'subscriptions', 'cycleLogs',
        'hiddenShiftKeys', 'pinnedShiftKeys', 'subscriptionAutoLog', 'cards', 'deletedEvents'];
      const objectKeys = ['categoryBudgets', 'paydayActuals', 'cycleConfig', 'profile'];
      arrayKeys.forEach(k => {
        if (parsed[k] !== undefined && !Array.isArray(parsed[k])) {
          throw new Error(`保存データの項目「${k}」の形式が正しくありません`);
        }
      });
      objectKeys.forEach(k => {
        if (parsed[k] !== undefined && (!parsed[k] || typeof parsed[k] !== 'object' || Array.isArray(parsed[k]))) {
          throw new Error(`保存データの項目「${k}」の形式が正しくありません`);
        }
      });
      ['monthlyBudget', 'baseBalance'].forEach(k => {
        if (typeof parsed[k] === 'string' && parsed[k].trim() !== '' && isFinite(Number(parsed[k]))) {
          parsed[k] = Number(parsed[k]);
        } else if (parsed[k] !== undefined && typeof parsed[k] !== 'number') {
          throw new Error(`保存データの項目「${k}」の形式が正しくありません`);
        }
      });
      return { data: parsed, error: null };
    } catch (e) {
      let backupKey = null;
      if (raw !== null) {
        try {
          const baseKey = `${STORAGE_KEY}_broken_backup`;
          const existing = localStorage.getItem(baseKey);
          backupKey = existing === null || existing === raw ? baseKey : `${baseKey}_${Date.now()}`;
          localStorage.setItem(backupKey, raw);
        } catch {
          backupKey = null;
        }
      }
      return { data: {}, error: { message: String((e && e.message) || e), backupKey } };
    }
  }, []);
  const initialData = initialLoad.data;
  const [loadError, setLoadError] = useState(initialLoad.error);

  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(() => todayStr);
  const [viewMode, setViewMode] = useState('month');
  const [slideKey, setSlideKey] = useState(0);
  const [slideAnimClass, setSlideAnimClass] = useState('');
  const touchStartXRef = useRef(null);
  const touchStartYRef = useRef(null);

  const [events, setEvents] = useState(() =>
    Array.isArray(initialData.events)
      ? initialData.events.map((e, i) => sanitizeEvent(e, i)).filter(Boolean)
      : []
  );
  const [jobs, setJobs] = useState(() => (Array.isArray(initialData.jobs) ? initialData.jobs : []));
  const [monthlyBudget, setMonthlyBudget] = useState(() =>
    typeof initialData.monthlyBudget === 'number' ? initialData.monthlyBudget : 50000
  );
  const [categoryBudgets, setCategoryBudgets] = useState(() =>
    initialData.categoryBudgets && typeof initialData.categoryBudgets === 'object'
      ? initialData.categoryBudgets
      : {}
  );
  const [baseBalance, setBaseBalance] = useState(() =>
    typeof initialData.baseBalance === 'number' ? initialData.baseBalance : 0
  );
  const [templates, setTemplates] = useState(() =>
    Array.isArray(initialData.templates)
      ? initialData.templates
      : [
          { id: 'tpl_def_1', title: 'ランチ・学食', amount: 650, color: '#C28540', isExpense: true },
          { id: 'tpl_def_2', title: 'コンビニ・カフェ', amount: 400, color: '#C28540', isExpense: true },
          { id: 'tpl_def_3', title: '交通費・チャージ', amount: 1000, color: '#3B6E8C', isExpense: true },
        ]
  );
  const [subscriptions, setSubscriptions] = useState(() =>
    Array.isArray(initialData.subscriptions) ? initialData.subscriptions : []
  );
  const [paydayActuals, setPaydayActuals] = useState(() =>
    initialData.paydayActuals && typeof initialData.paydayActuals === 'object'
      ? initialData.paydayActuals
      : {}
  );
  const [cycleConfig, setCycleConfig] = useState(() =>
    initialData.cycleConfig && typeof initialData.cycleConfig === 'object'
      ? initialData.cycleConfig
      : { enabled: false, avgCycleDays: 28, avgPeriodDays: 5 }
  );
  const [cycleLogs, setCycleLogs] = useState(() =>
    Array.isArray(initialData.cycleLogs) ? initialData.cycleLogs : []
  );
  const [hiddenShiftKeys, setHiddenShiftKeys] = useState(() =>
    Array.isArray(initialData.hiddenShiftKeys) ? initialData.hiddenShiftKeys : []
  );
  const [pinnedShiftKeys, setPinnedShiftKeys] = useState(() =>
    Array.isArray(initialData.pinnedShiftKeys) ? initialData.pinnedShiftKeys : []
  );
  const [darkMode, setDarkMode] = useState(() => Boolean(initialData.darkMode));
  const [cards, setCards] = useState(() =>
    Array.isArray(initialData.cards) && initialData.cards.length > 0
      ? initialData.cards
      : [{ id: 'card_default', name: 'クレジットカード', ...CARD_DEFAULTS }]
  );
  const [profile, setProfile] = useState(() =>
    initialData.profile && typeof initialData.profile === 'object' ? initialData.profile : {}
  );
  const [autoApplySubscriptions, setAutoApplySubscriptions] = useState(() => Boolean(initialData.autoApplySubscriptions));
  const [subscriptionAutoLog, setSubscriptionAutoLog] = useState(() =>
    Array.isArray(initialData.subscriptionAutoLog) ? initialData.subscriptionAutoLog : []
  );
  // オンライン同期用（追加項目）：削除の墓標と、設定類の最終更新時刻
  const [deletedEvents, setDeletedEvents] = useState(() =>
    Array.isArray(initialData.deletedEvents) ? initialData.deletedEvents : []
  );
  const [settingsUpdatedAt, setSettingsUpdatedAt] = useState(() =>
    typeof initialData.settingsUpdatedAt === 'string' ? initialData.settingsUpdatedAt : ''
  );

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState('schedule');
  const [editingId, setEditingId] = useState(null);
  const [editGroupScope, setEditGroupScope] = useState('single');
  const [repeatOption, setRepeatOption] = useState('none');
  const [bulkTargetMonth, setBulkTargetMonth] = useState('current');
  const [selectedWeekdays, setSelectedWeekdays] = useState([1, 3, 5]);
  const [showScheduleAmount, setShowScheduleAmount] = useState(false);
  const [showSubItemsPanel, setShowSubItemsPanel] = useState(false);

  const [newEvent, setNewEvent] = useState({
    title: '',
    date: todayStr,
    endDate: todayStr,
    isAllDay: true,
    startTime: '10:00',
    endTime: '12:00',
    color: '#3E7B67',
    amount: 0,
    isExpense: true,
    isShift: false,
    jobId: '',
    memo: '',
    subItems: [],
    reminder: 'none',
    isPinned: false,
    groupId: null,
    shareSchedule: null,
    sharedMemo: '',
  });
  const [subItemInput, setSubItemInput] = useState({ name: '', price: '' });

  const [isQuickMenuOpen, setIsQuickMenuOpen] = useState(false);
  const [newTemplate, setNewTemplate] = useState({ title: '', amount: 0, color: '#C28540', isExpense: true });
  const [newSub, setNewSub] = useState({ name: '', amount: 0, dayOfMonth: 1, color: '#5B6270' });
  const [newJob, setNewJob] = useState({
    name: '',
    hourlyWage: 1200,
    transportFee: 0,
    payDay: 25,
    closingDay: 0,
    autoBreak: true,
    nightBonus: true,
    color: '#2E7D5B',
  });

  const [editingJobId, setEditingJobId] = useState(null);

  const [isStatementModalOpen, setIsStatementModalOpen] = useState(false);
  const [statementRawText, setStatementRawText] = useState('');
  const [statementMethodLabel, setStatementMethodLabel] = useState('クレカ');
  const [parsedStatements, setParsedStatements] = useState([]);

  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [shareOptions, setShareOptions] = useState({
    scope: 'month',
    hideMoney: true,
    hideMemo: true,
    maskTitle: false,
  });
  const [generatedShareUrl, setGeneratedShareUrl] = useState('');

  const [sharedEvents, setSharedEvents] = useState(null);
  const [isViewingShared, setIsViewingShared] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [selectedImportIds, setSelectedImportIds] = useState([]);
  const [importCustomColor, setImportCustomColor] = useState('#3B6E8C');
  const [importBadgeLabel, setImportBadgeLabel] = useState('共有');
  const [importIncludeMoney, setImportIncludeMoney] = useState(false);

  const [financeFilter, setFinanceFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [backupText, setBackupText] = useState('');
  const [csvImportText, setCsvImportText] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [saveError, setSaveError] = useState('');
  const lastSavedRef = useRef(null);
  const [undoSnapshot, setUndoSnapshot] = useState(null);
  const [deleteConfirmModal, setDeleteConfirmModal] = useState(null);
  const [reconcileTarget, setReconcileTarget] = useState(null);
  const [highlightBudgetCard, setHighlightBudgetCard] = useState(false);
  const [cycleNoteInput, setCycleNoteInput] = useState('');
  const [notifPermission, setNotifPermission] = useState(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isStandalone, setIsStandalone] = useState(false);

  // 収支・設定タブの開閉状態。本体データとは別のキーに保存する
  const [foldState, setFoldState] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(UI_STATE_KEY) || '{}');
      return saved && typeof saved.folds === 'object' && saved.folds ? saved.folds : {};
    } catch {
      return {};
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(UI_STATE_KEY, JSON.stringify({ folds: foldState }));
    } catch {}
  }, [foldState]);
  const isFoldOpen = (key) => (key in foldState ? Boolean(foldState[key]) : Boolean(DEFAULT_OPEN_FOLDS[key]));
  const toggleFold = (key) => setFoldState(prev => ({ ...prev, [key]: !isFoldOpen(key) }));
  const openFold = (key) => setFoldState(prev => ({ ...prev, [key]: true }));

  const showToast = (msg, withUndo = false) => {
    if (!withUndo) setUndoSnapshot(null);
    setToastMsg(msg);
  };

  useEffect(() => {
    if (!toastMsg) return;
    const timer = setTimeout(() => {
      setToastMsg('');
      setUndoSnapshot(null);
    }, undoSnapshot ? 5000 : 2800);
    return () => clearTimeout(timer);
  }, [toastMsg, undoSnapshot]);

  useEffect(() => {
    if (loadError) return;
    try {
      const serialized = JSON.stringify({
          events,
          jobs,
          monthlyBudget,
          categoryBudgets,
          baseBalance,
          templates,
          subscriptions,
          paydayActuals,
          cycleConfig,
          cycleLogs,
          hiddenShiftKeys,
          pinnedShiftKeys,
          darkMode,
          autoApplySubscriptions,
          subscriptionAutoLog,
          profile,
          cards,
          deletedEvents,
          settingsUpdatedAt,
        });
      localStorage.setItem(STORAGE_KEY, serialized);
      lastSavedRef.current = serialized;
      setSaveError(prev => (prev ? '' : prev));
    } catch (e) {
      console.error('Save failed:', e);
      // 無言で消えないよう、保存できていないことを画面に出し続ける
      setSaveError('この端末への保存に失敗しました。変更が消える前に、設定画面からバックアップをコピーしてください。');
    }
  }, [
    events, jobs, monthlyBudget, categoryBudgets, baseBalance, templates,
    subscriptions, paydayActuals, cycleConfig, cycleLogs,
    hiddenShiftKeys, pinnedShiftKeys, darkMode, autoApplySubscriptions, subscriptionAutoLog, profile, cards, loadError,
    deletedEvents, settingsUpdatedAt
  ]);


  // 別タブで保存されたら取り込む（古いタブの保存で新しい変更を消さないため）
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key !== STORAGE_KEY || !e.newValue || e.newValue === lastSavedRef.current) return;
      let data;
      try { data = JSON.parse(e.newValue); } catch { return; }
      if (!data || typeof data !== 'object' || Array.isArray(data)) return;
      lastSavedRef.current = e.newValue;
      if (Array.isArray(data.events)) setEvents(data.events.map((ev, i) => sanitizeEvent(ev, i)).filter(Boolean));
      if (Array.isArray(data.jobs)) setJobs(data.jobs);
      if (typeof data.monthlyBudget === 'number') setMonthlyBudget(data.monthlyBudget);
      if (data.categoryBudgets && typeof data.categoryBudgets === 'object') setCategoryBudgets(data.categoryBudgets);
      if (typeof data.baseBalance === 'number') setBaseBalance(data.baseBalance);
      if (Array.isArray(data.templates)) setTemplates(data.templates);
      if (Array.isArray(data.subscriptions)) setSubscriptions(data.subscriptions);
      if (data.paydayActuals && typeof data.paydayActuals === 'object') setPaydayActuals(data.paydayActuals);
      if (data.cycleConfig && typeof data.cycleConfig === 'object') setCycleConfig(data.cycleConfig);
      if (Array.isArray(data.cycleLogs)) setCycleLogs(data.cycleLogs);
      if (Array.isArray(data.hiddenShiftKeys)) setHiddenShiftKeys(data.hiddenShiftKeys);
      if (Array.isArray(data.pinnedShiftKeys)) setPinnedShiftKeys(data.pinnedShiftKeys);
      if (typeof data.darkMode === 'boolean') setDarkMode(data.darkMode);
      if (typeof data.autoApplySubscriptions === 'boolean') setAutoApplySubscriptions(data.autoApplySubscriptions);
      if (Array.isArray(data.subscriptionAutoLog)) setSubscriptionAutoLog(data.subscriptionAutoLog);
      if (data.profile && typeof data.profile === 'object') setProfile(data.profile);
      if (Array.isArray(data.cards) && data.cards.length > 0) setCards(data.cards);
      if (Array.isArray(data.deletedEvents)) setDeletedEvents(data.deletedEvents);
      if (typeof data.settingsUpdatedAt === 'string') setSettingsUpdatedAt(data.settingsUpdatedAt);
      showToast('別のタブの変更を反映しました');
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // タブを切り替えたら先頭から表示する
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [viewMode]);

  // モーダル表示中は背景をスクロールさせない
  const anyModalOpen = isModalOpen || isShareModalOpen || isImportModalOpen
    || isStatementModalOpen || isQuickMenuOpen || Boolean(deleteConfirmModal) || Boolean(reconcileTarget);
  useEffect(() => {
    if (!anyModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prevOverflow; };
  }, [anyModalOpen]);

  // ===== オンライン保存・リアルタイム共有（Firebase） =====
  // 本体データは本人専用（users/{uid}/...）、共有は予定の写しだけ。
  // 生理周期・プロフィール・ダークモードはクラウドに上げない。
  const [syncUser, setSyncUser] = useState(null);
  const [syncStatus, setSyncStatus] = useState('signed-out');
  const [syncError, setSyncError] = useState('');
  const [syncSpaces, setSyncSpaces] = useState([]);
  const [sharedScheduleEvents, setSharedScheduleEvents] = useState([]);
  const [inviteUrl, setInviteUrl] = useState('');
  const [syncReady, setSyncReady] = useState(false);
  const [pendingJoinId, setPendingJoinId] = useState('');
  const firebaseRef = useRef(null);
  const syncUserRef = useRef(null);
  const eventsRef = useRef(events);
  const deletedEventsRef = useRef(deletedEvents);
  const spacesRef = useRef([]);
  const settingsUpdatedAtRef = useRef(settingsUpdatedAt);
  const lastPushedEventsRef = useRef(new Map());
  const lastPushedSettingsRef = useRef('');
  const lastProjectionsRef = useRef({});
  const sharedBySpaceRef = useRef({});
  const prevEventsRef = useRef(null);
  const prevSettingsKeyRef = useRef(null);
  const applyingRemoteSettingsRef = useRef(false);
  const syncErrorToastRef = useRef('');
  const joinHandledRef = useRef('');
  const silentSignInTriedRef = useRef(false);

  const syncSettingsData = {
    jobs, monthlyBudget, categoryBudgets, baseBalance, templates,
    subscriptions, paydayActuals, hiddenShiftKeys, pinnedShiftKeys,
    autoApplySubscriptions, subscriptionAutoLog, cards,
  };
  const settingsRef = useRef(syncSettingsData);

  useEffect(() => { eventsRef.current = events; }, [events]);
  useEffect(() => { deletedEventsRef.current = deletedEvents; }, [deletedEvents]);
  useEffect(() => { settingsRef.current = syncSettingsData; });
  useEffect(() => { settingsUpdatedAtRef.current = settingsUpdatedAt; }, [settingsUpdatedAt]);
  useEffect(() => { syncUserRef.current = syncUser; }, [syncUser]);
  useEffect(() => { spacesRef.current = syncSpaces; }, [syncSpaces]);

  const reportSyncError = (e, context) => {
    console.error(context, e);
    const msg = `${context}: ${(e && (e.code || e.message)) || e}`;
    setSyncStatus('error');
    setSyncError(msg);
    if (syncErrorToastRef.current !== msg) {
      syncErrorToastRef.current = msg;
      showToast('オンライン同期でエラーが発生しました（設定画面に詳細）');
    }
  };

  // ローカルで変わったイベントに updatedAt を打つ。
  // クラウドから来た新しい版（updatedAt が進んでいるもの）は打ち直さない。
  useEffect(() => {
    const prev = prevEventsRef.current;
    prevEventsRef.current = events;
    if (!prev) return;
    const prevMap = new Map(prev.map(ev => [ev.id, ev]));
    let changed = false;
    const now = syncNowIso();
    const next = events.map(ev => {
      const p = prevMap.get(ev.id);
      if (p && eventContentKey(p) === eventContentKey(ev)) return ev;
      if (ev.updatedAt && syncTimeValue(ev.updatedAt) > syncTimeValue(p && p.updatedAt)) return ev;
      changed = true;
      return { ...ev, updatedAt: now };
    });
    if (changed) {
      prevEventsRef.current = next;
      setEvents(next);
    }
  }, [events]);

  // 設定類がローカルで変わったら更新時刻を打つ（クラウド反映時は打たない）
  useEffect(() => {
    const key = JSON.stringify(syncSettingsData);
    if (prevSettingsKeyRef.current === null) {
      prevSettingsKeyRef.current = key;
      return;
    }
    if (prevSettingsKeyRef.current === key) {
      applyingRemoteSettingsRef.current = false;
      return;
    }
    prevSettingsKeyRef.current = key;
    if (applyingRemoteSettingsRef.current) {
      applyingRemoteSettingsRef.current = false;
      return;
    }
    setSettingsUpdatedAt(syncNowIso());
  });

  const applyRemoteSettings = (data) => {
    if (!data || typeof data !== 'object') return;
    applyingRemoteSettingsRef.current = true;
    if (Array.isArray(data.jobs)) setJobs(data.jobs);
    if (typeof data.monthlyBudget === 'number') setMonthlyBudget(data.monthlyBudget);
    if (data.categoryBudgets && typeof data.categoryBudgets === 'object') setCategoryBudgets(data.categoryBudgets);
    if (typeof data.baseBalance === 'number') setBaseBalance(data.baseBalance);
    if (Array.isArray(data.templates)) setTemplates(data.templates);
    if (Array.isArray(data.subscriptions)) setSubscriptions(data.subscriptions);
    if (data.paydayActuals && typeof data.paydayActuals === 'object') setPaydayActuals(data.paydayActuals);
    if (Array.isArray(data.hiddenShiftKeys)) setHiddenShiftKeys(data.hiddenShiftKeys);
    if (Array.isArray(data.pinnedShiftKeys)) setPinnedShiftKeys(data.pinnedShiftKeys);
    if (typeof data.autoApplySubscriptions === 'boolean') setAutoApplySubscriptions(data.autoApplySubscriptions);
    if (Array.isArray(data.subscriptionAutoLog)) setSubscriptionAutoLog(data.subscriptionAutoLog);
    if (Array.isArray(data.cards) && data.cards.length > 0) setCards(data.cards);
  };

  const isDefaultSettings = (d) => (
    (!d.jobs || d.jobs.length === 0)
    && d.monthlyBudget === 50000
    && d.baseBalance === 0
    && (!d.subscriptions || d.subscriptions.length === 0)
    && (!d.paydayActuals || Object.keys(d.paydayActuals).length === 0)
    && (!d.categoryBudgets || Object.keys(d.categoryBudgets).length === 0)
  );

  // クラウドのイベント一覧をローカルへ統合する（ID単位、updatedAt が新しい方）
  const mergeCloudEvents = (cloudDocs, stampLocalOnly) => {
    const localMap = new Map(eventsRef.current.map(ev => [ev.id, ev]));
    const tombMap = new Map(deletedEventsRef.current.map(t => [t.id, t]));
    const pushed = new Map(lastPushedEventsRef.current);
    let eventsChanged = false;
    let tombsChanged = false;

    cloudDocs.forEach(doc => {
      if (!doc || !doc.id) return;
      if (doc.deleted) {
        pushed.set(doc.id, JSON.stringify({
          id: doc.id, deleted: true,
          deletedAt: doc.deletedAt || doc.updatedAt || '',
          updatedAt: doc.updatedAt || doc.deletedAt || '',
        }));
        const local = localMap.get(doc.id);
        if (local && syncTimeValue(local.updatedAt) <= syncTimeValue(doc.deletedAt || doc.updatedAt)) {
          localMap.delete(doc.id);
          eventsChanged = true;
        }
        const tomb = tombMap.get(doc.id);
        if (!tomb || syncTimeValue(doc.deletedAt) > syncTimeValue(tomb.deletedAt)) {
          tombMap.set(doc.id, { id: doc.id, deletedAt: doc.deletedAt || doc.updatedAt || '' });
          tombsChanged = true;
        }
        return;
      }
      const clean = sanitizeEvent(doc);
      if (!clean) return;
      pushed.set(doc.id, JSON.stringify(eventToCloudDoc(clean)));
      const tomb = tombMap.get(doc.id);
      if (tomb && syncTimeValue(tomb.deletedAt) >= syncTimeValue(clean.updatedAt)) return;
      const local = localMap.get(doc.id);
      if (!local) {
        localMap.set(doc.id, clean);
        eventsChanged = true;
      } else if (syncTimeValue(clean.updatedAt) > syncTimeValue(local.updatedAt)) {
        localMap.set(doc.id, clean);
        eventsChanged = true;
      }
    });

    let merged = Array.from(localMap.values());
    if (stampLocalOnly) {
      const now = syncNowIso();
      merged = merged.map(ev => {
        if (ev.updatedAt) return ev;
        eventsChanged = true;
        return { ...ev, updatedAt: now };
      });
    }
    lastPushedEventsRef.current = pushed;
    if (eventsChanged) setEvents(merged);
    if (tombsChanged) setDeletedEvents(Array.from(tombMap.values()));
    return merged;
  };

  // 差分だけをクラウドへ書く（本体イベント・墓標・設定・予定の写し）
  const pushSync = async () => {
    const fb = firebaseRef.current;
    const user = syncUserRef.current;
    if (!fb || !user || !syncReadyRef.current) return;
    try {
      setSyncStatus('syncing');
      const db = fb.db;
      const ops = [];
      const nextPushed = new Map(lastPushedEventsRef.current);
      const localIds = new Set();

      eventsRef.current.forEach(ev => {
        localIds.add(ev.id);
        const doc = eventToCloudDoc(ev);
        if (!doc) return;
        const key = JSON.stringify(doc);
        if (nextPushed.get(ev.id) !== key) {
          ops.push({ ref: db.collection('users').doc(user.uid).collection('events').doc(encodeURIComponent(ev.id)), data: doc });
          nextPushed.set(ev.id, key);
        }
      });
      deletedEventsRef.current.forEach(t => {
        if (localIds.has(t.id)) return;
        const doc = { id: t.id, deleted: true, deletedAt: t.deletedAt, updatedAt: t.deletedAt };
        const key = JSON.stringify(doc);
        if (nextPushed.get(t.id) !== key) {
          ops.push({ ref: db.collection('users').doc(user.uid).collection('events').doc(encodeURIComponent(t.id)), data: doc });
          nextPushed.set(t.id, key);
        }
      });

      if (!settingsUpdatedAtRef.current) {
        settingsUpdatedAtRef.current = syncNowIso();
        setSettingsUpdatedAt(settingsUpdatedAtRef.current);
      }
      const settingsPayload = { data: settingsRef.current, updatedAt: settingsUpdatedAtRef.current };
      const settingsKey = JSON.stringify(settingsPayload);
      if (lastPushedSettingsRef.current !== settingsKey) {
        ops.push({
          ref: db.collection('users').doc(user.uid).collection('private').doc('settings'),
          data: settingsPayload,
        });
      }

      // 予定の写し（共有スペースごと）
      const nextProjections = { ...lastProjectionsRef.current };
      spacesRef.current.forEach(space => {
        const desired = new Map();
        eventsRef.current.forEach(ev => {
          const proj = toScheduleProjection(ev, user.uid, ev.updatedAt || syncNowIso());
          if (proj) desired.set(`${user.uid}_${encodeURIComponent(ev.id)}`, proj);
        });
        const prevMap = lastProjectionsRef.current[space.id] || new Map();
        const nextMap = new Map(prevMap);
        desired.forEach((proj, docId) => {
          const key = JSON.stringify(proj);
          if (!prevMap.has(docId) || JSON.stringify(prevMap.get(docId)) !== key) {
            ops.push({
              ref: db.collection('spaces').doc(space.id).collection('scheduleEvents').doc(docId),
              data: proj,
            });
            nextMap.set(docId, proj);
          }
        });
        prevMap.forEach((proj, docId) => {
          if (desired.has(docId) || proj.deletedAt) return;
          const tomb = { ...proj, deletedAt: syncNowIso(), updatedAt: syncNowIso() };
          ops.push({
            ref: db.collection('spaces').doc(space.id).collection('scheduleEvents').doc(docId),
            data: tomb,
          });
          nextMap.set(docId, tomb);
        });
        nextProjections[space.id] = nextMap;
      });

      for (let i = 0; i < ops.length; i += 450) {
        const batch = db.batch();
        ops.slice(i, i + 450).forEach(op => batch.set(op.ref, op.data));
        await batch.commit();
      }
      lastPushedEventsRef.current = nextPushed;
      lastPushedSettingsRef.current = settingsKey;
      lastProjectionsRef.current = nextProjections;
      setSyncStatus('synced');
      setSyncError('');
      syncErrorToastRef.current = '';
    } catch (e) {
      reportSyncError(e, 'オンライン保存に失敗しました');
    }
  };
  const syncReadyRef = useRef(false);
  const pushSyncRef = useRef(pushSync);
  pushSyncRef.current = pushSync;

  // 変更をデバウンスして書き込む
  useEffect(() => {
    if (!syncReady || !syncUser) return;
    const timer = setTimeout(() => { pushSyncRef.current(); }, 800);
    return () => clearTimeout(timer);
  }, [events, deletedEvents, syncSettingsData, syncSpaces, syncReady, syncUser]);

  // Firebase 初期化とログイン状態の監視。読めなくてもアプリはローカルで動く。
  useEffect(() => {
    let unsub = null;
    let cancelled = false;
    initFirebaseSync().then(fb => {
      if (cancelled) return;
      if (!fb) {
        setSyncStatus('unavailable');
        return;
      }
      firebaseRef.current = fb;
      fb.auth.getRedirectResult().catch(e => reportSyncError(e, 'ログインに失敗しました'));
      unsub = fb.auth.onAuthStateChanged(
        user => {
          if (user) {
            try { localStorage.setItem('kakeibo_was_signed_in', '1'); } catch (e) {}
          } else {
            let wasSignedIn = false;
            try { wasSignedIn = localStorage.getItem('kakeibo_was_signed_in') === '1'; } catch (e) {}
            if (wasSignedIn && !silentSignInTriedRef.current) {
              silentSignInTriedRef.current = true;
              trySilentGoogleSignIn(fb);
            }
          }
          setSyncUser(user ? { uid: user.uid, email: user.email || '', displayName: user.displayName || '' } : null);
          if (!user) {
            setSyncStatus('signed-out');
            setSyncReady(false);
            syncReadyRef.current = false;
            setSyncSpaces([]);
            setSharedScheduleEvents([]);
            sharedBySpaceRef.current = {};
            lastPushedEventsRef.current = new Map();
            lastPushedSettingsRef.current = '';
            lastProjectionsRef.current = {};
          }
        },
        e => reportSyncError(e, 'ログイン状態の確認に失敗しました')
      );
    });
    return () => { cancelled = true; if (unsub) unsub(); };
  }, []);

  const handleSyncLogin = async () => {
    try {
      setSyncStatus('syncing');
      const fb = firebaseRef.current || await initFirebaseSync();
      if (!fb) {
        setSyncStatus('unavailable');
        showToast('オンライン機能を読み込めませんでした（通信環境を確認してください）');
        return;
      }
      firebaseRef.current = fb;
      const provider = new fb.firebase.auth.GoogleAuthProvider();
      // リダイレクト方式は、アプリのドメイン（github.io）と認証ドメイン
      // （firebaseapp.com）が違うため、ブラウザのストレージ分離で
      // ログイン結果が戻ってこず「未ログインのまま」になることがある。
      // ホーム画面アプリでもまずポップアップ方式を試し、
      // ブロックされた場合だけリダイレクトへ切り替える。
      try {
        // まずアプリ内で完結する方式（ホーム画面アプリでも戻ってくる）
        const idToken = await requestGoogleIdToken();
        const credential = fb.firebase.auth.GoogleAuthProvider.credential(idToken);
        await fb.auth.signInWithCredential(credential);
        return;
      } catch (gisError) {
        if (gisError && gisError.code === 'auth/popup-closed-by-user') {
          setSyncStatus('signed-out');
          return;
        }
        console.warn('GIS login failed, falling back to popup:', gisError);
      }
      try {
        await fb.auth.signInWithPopup(provider);
      } catch (e) {
        if (e && (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment' || e.code === 'auth/cancelled-popup-request')) {
          await fb.auth.signInWithRedirect(provider);
        } else if (e && e.code === 'auth/popup-closed-by-user') {
          setSyncStatus('signed-out');
          showToast('ログインがキャンセルされました。もう一度お試しください');
        } else {
          throw e;
        }
      }
    } catch (e) {
      reportSyncError(e, 'ログインに失敗しました');
    }
  };

  const handleSyncLogout = async () => {
    try {
      const fb = firebaseRef.current;
      if (fb) await fb.auth.signOut();
      showToast('ログアウトしました（この端末のデータは残ります）');
    } catch (e) {
      reportSyncError(e, 'ログアウトに失敗しました');
    }
  };

  // 相手の共有予定を直接取り直す（リアルタイム通知が遅れても表示できるように）
  const refreshSharedEvents = async (spaceIds) => {
    const fb = firebaseRef.current;
    const user = syncUserRef.current;
    if (!fb || !user || !spaceIds || spaceIds.length === 0) return;
    try {
      await Promise.all(spaceIds.map(async (spaceId) => {
        const snap = await fb.db.collection('spaces').doc(spaceId)
          .collection('scheduleEvents').get();
        sharedBySpaceRef.current[spaceId] = snap.docs
          .map(d => d.data())
          .filter(pr => pr.ownerId !== user.uid)
          .map(pr => projectionToDisplayEvent(pr, spaceId))
          .filter(Boolean);
      }));
      setSharedScheduleEvents(Object.values(sharedBySpaceRef.current).flat());
    } catch (e) { console.warn('shared events refresh failed:', e); }
  };

  // 手動で今すぐ同期（写しを全部送り直し、相手の予定も取り直す）
  const handleForceSync = async () => {
    const fb = firebaseRef.current;
    const user = syncUserRef.current;
    if (!fb || !user) { showToast('先にGoogleでログインしてください'); return; }
    try {
      setSyncStatus('syncing');
      await fb.db.enableNetwork().catch(() => {});
      const snap = await fb.db.collection('spaces')
        .where('memberIds', 'array-contains', user.uid).get();
      const spaces = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      spacesRef.current = spaces;
      setSyncSpaces(spaces);
      lastProjectionsRef.current = {};
      await pushSyncRef.current();
      await refreshSharedEvents(spaces.map(s => s.id));
      showToast('同期しました');
    } catch (e) {
      reportSyncError(e, '同期に失敗しました');
    }
  };

  const handleCreateSpace = async () => {
    const fb = firebaseRef.current;
    const user = syncUserRef.current;
    if (!fb || !user) return;
    try {
      setSyncStatus('syncing');
      const spaceData = {
        name: '共有カレンダー',
        ownerId: user.uid,
        memberIds: [user.uid],
        roles: { [user.uid]: 'owner' },
        createdAt: syncNowIso(),
        updatedAt: syncNowIso(),
      };
      const ref = await fb.db.collection('spaces').add(spaceData);
      // ホーム画面アプリではリアルタイム通知が遅れることがあるため即時反映する
      setSyncSpaces(prev => prev.some(s => s.id === ref.id) ? prev : [...prev, { id: ref.id, ...spaceData }]);
      setSyncStatus('synced');
      showToast('共有カレンダーを作りました。下の「招待リンクを作ってコピー」から相手に送ってください');
    } catch (e) {
      reportSyncError(e, '共有カレンダーの作成に失敗しました');
    }
  };

  const handleCreateInvite = async (spaceId) => {
    const fb = firebaseRef.current;
    const user = syncUserRef.current;
    if (!fb || !user) return;
    try {
      const inviteId = makeInviteId();
      const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      await fb.db.collection('invites').doc(inviteId).set({
        spaceId,
        createdBy: user.uid,
        role: 'editor',
        createdAt: fb.firebase.firestore.Timestamp.now(),
        expiresAt: fb.firebase.firestore.Timestamp.fromDate(expires),
      });
      const url = `${window.location.origin}${window.location.pathname}?join=${inviteId}`;
      setInviteUrl(url);
      try {
        await navigator.clipboard.writeText(url);
        showToast('招待リンクをコピーしました');
      } catch {
        showToast('招待リンクを作りました（下の欄からコピーしてください）');
      }
    } catch (e) {
      reportSyncError(e, '招待リンクの作成に失敗しました');
    }
  };

  // 共有カレンダーの削除（作成者）／退出（メンバー）。自分の予定本体は残る。
  const handleDeleteSpace = async (space) => {
    const fb = firebaseRef.current;
    const user = syncUserRef.current;
    if (!fb || !user || !space) return;
    const isOwner = space.ownerId === user.uid;
    const message = isOwner
      ? '共有カレンダーを削除しますか？\n共有されていた予定の写しは全員分消え、招待リンクも使えなくなります。\nあなたの予定・家計の本体は消えません。'
      : 'この共有カレンダーから抜けますか？\n相手の予定は見えなくなり、あなたの予定の写しも共有されなくなります。\nあなたの予定・家計の本体は消えません。';
    if (!window.confirm(message)) return;
    try {
      setSyncStatus('syncing');
      const spaceRef = fb.db.collection('spaces').doc(space.id);
      if (isOwner) {
        // 写しを先に消す（スペースを消してもサブコレクションは残るため）
        const projSnap = await spaceRef.collection('scheduleEvents').get();
        for (let i = 0; i < projSnap.docs.length; i += 450) {
          const batch = fb.db.batch();
          projSnap.docs.slice(i, i + 450).forEach(d => batch.delete(d.ref));
          await batch.commit();
        }
        // 自分が発行した招待も消す
        try {
          const invSnap = await fb.db.collection('invites')
            .where('spaceId', '==', space.id)
            .where('createdBy', '==', user.uid).get();
          for (let i = 0; i < invSnap.docs.length; i += 450) {
            const batch = fb.db.batch();
            invSnap.docs.slice(i, i + 450).forEach(d => batch.delete(d.ref));
            await batch.commit();
          }
        } catch (e) { console.warn('invite cleanup failed:', e); }
        await spaceRef.delete();
        setInviteUrl('');
        showToast('共有カレンダーを削除しました');
      } else {
        // 自分の写しを消してからメンバーを抜ける
        const projSnap = await spaceRef.collection('scheduleEvents')
          .where('ownerId', '==', user.uid).get();
        for (let i = 0; i < projSnap.docs.length; i += 450) {
          const batch = fb.db.batch();
          projSnap.docs.slice(i, i + 450).forEach(d => batch.delete(d.ref));
          await batch.commit();
        }
        const roles = { ...(space.roles || {}) };
        delete roles[user.uid];
        await spaceRef.update({
          memberIds: (space.memberIds || []).filter(id => id !== user.uid),
          roles,
          updatedAt: syncNowIso(),
        });
        showToast('共有カレンダーから抜けました');
      }
      setSyncSpaces(prev => prev.filter(s => s.id !== space.id));
      setSyncStatus('synced');
    } catch (e) {
      reportSyncError(e, isOwner ? '共有カレンダーの削除に失敗しました' : '共有カレンダーからの退出に失敗しました');
    }
  };

  const joinSpaceByInvite = async (inviteId) => {
    const fb = firebaseRef.current;
    const user = syncUserRef.current;
    if (!fb || !user || !inviteId) return;
    try {
      setSyncStatus('syncing');
      const inviteSnap = await fb.db.collection('invites').doc(inviteId).get();
      if (!inviteSnap.exists) {
        showToast('招待リンクが見つかりませんでした（期限切れの可能性があります）');
        setSyncStatus('synced');
        return;
      }
      const invite = inviteSnap.data();
      const spaceRef = fb.db.collection('spaces').doc(invite.spaceId);
      const spaceSnap = await spaceRef.get().catch(() => null);
      if (spaceSnap && spaceSnap.exists && (spaceSnap.data().memberIds || []).includes(user.uid)) {
        showToast('すでにこの共有カレンダーに参加しています');
        setSyncStatus('synced');
        return;
      }
      await spaceRef.update({
        memberIds: fb.firebase.firestore.FieldValue.arrayUnion(user.uid),
        [`roles.${user.uid}`]: 'editor',
        lastInviteId: inviteId,
        updatedAt: syncNowIso(),
      });
      const joinedSnap = await spaceRef.get().catch(() => null);
      if (joinedSnap && joinedSnap.exists) {
        const joined = { id: joinedSnap.id, ...joinedSnap.data() };
        setSyncSpaces(prev => prev.some(s => s.id === joined.id) ? prev : [...prev, joined]);
      }
      setSyncStatus('synced');
      await refreshSharedEvents([invite.spaceId]);
      pushSyncRef.current();
      showToast('共有カレンダーに参加しました');
    } catch (e) {
      reportSyncError(e, '共有カレンダーへの参加に失敗しました');
    }
  };

  // 招待リンクを貼り付けて参加（ホーム画面アプリはリンクから直接開けないため）
  const handleJoinByInviteText = (text) => {
    const raw = String(text || '').trim();
    const match = raw.match(/[?&]join=([A-Za-z0-9_-]+)/);
    const inviteId = match ? match[1] : (/^[A-Za-z0-9_-]{8,}$/.test(raw) ? raw : '');
    if (!inviteId) {
      showToast('招待リンクが見つかりませんでした。リンク全体を貼ってください');
      return false;
    }
    joinHandledRef.current = '';
    setPendingJoinId(inviteId);
    if (!syncUserRef.current) {
      showToast('招待を受け付けました。Googleでログインすると参加できます');
    }
    return true;
  };

  // 招待リンク（?join=...）で開かれたら、ログイン後に参加する
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const joinId = params.get('join');
    if (joinId) {
      setPendingJoinId(joinId);
      setViewMode('settings');
      window.history.replaceState({}, '', window.location.pathname);
      showToast('共有カレンダーへの招待です。Googleでログインすると参加できます');
    }
  }, []);

  useEffect(() => {
    if (!syncUser || !pendingJoinId || joinHandledRef.current === pendingJoinId) return;
    joinHandledRef.current = pendingJoinId;
    joinSpaceByInvite(pendingJoinId).finally(() => setPendingJoinId(''));
  }, [syncUser, pendingJoinId]);

  // ログインしたら初回統合 → リアルタイム購読
  useEffect(() => {
    const fb = firebaseRef.current;
    if (!syncUser || !fb) return;
    let cancelled = false;
    const unsubs = [];
    const scheduleUnsubs = {};

    const start = async () => {
      try {
        setSyncStatus('syncing');
        const db = fb.db;
        const userRef = db.collection('users').doc(syncUser.uid);

        const [eventsSnap, settingsSnap] = await Promise.all([
          userRef.collection('events').get(),
          userRef.collection('private').doc('settings').get(),
        ]);
        if (cancelled) return;

        mergeCloudEvents(eventsSnap.docs.map(d => d.data()), true);

        if (settingsSnap.exists) {
          const cloud = settingsSnap.data();
          const cloudTime = syncTimeValue(cloud.updatedAt);
          const localTime = syncTimeValue(settingsUpdatedAtRef.current);
          if (cloudTime > localTime && (localTime > 0 || isDefaultSettings(settingsRef.current))) {
            applyRemoteSettings(cloud.data);
            setSettingsUpdatedAt(cloud.updatedAt);
            lastPushedSettingsRef.current = JSON.stringify(cloud);
          }
          // ローカルが新しい／未同期で中身がある場合はローカルを正として書き込む
        }

        syncReadyRef.current = true;
        setSyncReady(true);
        await pushSyncRef.current();
        if (cancelled) return;

        unsubs.push(userRef.collection('events').onSnapshot(
          snap => mergeCloudEvents(snap.docs.map(d => d.data()), false),
          e => reportSyncError(e, '予定の同期に失敗しました')
        ));
        unsubs.push(userRef.collection('private').doc('settings').onSnapshot(
          snap => {
            if (!snap.exists) return;
            const cloud = snap.data();
            if (syncTimeValue(cloud.updatedAt) > syncTimeValue(settingsUpdatedAtRef.current)) {
              applyRemoteSettings(cloud.data);
              setSettingsUpdatedAt(cloud.updatedAt);
              lastPushedSettingsRef.current = JSON.stringify(cloud);
            }
          },
          e => reportSyncError(e, '設定の同期に失敗しました')
        ));
        unsubs.push(db.collection('spaces').where('memberIds', 'array-contains', syncUser.uid).onSnapshot(
          snap => {
            const spaces = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            setSyncSpaces(spaces);
            const ids = new Set(spaces.map(s => s.id));
            Object.keys(scheduleUnsubs).forEach(spaceId => {
              if (!ids.has(spaceId)) {
                scheduleUnsubs[spaceId]();
                delete scheduleUnsubs[spaceId];
                delete sharedBySpaceRef.current[spaceId];
              }
            });
            spaces.forEach(space => {
              if (scheduleUnsubs[space.id]) return;
              scheduleUnsubs[space.id] = db.collection('spaces').doc(space.id)
                .collection('scheduleEvents').onSnapshot(
                  sSnap => {
                    sharedBySpaceRef.current[space.id] = sSnap.docs
                      .map(d => d.data())
                      .filter(p => p.ownerId !== syncUser.uid)
                      .map(p => projectionToDisplayEvent(p, space.id))
                      .filter(Boolean);
                    setSharedScheduleEvents(Object.values(sharedBySpaceRef.current).flat());
                  },
                  e => reportSyncError(e, '共有予定の取得に失敗しました')
                );
            });
            setSharedScheduleEvents(Object.values(sharedBySpaceRef.current).flat());
          },
          e => reportSyncError(e, '共有カレンダーの取得に失敗しました')
        ));
      } catch (e) {
        if (!cancelled) reportSyncError(e, 'オンライン同期の開始に失敗しました');
      }
    };
    start();

    return () => {
      cancelled = true;
      unsubs.forEach(u => u());
      Object.values(scheduleUnsubs).forEach(u => u());
    };
  }, [syncUser]);

  // ホーム画面アプリは裏に回ると通信が止まるため、戻ってきたら取り直す
  useEffect(() => {
    const refreshSyncOnVisible = async () => {
      if (document.visibilityState !== 'visible') return;
      const fb = firebaseRef.current;
      const user = syncUserRef.current;
      if (!fb || !user) return;
      try {
        await fb.db.enableNetwork().catch(() => {});
        const snap = await fb.db.collection('spaces')
          .where('memberIds', 'array-contains', user.uid).get();
        const spaces = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        setSyncSpaces(prev => {
          const ids = new Set(spaces.map(s => s.id));
          // 作成直後でサーバー反映前のものは残す
          const pending = prev.filter(s => !ids.has(s.id) && s.ownerId === user.uid && (s.memberIds || []).length === 1);
          return [...spaces, ...pending];
        });
        await refreshSharedEvents(spaces.map(s => s.id));
      } catch (e) { console.warn('sync refresh failed:', e); }
    };
    document.addEventListener('visibilitychange', refreshSyncOnVisible);
    window.addEventListener('focus', refreshSyncOnVisible);
    return () => {
      document.removeEventListener('visibilitychange', refreshSyncOnVisible);
      window.removeEventListener('focus', refreshSyncOnVisible);
    };
  }, []);

  useEffect(() => {
    const standaloneMatch = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches;
    if (standaloneMatch || window.navigator.standalone === true) {
      setIsStandalone(true);
    }
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
  }, []);

  // 共有された予定を「共有カレンダー閲覧中」として表示する
  const openSharedEvents = (decoded) => {
    const sanitizedList = (Array.isArray(decoded) ? decoded : [])
      .map((item, idx) => sanitizeEvent(item, idx))
      .filter(Boolean);
    if (sanitizedList.length === 0) return false;
    setSharedEvents(sanitizedList);
    setSelectedImportIds(sanitizedList.map(item => item.id));
    setIsViewingShared(true);
    if (sanitizedList[0]?.date) {
      setSelectedDate(sanitizedList[0].date);
      const [y, m] = sanitizedList[0].date.split('-').map(Number);
      if (y && m) setCurrentDate(new Date(y, m - 1, 1));
    }
    return true;
  };

  // 貼り付けた共有リンクを読み込む（ホーム画面のアプリはリンクから直接開けないため）
  const openSharedFromText = async (text) => {
    try {
      const decoded = await parseShareLinkText(text);
      if (decoded === null) {
        showToast('共有リンクが見つかりませんでした');
        return false;
      }
      if (!openSharedEvents(decoded)) {
        showToast('共有リンクに予定が入っていませんでした');
        return false;
      }
      setIsShareModalOpen(false);
      setIsImportModalOpen(true);
      return true;
    } catch (e) {
      console.error('Share parse error:', e);
      showToast('共有リンクを読み込めませんでした（途中で切れている可能性があります）');
      return false;
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));

    // 共有リンク（#s= が最新、#share= と ?share= は以前に作ったリンク）を開いたとき
    parseShareLinkText(window.location.href)
      .then(decoded => { if (decoded) openSharedEvents(decoded); })
      .catch(e => {
        console.error('Share parse error:', e);
        showToast('共有リンクを読み込めませんでした');
      });

    const addExpParam = params.get('add_expense');
    if (addExpParam) {
      const amt = Math.min(parseAmountText(addExpParam), 1000000);
      const titleParam = (params.get('title') || 'キャッシュレス決済').slice(0, 100);
      const methodParam = (params.get('method') || '').slice(0, 30);
      const dateParam = isValidDateStr(params.get('date')) ? params.get('date') : todayStr;
      const fullTitle = methodParam ? `[${methodParam}] ${titleParam}` : titleParam;

      // auto=1 でも無確認では書き込まない。リンクを開かせるだけで支出を注入できないようにする
      const confirmedAuto = params.get('auto') === '1' && amt > 0
        && window.confirm(`支出を自動記録しますか？\n「${fullTitle}」 ${amt.toLocaleString()}円（${dateParam}）`);
      const isDuplicateAuto = confirmedAuto && eventsRef.current.some(ev =>
        ev.memo === 'ショートカット自動連携' && ev.title === fullTitle
        && ev.date === dateParam && Number(ev.amount) === amt);
      const proceedAuto = confirmedAuto
        && (!isDuplicateAuto || window.confirm('同じ日・同じ金額の自動記録が既にあります。重ねて記録しますか？'));

      if (proceedAuto) {
        const quickEv = {
          id: 'sc_auto_' + Date.now(),
          title: fullTitle,
          date: dateParam,
          endDate: dateParam,
          isAllDay: true,
          startTime: '',
          endTime: '',
          color: '#3B6E8C',
          amount: amt,
          isExpense: true,
          isShift: false,
          completed: true,
          memo: 'ショートカット自動連携',
          subItems: [],
          reminder: 'none',
          isPinned: false,
          groupId: null,
        };
        setEvents(prev => [quickEv, ...prev]);
        showToast(`「${fullTitle}」(${amt.toLocaleString()}円)を自動記録しました`);
        window.history.replaceState({}, '', window.location.pathname);
      } else {
        setModalTab('finance');
        setNewEvent(prev => ({
          ...prev,
          title: fullTitle,
          date: dateParam,
          endDate: dateParam,
          amount: amt,
          isExpense: true,
          color: '#3B6E8C',
        }));
        setIsModalOpen(true);
        window.history.replaceState({}, '', window.location.pathname);
      }
    }
  }, []); // 起動時のURLだけを見る（日付が変わって再実行されないように）

  useEffect(() => {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    const firedSet = new Set();
    const interval = setInterval(() => {
      const now = new Date();
      events.forEach(ev => {
        if (!ev.reminder || ev.reminder === 'none' || ev.completed) return;
        const offsetMins = Number(ev.reminder);
        if (isNaN(offsetMins)) return;
        const timePart = ev.isAllDay || !ev.startTime ? '09:00' : ev.startTime;
        const targetTime = new Date(`${ev.date}T${timePart}:00`);
        if (isNaN(targetTime.getTime())) return;
        const notifyAt = new Date(targetTime.getTime() - offsetMins * 60000);
        const diff = now.getTime() - notifyAt.getTime();
        const key = `${ev.id}_${ev.date}_${ev.reminder}`;
        if (diff >= 0 && diff < 60000 && !firedSet.has(key)) {
          firedSet.add(key);
          try {
            new Notification(`予定リマインド: ${ev.title}`, {
              body: `${ev.date} ${ev.isAllDay ? '終日' : ev.startTime}`,
            });
          } catch {}
        }
      });
    }, 30000);
    return () => clearInterval(interval);
  }, [events]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth() + 1;
  const monthPrefix = `${year}-${String(month).padStart(2, '0')}`;
  const prevYear = month === 1 ? year - 1 : year;
  const prevMonth = month === 1 ? 12 : month - 1;
  const prevMonthPrefix = `${prevYear}-${String(prevMonth).padStart(2, '0')}`;

  const autoPaydayEvents = useMemo(() => {
    if (isViewingShared) return [];
    const groups = {};
    events.forEach(ev => {
      if (!ev.isShift || !ev.date || Number(ev.amount) <= 0) return;
      const job = jobs.find(j => j.id === ev.jobId);
      // 登録時に刻んだ締め日・給料日があればそちらを使う（勤務先の削除・変更で所属月を動かさない）
      const closingDay = ev.shiftMeta && ev.shiftMeta.closingDay !== undefined
        ? Number(ev.shiftMeta.closingDay) || 0
        : job ? Number(job.closingDay) || 0 : 0;
      const { year: wy, month: wm } = getPayCycle(ev.date, closingDay);
      if (!wy || !wm) return;
      const jobKey = job ? job.id : `legacy_${ev.title}`;
      const jobName = job ? job.name
        : (ev.shiftMeta && ev.shiftMeta.jobName) || ev.title.replace(/^バイト[:：]\s*/, '') || 'バイト';
      const payDay = ev.shiftMeta && ev.shiftMeta.payDay !== undefined
        ? Number(ev.shiftMeta.payDay) || 25
        : job ? Number(job.payDay) || 25 : 25;
      const color = job ? job.color : '#2E7D5B';
      const groupKey = `${wy}-${String(wm).padStart(2, '0')}_${jobKey}`;

      if (!groups[groupKey]) {
        groups[groupKey] = {
          groupKey,
          workYear: wy,
          workMonth: wm,
          jobName,
          payDay,
          closingDay,
          color,
          calculatedTotal: 0,
          shiftCount: 0,
        };
      }
      groups[groupKey].calculatedTotal += Number(ev.amount) || 0;
      groups[groupKey].shiftCount += 1;
    });

    return Object.values(groups).map(g => {
      const paydayStr = formatPaydayDate(g.workYear, g.workMonth, g.payDay);
      const hasActual = paydayActuals[g.groupKey] !== undefined && paydayActuals[g.groupKey] !== null;
      const finalAmount = hasActual ? Number(paydayActuals[g.groupKey]) : g.calculatedTotal;
      return {
        id: `auto_payday_${g.groupKey}`,
        paydayKey: g.groupKey,
        title: `給料日（${g.jobName}・${g.closingDay ? `${g.workMonth}/${g.closingDay}締め分` : `${g.workMonth}月分`}）`,
        date: paydayStr,
        endDate: paydayStr,
        isAllDay: true,
        startTime: '',
        endTime: '',
        color: g.color,
        amount: finalAmount,
        calculatedAmount: g.calculatedTotal,
        actualAmount: hasActual ? Number(paydayActuals[g.groupKey]) : null,
        isExpense: false,
        isShift: false,
        isAutoPayday: true,
        completed: paydayStr <= todayStr,
        memo: `${g.closingDay ? `${g.workYear}年${g.workMonth}月${g.closingDay}日締め` : `${g.workYear}年${g.workMonth}月`}勤務分（${g.shiftCount}回稼働）の給与振込${hasActual ? '【実振込額照合済】' : '【計算見込】'}`,
        subItems: [],
        reminder: 'none',
        isPinned: false,
        groupId: null,
      };
    });
  }, [events, jobs, paydayActuals, todayStr, isViewingShared]);

  // ===== クレカ：利用分を引き落とし日ごとにまとめる =====
  const getCardOf = (ev) => cards.find(c => c.id === ev.cardId) || cards[0] || null;
  const getWithdrawDateOf = (ev) => {
    if (ev.cardBilledDate) return ev.cardBilledDate;
    const billing = getCardBilling(ev.date, getCardOf(ev));
    return billing ? billing.withdrawDate : ev.date;
  };

  const cardWithdrawalEvents = useMemo(() => {
    if (isViewingShared) return [];
    const groups = {};
    events.forEach(ev => {
      if (!isCardExpense(ev)) return;
      const card = getCardOf(ev);
      const cardKey = card ? card.id : 'none';
      const date = getWithdrawDateOf(ev);
      const key = `${cardKey}_${date}`;
      if (!groups[key]) {
        groups[key] = { key, date, cardName: card ? card.name : 'クレカ', total: 0, items: [] };
      }
      // 残高から外した（チェックを外した）利用分は引き落とし額にも入れない
      if (!ev.balanceExcluded) groups[key].total += Number(ev.amount) || 0;
      groups[key].items.push({
        id: ev.id, title: ev.title, date: ev.date,
        amount: Number(ev.amount) || 0, balanceExcluded: Boolean(ev.balanceExcluded),
      });
    });
    return Object.values(groups).map(g => ({
      id: `card_wd_${g.key}`,
      title: `クレカ引き落とし（${g.cardName}）`,
      date: g.date,
      endDate: g.date,
      isAllDay: true,
      startTime: '',
      endTime: '',
      color: '#475569',
      amount: g.total,
      isExpense: true,
      isShift: false,
      isCardWithdrawal: true,
      cardItems: g.items.sort((a, b) => a.date.localeCompare(b.date)),
      completed: g.date <= todayStr,
      memo: '',
      subItems: [],
      reminder: 'none',
      isPinned: false,
      groupId: null,
    }));
  }, [events, cards, todayStr, isViewingShared]);

  // 引き落とし日を過ぎた利用分は、その日を記録して固定する（後で設定を変えても動かさない）
  useEffect(() => {
    if (loadError || isViewingShared) return;
    const toStamp = events.filter(ev => isCardExpense(ev) && !ev.cardBilledDate && getWithdrawDateOf(ev) <= todayStr);
    if (toStamp.length === 0) return;
    const stampMap = {};
    toStamp.forEach(ev => { stampMap[ev.id] = getWithdrawDateOf(ev); });
    setEvents(prev => prev.map(ev => (stampMap[ev.id] && !ev.cardBilledDate ? { ...ev, cardBilledDate: stampMap[ev.id] } : ev)));
  }, [events, cards, todayStr, loadError, isViewingShared]);

  const activeBaseEvents = isViewingShared ? (sharedEvents || []) : events;
  const allDisplayEvents = useMemo(
    () => [
      ...activeBaseEvents,
      ...(isViewingShared ? [] : sharedScheduleEvents),
      ...autoPaydayEvents,
      ...cardWithdrawalEvents,
    ],
    [activeBaseEvents, sharedScheduleEvents, isViewingShared, autoPaydayEvents, cardWithdrawalEvents]
  );

  const pinnedEventsList = useMemo(
    () => activeBaseEvents.filter(ev => ev.isPinned && !ev.isAutoPayday),
    [activeBaseEvents]
  );

  const monthlyStats = useMemo(() => {
    let expense = 0;
    let otherIncome = 0;
    let earnedThisMonth = 0;
    let paydayThisMonth = 0;
    let prevExpense = 0;
    let prevEarned = 0;

    allDisplayEvents.forEach(ev => {
      // クレカ引き落としの行は利用分と二重になるので数えない（利用日で数える）
      if (!ev || typeof ev.date !== 'string' || ev.isCardWithdrawal) return;
      const amt = Number(ev.amount) || 0;
      if (ev.date.startsWith(monthPrefix)) {
        if (ev.isExpense) {
          expense += amt;
        } else if (ev.isShift) {
          earnedThisMonth += amt;
        } else if (ev.isAutoPayday) {
          paydayThisMonth += amt;
        } else {
          otherIncome += amt;
        }
      } else if (ev.date.startsWith(prevMonthPrefix)) {
        if (ev.isExpense) {
          prevExpense += amt;
        } else if (ev.isShift) {
          prevEarned += amt;
        }
      }
    });

    return {
      expense,
      otherIncome,
      earnedThisMonth,
      paydayThisMonth,
      prevExpense,
      prevEarned,
      expenseDiff: expense - prevExpense,
      earnedDiff: earnedThisMonth - prevEarned,
    };
  }, [allDisplayEvents, monthPrefix, prevMonthPrefix]);

  const accountStats = useMemo(() => {
    let currentDelta = 0;
    let projectedDelta = 0;

    allDisplayEvents.forEach(ev => {
      if (!ev || ev.isShift) return;
      // クレカ利用分は利用日には残高から引かず、引き落としの行で引く
      if (isCardExpense(ev)) return;
      const amt = Number(ev.amount) || 0;
      if (amt <= 0) return;
      const signed = ev.isExpense ? -amt : amt;
      // 残高から外したものは見込にも入れない（クレカは引き落とし行側で除外済み）
      if (!ev.balanceExcluded) projectedDelta += signed;
      if (isEffectivelyDone(ev, todayStr)) {
        currentDelta += signed;
      }
    });

    return {
      currentAccountBalance: baseBalance + currentDelta,
      projectedAccountBalance: baseBalance + projectedDelta,
    };
  }, [allDisplayEvents, baseBalance, todayStr]);

  const usableRemainingThisMonth = monthlyBudget - monthlyStats.expense;
  const budgetPercent = monthlyBudget > 0 ? Math.min(100, Math.round((monthlyStats.expense / monthlyBudget) * 100)) : 0;
  const isOverBudget = monthlyBudget > 0 && monthlyStats.expense > monthlyBudget;
  const isNearBudget = monthlyBudget > 0 && !isOverBudget && budgetPercent >= 80;

  // 年収の壁ナビ用：給料日がその年に入るシフトの総支給額（見込み）。通勤手当は税の判定から除く
  const wageAnalysis = useMemo(() => {
    const yearStr = String(year);
    const r = { grossPaid: 0, grossLanding: 0, taxablePaid: 0, taxableLanding: 0 };
    events.forEach(ev => {
      if (!ev || !ev.isShift || typeof ev.date !== 'string' || !(Number(ev.amount) > 0)) return;
      const job = jobs.find(j => j.id === ev.jobId);
      const closingDay = ev.shiftMeta && ev.shiftMeta.closingDay !== undefined
        ? Number(ev.shiftMeta.closingDay) || 0 : job ? Number(job.closingDay) || 0 : 0;
      const cycle = getPayCycle(ev.date, closingDay);
      const payDay = ev.shiftMeta && ev.shiftMeta.payDay !== undefined
        ? Number(ev.shiftMeta.payDay) || 25 : job ? Number(job.payDay) || 25 : 25;
      const payday = formatPaydayDate(cycle.year, cycle.month, payDay);
      if (!payday.startsWith(yearStr)) return;
      const gross = Number(ev.amount) || 0;
      const transport = ev.shiftMeta && ev.shiftMeta.transport !== undefined
        ? Number(ev.shiftMeta.transport) || 0
        : (job ? Number(job.transportFee) || 0 : 0);
      const taxable = Math.max(0, gross - transport);
      r.grossLanding += gross;
      r.taxableLanding += taxable;
      if (payday <= todayStr) {
        r.grossPaid += gross;
        r.taxablePaid += taxable;
      }
    });
    return r;
  }, [events, jobs, year, todayStr]);

  const setBirthDate = (birthDate) => setProfile(prev => ({ ...prev, birthDate }));

  const yearlyAnalysis = useMemo(() => {
    const yearStr = String(year);
    let totalAnnualIncome = 0;
    const monthlySeries = Array.from({ length: 12 }, (_, idx) => ({
      month: idx + 1,
      income: 0,
      expense: 0,
    }));

    allDisplayEvents.forEach(ev => {
      if (!ev || typeof ev.date !== 'string' || !ev.date.startsWith(yearStr) || ev.isCardWithdrawal) return;
      const amt = Number(ev.amount) || 0;
      const mIdx = Number(ev.date.split('-')[1]) - 1;
      if (mIdx < 0 || mIdx > 11) return;

      if (ev.isExpense) {
        monthlySeries[mIdx].expense += amt;
      } else if (ev.isShift) {
        monthlySeries[mIdx].income += amt;
        totalAnnualIncome += amt;
      } else if (!ev.isAutoPayday) {
        monthlySeries[mIdx].income += amt;
        totalAnnualIncome += amt;
      }
    });

    const maxMonthlyVal = Math.max(
      1,
      ...monthlySeries.map(m => Math.max(m.income, m.expense))
    );

    return {
      totalAnnualIncome,
      rem103: 1030000 - totalAnnualIncome,
      pct103: Math.min(100, Math.round((totalAnnualIncome / 1030000) * 100)),
      rem130: 1300000 - totalAnnualIncome,
      pct130: Math.min(100, Math.round((totalAnnualIncome / 1300000) * 100)),
      monthlySeries,
      maxMonthlyVal,
    };
  }, [allDisplayEvents, year]);

  const getCategoryNameByColor = (hexColor) => {
    const found = COLOR_PALETTE.find(c => c.color.toLowerCase() === (hexColor || '').toLowerCase());
    return found ? found.name : 'その他';
  };

  const categoryExpenseBreakdown = useMemo(() => {
    const map = {};
    let total = 0;
    allDisplayEvents.forEach(ev => {
      if (!ev || typeof ev.date !== 'string') return;
      if (!ev.date.startsWith(monthPrefix) || !ev.isExpense || ev.isCardWithdrawal) return;
      const amt = Number(ev.amount) || 0;
      if (amt <= 0) return;
      const catName = getCategoryNameByColor(ev.color);
      if (!map[catName]) {
        map[catName] = { name: catName, color: ev.color || '#64748B', amount: 0 };
      }
      map[catName].amount += amt;
      total += amt;
    });

    return Object.values(map)
      .sort((a, b) => b.amount - a.amount)
      .map(item => ({
        ...item,
        pct: total > 0 ? Math.round((item.amount / total) * 100) : 0,
      }));
  }, [allDisplayEvents, monthPrefix]);

  const categoryBudgetStatusList = useMemo(() => {
    return COLOR_PALETTE.filter(c => c.name !== '収入・バイト').map(cat => {
      const limit = Number(categoryBudgets[cat.name]) || 0;
      const found = categoryExpenseBreakdown.find(b => b.name === cat.name);
      const spent = found ? found.amount : 0;
      const pct = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
      return {
        name: cat.name,
        color: cat.color,
        limit,
        spent,
        pct,
        isOver: limit > 0 && spent > limit,
      };
    });
  }, [categoryBudgets, categoryExpenseBreakdown]);

  const monthlySubTotal = useMemo(
    () => subscriptions.reduce((sum, s) => sum + (Number(s.amount) || 0), 0),
    [subscriptions]
  );

  const shiftHistoryPatterns = useMemo(() => {
    const map = {};
    events.forEach(ev => {
      if (!ev || !ev.isShift || !ev.startTime || !ev.endTime) return;
      const job = jobs.find(j => j.id === ev.jobId);
      const jobName = job ? job.name : ev.title.replace(/^バイト[:：]\s*/, '') || 'バイト';
      const key = `${ev.jobId || jobName}_${ev.startTime}_${ev.endTime}`;
      if (hiddenShiftKeys.includes(key)) return;

      if (!map[key]) {
        const calc = job ? calcShiftDetails(ev.startTime, ev.endTime, job) : null;
        map[key] = {
          key,
          jobId: ev.jobId || '',
          jobName,
          startTime: ev.startTime,
          endTime: ev.endTime,
          color: job ? job.color : (ev.color || '#2E7D5B'),
          pay: calc ? calc.pay : (Number(ev.amount) || 0),
          count: 0,
          latestDate: ev.date || '',
          isPinned: pinnedShiftKeys.includes(key),
        };
      }
      map[key].count += 1;
      if ((ev.date || '') > map[key].latestDate) {
        map[key].latestDate = ev.date;
      }
    });

    return Object.values(map)
      .sort((a, b) => {
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
        if (b.count !== a.count) return b.count - a.count;
        return b.latestDate.localeCompare(a.latestDate);
      })
      .slice(0, 8);
  }, [events, jobs, hiddenShiftKeys, pinnedShiftKeys]);

  const jobEarnedBreakdown = useMemo(() => {
    if (isViewingShared) return [];
    const map = {};
    events.forEach(ev => {
      if (!ev || !ev.isShift || !ev.date || !ev.date.startsWith(monthPrefix)) return;
      const job = jobs.find(j => j.id === ev.jobId);
      const id = job ? job.id : `legacy_${ev.title}`;
      const name = job ? job.name : ev.title.replace(/^バイト[:：]\s*/, '') || 'バイト';
      const color = job ? job.color : (ev.color || '#2E7D5B');
      const payDay = job ? Number(job.payDay) || 25 : 25;
      if (!map[id]) {
        map[id] = {
          id,
          name,
          color,
          payDay,
          paydayStr: formatPaydayDate(year, month, payDay),
          count: 0,
          totalHours: 0,
          totalPay: 0,
        };
      }
      map[id].count += 1;
      map[id].totalHours = Math.round((map[id].totalHours + (ev.shiftMeta?.workHours || 0)) * 100) / 100;
      map[id].totalPay += Number(ev.amount) || 0;
    });
    return Object.values(map);
  }, [events, jobs, monthPrefix, year, month, isViewingShared]);

  const cycleAnalysis = useMemo(() => {
    const sorted = [...cycleLogs]
      .filter(l => l && l.startDate)
      .sort((a, b) => a.startDate.localeCompare(b.startDate));

    // 周期（開始日の間隔）を集める。極端な値（18日未満・50日超）は記録漏れなどとみなして除く
    const configCycleDays = Number(cycleConfig.avgCycleDays) || 28;
    const diffs = [];
    for (let i = 1; i < sorted.length; i++) {
      const d1 = parseDateLocal(sorted[i - 1].startDate);
      const d2 = parseDateLocal(sorted[i].startDate);
      const diffDays = Math.round((d2 - d1) / 86400000);
      if (diffDays >= 18 && diffDays <= 50) diffs.push(diffDays);
    }
    // 周期が2回分たまるまでは、設定した周期で計算する
    const MIN_CYCLES_FOR_AVERAGE = 2;
    const usingConfigCycle = diffs.length < MIN_CYCLES_FOR_AVERAGE;
    const avgDiff = diffs.length > 0 ? diffs.reduce((sum, v) => sum + v, 0) / diffs.length : null;
    const effectiveCycleDays = usingConfigCycle ? configCycleDays : Math.round(avgDiff);
    const cycleStats = {
      count: diffs.length,
      average: avgDiff === null ? null : Math.round(avgDiff * 10) / 10,
      min: diffs.length > 0 ? Math.min(...diffs) : null,
      max: diffs.length > 0 ? Math.max(...diffs) : null,
      stdDev: diffs.length >= 2
        ? Math.round(Math.sqrt(diffs.reduce((sum, v) => sum + (v - avgDiff) ** 2, 0) / diffs.length) * 10) / 10
        : null,
      usingConfigCycle,
      minCyclesForAverage: MIN_CYCLES_FOR_AVERAGE,
      lastStart: sorted.length > 0 ? sorted[sorted.length - 1].startDate : null,
    };

    const periodDays = Number(cycleConfig.avgPeriodDays) || 5;
    const actualRanges = sorted.map(l => {
      const start = l.startDate;
      let end = l.endDate;
      if (!end) {
        const d = parseDateLocal(start);
        d.setDate(d.getDate() + periodDays - 1);
        end = getLocalDateStr(d);
      }
      return { ...l, start, end };
    });

    const predictedRanges = [];
    if (cycleConfig.enabled && sorted.length > 0) {
      const lastStart = parseDateLocal(sorted[sorted.length - 1].startDate);
      for (let k = 1; k <= 6; k++) {
        const pStart = new Date(lastStart);
        pStart.setDate(pStart.getDate() + effectiveCycleDays * k);
        const pEnd = new Date(pStart);
        pEnd.setDate(pEnd.getDate() + periodDays - 1);
        predictedRanges.push({
          start: getLocalDateStr(pStart),
          end: getLocalDateStr(pEnd),
        });
      }
    }

    let nextStart = null;
    if (sorted.length > 0) {
      const d = parseDateLocal(sorted[sorted.length - 1].startDate);
      d.setDate(d.getDate() + effectiveCycleDays);
      nextStart = getLocalDateStr(d);
    }

    return { effectiveCycleDays, actualRanges, predictedRanges, cycleStats, nextStart };
  }, [cycleLogs, cycleConfig]);

  const getDateCycleStatus = (dateStr) => {
    if (!cycleConfig.enabled || isViewingShared) return null;
    for (const r of cycleAnalysis.actualRanges) {
      if (dateStr >= r.start && dateStr <= r.end) {
        return { type: 'actual', isStart: dateStr === r.start };
      }
    }
    for (const p of cycleAnalysis.predictedRanges) {
      if (dateStr >= p.start && dateStr <= p.end) {
        return { type: 'predicted', isStart: dateStr === p.start };
      }
    }
    return null;
  };

  const selectedDayCycleLog = useMemo(() => {
    if (!cycleConfig.enabled) return null;
    return cycleAnalysis.actualRanges.find(r => selectedDate >= r.start && selectedDate <= r.end) || null;
  }, [cycleConfig.enabled, cycleAnalysis, selectedDate]);

  useEffect(() => {
    setCycleNoteInput(selectedDayCycleLog ? (selectedDayCycleLog.note || '') : '');
  }, [selectedDayCycleLog]);

  const handleStartCycleOnSelectedDate = () => {
    const newLog = {
      id: 'cyc_' + Date.now(),
      startDate: selectedDate,
      endDate: '',
      note: '',
    };
    setCycleLogs(prev => [...prev, newLog]);
    showToast(`${selectedDate} を生理開始日として記録しました`);
  };

  const handleSetCycleEndOnSelectedDate = () => {
    if (!selectedDayCycleLog) return;
    setCycleLogs(prev =>
      prev.map(l => (l.id === selectedDayCycleLog.id ? { ...l, endDate: selectedDate } : l))
    );
    showToast(`${selectedDate} を終了日として更新しました`);
  };

  const handleSaveCycleNote = () => {
    if (!selectedDayCycleLog) return;
    setCycleLogs(prev =>
      prev.map(l => (l.id === selectedDayCycleLog.id ? { ...l, note: cycleNoteInput } : l))
    );
    showToast('体調メモを保存しました');
  };

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month - 1, 1).getDay();
    const daysInMonth = new Date(year, month, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(`${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
    }
    return cells;
  }, [year, month]);

  const weekDaysList = useMemo(() => {
    const base = parseDateLocal(selectedDate);
    const dayOfWeek = base.getDay();
    const sunday = new Date(base);
    sunday.setDate(base.getDate() - dayOfWeek);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(sunday);
      d.setDate(sunday.getDate() + i);
      return getLocalDateStr(d);
    });
  }, [selectedDate]);

  const getEventsForDate = (dateStr) => {
    return allDisplayEvents
      .filter(ev => {
        if (!ev || !ev.date) return false;
        const endD = ev.endDate || ev.date;
        return ev.date <= dateStr && endD >= dateStr;
      })
      .sort((a, b) => {
        if (a.isAllDay !== b.isAllDay) return a.isAllDay ? -1 : 1;
        return (a.startTime || '').localeCompare(b.startTime || '');
      });
  };

  // 月表示・週表示用：収入・支出の項目を除く（予定・シフト・給料日は残す）
  const getCalendarEventsForDate = (dateStr) => getEventsForDate(dateStr).filter(ev => !isMoneyEntry(ev));

  // 収支の「前回」候補：最近登録した支出・収入（同じ名前は1つにまとめる）
  const recentFinanceEntries = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const ev of events) {
      if (list.length >= 6) break;
      if (!ev || ev.isShift || !(Number(ev.amount) > 0) || !ev.title) continue;
      if (ev.subscriptionId || ev.memo === '固定費・サブスク自動反映') continue;
      if (ev.endDate && ev.endDate > ev.date) continue;
      const key = `${ev.isExpense ? 'e' : 'i'}_${ev.title}`;
      if (seen.has(key)) continue;
      seen.add(key);
      list.push({ key, title: ev.title, amount: Number(ev.amount), color: ev.color, isExpense: ev.isExpense !== false });
    }
    return list;
  }, [events]);

  const dayEvents = useMemo(() => getEventsForDate(selectedDate), [allDisplayEvents, selectedDate]);

  const filteredFinanceList = useMemo(() => {
    return allDisplayEvents
      .filter(ev => {
        if (!ev || !ev.date || !ev.date.startsWith(monthPrefix)) return false;
        if (ev.isSharedSchedule) return false;
        if ((Number(ev.amount) || 0) <= 0 && !ev.isShift) return false;
        if (financeFilter === 'expense') return ev.isExpense;
        if (financeFilter === 'income') return !ev.isExpense;
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [allDisplayEvents, monthPrefix, financeFilter]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return allDisplayEvents
      .filter(ev => {
        if (!ev || ev.isCardWithdrawal) return false;
        const inTitle = (ev.title || '').toLowerCase().includes(q);
        const inMemo = (ev.memo || '').toLowerCase().includes(q);
        const inBadge = (ev.sharedBadge || '').toLowerCase().includes(q);
        const inSub = Array.isArray(ev.subItems) && ev.subItems.some(s => (s.name || '').toLowerCase().includes(q));
        return inTitle || inMemo || inBadge || inSub;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [allDisplayEvents, searchQuery]);

  const shiftPreviewDetails = useMemo(() => {
    if (modalTab !== 'shift' || !newEvent.jobId) return null;
    const job = jobs.find(j => j.id === newEvent.jobId);
    if (!job) return null;
    return calcShiftDetails(newEvent.startTime, newEvent.endTime, job);
  }, [modalTab, newEvent.jobId, newEvent.startTime, newEvent.endTime, jobs]);

  const bulkWeekdayDates = useMemo(() => {
    const targetYear = bulkTargetMonth === 'next' ? (month === 12 ? year + 1 : year) : year;
    const targetMonth = bulkTargetMonth === 'next' ? (month === 12 ? 1 : month + 1) : month;
    const daysInTarget = new Date(targetYear, targetMonth, 0).getDate();
    const dates = [];
    for (let d = 1; d <= daysInTarget; d++) {
      const dt = new Date(targetYear, targetMonth - 1, d);
      if (selectedWeekdays.includes(dt.getDay())) {
        dates.push(getLocalDateStr(dt));
      }
    }
    return dates;
  }, [bulkTargetMonth, year, month, selectedWeekdays]);

  const changeMonth = (delta) => {
    setSlideAnimClass(delta > 0 ? 'slide-left' : 'slide-right');
    setSlideKey(k => k + 1);
    if (viewMode === 'week' || viewMode === 'day') {
      // 週・日表示は選択中の日付で表示しているので、その日付も同じだけ月を移動する
      const moved = addMonthsClamped(parseDateLocal(selectedDate), delta);
      setSelectedDate(getLocalDateStr(moved));
      setCurrentDate(new Date(moved.getFullYear(), moved.getMonth(), 1));
      return;
    }
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  const changeSelectedDay = (delta) => {
    setSlideAnimClass(delta > 0 ? 'slide-left' : 'slide-right');
    setSlideKey(k => k + 1);
    const cur = parseDateLocal(selectedDate);
    cur.setDate(cur.getDate() + delta);
    const nextStr = getLocalDateStr(cur);
    setSelectedDate(nextStr);
    setCurrentDate(new Date(cur.getFullYear(), cur.getMonth(), 1));
  };

const handleTouchStart = (e) => {
    if (e.target && e.target.closest && e.target.closest('.no-swipe-nav')) {
      touchStartXRef.current = null;
      return;
    }
    if (e.touches && e.touches.length === 1) {
      touchStartXRef.current = e.touches[0].clientX;
      touchStartYRef.current = e.touches[0].clientY;
    }
  };

  const handleTouchEnd = (e) => {
    if (touchStartXRef.current === null) return;
    if (e.target && e.target.closest && e.target.closest('.no-swipe-nav')) {
      touchStartXRef.current = null;
      return;
    }
    const endX = e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientX : null;
    const endY = e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientY : null;
    if (endX === null) return;
    const diffX = endX - touchStartXRef.current;
    const diffY = endY === null || touchStartYRef.current === null ? 0 : endY - touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;
    if (Math.abs(diffX) < 55) return;
    // 横の移動量が縦の2倍以上のときだけスワイプとみなす（斜めの縦スクロールで切り替わらないように）
    if (Math.abs(diffX) < Math.abs(diffY) * 2) return;

    if (viewMode === 'month') {
      changeMonth(diffX < 0 ? 1 : -1);
    } else if (viewMode === 'week') {
      changeSelectedDay(diffX < 0 ? 7 : -7);
    } else if (viewMode === 'day') {
      changeSelectedDay(diffX < 0 ? 1 : -1);
    }
  };

  // 設定タブへ移り、指定のまとまりを開く
  const goToSettings = (foldKey) => {
    setViewMode('settings');
    if (foldKey) openFold(foldKey);
  };

  const jumpToBudgetSettings = () => {
    setViewMode('settings');
    openFold('set_money');
    setHighlightBudgetCard(true);
    setTimeout(() => {
      const el = document.getElementById('budget-settings-card');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 120);
    setTimeout(() => setHighlightBudgetCard(false), 1800);
  };

  const requestNotificationPermission = async () => {
    if (typeof Notification === 'undefined') {
      showToast('このブラウザは通知機能に対応していません');
      return;
    }
    try {
      const res = await Notification.requestPermission();
      setNotifPermission(res);
      showToast(res === 'granted' ? '通知を許可しました' : '通知が許可されませんでした');
    } catch {
      showToast('通知許可の取得に失敗しました');
    }
  };

  const downloadICS = (ev) => {
    const esc = (t) => String(t || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
    const ymd = (d) => d.replace(/-/g, '');
    const isAllDay = ev.isAllDay || !ev.startTime;
    // 終日予定の DTEND は「終了日の翌日」を書く決まり（そのまま書くと1日短くなる）
    const endNextDate = parseDateLocal(ev.endDate || ev.date);
    endNextDate.setDate(endNextDate.getDate() + 1);
    const endNext = getLocalDateStr(endNextDate);
    const dtStart = ymd(ev.date) + (isAllDay ? '' : 'T' + ev.startTime.replace(':', '') + '00');
    const dtEnd = isAllDay
      ? ymd(endNext)
      : ymd(ev.endDate || ev.date) + 'T' + (ev.endTime || ev.startTime).replace(':', '') + '00';
    // アラーム：リマインド設定の分数だけ前。終日予定はアプリと同じく 9:00 を基準にする。未設定なら開始時刻。
    const offset = ev.reminder && ev.reminder !== 'none' ? Number(ev.reminder) || 0 : 0;
    const triggerMins = (isAllDay ? 9 * 60 : 0) - offset;
    const trigger = `${triggerMins < 0 ? '-' : ''}PT${Math.abs(triggerMins)}M`;
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//kakeibo-calendar//JA',
      'BEGIN:VEVENT',
      `UID:${ev.id}@kakeibo-calendar`,
      `DTSTAMP:${stamp}`,
      `SUMMARY:${esc(ev.title)}`,
      isAllDay ? `DTSTART;VALUE=DATE:${dtStart}` : `DTSTART:${dtStart}`,
      isAllDay ? `DTEND;VALUE=DATE:${dtEnd}` : `DTEND:${dtEnd}`,
      `DESCRIPTION:${esc(ev.memo)}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${esc(ev.title)}`,
      `TRIGGER:${trigger}`,
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${ev.title || 'event'}.ics`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('カレンダー通知ファイル(.ics)を保存しました');
  };

  const openCreateModal = (defaultTab = 'schedule') => {
    const baseDate = viewMode === 'day' || viewMode === 'week' ? selectedDate : todayStr;
    setEditingId(null);
    setEditGroupScope('single');
    setRepeatOption('none');
    setBulkTargetMonth('current');
    setModalTab(defaultTab);
    setShowScheduleAmount(false);
    setShowSubItemsPanel(false);
    setSubItemInput({ name: '', price: '' });
    setNewEvent({
      title: '',
      date: baseDate,
      endDate: baseDate,
      isAllDay: defaultTab !== 'shift',
      startTime: defaultTab === 'shift' ? '17:00' : '10:00',
      endTime: defaultTab === 'shift' ? '22:00' : '12:00',
      color: defaultTab === 'finance' ? '#C28540' : defaultTab === 'shift' ? '#2E7D5B' : '#3E7B67',
      amount: 0,
      isExpense: defaultTab !== 'shift',
      isShift: defaultTab === 'shift',
      jobId: jobs[0]?.id || '',
      memo: '',
      subItems: [],
      reminder: 'none',
      isPinned: false,
      groupId: null,
      shareSchedule: null,
      sharedMemo: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (ev) => {
    setEditingId(ev.id);
    setEditGroupScope('single');
    setRepeatOption('none');
    // 複数日の予定は「予定」タブで開く（「収支」タブで保存すると終了日が開始日に縮むため）
    const isMultiDay = Boolean(ev.endDate) && ev.endDate > ev.date;
    const tab = ev.isShift ? 'shift'
      : ev.entryKind === 'schedule' || isMultiDay ? 'schedule'
      : isMoneyEntry(ev) ? 'finance' : 'schedule';
    setModalTab(tab);
    setShowScheduleAmount(tab === 'schedule' && Number(ev.amount) > 0);
    setShowSubItemsPanel(Array.isArray(ev.subItems) && ev.subItems.length > 0);
    setSubItemInput({ name: '', price: '' });
    setNewEvent({
      ...ev,
      endDate: ev.endDate || ev.date,
      subItems: Array.isArray(ev.subItems) ? [...ev.subItems] : [],
    });
    setIsModalOpen(true);
  };

  const switchModalTab = (tab) => {
    // 新規登録で「バイト」タブから離れたときは支出に戻す（バイトタブで収入扱いになっているため）
    const resetToExpense = !editingId && modalTab === 'shift' && tab !== 'shift' ? { isExpense: true } : {};
    setModalTab(tab);
    if (tab === 'shift') {
      setNewEvent(prev => ({
        ...prev,
        isShift: true,
        isExpense: false,
        isAllDay: false,
        jobId: prev.jobId || jobs[0]?.id || '',
        startTime: prev.startTime || '17:00',
        endTime: prev.endTime || '22:00',
      }));
    } else if (tab === 'finance') {
      setNewEvent(prev => ({
        ...prev,
        isShift: false,
        isAllDay: true,
        color: prev.color === '#2E7D5B' ? '#C28540' : prev.color,
        ...resetToExpense,
      }));
    } else {
      setNewEvent(prev => ({
        ...prev,
        isShift: false,
        ...resetToExpense,
      }));
    }
  };

  const handleAddSubItem = () => {
    const priceNum = Number(subItemInput.price);
    if (!subItemInput.name.trim() || priceNum <= 0) return;
    const nextSubs = [...newEvent.subItems, { id: 'sub_' + Date.now(), name: subItemInput.name.trim(), price: priceNum }];
    const sum = nextSubs.reduce((s, item) => s + Number(item.price), 0);
    setNewEvent({ ...newEvent, subItems: nextSubs, amount: sum });
    setSubItemInput({ name: '', price: '' });
  };

  const handleRemoveSubItem = (id) => {
    const nextSubs = newEvent.subItems.filter(s => s.id !== id);
    const sum = nextSubs.reduce((s, item) => s + Number(item.price), 0);
    setNewEvent({ ...newEvent, subItems: nextSubs, amount: nextSubs.length > 0 ? sum : newEvent.amount });
  };

  const applyTemplateToForm = (tpl) => {
    setNewEvent(prev => ({
      ...prev,
      title: tpl.title,
      amount: Number(tpl.amount),
      color: tpl.color,
      isExpense: tpl.isExpense !== false,
    }));
  };

  const applyShiftHistoryToForm = (pat) => {
    setNewEvent(prev => ({
      ...prev,
      jobId: pat.jobId || prev.jobId,
      startTime: pat.startTime,
      endTime: pat.endTime,
      isAllDay: false,
      isShift: true,
    }));
  };

  const handleQuickShiftRegister = (pat, targetDateOverride = null) => {
    if (pat.startTime === pat.endTime) {
      showToast('⚠️ 出勤と退勤が同じ時刻です。時刻を確認してください');
      return;
    }
    const targetDate = targetDateOverride || (viewMode === 'day' || viewMode === 'week' ? selectedDate : todayStr);
    const job = jobs.find(j => j.id === pat.jobId);
    const calc = job ? calcShiftDetails(pat.startTime, pat.endTime, job) : null;
    const pay = calc ? calc.pay : Number(pat.pay) || 0;
    const ev = {
      id: 'shf_q_' + Date.now(),
      title: `バイト: ${pat.jobName}`,
      date: targetDate,
      endDate: targetDate,
      isAllDay: false,
      startTime: pat.startTime,
      endTime: pat.endTime,
      color: job ? job.color : pat.color,
      amount: pay,
      isExpense: false,
      isShift: true,
      jobId: pat.jobId || '',
      shiftMeta: calc,
      completed: targetDate <= todayStr,
      memo: '',
      subItems: [],
      reminder: 'none',
      isPinned: false,
      groupId: null,
    };
    setEvents(prev => [ev, ...prev]);
    setIsQuickMenuOpen(false);
    showToast(`${targetDate.slice(5)}に「${pat.jobName} ${pat.startTime}〜${pat.endTime}」を登録しました`);
  };

  const removeShiftHistoryPattern = (e, key) => {
    e.stopPropagation();
    setHiddenShiftKeys(prev => (prev.includes(key) ? prev : [...prev, key]));
    showToast('履歴候補から非表示にしました');
  };

  const togglePinShiftHistory = (e, key) => {
    e.stopPropagation();
    setPinnedShiftKeys(prev => (prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]));
  };

  const toggleWeekdayChoice = (dayIdx) => {
    setSelectedWeekdays(prev =>
      prev.includes(dayIdx) ? prev.filter(d => d !== dayIdx) : [...prev, dayIdx].sort((a, b) => a - b)
    );
  };

  // 同じ月に反映済みの固定費か（subscriptionId がない以前の反映分はタイトルとメモで判定）
  const isSubscriptionApplied = (list, sub, prefix) => Boolean(sub) && list.some(ev =>
    typeof ev.date === 'string' && ev.date.startsWith(prefix) &&
    (ev.subscriptionId
      ? ev.subscriptionId === sub.id
      : ev.memo === '固定費・サブスク自動反映' && ev.title === `[固定費] ${sub.name}`)
  );

  const buildSubscriptionEvents = (targetYear, targetMonth, subs) => {
    const maxDay = new Date(targetYear, targetMonth, 0).getDate();
    return subs.map((sub, idx) => {
      const day = Math.min(Number(sub.dayOfMonth) || 1, maxDay);
      const dateStr = `${targetYear}-${String(targetMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      return {
        id: `sub_ev_${Date.now()}_${idx}`,
        title: `[固定費] ${sub.name}`,
        date: dateStr,
        endDate: dateStr,
        isAllDay: true,
        startTime: '',
        endTime: '',
        color: sub.color || '#5B6270',
        amount: Number(sub.amount) || 0,
        isExpense: true,
        isShift: false,
        completed: dateStr <= todayStr,
        memo: '固定費・サブスク自動反映',
        subItems: [],
        reminder: 'none',
        isPinned: false,
        groupId: null,
        subscriptionId: sub.id,
      };
    });
  };

  // 一覧に追加する。連続で呼ばれても二重登録しないよう、最新の一覧でもう一度確かめる
  const addSubscriptionEvents = (created, prefix) => {
    setEvents(prev => [
      ...created.filter(ev => !isSubscriptionApplied(prev, subscriptions.find(s => s.id === ev.subscriptionId), prefix)),
      ...prev,
    ]);
  };

  const applySubscriptionsToCurrentMonth = () => {
    if (subscriptions.length === 0) return;
    const targets = subscriptions.filter(sub => !isSubscriptionApplied(events, sub, monthPrefix));
    if (targets.length === 0) {
      showToast(`${month}月分の固定費はすべて反映済みです`);
      return;
    }
    const skipped = subscriptions.length - targets.length;
    const created = buildSubscriptionEvents(year, month, targets);
    addSubscriptionEvents(created, monthPrefix);
    showToast(
      `${month}月分に固定費 ${created.length}件を反映しました` +
      (skipped > 0 ? `（反映済みの${skipped}件は飛ばしました）` : '')
    );
  };

  // 固定費の自動反映：オンなら、今月（実際の今日の月）の分をアプリを開いたときに反映する。
  // 一度自動で処理した固定費は記録し（subscriptionAutoLog）、反映後に削除しても再登録しない。
  useEffect(() => {
    if (!autoApplySubscriptions || loadError || isViewingShared || subscriptions.length === 0) return;
    const [ty, tm] = todayStr.split('-').map(Number);
    const prefix = `${ty}-${String(tm).padStart(2, '0')}`;
    const pending = subscriptions.filter(sub => !subscriptionAutoLog.includes(`${prefix}_${sub.id}`));
    if (pending.length === 0) return;
    const targets = pending.filter(sub => !isSubscriptionApplied(events, sub, prefix));
    if (targets.length > 0) {
      addSubscriptionEvents(buildSubscriptionEvents(ty, tm, targets), prefix);
      showToast(`${tm}月分の固定費 ${targets.length}件を自動で反映しました`);
    }
    // 記録は今月分だけ残す（増え続けないように）
    setSubscriptionAutoLog(prev => [
      ...prev.filter(k => k.startsWith(prefix + '_')),
      ...pending.map(sub => `${prefix}_${sub.id}`),
    ]);
  }, [autoApplySubscriptions, subscriptions, todayStr, loadError, isViewingShared]);


  const handleSaveEvent = (e) => {
    e.preventDefault();
    let finalEvent = { ...newEvent };

    if (modalTab === 'shift') {
      const job = jobs.find(j => j.id === finalEvent.jobId);
      if (!job) {
        showToast('勤務先を選択してください');
        return;
      }
      if (finalEvent.startTime === finalEvent.endTime) {
        showToast('⚠️ 出勤と退勤が同じ時刻です。時刻を確認してください');
        return;
      }
      const calc = calcShiftDetails(finalEvent.startTime, finalEvent.endTime, job);
      finalEvent = {
        ...finalEvent,
        title: `バイト: ${job.name}`,
        color: job.color,
        amount: calc.pay,
        isExpense: false,
        isShift: true,
        isAllDay: false,
        // 締め日・給料日・勤務先名を刻んでおく（後で勤務先を消したり変えたりしても給料日が動かない）
        shiftMeta: { ...calc, closingDay: Number(job.closingDay) || 0, payDay: Number(job.payDay) || 25, jobName: job.name },
        paymentMethod: '',
        cardId: '',
        cardBilledDate: '',
      };
    } else if (modalTab === 'finance') {
      const amt = Number(finalEvent.amount) || 0;
      finalEvent = {
        ...finalEvent,
        title: finalEvent.title.trim() || (finalEvent.isExpense ? '支出' : '収入'),
        amount: amt,
        isShift: false,
        isAllDay: true,
        endDate: finalEvent.date,
        entryKind: 'finance',
      };
      if (!finalEvent.isExpense || finalEvent.paymentMethod !== 'card') {
        finalEvent = { ...finalEvent, paymentMethod: '', cardId: '', cardBilledDate: '' };
      } else {
        const original = editingId ? events.find(ev => ev.id === editingId) : null;
        if (!original || original.date !== finalEvent.date || original.cardId !== finalEvent.cardId || original.paymentMethod !== 'card') {
          finalEvent = { ...finalEvent, cardBilledDate: '' };
        }
      }
    } else {
      finalEvent = {
        ...finalEvent,
        title: finalEvent.title.trim() || '予定',
        amount: showScheduleAmount ? Number(finalEvent.amount) || 0 : 0,
        isShift: false,
        entryKind: 'schedule',
        // 支払方法は「収支」タブだけで選べるので、予定として保存するときは外す
        paymentMethod: '',
        cardId: '',
        cardBilledDate: '',
        endDate: !finalEvent.endDate || finalEvent.endDate < finalEvent.date ? finalEvent.date : finalEvent.endDate,
      };
    }

    // 未来日に移した予定は、その日が来たら残高に反映されるよう除外を外す
    if (finalEvent.date > todayStr) finalEvent = { ...finalEvent, balanceExcluded: false };

    if (editingId) {
      if (finalEvent.groupId && editGroupScope === 'group') {
        setEvents(prev =>
          prev.map(ev => {
            if (ev.groupId !== finalEvent.groupId) return ev;
            return {
              ...ev,
              title: finalEvent.title,
              isAllDay: finalEvent.isAllDay,
              startTime: finalEvent.startTime,
              endTime: finalEvent.endTime,
              color: finalEvent.color,
              amount: finalEvent.amount,
              isExpense: finalEvent.isExpense,
              isShift: finalEvent.isShift,
              jobId: finalEvent.jobId,
              shiftMeta: finalEvent.shiftMeta,
              memo: finalEvent.memo,
              reminder: finalEvent.reminder,
              isPinned: finalEvent.isPinned,
              entryKind: finalEvent.entryKind || ev.entryKind || '',
              paymentMethod: finalEvent.paymentMethod || '',
              cardId: finalEvent.cardId || '',
              // 支払方法やカードが変わったものだけ、引き落とし日を計算し直す
              cardBilledDate: (finalEvent.paymentMethod || '') === (ev.paymentMethod || '') && (finalEvent.cardId || '') === (ev.cardId || '')
                ? (ev.cardBilledDate || '')
                : '',
            };
          })
        );
        showToast('繰り返しグループ全体を更新しました');
      } else {
        setEvents(prev => prev.map(ev => (ev.id === editingId ? { ...finalEvent, id: editingId } : ev)));
        showToast('変更を保存しました');
      }
      setIsModalOpen(false);
      return;
    }

    if (modalTab === 'shift' && repeatOption === 'weekday_month') {
      if (bulkWeekdayDates.length === 0) {
        showToast('曜日を1つ以上選択してください');
        return;
      }
      const grpId = 'grp_' + Date.now();
      const batch = bulkWeekdayDates.map((dStr, idx) => ({
        ...finalEvent,
        id: `ev_bulk_${Date.now()}_${idx}`,
        date: dStr,
        endDate: dStr,
        completed: dStr < todayStr,
        groupId: grpId,
      }));
      setEvents(prev => [...batch, ...prev]);
      setIsModalOpen(false);
      showToast(`${batch.length}日分のシフトを一括登録しました`);
      return;
    }

    if (repeatOption === 'weekly_4' || repeatOption === 'monthly_3') {
      const count = repeatOption === 'weekly_4' ? 4 : 3;
      const grpId = 'grp_' + Date.now();
      const baseStart = parseDateLocal(finalEvent.date);
      const baseEnd = parseDateLocal(finalEvent.endDate || finalEvent.date);
      const spanDays = Math.max(0, Math.round((baseEnd - baseStart) / 86400000));

      const batch = Array.from({ length: count }, (_, idx) => {
        let s = new Date(baseStart);
        if (repeatOption === 'weekly_4') {
          s.setDate(s.getDate() + idx * 7);
        } else {
          s = addMonthsClamped(baseStart, idx);
        }
        const eDate = new Date(s);
        eDate.setDate(eDate.getDate() + spanDays);
        const sStr = getLocalDateStr(s);
        return {
          ...finalEvent,
          id: `ev_rep_${Date.now()}_${idx}`,
          date: sStr,
          endDate: getLocalDateStr(eDate),
          completed: sStr < todayStr,
          groupId: grpId,
        };
      });
      setEvents(prev => [...batch, ...prev]);
      setIsModalOpen(false);
      showToast(`${count}件の繰り返し予定を登録しました`);
      return;
    }

    const created = {
      ...finalEvent,
      id: 'ev_' + Date.now(),
      completed: finalEvent.date < todayStr && (modalTab === 'finance' || modalTab === 'shift'),
    };
    setEvents(prev => [created, ...prev]);
    setIsModalOpen(false);
    showToast('登録しました');
  };

  const toggleComplete = (id) => {
    // 金額付きの予定は、表示中のチェック状態を反転する。
    // 今日以前の予定のチェックを外したら残高から外し（balanceExcluded）、付け直したら戻す。
    setEvents(prev => prev.map(ev => {
      if (ev.id !== id) return ev;
      const next = !isEffectivelyDone(ev, todayStr);
      const isPastOrToday = typeof ev.date === 'string' && ev.date <= todayStr;
      return { ...ev, completed: next, balanceExcluded: !next && isPastOrToday && usesBalanceRule(ev) };
    }));
  };

  const togglePinEvent = (id) => {
    setEvents(prev =>
      prev.map(ev => {
        if (ev.id !== id) return ev;
        const nextPin = !ev.isPinned;
        showToast(nextPin ? '上部にピン止めしました' : 'ピン止めを解除しました');
        return { ...ev, isPinned: nextPin };
      })
    );
  };

  const requestDeleteEvent = (ev) => {
    if (ev.groupId) {
      const groupCount = events.filter(item => item.groupId === ev.groupId).length;
      if (groupCount > 1) {
        setDeleteConfirmModal({ ev, isGroup: true, groupCount });
        return;
      }
    }
    setDeleteConfirmModal({ ev, isGroup: false, groupCount: 1 });
  };

  const executeDeleteEvent = (scope) => {
    if (!deleteConfirmModal) return;
    const { ev } = deleteConfirmModal;
    // 元に戻す対象は消した分だけ（その間の登録まで巻き戻さない）
    const removedForUndo = scope === 'group' && ev.groupId
      ? events.filter(item => item.groupId === ev.groupId)
      : events.filter(item => item.id === ev.id);
    setUndoSnapshot({ deleted: removedForUndo });
    const now = syncNowIso();
    if (scope === 'group' && ev.groupId) {
      const removed = events.filter(item => item.groupId === ev.groupId);
      setDeletedEvents(prev => [
        ...prev.filter(t => !removed.some(item => item.id === t.id)),
        ...removed.map(item => ({ id: item.id, deletedAt: now })),
      ]);
      setEvents(prev => prev.filter(item => item.groupId !== ev.groupId));
      showToast('繰り返しグループを削除しました', true);
    } else {
      setDeletedEvents(prev => [...prev.filter(t => t.id !== ev.id), { id: ev.id, deletedAt: now }]);
      setEvents(prev => prev.filter(item => item.id !== ev.id));
      showToast(`「${ev.title}」を削除しました`, true);
    }
    setDeleteConfirmModal(null);
  };

  const handleUndoDelete = () => {
    if (!undoSnapshot || !Array.isArray(undoSnapshot.deleted)) return;
    const now = syncNowIso();
    const restored = undoSnapshot.deleted.map(ev => ({ ...ev, updatedAt: now }));
    const restoredIds = new Set(restored.map(ev => ev.id));
    setDeletedEvents(prev => prev.filter(t => !restoredIds.has(t.id)));
    setEvents(prev => [...restored.filter(ev => !prev.some(item => item.id === ev.id)), ...prev]);
    setUndoSnapshot(null);
    setToastMsg('削除を取り消して復元しました');
  };

  const handleQuickTemplateRegister = (tpl) => {
    const targetDate = viewMode === 'day' || viewMode === 'week' ? selectedDate : todayStr;
    const ev = {
      id: 'tpl_ev_' + Date.now(),
      title: tpl.title,
      date: targetDate,
      endDate: targetDate,
      isAllDay: true,
      startTime: '',
      endTime: '',
      color: tpl.color,
      amount: Number(tpl.amount),
      isExpense: tpl.isExpense !== false,
      isShift: false,
      completed: targetDate <= todayStr,
      memo: 'ワンタップ定型登録',
      subItems: [],
      reminder: 'none',
      isPinned: false,
      groupId: null,
    };
    setEvents(prev => [ev, ...prev]);
    setIsQuickMenuOpen(false);
    showToast(`「${tpl.title}」(${Number(tpl.amount).toLocaleString()}円)を登録しました`);
  };

  const addTemplate = () => {
    if (!newTemplate.title.trim() || Number(newTemplate.amount) <= 0) return;
    setTemplates(prev => [...prev, { ...newTemplate, id: 'tpl_' + Date.now(), amount: Number(newTemplate.amount) }]);
    setNewTemplate({ title: '', amount: 0, color: '#C28540', isExpense: true });
    showToast('定型文を追加しました');
  };

  const deleteTemplate = (id) => {
    setTemplates(prev => prev.filter(t => t.id !== id));
  };

  const addSubscription = () => {
    if (!newSub.name.trim() || Number(newSub.amount) <= 0) return;
    setSubscriptions(prev => [
      ...prev,
      {
        id: 'sub_' + Date.now(),
        name: newSub.name.trim(),
        amount: Number(newSub.amount),
        dayOfMonth: Number(newSub.dayOfMonth) || 1,
        color: newSub.color || '#5B6270',
      },
    ]);
    setNewSub({ name: '', amount: 0, dayOfMonth: 1, color: '#5B6270' });
    showToast('固定費・サブスクを追加しました');
  };

  const deleteSubscription = (id) => {
    setSubscriptions(prev => prev.filter(s => s.id !== id));
  };

  const addJob = () => {
    if (!newJob.name.trim()) return;
    setJobs(prev => [...prev, { ...newJob, id: 'job_' + Date.now() }]);
    setNewJob({
      name: '',
      hourlyWage: 1200,
      transportFee: 0,
      payDay: 25,
      closingDay: 0,
      autoBreak: true,
      nightBonus: true,
      color: '#2E7D5B',
    });
    showToast('勤務先を追加しました');
  };

  const deleteJob = (id) => {
    const job = jobs.find(j => j.id === id);
    if (!job) return;
    const shiftCount = events.filter(ev => ev.isShift && ev.jobId === id).length;
    const actualKeys = Object.keys(paydayActuals).filter(k => k.endsWith(`_${id}`));
    const warn = shiftCount > 0 || actualKeys.length > 0
      ? `\n登録済みシフト${shiftCount}件と照合済み振込額${actualKeys.length}件は、締め日・給料日を刻んで残すので給料日の金額は変わりません。`
      : '';
    if (!window.confirm(`勤務先「${job.name}」を削除しますか？\n登録済みのシフトは削除されません。${warn}`)) return;
    // 既存シフトに締め日・給料日・勤務先名を刻み、給料日の所属月と金額を保つ
    setEvents(prev => prev.map(ev => (
      ev.isShift && ev.jobId === id
        ? {
            ...ev,
            shiftMeta: {
              ...(ev.shiftMeta || {}),
              closingDay: ev.shiftMeta && ev.shiftMeta.closingDay !== undefined
                ? ev.shiftMeta.closingDay : Number(job.closingDay) || 0,
              payDay: ev.shiftMeta && ev.shiftMeta.payDay !== undefined
                ? ev.shiftMeta.payDay : Number(job.payDay) || 25,
              jobName: (ev.shiftMeta && ev.shiftMeta.jobName) || job.name,
            },
          }
        : ev
    )));
    // 照合済み振込額のキーを、勤務先削除後も引ける形へ移す
    if (actualKeys.length > 0) {
      setPaydayActuals(prev => {
        const next = { ...prev };
        actualKeys.forEach(k => {
          const ym = k.slice(0, k.length - id.length - 1);
          const legacyKey = `${ym}_legacy_バイト: ${job.name}`;
          if (next[legacyKey] === undefined) next[legacyKey] = next[k];
          delete next[k];
        });
        return next;
      });
    }
    setJobs(prev => prev.filter(j => j.id !== id));
    if (editingJobId === id) cancelJobEdit();
    showToast('勤務先を削除しました（シフトと照合済み振込額は残しています）');
  };

  // 勤務先の編集：追加フォームに値を読み込んで編集する。
  // 登録済みシフトの金額（events の amount）と照合済み振込額（paydayActuals）には触れない。
  const startEditJob = (id) => {
    const job = jobs.find(j => j.id === id);
    if (!job) return;
    setEditingJobId(id);
    setNewJob({
      name: job.name || '',
      hourlyWage: Number(job.hourlyWage) || 0,
      transportFee: Number(job.transportFee) || 0,
      payDay: Number(job.payDay) || 25,
      closingDay: Number(job.closingDay) || 0,
      autoBreak: Boolean(job.autoBreak),
      nightBonus: job.nightBonus !== false,
      color: job.color || '#2E7D5B',
    });
    setTimeout(() => {
      const el = document.getElementById('job-form');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
  };

  const cancelJobEdit = () => {
    setEditingJobId(null);
    setNewJob({
      name: '',
      hourlyWage: 1200,
      transportFee: 0,
      payDay: 25,
      closingDay: 0,
      autoBreak: true,
      nightBonus: true,
      color: '#2E7D5B',
    });
  };

  const saveJobEdit = () => {
    if (!newJob.name.trim()) return;
    const oldJob = jobs.find(j => j.id === editingJobId);
    const cycleChanged = oldJob && (
      (Number(oldJob.closingDay) || 0) !== (Number(newJob.closingDay) || 0)
      || (Number(oldJob.payDay) || 25) !== (Number(newJob.payDay) || 25)
    );
    if (cycleChanged) {
      const actualCount = Object.keys(paydayActuals).filter(k => k.endsWith(`_${editingJobId}`)).length;
      const ok = window.confirm(
        '締め日・給料日を変更します。\n'
        + '登録済みのシフトは今の締め日・給料日のまま残し（照合済み振込額'
        + `${actualCount}件もそのまま）、新しい設定はこれから登録するシフトに使われます。\n続けますか？`
      );
      if (!ok) return;
      // 既存シフトに旧設定を刻んで、給料日の所属月がずれないようにする
      setEvents(prev => prev.map(ev => (
        ev.isShift && ev.jobId === editingJobId
          ? {
              ...ev,
              shiftMeta: {
                ...(ev.shiftMeta || {}),
                closingDay: ev.shiftMeta && ev.shiftMeta.closingDay !== undefined
                  ? ev.shiftMeta.closingDay : Number(oldJob.closingDay) || 0,
                payDay: ev.shiftMeta && ev.shiftMeta.payDay !== undefined
                  ? ev.shiftMeta.payDay : Number(oldJob.payDay) || 25,
                jobName: (ev.shiftMeta && ev.shiftMeta.jobName) || oldJob.name,
              },
            }
          : ev
      )));
    }
    setJobs(prev => prev.map(j => (j.id === editingJobId ? { ...j, ...newJob, name: newJob.name.trim() } : j)));
    cancelJobEdit();
    showToast('勤務先を更新しました（登録済みシフトの金額は変わりません）');
  };

  const updateJobPayDay = (id, payDayVal) => {
    setJobs(prev => prev.map(j => (j.id === id ? { ...j, payDay: Number(payDayVal) } : j)));
  };

  const handleAnalyzeStatement = () => {
    const parsed = parseStatementText(statementRawText, todayStr, new Date().getFullYear());
    const results = parsed.map(({ idx, date, amount, title }) => {
      const cleanedTitle = title || 'カード・電子マネー利用';
      const finalTitle = statementMethodLabel.trim() ? `[${statementMethodLabel.trim()}] ${cleanedTitle}` : cleanedTitle;
      const dup = events.find(ev => ev.isExpense && ev.date === date && Number(ev.amount) === amount);
      return {
        id: `stmt_${Date.now()}_${idx}`,
        date,
        amount,
        title: finalTitle,
        selected: !dup,
        isDuplicate: Boolean(dup),
        duplicateReason: dup ? `同日・同額「${dup.title}」が登録済` : '',
      };
    });

    setParsedStatements(results);
    if (results.length === 0) showToast('日付・金額のパターンを検出できませんでした');
  };

  const duplicateCountInModal = parsedStatements.filter(i => i.isDuplicate).length;

  const handleCommitStatements = () => {
    const chosen = parsedStatements.filter(i => i.selected);
    if (chosen.length === 0) return;
    const newItems = chosen.map((item, idx) => ({
      id: `imp_stmt_${Date.now()}_${idx}`,
      title: item.title,
      date: item.date,
      endDate: item.date,
      isAllDay: true,
      startTime: '',
      endTime: '',
      color: '#C28540',
      amount: Number(item.amount),
      isExpense: true,
      isShift: false,
      completed: true,
      memo: '明細自動取込',
      subItems: [],
      reminder: 'none',
      isPinned: false,
      groupId: null,
    }));
    setEvents(prev => [...newItems, ...prev]);
    setIsStatementModalOpen(false);
    showToast(`${newItems.length}件の明細を支出登録しました`);
  };

  const createShareLink = () => {
    const targetList = events
      .filter(ev => {
        if (!ev || ev.isAutoPayday || typeof ev.date !== 'string') return false;
        const endDate = ev.endDate || ev.date;
        if (shareOptions.scope === 'day') return ev.date <= selectedDate && endDate >= selectedDate;
        // 月またぎの複数日予定も、その月にかかっていれば含める
        return ev.date <= `${monthPrefix}-31` && endDate >= `${monthPrefix}-01`;
      })
      .map(ev => {
        const sanitized = {
          id: ev.id,
          title: shareOptions.maskTitle ? (ev.isShift ? 'バイト' : '予定あり') : ev.title,
          date: ev.date,
          endDate: ev.endDate || ev.date,
          isAllDay: Boolean(ev.isAllDay),
          startTime: ev.isAllDay ? '' : (ev.startTime || ''),
          endTime: ev.isAllDay ? '' : (ev.endTime || ''),
          color: ev.color || '#3E7B67',
          isExpense: Boolean(ev.isExpense),
          amount: shareOptions.hideMoney ? 0 : (Number(ev.amount) || 0),
        };
        if (!shareOptions.hideMemo && ev.memo) {
          sanitized.memo = ev.memo;
        }
        return sanitized;
      });

    // # 以降はサーバーに送られないため、共有データを # 形式で渡す。短くするため圧縮した形式を使う
    encodeSharePayload(targetList).then(encoded => {
      setGeneratedShareUrl(`${window.location.origin}${window.location.pathname}#s=${encoded}`);
    });
  };

  const copyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(generatedShareUrl);
      showToast('サニタイズ済みの共有URLをコピーしました');
    } catch {
      showToast('URL欄を長押ししてコピーしてください');
    }
  };

  const toggleImportSelection = (id) => {
    setSelectedImportIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  };

  const toggleSelectAllImport = () => {
    if (!sharedEvents) return;
    if (selectedImportIds.length === sharedEvents.length) setSelectedImportIds([]);
    else setSelectedImportIds(sharedEvents.map(e => e.id));
  };

  const executeCustomImport = () => {
    if (!sharedEvents) return;
    const chosen = sharedEvents
      .filter(ev => selectedImportIds.includes(ev.id))
      .map((ev, idx) => ({
        ...ev,
        id: `shared_imp_${Date.now()}_${idx}`,
        color: importCustomColor === 'ORIGINAL' ? ev.color : importCustomColor,
        isSharedImport: true,
        sharedBadge: importBadgeLabel.trim() || '共有',
        amount: importIncludeMoney ? (Number(ev.amount) || 0) : 0,
        isShift: false,
        isPinned: false,
        groupId: null,
        memo: ev.memo || '',
        subItems: [],
      }));
    setEvents(prev => [...chosen, ...prev]);
    setIsImportModalOpen(false);
    setIsViewingShared(false);
    setSharedEvents(null);
    window.history.replaceState({}, '', window.location.pathname);
    showToast(`${chosen.length}件の共有予定を取り込みました`);
  };

  const exportCSV = () => {
    const header = ['日付', '終了日', '種別', 'タイトル', '金額', 'カテゴリ', '開始時間', '終了時間', '完了', 'メモ'];
    const rows = events.map(ev => [
      ev.date,
      ev.endDate || ev.date,
      ev.isShift ? 'バイト' : ev.amount > 0 && ev.entryKind !== 'schedule' ? (ev.isExpense ? '支出' : '収入') : '予定',
      `"${(ev.title || '').replace(/"/g, '""')}"`,
      ev.amount || 0,
      getCategoryNameByColor(ev.color),
      ev.startTime || '',
      ev.endTime || '',
      ev.completed ? '済' : '未',
      `"${(ev.memo || '').replace(/"/g, '""')}"`,
    ]);
    const csvString = '\uFEFF' + [header.join(','), ...rows.map(r => r.join(','))].join('\r\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `calendar_budget_${todayStr}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('CSVファイルをダウンロードしました');
  };

  const handleImportCSV = () => {
    const rows = parseCSV(csvImportText);
    if (rows.length === 0) return;
    const imported = [];
    const colorByCategory = (name) => (COLOR_PALETTE.find(c => c.name === name) || {}).color;
    const normDateOf = (v) => {
      const dateVal = toHalfWidth(v || '').replace(/\//g, '-');
      if (!/^\d{4}-\d{1,2}-\d{1,2}$/.test(dateVal)) return null;
      const [y, m, d] = dateVal.split('-');
      return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
    };
    rows.forEach((cols, idx) => {
      if (idx === 0 && (cols[0].includes('日付') || cols[0].toLowerCase().includes('date'))) return;
      if (cols.length < 4) return;
      const normDate = normDateOf(cols[0]);
      if (!normDate) return;
      const endDateRaw = normDateOf(cols[1]);
      const typeStr = cols[2] || '支出';
      const titleStr = cols[3] || 'CSV取込';
      const amtVal = parseAmountText(cols[4] || '0');
      const isSchedule = typeStr === '予定';
      const isShift = typeStr === 'バイト';
      const isExp = typeStr === '支出' || (!isSchedule && !isShift && typeStr !== '収入');
      const startTime = /^\d{1,2}:\d{2}$/.test(cols[6] || '') ? cols[6].padStart(5, '0') : '';
      const endTime = /^\d{1,2}:\d{2}$/.test(cols[7] || '') ? cols[7].padStart(5, '0') : '';
      const categoryColor = colorByCategory(cols[5]);
      const defaultColor = isSchedule ? '#3E7B67' : isShift ? '#2E7D5B' : isExp ? '#C28540' : '#2E7D5B';
      const doneCol = cols[8];

      imported.push({
        id: `csv_${Date.now()}_${idx}`,
        title: titleStr,
        date: normDate,
        endDate: endDateRaw && endDateRaw >= normDate ? endDateRaw : normDate,
        isAllDay: !(startTime && endTime),
        startTime,
        endTime,
        color: categoryColor || defaultColor,
        amount: amtVal,
        isExpense: isSchedule ? true : isExp,
        isShift,
        entryKind: isSchedule ? 'schedule' : isShift ? '' : 'finance',
        completed: doneCol === '済' ? true : doneCol === '未' ? false : !isSchedule,
        memo: cols[9] !== undefined ? cols[9] : 'CSVインポート',
        subItems: [],
        reminder: 'none',
        isPinned: false,
        groupId: null,
      });
    });

    if (imported.length === 0) {
      showToast('有効なCSV行が見つかりませんでした');
      return;
    }
    setEvents(prev => [...imported, ...prev]);
    setCsvImportText('');
    showToast(`${imported.length}件のデータをCSVから取り込みました`);
  };

  const exportBackup = async () => {
    const payload = JSON.stringify({
      events, jobs, monthlyBudget, categoryBudgets, baseBalance, templates,
      subscriptions, paydayActuals, cycleConfig, cycleLogs,
      hiddenShiftKeys, pinnedShiftKeys, darkMode, autoApplySubscriptions, subscriptionAutoLog, profile, cards
    });
    try {
      await navigator.clipboard.writeText(payload);
      showToast('全データをクリップボードにコピーしました');
    } catch {
      setBackupText(payload);
      showToast('下の欄にバックアップ文字列を出力しました');
    }
  };

  const importBackup = () => {
    try {
      const parsed = JSON.parse(backupText);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('invalid');
      const knownKeys = ['events', 'jobs', 'monthlyBudget', 'categoryBudgets', 'baseBalance',
        'templates', 'subscriptions', 'paydayActuals', 'cycleConfig', 'cycleLogs', 'cards', 'profile'];
      if (!knownKeys.some(k => parsed[k] !== undefined)) throw new Error('empty backup');
      if (!window.confirm('現在のデータをバックアップの内容で上書きします。元に戻せません。復元しますか？')) return;
      const objectList = (v) => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object' && !Array.isArray(x)) : null);
      if (Array.isArray(parsed.events)) {
        const seenIds = new Set();
        setEvents(parsed.events.map((e, i) => sanitizeEvent(e, i)).filter(Boolean).map((ev, i) => {
          if (!seenIds.has(ev.id)) { seenIds.add(ev.id); return ev; }
          const renamed = { ...ev, id: `${ev.id}_dup${i}` };
          seenIds.add(renamed.id);
          return renamed;
        }));
      }
      if (objectList(parsed.jobs)) setJobs(objectList(parsed.jobs));
      if (typeof parsed.monthlyBudget === 'number') setMonthlyBudget(parsed.monthlyBudget);
      if (parsed.categoryBudgets) setCategoryBudgets(parsed.categoryBudgets);
      if (typeof parsed.baseBalance === 'number') setBaseBalance(parsed.baseBalance);
      if (objectList(parsed.templates)) setTemplates(objectList(parsed.templates));
      if (objectList(parsed.subscriptions)) setSubscriptions(objectList(parsed.subscriptions));
      if (parsed.paydayActuals && typeof parsed.paydayActuals === 'object' && !Array.isArray(parsed.paydayActuals)) setPaydayActuals(parsed.paydayActuals);
      if (parsed.cycleConfig && typeof parsed.cycleConfig === 'object' && !Array.isArray(parsed.cycleConfig)) setCycleConfig(parsed.cycleConfig);
      if (objectList(parsed.cycleLogs)) setCycleLogs(objectList(parsed.cycleLogs));
      if (Array.isArray(parsed.hiddenShiftKeys)) setHiddenShiftKeys(parsed.hiddenShiftKeys);
      if (Array.isArray(parsed.pinnedShiftKeys)) setPinnedShiftKeys(parsed.pinnedShiftKeys);
      if (typeof parsed.darkMode === 'boolean') setDarkMode(parsed.darkMode);
      if (typeof parsed.autoApplySubscriptions === 'boolean') setAutoApplySubscriptions(parsed.autoApplySubscriptions);
      if (Array.isArray(parsed.subscriptionAutoLog)) setSubscriptionAutoLog(parsed.subscriptionAutoLog);
      if (parsed.profile && typeof parsed.profile === 'object') setProfile(parsed.profile);
      if (objectList(parsed.cards) && objectList(parsed.cards).length > 0) setCards(objectList(parsed.cards));
      setBackupText('');
      setLoadError(null);
      showToast('バックアップデータを復元しました');
    } catch {
      showToast('データ形式が正しくありません');
    }
  };

  const handleInstallPWA = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  };

  const baseAppUrl = `${window.location.origin}${window.location.pathname}`;
  const maxCompareExpense = Math.max(monthlyStats.expense, monthlyStats.prevExpense, 1);
  const maxCompareEarned = Math.max(monthlyStats.earnedThisMonth, monthlyStats.prevEarned, 1);

  return (
    <div className={`max-w-md mx-auto min-h-screen pb-24 shadow-xl relative border-x ${
      darkMode ? 'dark-theme bg-slate-950 border-slate-800' : 'bg-stone-100/70 border-stone-200/80'
    }`}>
      {loadError && (
        <div className="bg-rose-700 text-white px-4 py-3 text-xs space-y-1">
          <div className="font-bold text-sm">⚠️ 保存データを読み込めませんでした</div>
          <div>
            元のデータは消さずに残しています。この状態で行った変更は保存されません。
            {loadError.backupKey && <>（退避先: <span className="font-mono">{loadError.backupKey}</span>）</>}
          </div>
          <div className="font-mono break-all opacity-80">{loadError.message}</div>
        </div>
      )}

      {saveError && (
        <div role="alert" className="bg-rose-700 text-white px-4 py-3 text-xs font-bold">
          ⚠️ {saveError}
        </div>
      )}

      <Toast
        handleUndoDelete={handleUndoDelete}
        toastMsg={toastMsg}
        undoSnapshot={undoSnapshot}
      />

      <Header
        accountStats={accountStats}
        changeMonth={changeMonth}
        darkMode={darkMode}
        isNearBudget={isNearBudget}
        isOverBudget={isOverBudget}
        isViewingShared={isViewingShared}
        jumpToBudgetSettings={jumpToBudgetSettings}
        month={month}
        monthlyStats={monthlyStats}
        setCurrentDate={setCurrentDate}
        setDarkMode={setDarkMode}
        setGeneratedShareUrl={setGeneratedShareUrl}
        setIsImportModalOpen={setIsImportModalOpen}
        setIsShareModalOpen={setIsShareModalOpen}
        setIsViewingShared={setIsViewingShared}
        setSelectedDate={setSelectedDate}
        setSharedEvents={setSharedEvents}
        setViewMode={setViewMode}
        sharedEvents={sharedEvents}
        todayStr={todayStr}
        usableRemainingThisMonth={usableRemainingThisMonth}
        year={year}
      />

      <PinnedList
        darkMode={darkMode}
        isViewingShared={isViewingShared}
        pinnedEventsList={pinnedEventsList}
        setCurrentDate={setCurrentDate}
        setSelectedDate={setSelectedDate}
        setViewMode={setViewMode}
        toggleComplete={toggleComplete}
        togglePinEvent={togglePinEvent}
        viewMode={viewMode}
      />

      <main
        className="p-3.5"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {viewMode === 'month' && (
          <MonthView
            calendarDays={calendarDays}
            darkMode={darkMode}
            getDateCycleStatus={getDateCycleStatus}
            getEventsForDate={getCalendarEventsForDate}
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            setViewMode={setViewMode}
            slideAnimClass={slideAnimClass}
            slideKey={slideKey}
            todayStr={todayStr}
          />
        )}

        {viewMode === 'week' && (
          <WeekView
            changeSelectedDay={changeSelectedDay}
            getDateCycleStatus={getDateCycleStatus}
            getEventsForDate={getCalendarEventsForDate}
            setSelectedDate={setSelectedDate}
            setViewMode={setViewMode}
            slideAnimClass={slideAnimClass}
            slideKey={slideKey}
            todayStr={todayStr}
            weekDaysList={weekDaysList}
          />
        )}

        {viewMode === 'day' && (
          <DayView
            cycleAnalysis={cycleAnalysis}
            todayStr={todayStr}
            getWithdrawDateOf={getWithdrawDateOf}
            changeSelectedDay={changeSelectedDay}
            cycleConfig={cycleConfig}
            cycleNoteInput={cycleNoteInput}
            darkMode={darkMode}
            dayEvents={dayEvents}
            downloadICS={downloadICS}
            getDateCycleStatus={getDateCycleStatus}
            handleQuickShiftRegister={handleQuickShiftRegister}
            handleSaveCycleNote={handleSaveCycleNote}
            handleSetCycleEndOnSelectedDate={handleSetCycleEndOnSelectedDate}
            handleStartCycleOnSelectedDate={handleStartCycleOnSelectedDate}
            isViewingShared={isViewingShared}
            openEditModal={openEditModal}
            removeShiftHistoryPattern={removeShiftHistoryPattern}
            requestDeleteEvent={requestDeleteEvent}
            selectedDate={selectedDate}
            selectedDayCycleLog={selectedDayCycleLog}
            setCycleNoteInput={setCycleNoteInput}
            setReconcileTarget={setReconcileTarget}
            shiftHistoryPatterns={shiftHistoryPatterns}
            slideAnimClass={slideAnimClass}
            slideKey={slideKey}
            toggleComplete={toggleComplete}
            togglePinEvent={togglePinEvent}
            togglePinShiftHistory={togglePinShiftHistory}
          />
        )}

        {viewMode === 'finance' && (
          <FinanceView
            isFoldOpen={isFoldOpen}
            toggleFold={toggleFold}
            getWithdrawDateOf={getWithdrawDateOf}
            wageAnalysis={wageAnalysis}
            birthDate={profile.birthDate || ''}
            setBirthDate={setBirthDate}
            accountStats={accountStats}
            applySubscriptionsToCurrentMonth={applySubscriptionsToCurrentMonth}
            autoPaydayEvents={autoPaydayEvents}
            budgetPercent={budgetPercent}
            categoryBudgetStatusList={categoryBudgetStatusList}
            categoryExpenseBreakdown={categoryExpenseBreakdown}
            darkMode={darkMode}
            filteredFinanceList={filteredFinanceList}
            financeFilter={financeFilter}
            getCategoryNameByColor={getCategoryNameByColor}
            isNearBudget={isNearBudget}
            isOverBudget={isOverBudget}
            isViewingShared={isViewingShared}
            jobEarnedBreakdown={jobEarnedBreakdown}
            jumpToBudgetSettings={jumpToBudgetSettings}
            maxCompareEarned={maxCompareEarned}
            maxCompareExpense={maxCompareExpense}
            month={month}
            monthPrefix={monthPrefix}
            monthlyBudget={monthlyBudget}
            monthlyStats={monthlyStats}
            monthlySubTotal={monthlySubTotal}
            openEditModal={openEditModal}
            prevMonth={prevMonth}
            setFinanceFilter={setFinanceFilter}
            setIsStatementModalOpen={setIsStatementModalOpen}
            setParsedStatements={setParsedStatements}
            setReconcileTarget={setReconcileTarget}
            setStatementRawText={setStatementRawText}
            subscriptions={subscriptions}
            toggleComplete={toggleComplete}
            usableRemainingThisMonth={usableRemainingThisMonth}
            year={year}
            yearlyAnalysis={yearlyAnalysis}
          />
        )}

        {viewMode === 'search' && (
          <SearchView
            searchQuery={searchQuery}
            searchResults={searchResults}
            setCurrentDate={setCurrentDate}
            setSearchQuery={setSearchQuery}
            setSelectedDate={setSelectedDate}
            setViewMode={setViewMode}
          />
        )}

        {viewMode === 'settings' && (
          <SettingsView
            isFoldOpen={isFoldOpen}
            toggleFold={toggleFold}
            todayStr={todayStr}
            cards={cards}
            setCards={setCards}
            events={events}
            setEvents={setEvents}
            autoApplySubscriptions={autoApplySubscriptions}
            setAutoApplySubscriptions={setAutoApplySubscriptions}
            addJob={addJob}
            addSubscription={addSubscription}
            addTemplate={addTemplate}
            applySubscriptionsToCurrentMonth={applySubscriptionsToCurrentMonth}
            backupText={backupText}
            baseAppUrl={baseAppUrl}
            baseBalance={baseBalance}
            categoryBudgets={categoryBudgets}
            csvImportText={csvImportText}
            cycleAnalysis={cycleAnalysis}
            cycleConfig={cycleConfig}
            cycleLogs={cycleLogs}
            darkMode={darkMode}
            deferredPrompt={deferredPrompt}
            deleteJob={deleteJob}
            editingJobId={editingJobId}
            startEditJob={startEditJob}
            cancelJobEdit={cancelJobEdit}
            saveJobEdit={saveJobEdit}
            deleteSubscription={deleteSubscription}
            deleteTemplate={deleteTemplate}
            exportBackup={exportBackup}
            exportCSV={exportCSV}
            handleImportCSV={handleImportCSV}
            handleInstallPWA={handleInstallPWA}
            hiddenShiftKeys={hiddenShiftKeys}
            highlightBudgetCard={highlightBudgetCard}
            importBackup={importBackup}
            isStandalone={isStandalone}
            jobs={jobs}
            month={month}
            monthlyBudget={monthlyBudget}
            monthlySubTotal={monthlySubTotal}
            newJob={newJob}
            newSub={newSub}
            newTemplate={newTemplate}
            notifPermission={notifPermission}
            requestNotificationPermission={requestNotificationPermission}
            setBackupText={setBackupText}
            setBaseBalance={setBaseBalance}
            setCategoryBudgets={setCategoryBudgets}
            setCsvImportText={setCsvImportText}
            setCycleConfig={setCycleConfig}
            setCycleLogs={setCycleLogs}
            setDarkMode={setDarkMode}
            setHiddenShiftKeys={setHiddenShiftKeys}
            setMonthlyBudget={setMonthlyBudget}
            setNewJob={setNewJob}
            setNewSub={setNewSub}
            setNewTemplate={setNewTemplate}
            showToast={showToast}
            subscriptions={subscriptions}
            templates={templates}
            updateJobPayDay={updateJobPayDay}
            usableRemainingThisMonth={usableRemainingThisMonth}
            syncUser={syncUser}
            syncStatus={syncStatus}
            syncError={syncError}
            syncSpaces={syncSpaces}
            inviteUrl={inviteUrl}
            onSyncLogin={handleSyncLogin}
            onSyncLogout={handleSyncLogout}
            onCreateSpace={handleCreateSpace}
            onCreateInvite={handleCreateInvite}
            onDeleteSpace={handleDeleteSpace}
            onJoinByInviteText={handleJoinByInviteText}
            onForceSync={handleForceSync}
          />
        )}
      </main>

      <QuickMenu
          goToSettings={goToSettings}
        darkMode={darkMode}
        handleQuickShiftRegister={handleQuickShiftRegister}
        handleQuickTemplateRegister={handleQuickTemplateRegister}
        isQuickMenuOpen={isQuickMenuOpen}
        isViewingShared={isViewingShared}
        openCreateModal={openCreateModal}
        removeShiftHistoryPattern={removeShiftHistoryPattern}
        selectedDate={selectedDate}
        setIsQuickMenuOpen={setIsQuickMenuOpen}
        setViewMode={setViewMode}
        shiftHistoryPatterns={shiftHistoryPatterns}
        templates={templates}
        togglePinShiftHistory={togglePinShiftHistory}
        viewMode={viewMode}
      />

      <NavBar
        setViewMode={setViewMode}
        viewMode={viewMode}
      />

      {deleteConfirmModal && (
        <DeleteConfirmModal
          deleteConfirmModal={deleteConfirmModal}
          executeDeleteEvent={executeDeleteEvent}
          setDeleteConfirmModal={setDeleteConfirmModal}
        />
      )}

      {reconcileTarget && (
        <ReconcileModal
          paydayActuals={paydayActuals}
          reconcileTarget={reconcileTarget}
          setPaydayActuals={setPaydayActuals}
          setReconcileTarget={setReconcileTarget}
          showToast={showToast}
        />
      )}

      {isStatementModalOpen && (
        <StatementModal
          duplicateCountInModal={duplicateCountInModal}
          handleAnalyzeStatement={handleAnalyzeStatement}
          handleCommitStatements={handleCommitStatements}
          parsedStatements={parsedStatements}
          setIsStatementModalOpen={setIsStatementModalOpen}
          setParsedStatements={setParsedStatements}
          setStatementMethodLabel={setStatementMethodLabel}
          setStatementRawText={setStatementRawText}
          statementMethodLabel={statementMethodLabel}
          statementRawText={statementRawText}
        />
      )}

      {isImportModalOpen && sharedEvents && (
        <ImportModal
          executeCustomImport={executeCustomImport}
          importBadgeLabel={importBadgeLabel}
          importCustomColor={importCustomColor}
          importIncludeMoney={importIncludeMoney}
          selectedImportIds={selectedImportIds}
          setImportBadgeLabel={setImportBadgeLabel}
          setImportCustomColor={setImportCustomColor}
          setImportIncludeMoney={setImportIncludeMoney}
          setIsImportModalOpen={setIsImportModalOpen}
          sharedEvents={sharedEvents}
          toggleImportSelection={toggleImportSelection}
          toggleSelectAllImport={toggleSelectAllImport}
        />
      )}

      {isShareModalOpen && (
        <ShareModal
          copyShareUrl={copyShareUrl}
          createShareLink={createShareLink}
          openSharedFromText={openSharedFromText}
          generatedShareUrl={generatedShareUrl}
          month={month}
          selectedDate={selectedDate}
          setIsShareModalOpen={setIsShareModalOpen}
          setGeneratedShareUrl={setGeneratedShareUrl}
          setShareOptions={setShareOptions}
          shareOptions={shareOptions}
          year={year}
        />
      )}

      {isModalOpen && (
        <EventModal
          goToSettings={goToSettings}
          cards={cards}
          recentFinanceEntries={recentFinanceEntries}
          applyShiftHistoryToForm={applyShiftHistoryToForm}
          applyTemplateToForm={applyTemplateToForm}
          bulkTargetMonth={bulkTargetMonth}
          bulkWeekdayDates={bulkWeekdayDates}
          editGroupScope={editGroupScope}
          editingId={editingId}
          handleAddSubItem={handleAddSubItem}
          handleRemoveSubItem={handleRemoveSubItem}
          handleSaveEvent={handleSaveEvent}
          jobs={jobs}
          modalTab={modalTab}
          month={month}
          newEvent={newEvent}
          removeShiftHistoryPattern={removeShiftHistoryPattern}
          repeatOption={repeatOption}
          selectedWeekdays={selectedWeekdays}
          setBulkTargetMonth={setBulkTargetMonth}
          setEditGroupScope={setEditGroupScope}
          setIsModalOpen={setIsModalOpen}
          setNewEvent={setNewEvent}
          setRepeatOption={setRepeatOption}
          setShowScheduleAmount={setShowScheduleAmount}
          setShowSubItemsPanel={setShowSubItemsPanel}
          setSubItemInput={setSubItemInput}
          setViewMode={setViewMode}
          shiftHistoryPatterns={shiftHistoryPatterns}
          shiftPreviewDetails={shiftPreviewDetails}
          showScheduleAmount={showScheduleAmount}
          showSubItemsPanel={showSubItemsPanel}
          subItemInput={subItemInput}
          switchModalTab={switchModalTab}
          templates={templates}
          toggleWeekdayChoice={toggleWeekdayChoice}
        />
      )}
    </div>
  );
}
