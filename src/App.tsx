import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Lock, MapPin, ShieldCheck, Unlock, Wifi, X } from 'lucide-react';
import type {
  AccountProfile,
  ActivityDiaryEntry,
  AssistantMessage,
  BillPaymentStatus,
  BottomNavTab,
  BsDiaryBackupPayload,
  GallaEntry,
  GeneratedBill,
  HarvestReminder,
  InAppAlert,
  KhataAccount,
  LanguageCode,
  LayoutMode,
  LedgerSubTab,
  LocationInfo,
  PattiDraft,
  PendingFinanceDraft,
  RateBookItem,
  SavedRecord,
  UserRole,
  VaaniSessionMemory,
  VoiceSpeed,
  WeatherData,
} from './types/vaani';
import type { CropSymptomId } from './vaani/cropAdvisor';
import {
  getLanguageOption,
  HERO_GREETINGS,
  TEST_AUDIO_PHRASES,
} from './vaani/languages';
import {
  DEFAULT_LOCATION,
  geocodeLocationName,
  mapStateToLanguage,
  type SimulatedStatePreset,
} from './vaani/geolocation';
import { buildFallbackWeather, fetchLiveWeather, loadCachedWeather } from './vaani/weather';
import { evaluateProduceSpoilage, PERISHABLE_CROPS } from './vaani/spoilage';
import { routeVaaniIntent } from './vaani/intentRouter';
import {
  CLOUD_VOICE_ID,
  installGlobalAudioUnlock,
  speakText,
  stopSpeech,
  unlockBrowserAudio,
} from './vaani/voice';
import {
  createBillApi,
  createHarvestReminderApi,
  DEFAULT_ACCOUNT_PROFILE,
  deleteHarvestReminderApi,
  fetchBackendState,
  flushOfflineQueue,
  getSyncStatusSnapshot,
  installOfflineQueueAutoFlush,
  saveAccountProfileApi,
  subscribeSyncStatus,
  syncLedgerToBackendApi,
  updateBillStatusApi,
  updateHarvestReminderApi,
  type SyncStatusSnapshot,
} from './vaani/backend';
import {
  buildHarvestAlertText,
  fireOsNotification,
  isReminderDueNow,
} from './vaani/harvestNotifications';
import { TopBar } from './components/TopBar';
import { BottomNav } from './components/BottomNav';
import { AccountModal } from './components/AccountModal';
import { HeroVoiceAssistant } from './components/HeroVoiceAssistant';
import { TodaysPulseBar, type TodaysPulseMetrics } from './components/TodaysPulseBar';
import { SavedRecordsStrip } from './components/SavedRecordsStrip';
import { WeatherSprayCard } from './components/WeatherSprayCard';
import { MarketIntelligenceHub } from './components/MarketIntelligenceHub';
import { InnovationsHub } from './components/InnovationsHub';
import { MiniLedgerSuite } from './components/MiniLedgerSuite';
import { QrBillingSection } from './components/QrBillingSection';
import { RecordsAndPattiSection } from './components/RecordsAndPattiSection';
import { HarvestNotifierSection } from './components/HarvestNotifierSection';
import { CropAdvisorCard } from './components/CropAdvisorCard';
import { GovSchemesPanel } from './components/GovSchemesPanel';

const STORAGE_KEYS = {
  records: 'bs_vaani_saved_records_v4',
  galla: 'bs_vaani_galla_v4',
  openingCash: 'bs_vaani_opening_cash_v4',
  khata: 'bs_vaani_khata_v4',
  rateBook: 'bs_vaani_ratebook_v4',
  activityDiary: 'bs_vaani_activity_diary_v4',
  account: 'bs_vaani_account_v4',
  bills: 'bs_vaani_bills_v4',
  harvestReminders: 'bs_vaani_harvest_reminders_v4',
  alerts: 'bs_vaani_inapp_alerts_v4',
  langLock: 'bs_vaani_lang_lock_v4',
  preferredLang: 'bs_vaani_preferred_lang_v4',
};

const SEED_RECORDS: SavedRecord[] = [
  {
    id: 'seed-patti-1',
    type: 'Patti',
    cropOrItem: 'Tomato (Hybrid A-Grade)',
    partyName: 'Sri Venkateswara Traders',
    quantity: 350,
    unit: 'Kg',
    rate: 28.8,
    commissionPct: 5,
    hamaliDeduction: 140,
    grossAmount: 10080,
    commissionAmount: 504,
    netPayable: 9436,
    marketLocation: 'Kolar APMC',
    notes: 'Morning auction lot #14, settled.',
    createdAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
  },
  {
    id: 'seed-exp-1',
    type: 'Expense',
    cropOrItem: 'NPK 19:19:19 & Neem Oil Spray',
    partyName: 'Bangarapet Agri Kendra',
    quantity: 1,
    unit: 'Unit',
    rate: 1200,
    commissionPct: 0,
    hamaliDeduction: 0,
    grossAmount: 1200,
    commissionAmount: 0,
    netPayable: 1200,
    marketLocation: 'Bangarapet',
    notes: 'Category: Fertilizer',
    createdAt: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
  },
  {
    id: 'seed-khata-1',
    type: 'Khata',
    cropOrItem: '15 Crates Tomato Credit',
    partyName: 'Ramesh Gowda',
    quantity: 15,
    unit: 'Crate',
    rate: 420,
    commissionPct: 0,
    hamaliDeduction: 0,
    grossAmount: 6300,
    commissionAmount: 0,
    netPayable: 2400,
    marketLocation: 'Kolar APMC',
    notes: 'Balance due Friday settlement.',
    createdAt: new Date(Date.now() - 3600 * 1000 * 12).toISOString(),
  },
];

const SEED_GALLA: GallaEntry[] = [
  {
    id: 'galla-seed-1',
    kind: 'cash_in',
    title: 'Tomato Auction Net Receipt (Lot #14)',
    partyName: 'Sri Venkateswara Traders',
    amount: 9436,
    marketLocation: 'Kolar APMC',
    notes: 'Direct cash + UPI receipt',
    createdAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
  },
  {
    id: 'galla-seed-2',
    kind: 'expense',
    category: 'Diesel',
    title: 'Tempo Transport & Diesel',
    partyName: 'Kolar Transport',
    amount: 850,
    marketLocation: 'Bangarapet',
    notes: 'Category: Diesel',
    createdAt: new Date(Date.now() - 3600 * 1000 * 4).toISOString(),
  },
  {
    id: 'galla-seed-3',
    kind: 'expense',
    category: 'Fertilizer',
    title: 'NPK Fertilizer & Neem Oil',
    partyName: 'Agri Input Kendra',
    amount: 1200,
    marketLocation: 'Bangarapet',
    notes: 'Category: Fertilizer',
    createdAt: new Date(Date.now() - 3600 * 1000 * 6).toISOString(),
  },
];

const SEED_KHATA: KhataAccount[] = [
  {
    id: 'khata-seed-1',
    partyName: 'Ramesh Gowda',
    roleTag: 'Retailer',
    phone: '98450-11223',
    phoneOrVillage: 'Bangarapet Market',
    direction: 'get',
    balance: 2400,
    lastNote: '15 crates Tomato balance due Friday',
    transactions: [
      {
        id: 'tx-r1',
        type: 'credit_added',
        amount: 6300,
        note: '15 crates Hybrid Tomato @ ₹420',
        date: new Date(Date.now() - 3600 * 1000 * 36).toISOString(),
      },
      {
        id: 'tx-r2',
        type: 'payment_settled',
        amount: 3900,
        note: 'Part UPI payment received',
        date: new Date(Date.now() - 3600 * 1000 * 12).toISOString(),
      },
    ],
    updatedAt: new Date(Date.now() - 3600 * 1000 * 12).toISOString(),
  },
  {
    id: 'khata-seed-2',
    partyName: 'Ravi Wholesale Traders',
    roleTag: 'Buyer',
    phone: '99001-44556',
    phoneOrVillage: 'Kolar APMC Yard',
    direction: 'get',
    balance: 6300,
    lastNote: 'Sorted Hybrid Tomato Lot #11',
    transactions: [
      {
        id: 'tx-v1',
        type: 'credit_added',
        amount: 6300,
        note: 'Lot #11 auction settlement pending',
        date: new Date(Date.now() - 3600 * 1000 * 18).toISOString(),
      },
    ],
    updatedAt: new Date(Date.now() - 3600 * 1000 * 18).toISOString(),
  },
  {
    id: 'khata-seed-3',
    partyName: 'Lakshmi Agro Inputs',
    roleTag: 'Mandi Agent',
    phone: '97412-88771',
    phoneOrVillage: 'Chikkaballapur Road',
    direction: 'give',
    balance: 1850,
    lastNote: 'Drip lateral pipe & micronutrient kit',
    transactions: [
      {
        id: 'tx-l1',
        type: 'credit_added',
        amount: 1850,
        note: 'Drip pipe & micronutrient credit bill',
        date: new Date(Date.now() - 3600 * 1000 * 28).toISOString(),
      },
    ],
    updatedAt: new Date(Date.now() - 3600 * 1000 * 28).toISOString(),
  },
];

const SEED_RATEBOOK: RateBookItem[] = [
  {
    id: 'rb-1',
    crop: 'Tomato (Hybrid A-Grade)',
    unit: 'Kg',
    buyRate: 29,
    sellRate: 42,
    stockQty: 12,
    marketNote: 'Kolar APMC / Local',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'rb-2',
    crop: 'Onion (Bellary Red)',
    unit: 'Kg',
    buyRate: 31,
    sellRate: 45,
    stockQty: 140,
    marketNote: 'Yeshwanthpur Wholesale',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'rb-3',
    crop: 'Green Chilli (G4)',
    unit: 'Kg',
    buyRate: 50,
    sellRate: 70,
    stockQty: 11,
    marketNote: 'Kolar / Koyambedu',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'rb-4',
    crop: 'Banana (Yelakki / Nendran)',
    unit: 'Crate (25kg)',
    buyRate: 1180,
    sellRate: 1550,
    stockQty: 18,
    marketNote: 'Mysuru / Ernakulam',
    updatedAt: new Date().toISOString(),
  },
];

const SEED_ACTIVITY_DIARY: ActivityDiaryEntry[] = [
  {
    id: 'act-seed-1',
    activityType: 'Spraying',
    cropOrPlot: 'Tomato — Plot A (1.5 Acre)',
    cost: 450,
    notes: 'Neem Oil 1500 PPM foliar preventive spray completed at 7:15 AM.',
    locationName: 'Kolar / Bangarapet',
    weatherTag: '26°C · Clear Sky · Safe to Spray',
    createdAt: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
  },
  {
    id: 'act-seed-2',
    activityType: 'Harvest',
    cropOrPlot: 'Tomato — Plot A & B',
    cost: 600,
    notes: 'Picked 16 crates grade-A firm tomatoes for Kolar APMC morning auction.',
    locationName: 'Kolar / Bangarapet',
    weatherTag: '27°C · Partly Cloudy · Safe to Spray',
    createdAt: new Date(Date.now() - 3600 * 1000 * 24).toISOString(),
  },
];

const SEED_REMINDERS: HarvestReminder[] = [
  {
    id: 'harv-seed-1',
    crop: 'Tomato',
    maturityDays: 65,
    plotName: 'Plot A — Drip Block 1',
    areaAcres: 1.5,
    location: 'Bangarapet, Kolar',
    sowingDate: new Date(Date.now() - 63 * 24 * 3600 * 1000).toISOString().slice(0, 10),
    harvestDate: new Date(Date.now() + 2 * 24 * 3600 * 1000).toISOString().slice(0, 10),
    notifyTime: '06:00',
    cadence: 'one_day_before',
    channelBrowserPush: true,
    channelVoiceAlert: true,
    channelInAppBell: true,
    status: 'scheduled',
    createdAt: new Date().toISOString(),
  },
];

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const TAB_TO_ANCHOR: Record<BottomNavTab, string> = {
  vaani: 'assistant',
  markets: 'market-hub',
  ledger: 'mini-ledger',
  bill_qr: 'bill-qr',
  harvest: 'harvest-scheduler',
};

export const App: React.FC = () => {
  const [role, setRole] = useState<UserRole>('farmer');
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('full_page');
  const [activeBottomTab, setActiveBottomTab] = useState<BottomNavTab>('vaani');

  const [languageLocked, setLanguageLocked] = useState<boolean>(() =>
    readJson<boolean>(STORAGE_KEYS.langLock, false),
  );
  const [language, setLanguage] = useState<LanguageCode>(() =>
    readJson<LanguageCode>(STORAGE_KEYS.preferredLang, 'en-IN'),
  );
  const [voiceSpeed, setVoiceSpeed] = useState<VoiceSpeed>(1.0);
  const [largeText, setLargeText] = useState(false);
  const [autoSpeakReplies, setAutoSpeakReplies] = useState(true);

  // Audio state
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>(CLOUD_VOICE_ID);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [activeAudioEngine, setActiveAudioEngine] = useState<'regional-tts' | 'browser-tts' | null>(
    null,
  );

  // Floating Toasts
  const [locationToast, setLocationToast] = useState<string | null>(null);
  const [audioToast, setAudioToast] = useState<string | null>(null);

  // Local Backend Sync + Offline Queue Status + Account + Bills + Harvest Reminders + Alerts
  const [syncStatus, setSyncStatus] = useState<SyncStatusSnapshot>(() => getSyncStatusSnapshot());
  const backendSynced = syncStatus.synced;
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [requestedLedgerSubTab, setRequestedLedgerSubTab] = useState<LedgerSubTab | null>(null);
  const [cropAdvisorTarget, setCropAdvisorTarget] = useState<{
    crop?: string;
    symptomId?: CropSymptomId;
  } | null>(null);
  const [account, setAccount] = useState<AccountProfile>(() =>
    readJson<AccountProfile>(STORAGE_KEYS.account, DEFAULT_ACCOUNT_PROFILE),
  );
  const [bills, setBills] = useState<GeneratedBill[]>(() =>
    readJson<GeneratedBill[]>(STORAGE_KEYS.bills, []),
  );
  const [harvestReminders, setHarvestReminders] = useState<HarvestReminder[]>(() =>
    readJson<HarvestReminder[]>(STORAGE_KEYS.harvestReminders, SEED_REMINDERS),
  );
  const [inAppAlerts, setInAppAlerts] = useState<InAppAlert[]>(() =>
    readJson<InAppAlert[]>(STORAGE_KEYS.alerts, []),
  );

  // Location & Weather
  const [location, setLocation] = useState<LocationInfo>(DEFAULT_LOCATION);
  const [weather, setWeather] = useState<WeatherData>(
    () => loadCachedWeather() ?? buildFallbackWeather(DEFAULT_LOCATION),
  );
  const [weatherLoading, setWeatherLoading] = useState(false);

  // Synchronized Filters
  const [marketStateFilter, setMarketStateFilter] = useState<string>('ALL');
  const [marketCropFilter, setMarketCropFilter] = useState('');
  const [marketLocationFilter, setMarketLocationFilter] = useState('');
  const [schemeSearchQuery, setSchemeSearchQuery] = useState('');
  const [pattiDraft, setPattiDraft] = useState<PattiDraft | null>(null);

  const [sessionMemory, setSessionMemory] = useState<VaaniSessionMemory>({
    lastCrop: null,
    lastMarket: null,
    lastState: DEFAULT_LOCATION.state,
    lastIntent: null,
  });

  // BS Diary 5-Tab Ledger State
  const [records, setRecords] = useState<SavedRecord[]>(() =>
    readJson<SavedRecord[]>(STORAGE_KEYS.records, SEED_RECORDS),
  );
  const [openingCash, setOpeningCash] = useState<number>(() =>
    readJson<number>(STORAGE_KEYS.openingCash, 5000),
  );
  const [gallaEntries, setGallaEntries] = useState<GallaEntry[]>(() =>
    readJson<GallaEntry[]>(STORAGE_KEYS.galla, SEED_GALLA),
  );
  const [khataAccounts, setKhataAccounts] = useState<KhataAccount[]>(() =>
    readJson<KhataAccount[]>(STORAGE_KEYS.khata, SEED_KHATA),
  );
  const [rateBook, setRateBook] = useState<RateBookItem[]>(() =>
    readJson<RateBookItem[]>(STORAGE_KEYS.rateBook, SEED_RATEBOOK),
  );
  const [activityDiary, setActivityDiary] = useState<ActivityDiaryEntry[]>(() =>
    readJson<ActivityDiaryEntry[]>(STORAGE_KEYS.activityDiary, SEED_ACTIVITY_DIARY),
  );

  const [isProcessingQuery, setIsProcessingQuery] = useState(false);
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'welcome-msg',
      sender: 'assistant',
      text: HERO_GREETINGS[readJson<LanguageCode>(STORAGE_KEYS.preferredLang, 'en-IN')],
      intent: 'agri_advisory',
      engine: 'offline-router',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const backendHydratedRef = useRef(false);
  const lastSyncedLedgerJsonRef = useRef<string>('');

  // Install silent global audio unlock + Offline Sync Queue subscription & auto-flush
  useEffect(() => installGlobalAudioUnlock(), []);
  useEffect(() => subscribeSyncStatus(setSyncStatus), []);
  useEffect(() => installOfflineQueueAutoFlush(), []);

  // Hydrate live state from Local Node JSON Backend (/api/state -> data/db.json)
  useEffect(() => {
    void (async () => {
      const { data } = await fetchBackendState();
      if (data) {
        if (data.account) setAccount(data.account);
        if (Array.isArray(data.bills)) setBills(data.bills);
        if (Array.isArray(data.harvestReminders) && data.harvestReminders.length > 0) {
          setHarvestReminders(data.harvestReminders);
        }
        if (data.ledger) {
          if (typeof data.ledger.openingCash === 'number') setOpeningCash(data.ledger.openingCash);
          if (Array.isArray(data.ledger.gallaEntries)) setGallaEntries(data.ledger.gallaEntries);
          if (Array.isArray(data.ledger.khataAccounts)) setKhataAccounts(data.ledger.khataAccounts);
          if (Array.isArray(data.ledger.rateBook)) setRateBook(data.ledger.rateBook);
          if (Array.isArray(data.ledger.activityDiary)) setActivityDiary(data.ledger.activityDiary);
          if (Array.isArray(data.ledger.records)) setRecords(data.ledger.records);
          lastSyncedLedgerJsonRef.current = JSON.stringify(data.ledger);
        }
      }
      backendHydratedRef.current = true;
    })();
  }, []);

  // Persist locally & debounced sync to /api/ledger ONLY when ledger payload actually changed
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.records, JSON.stringify(records));
      localStorage.setItem(STORAGE_KEYS.galla, JSON.stringify(gallaEntries));
      localStorage.setItem(STORAGE_KEYS.openingCash, JSON.stringify(openingCash));
      localStorage.setItem(STORAGE_KEYS.khata, JSON.stringify(khataAccounts));
      localStorage.setItem(STORAGE_KEYS.rateBook, JSON.stringify(rateBook));
      localStorage.setItem(STORAGE_KEYS.activityDiary, JSON.stringify(activityDiary));
      localStorage.setItem(STORAGE_KEYS.account, JSON.stringify(account));
      localStorage.setItem(STORAGE_KEYS.bills, JSON.stringify(bills));
      localStorage.setItem(STORAGE_KEYS.harvestReminders, JSON.stringify(harvestReminders));
      localStorage.setItem(STORAGE_KEYS.alerts, JSON.stringify(inAppAlerts));
      localStorage.setItem(STORAGE_KEYS.langLock, JSON.stringify(languageLocked));
      localStorage.setItem(STORAGE_KEYS.preferredLang, JSON.stringify(language));
    } catch {
      // ignore storage quota errors
    }

    if (!backendHydratedRef.current) return;
    const ledgerPayload = {
      openingCash,
      gallaEntries,
      khataAccounts,
      rateBook,
      activityDiary,
      records,
    };
    const serialized = JSON.stringify(ledgerPayload);
    if (serialized === lastSyncedLedgerJsonRef.current) return;

    const timer = window.setTimeout(() => {
      lastSyncedLedgerJsonRef.current = serialized;
      void syncLedgerToBackendApi(ledgerPayload);
    }, 700);
    return () => window.clearTimeout(timer);
  }, [
    records,
    gallaEntries,
    openingCash,
    khataAccounts,
    rateBook,
    activityDiary,
    account,
    bills,
    harvestReminders,
    inAppAlerts,
    languageLocked,
    language,
  ]);

  // Auto-dismiss toasts
  useEffect(() => {
    if (!locationToast) return;
    const t = window.setTimeout(() => setLocationToast(null), 6000);
    return () => window.clearTimeout(t);
  }, [locationToast]);

  useEffect(() => {
    if (!audioToast) return;
    const t = window.setTimeout(() => setAudioToast(null), 6500);
    return () => window.clearTimeout(t);
  }, [audioToast]);

  // Large text class
  useEffect(() => {
    const root = document.documentElement;
    if (largeText) root.classList.add('large-text-mode');
    else root.classList.remove('large-text-mode');
    return () => root.classList.remove('large-text-mode');
  }, [largeText]);

  // Browser voices fallback
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const syncVoices = () => {
      const available = window.speechSynthesis.getVoices();
      if (available.length) setVoices(available);
    };
    syncVoices();
    window.speechSynthesis.onvoiceschanged = syncVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
      stopSpeech();
    };
  }, []);

  // Scroll-spy IntersectionObserver in Full Page mode to highlight active BottomNav tab
  useEffect(() => {
    if (layoutMode !== 'full_page' || typeof IntersectionObserver === 'undefined') return;
    const entriesMap: Array<{ id: string; tab: BottomNavTab }> = [
      { id: 'assistant', tab: 'vaani' },
      { id: 'market-hub', tab: 'markets' },
      { id: 'mini-ledger', tab: 'ledger' },
      { id: 'bill-qr', tab: 'bill_qr' },
      { id: 'harvest-scheduler', tab: 'harvest' },
    ];
    const observer = new IntersectionObserver(
      (obsEntries) => {
        const visible = obsEntries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) {
          const hit = entriesMap.find((x) => x.id === visible[0].target.id);
          if (hit) setActiveBottomTab((prev) => (prev === hit.tab ? prev : hit.tab));
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35] },
    );

    for (const item of entriesMap) {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [layoutMode]);

  const refreshWeatherForLocation = useCallback(async (loc: LocationInfo) => {
    setWeatherLoading(true);
    try {
      const live = await fetchLiveWeather(loc);
      setWeather(live);
    } finally {
      setWeatherLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshWeatherForLocation(DEFAULT_LOCATION);
  }, [refreshWeatherForLocation]);

  const speakNow = useCallback(
    (id: string, text: string, overrideLang?: LanguageCode, userInitiated = true) => {
      const langToUse = overrideLang ?? language;
      setAudioToast(null);
      speakText({
        text,
        languageCode: langToUse,
        speed: voiceSpeed,
        voices,
        preferredVoiceURI: selectedVoiceURI,
        userInitiated,
        onStart: (engine) => {
          setSpeakingId(id);
          setActiveAudioEngine(engine);
        },
        onEnd: () => {
          setSpeakingId((cur) => (cur === id ? null : cur));
          setActiveAudioEngine(null);
        },
        onError: (reason) => {
          setSpeakingId((cur) => (cur === id ? null : cur));
          setActiveAudioEngine(null);
          if (userInitiated && reason) setAudioToast(reason);
        },
      });
    },
    [language, voiceSpeed, voices, selectedVoiceURI],
  );

  const handleSpeakToggle = useCallback(
    (id: string, text: string) => {
      if (speakingId === id) {
        stopSpeech();
        setSpeakingId(null);
        setActiveAudioEngine(null);
        return;
      }
      speakNow(id, text, undefined, true);
    },
    [speakingId, speakNow],
  );

  const handleStopAllAudio = useCallback(() => {
    stopSpeech();
    setSpeakingId(null);
    setActiveAudioEngine(null);
  }, []);

  const handleTestAudio = useCallback(async () => {
    await unlockBrowserAudio();
    speakNow('test-audio-ping', TEST_AUDIO_PHRASES[language], language, true);
  }, [language, speakNow]);

  // Harvest Alert Firing Engine (used by both 15-sec scheduler AND "Test Harvest Alert Now")
  const triggerHarvestAlert = useCallback(
    (reminder: HarvestReminder, isManualTest: boolean) => {
      const { title, body, spoken } = buildHarvestAlertText(reminder, weather, language);

      if (reminder.channelBrowserPush) {
        fireOsNotification(title, body);
      }

      if (reminder.channelInAppBell) {
        const alertItem: InAppAlert = {
          id: `al-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          reminderId: reminder.id,
          title,
          message: body,
          crop: reminder.crop,
          createdAt: new Date().toISOString(),
          read: false,
        };
        setInAppAlerts((prev) => [alertItem, ...prev].slice(0, 25));
      }

      setLocationToast(`${title} — ${reminder.notifyTime} (${reminder.location})`);

      if (reminder.channelVoiceAlert) {
        speakNow(`harvest-alert-${reminder.id}`, spoken, language, isManualTest);
      }

      if (!isManualTest) {
        const nowIso = new Date().toISOString();
        setHarvestReminders((prev) =>
          prev.map((r) =>
            r.id === reminder.id ? { ...r, status: 'notified', lastNotifiedAt: nowIso } : r,
          ),
        );
        void updateHarvestReminderApi(reminder.id, { status: 'notified', lastNotifiedAt: nowIso });
      }
    },
    [weather, language, speakNow],
  );

  // 15-second live interval checker: ONLY updates state when a scheduled reminder transitions to due
  useEffect(() => {
    const interval = window.setInterval(() => {
      const now = new Date();
      const dueList = harvestReminders.filter((rem) => isReminderDueNow(rem, now));
      if (dueList.length === 0) return;
      for (const rem of dueList) {
        triggerHarvestAlert(rem, false);
      }
    }, 15000);
    return () => window.clearInterval(interval);
  }, [harvestReminders, triggerHarvestAlert]);

  const handleManualLanguageChange = (nextLang: LanguageCode) => {
    handleStopAllAudio();
    setLanguage(nextLang);
    setMessages((prev) =>
      prev.length === 1 && prev[0].id === 'welcome-msg'
        ? [{ ...prev[0], text: HERO_GREETINGS[nextLang] }]
        : prev,
    );
  };

  const applyLocationAndStateSync = useCallback(
    (loc: LocationInfo, forcedLang?: LanguageCode) => {
      setLocation(loc);
      setMarketStateFilter(loc.state);
      setMarketLocationFilter('');
      void refreshWeatherForLocation(loc);
      setSessionMemory((prev) => ({ ...prev, lastState: loc.state, lastMarket: loc.name }));

      const stateLang = forcedLang ?? mapStateToLanguage(loc.state);
      const langLabel = getLanguageOption(stateLang).label;

      if (!languageLocked) {
        setLanguage(stateLang);
        setMessages((prev) =>
          prev.length === 1 && prev[0].id === 'welcome-msg'
            ? [{ ...prev[0], text: HERO_GREETINGS[stateLang] }]
            : prev,
        );
        setLocationToast(`${loc.name}, ${loc.state} — Activated ${langLabel} & synced Markets`);
      } else {
        setLocationToast(`${loc.name}, ${loc.state} — Synced Weather & Markets (Lang locked)`);
      }
    },
    [languageLocked, refreshWeatherForLocation],
  );

  const handleSimulateState = useCallback(
    (preset: SimulatedStatePreset) => {
      applyLocationAndStateSync(preset.location, preset.language);
    },
    [applyLocationAndStateSync],
  );

  const handleSearchWeatherLocation = useCallback(
    async (name: string) => {
      setWeatherLoading(true);
      try {
        const resolved = await geocodeLocationName(name);
        applyLocationAndStateSync(resolved);
      } finally {
        setWeatherLoading(false);
      }
    },
    [applyLocationAndStateSync],
  );

  // Bottom Navigation handler
  const handleSelectBottomTab = (tab: BottomNavTab) => {
    setActiveBottomTab(tab);
    if (layoutMode === 'full_page') {
      const targetId = TAB_TO_ANCHOR[tab];
      const el = document.getElementById(targetId);
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Account Profile Save Handler
  const handleSaveAccount = async (updated: AccountProfile): Promise<boolean> => {
    setAccount(updated);
    return saveAccountProfileApi(updated);
  };

  // Live Role-Adaptive Today's Pulse Metrics
  const { pulseMetrics, pulseSpeechText, ledgerSnapshot } = useMemo(() => {
    const gallaCashIn = gallaEntries
      .filter((e) => e.kind === 'cash_in')
      .reduce((s, e) => s + e.amount, 0);
    const gallaCashOut = gallaEntries
      .filter((e) => e.kind === 'cash_out')
      .reduce((s, e) => s + e.amount, 0);
    const gallaExpenses = gallaEntries
      .filter((e) => e.kind === 'expense')
      .reduce((s, e) => s + e.amount, 0);
    const gallaBalance = openingCash + gallaCashIn - gallaCashOut - gallaExpenses;

    const khataToGet = khataAccounts
      .filter((k) => k.direction === 'get')
      .reduce((s, k) => s + k.balance, 0);
    const khataToGive = khataAccounts
      .filter((k) => k.direction === 'give')
      .reduce((s, k) => s + k.balance, 0);

    const pattiRecs = records.filter((r) => r.type === 'Patti');
    const totalPattiVolume = pattiRecs.reduce((s, r) => s + r.grossAmount, 0);
    const commissionEarned = Math.round(pattiRecs.reduce((s, r) => s + r.commissionAmount, 0));
    const cratesDispatched = rateBook.reduce((s, r) => s + r.stockQty, 0);

    const spoilageRiskCount = PERISHABLE_CROPS.filter((crop) => {
      const res = evaluateProduceSpoilage({
        crop,
        temperatureC: weather.temperatureC,
        humidityPct: weather.humidityPct,
        role,
      });
      return res.risk === 'high' || res.risk === 'moderate';
    }).length;

    const metrics: TodaysPulseMetrics = {
      harvestValue: gallaCashIn,
      cropExpenses: gallaExpenses,
      pendingMandiPatti: khataToGet,
      sprayReadinessLabel: weather.advisory.badgeLabel,
      sprayStatus: weather.advisory.status,
      gallaCashInHand: gallaBalance,
      todaysSales: gallaCashIn,
      customerKhataReceivable: khataToGet,
      spoilageRiskCount,
      totalPattiVolume,
      commissionEarned,
      pendingSettlements: khataToGet + khataToGive,
      cratesDispatched,
    };

    const speech =
      role === 'farmer'
        ? `Today's Farmer Pulse: Harvest value rupees ${metrics.harvestValue}, crop expenses rupees ${metrics.cropExpenses}, pending Mandi Patti rupees ${metrics.pendingMandiPatti}, and spray readiness is ${metrics.sprayReadinessLabel}.`
        : role === 'retail'
          ? `Today's Retail Pulse: Galla cash in hand rupees ${metrics.gallaCashInHand}, today's sales rupees ${metrics.todaysSales}, customer Khata receivable rupees ${metrics.customerKhataReceivable}, and ${metrics.spoilageRiskCount} of 6 perishable crops have spoilage alerts.`
          : `Today's Wholesaler Pulse: Total Patti volume rupees ${metrics.totalPattiVolume}, commission earned rupees ${metrics.commissionEarned}, pending settlements rupees ${metrics.pendingSettlements}, and ${metrics.cratesDispatched} units in stock.`;

    return {
      pulseMetrics: metrics,
      pulseSpeechText: speech,
      ledgerSnapshot: {
        gallaBalance,
        gallaCashIn,
        gallaExpenses,
        khataToGet,
        khataToGive,
        khataAccounts,
        rateBook,
        pattiCount: pattiRecs.length,
        pattiVolume: totalPattiVolume,
        commissionEarned,
        pulseSummarySpeech: speech,
      },
    };
  }, [gallaEntries, openingCash, khataAccounts, records, rateBook, weather, role]);

  const appendRecord = useCallback((rec: Omit<SavedRecord, 'id' | 'createdAt'>) => {
    const created: SavedRecord = {
      ...rec,
      id: `rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    setRecords((prev) => [created, ...prev]);
  }, []);

  const handleAddGallaEntry = useCallback(
    (entry: Omit<GallaEntry, 'id' | 'createdAt'>) => {
      const created: GallaEntry = {
        ...entry,
        id: `galla-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        createdAt: new Date().toISOString(),
      };
      setGallaEntries((prev) => [created, ...prev]);
      appendRecord({
        type: entry.kind === 'expense' ? 'Expense' : 'Galla',
        cropOrItem: entry.title,
        partyName: entry.partyName,
        quantity: 1,
        unit: 'Unit',
        rate: entry.amount,
        commissionPct: 0,
        hamaliDeduction: 0,
        grossAmount: entry.amount,
        commissionAmount: 0,
        netPayable: entry.amount,
        marketLocation: entry.marketLocation,
        notes: entry.notes,
      });
    },
    [appendRecord],
  );

  const handleAddKhataAccount = useCallback(
    (acc: {
      partyName: string;
      roleTag: KhataAccount['roleTag'];
      phone: string;
      phoneOrVillage: string;
      direction: KhataAccount['direction'];
      balance: number;
      lastNote: string;
    }) => {
      const nowIso = new Date().toISOString();
      setKhataAccounts((prev) => {
        const existingIdx = prev.findIndex(
          (item) =>
            item.partyName.toLowerCase() === acc.partyName.toLowerCase() &&
            item.direction === acc.direction,
        );
        if (existingIdx >= 0) {
          const updated = [...prev];
          const cur = updated[existingIdx];
          updated[existingIdx] = {
            ...cur,
            balance: cur.balance + acc.balance,
            lastNote: acc.lastNote,
            transactions: [
              {
                id: `tx-${Date.now()}`,
                type: 'credit_added',
                amount: acc.balance,
                note: acc.lastNote,
                date: nowIso,
              },
              ...cur.transactions,
            ],
            updatedAt: nowIso,
          };
          return updated;
        }
        return [
          {
            ...acc,
            id: `khata-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            transactions: [
              {
                id: `tx-${Date.now()}`,
                type: 'credit_added',
                amount: acc.balance,
                note: acc.lastNote,
                date: nowIso,
              },
            ],
            updatedAt: nowIso,
          },
          ...prev,
        ];
      });

      appendRecord({
        type: 'Khata',
        cropOrItem: `${acc.direction === 'get' ? 'Jama' : 'Udhaar'}: ${acc.lastNote}`,
        partyName: acc.partyName,
        quantity: 1,
        unit: 'Unit',
        rate: acc.balance,
        commissionPct: 0,
        hamaliDeduction: 0,
        grossAmount: acc.balance,
        commissionAmount: 0,
        netPayable: acc.balance,
        marketLocation: acc.phoneOrVillage,
        notes: `Party Khata (${acc.direction === 'get' ? 'To Collect' : 'To Pay'})`,
      });
    },
    [appendRecord],
  );

  // QR Bill Settlement Handlers (synced to /api/bills + Galla / Khata)
  const handleCreateBillAndSettle = useCallback(
    (bill: GeneratedBill, settlement: 'upi_galla' | 'khata') => {
      setBills((prev) => [bill, ...prev]);
      void createBillApi(bill);

      if (settlement === 'upi_galla') {
        handleAddGallaEntry({
          kind: 'cash_in',
          title: `UPI Bill ${bill.billNo} (${bill.items.length} items)`,
          partyName: bill.customerName,
          amount: bill.grandTotal,
          marketLocation: account.location || location.name,
          notes: `Paid via PhonePe/UPI (${account.upiId})`,
        });
      } else {
        handleAddKhataAccount({
          partyName: bill.customerName,
          roleTag: bill.billType === 'Wholesale Invoice' ? 'Buyer' : 'Retailer',
          phone: bill.customerPhone || '98450-00000',
          phoneOrVillage: account.location || location.name,
          direction: 'get',
          balance: bill.grandTotal,
          lastNote: `Bill ${bill.billNo}: ${bill.items.map((i) => i.item).join(', ')}`,
        });
      }
    },
    [account.location, account.upiId, location.name, handleAddGallaEntry, handleAddKhataAccount],
  );

  const handleUpdateBillStatus = useCallback(
    (billId: string, status: BillPaymentStatus) => {
      const paidAt = status === 'Paid via UPI' || status === 'Cash Paid' ? new Date().toISOString() : undefined;
      const target = bills.find((b) => b.id === billId);
      setBills((prev) =>
        prev.map((b) => (b.id === billId ? { ...b, paymentStatus: status, paidAt } : b)),
      );
      void updateBillStatusApi(billId, status, paidAt);

      if (target && (status === 'Paid via UPI' || status === 'Cash Paid')) {
        handleAddGallaEntry({
          kind: 'cash_in',
          title: `Settled ${target.billNo} (${status})`,
          partyName: target.customerName,
          amount: target.grandTotal,
          marketLocation: account.location || location.name,
          notes: `Bill settlement updated to ${status}`,
        });
      }
    },
    [bills, account.location, location.name, handleAddGallaEntry],
  );

  // Harvest Reminder CRUD handlers
  const handleAddHarvestReminder = useCallback((rem: HarvestReminder) => {
    setHarvestReminders((prev) => [rem, ...prev]);
    void createHarvestReminderApi(rem);
  }, []);

  const handleDeleteHarvestReminder = useCallback((id: string) => {
    setHarvestReminders((prev) => prev.filter((r) => r.id !== id));
    void deleteHarvestReminderApi(id);
  }, []);

  const handleMarkHarvestCompleted = useCallback((id: string) => {
    setHarvestReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: 'completed' } : r)),
    );
    void updateHarvestReminderApi(id, { status: 'completed' });
  }, []);

  const handleAddKhataCredit = useCallback(
    (accountId: string, amount: number, note: string) => {
      const nowIso = new Date().toISOString();
      const target = khataAccounts.find((k) => k.id === accountId);
      if (!target || amount <= 0) return;

      setKhataAccounts((prev) =>
        prev.map((k) =>
          k.id === accountId
            ? {
                ...k,
                balance: k.balance + amount,
                lastNote: note,
                transactions: [
                  { id: `tx-${Date.now()}`, type: 'credit_added', amount, note, date: nowIso },
                  ...k.transactions,
                ],
                updatedAt: nowIso,
              }
            : k,
        ),
      );
      appendRecord({
        type: 'Khata',
        cropOrItem: `Credit Added: ${note}`,
        partyName: target.partyName,
        quantity: 1,
        unit: 'Unit',
        rate: amount,
        commissionPct: 0,
        hamaliDeduction: 0,
        grossAmount: amount,
        commissionAmount: 0,
        netPayable: amount,
        marketLocation: target.phoneOrVillage,
        notes: `Additional credit for ${target.partyName}`,
      });
    },
    [khataAccounts, appendRecord],
  );

  const handleRecordKhataPayment = useCallback(
    (accountId: string, paidAmount: number) => {
      const target = khataAccounts.find((k) => k.id === accountId);
      if (!target || paidAmount <= 0) return;
      const nowIso = new Date().toISOString();

      setKhataAccounts((prev) =>
        prev.map((k) =>
          k.id === accountId
            ? {
                ...k,
                balance: Math.max(0, k.balance - paidAmount),
                lastNote: `Settled ₹${paidAmount.toLocaleString('en-IN')} today`,
                transactions: [
                  {
                    id: `tx-${Date.now()}`,
                    type: 'payment_settled',
                    amount: paidAmount,
                    note: 'Settlement recorded to Galla',
                    date: nowIso,
                  },
                  ...k.transactions,
                ],
                updatedAt: nowIso,
              }
            : k,
        ),
      );

      handleAddGallaEntry({
        kind: target.direction === 'get' ? 'cash_in' : 'cash_out',
        title: `Khata Settlement — ${target.partyName}`,
        partyName: target.partyName,
        amount: paidAmount,
        marketLocation: target.phoneOrVillage,
        notes: 'Recorded via Party Khata payment',
      });
    },
    [khataAccounts, handleAddGallaEntry],
  );

  const handleAddActivityEntry = useCallback(
    (entry: Omit<ActivityDiaryEntry, 'id' | 'createdAt'>, alsoLogExpense: boolean) => {
      const created: ActivityDiaryEntry = {
        ...entry,
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        createdAt: new Date().toISOString(),
      };
      setActivityDiary((prev) => [created, ...prev]);
      appendRecord({
        type: 'Diary',
        cropOrItem: `${entry.activityType}: ${entry.cropOrPlot}`,
        quantity: 1,
        unit: 'Unit',
        rate: entry.cost,
        commissionPct: 0,
        hamaliDeduction: 0,
        grossAmount: entry.cost,
        commissionAmount: 0,
        netPayable: entry.cost,
        marketLocation: entry.locationName,
        notes: `${entry.notes} (${entry.weatherTag})`,
      });
      if (alsoLogExpense && entry.cost > 0) {
        handleAddGallaEntry({
          kind: 'expense',
          category: entry.activityType === 'Spraying' ? 'Fertilizer' : 'Other',
          title: `${entry.activityType} — ${entry.cropOrPlot}`,
          amount: entry.cost,
          marketLocation: entry.locationName,
          notes: 'Logged from Activity Diary',
        });
      }
    },
    [appendRecord, handleAddGallaEntry],
  );

  const handleConfirmDraft = useCallback(
    (messageId: string, edited: PendingFinanceDraft) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, draft: { ...edited, status: 'confirmed' } } : m)),
      );
      if (edited.target === 'diary_activity') {
        handleAddActivityEntry(
          {
            activityType: edited.activityType ?? 'Spraying',
            cropOrPlot: edited.cropOrItem,
            cost: edited.amount,
            notes: edited.notes,
            locationName: edited.marketLocation,
            weatherTag: `${weather.temperatureC}°C · ${weather.conditionLabel} · ${weather.advisory.badgeLabel}`,
          },
          edited.amount > 0,
        );
      } else if (edited.target === 'galla_in') {
        handleAddGallaEntry({
          kind: 'cash_in',
          title: `${edited.cropOrItem} (${edited.quantity} ${edited.unit})`,
          partyName: edited.partyName,
          amount: edited.amount,
          marketLocation: edited.marketLocation,
          notes: `Confirmed from BS Vaani draft: "${edited.notes}"`,
        });
      } else if (edited.target === 'galla_expense') {
        handleAddGallaEntry({
          kind: 'expense',
          category: edited.category ?? 'Other',
          title: edited.cropOrItem,
          partyName: edited.partyName,
          amount: edited.amount,
          marketLocation: edited.marketLocation,
          notes: `Confirmed from BS Vaani draft: "${edited.notes}"`,
        });
      } else {
        handleAddKhataAccount({
          partyName: edited.partyName || 'Party',
          roleTag: edited.target === 'khata_get' ? 'Buyer' : 'Mandi Agent',
          phone: '98450-00000',
          phoneOrVillage: edited.marketLocation,
          direction: edited.target === 'khata_get' ? 'get' : 'give',
          balance: edited.amount,
          lastNote: edited.cropOrItem,
        });
      }
    },
    [handleAddActivityEntry, handleAddGallaEntry, handleAddKhataAccount, weather],
  );

  const handleDiscardDraft = useCallback((messageId: string) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId && m.draft ? { ...m, draft: { ...m.draft, status: 'discarded' } } : m,
      ),
    );
  }, []);

  const handleSavePattiToGalla = useCallback(
    (patti: Parameters<React.ComponentProps<typeof RecordsAndPattiSection>['onSavePattiToGalla']>[0]) => {
      handleAddGallaEntry({
        kind: 'cash_in',
        title: `Patti: ${patti.cropOrItem} (${patti.quantity} ${patti.unit})`,
        partyName: patti.buyerName,
        amount: patti.netPayable,
        marketLocation: patti.marketLocation,
        notes: `Seller: ${patti.sellerName} · Gross ₹${patti.grossAmount}, Comm ${patti.commissionPct}%`,
      });
      appendRecord({
        type: 'Patti',
        cropOrItem: patti.cropOrItem,
        partyName: `${patti.sellerName} → ${patti.buyerName}`,
        quantity: patti.quantity,
        unit: patti.unit,
        rate: patti.rate,
        commissionPct: patti.commissionPct,
        hamaliDeduction: patti.hamaliDeduction,
        weighingDeduction: patti.weighingDeduction,
        transportDeduction: patti.transportDeduction,
        grossAmount: patti.grossAmount,
        commissionAmount: patti.commissionAmount,
        netPayable: patti.netPayable,
        marketLocation: patti.marketLocation,
        notes: patti.notes || 'Posted to Galla Cashbook',
      });
    },
    [handleAddGallaEntry, appendRecord],
  );

  const handleSavePattiToKhata = useCallback(
    (patti: Parameters<React.ComponentProps<typeof RecordsAndPattiSection>['onSavePattiToKhata']>[0]) => {
      handleAddKhataAccount({
        partyName: patti.buyerName,
        roleTag: 'Buyer',
        phone: '98450-00000',
        phoneOrVillage: patti.marketLocation,
        direction: 'get',
        balance: patti.netPayable,
        lastNote: `Patti: ${patti.quantity} ${patti.unit} ${patti.cropOrItem}`,
      });
      appendRecord({
        type: 'Patti',
        cropOrItem: patti.cropOrItem,
        partyName: patti.buyerName,
        quantity: patti.quantity,
        unit: patti.unit,
        rate: patti.rate,
        commissionPct: patti.commissionPct,
        hamaliDeduction: patti.hamaliDeduction,
        weighingDeduction: patti.weighingDeduction,
        transportDeduction: patti.transportDeduction,
        grossAmount: patti.grossAmount,
        commissionAmount: patti.commissionAmount,
        netPayable: patti.netPayable,
        marketLocation: patti.marketLocation,
        notes: patti.notes || 'Posted to Party Khata',
      });
    },
    [handleAddKhataAccount, appendRecord],
  );

  const handleExportCSV = useCallback(() => {
    const headers = [
      'Date',
      'Type',
      'Item/Crop',
      'Party',
      'Qty',
      'Unit',
      'Rate',
      'Net Amount',
      'Market/Location',
      'Notes',
    ];
    const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const rows = records.map((r) =>
      [
        new Date(r.createdAt).toLocaleString('en-IN'),
        r.type,
        r.cropOrItem,
        r.partyName ?? '',
        r.quantity,
        r.unit,
        r.rate,
        r.netPayable,
        r.marketLocation,
        r.notes,
      ]
        .map(esc)
        .join(','),
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bs-diary-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [records]);

  const handleExportJSON = useCallback(() => {
    const payload: BsDiaryBackupPayload = {
      version: 4,
      exportedAt: new Date().toISOString(),
      openingCash,
      gallaEntries,
      khataAccounts,
      rateBook,
      activityDiary,
      records,
      account,
      bills,
      harvestReminders,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bs-diary-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [openingCash, gallaEntries, khataAccounts, rateBook, activityDiary, records, account, bills, harvestReminders]);

  const handleRestoreJSON = useCallback((payload: BsDiaryBackupPayload) => {
    setOpeningCash(payload.openingCash);
    setGallaEntries(payload.gallaEntries);
    setKhataAccounts(payload.khataAccounts);
    setRateBook(payload.rateBook);
    setActivityDiary(payload.activityDiary);
    setRecords(payload.records);
    if (payload.account) setAccount(payload.account);
    if (Array.isArray(payload.bills)) setBills(payload.bills);
    if (Array.isArray(payload.harvestReminders)) setHarvestReminders(payload.harvestReminders);
  }, []);

  const handleSubmitAssistantQuery = useCallback(
    async (rawQuery: string, viaVoice = false) => {
      const trimmed = rawQuery.trim();
      if (!trimmed) return;

      const userMsg: AssistantMessage = {
        id: `usr-${Date.now()}`,
        sender: 'user',
        text: trimmed,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, userMsg]);
      setIsProcessingQuery(true);

      try {
        const result = await routeVaaniIntent(trimmed, {
          language,
          role,
          activeLocation: location,
          activeWeather: weather,
          sessionMemory,
          ledgerSnapshot,
        });

        setSessionMemory(result.updatedSessionMemory);
        if (result.updatedLocation) {
          setLocation(result.updatedLocation);
          setMarketStateFilter(result.updatedLocation.state);
        }
        if (result.updatedWeather) setWeather(result.updatedWeather);
        if (typeof result.marketCropFilter === 'string') setMarketCropFilter(result.marketCropFilter);
        if (typeof result.marketLocationFilter === 'string') setMarketLocationFilter(result.marketLocationFilter);
        if (typeof result.schemeSearchQuery === 'string') setSchemeSearchQuery(result.schemeSearchQuery);
        if (result.pattiDraft) setPattiDraft(result.pattiDraft);
        if (result.cropAdvisorTarget) setCropAdvisorTarget(result.cropAdvisorTarget);

        // Execute Hands-Free Voice Navigation / Language Switch Actions
        const spokenLang = result.replyLanguage ?? language;
        if (result.voiceCommand) {
          const cmd = result.voiceCommand;
          if (cmd.switchLanguage) {
            setLanguage(cmd.switchLanguage);
            setLocationToast(`Switched language to ${getLanguageOption(cmd.switchLanguage).label}`);
          }
          if (cmd.openAccountModal) {
            setAccountModalOpen(true);
          }
          if (cmd.ledgerSubTab) {
            setRequestedLedgerSubTab(cmd.ledgerSubTab);
          }
          if (cmd.navigateTab) {
            setActiveBottomTab(cmd.navigateTab);
          }
          if (cmd.scrollToElementId) {
            window.setTimeout(() => {
              document.getElementById(cmd.scrollToElementId!)?.scrollIntoView({
                behavior: 'smooth',
                block: 'start',
              });
            }, 80);
          }
        }

        const assistantId = `ast-${Date.now()}`;
        const assistantMsg: AssistantMessage = {
          id: assistantId,
          sender: 'assistant',
          text: result.reply,
          intent: result.intent,
          engine: result.engine,
          actionSummary: result.actionSummary,
          draft: result.pendingDraft,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, assistantMsg]);

        if (autoSpeakReplies || viaVoice) {
          speakNow(assistantId, result.reply, spokenLang, true);
        }
      } finally {
        setIsProcessingQuery(false);
      }
    },
    [language, role, location, weather, sessionMemory, ledgerSnapshot, autoSpeakReplies, speakNow],
  );

  const showGroup = (tab: BottomNavTab) =>
    layoutMode === 'full_page' || activeBottomTab === tab;

  const unreadAlertsCount = inAppAlerts.filter((a) => !a.read).length;

  return (
    <div className="min-h-screen bg-[#F6F8F7] text-slate-900 pb-24">
      <TopBar
        role={role}
        onRoleChange={setRole}
        language={language}
        onLanguageChange={handleManualLanguageChange}
        layoutMode={layoutMode}
        onLayoutModeChange={setLayoutMode}
        voices={voices}
        selectedVoiceURI={selectedVoiceURI}
        onVoiceChange={setSelectedVoiceURI}
        voiceSpeed={voiceSpeed}
        onVoiceSpeedChange={setVoiceSpeed}
        largeText={largeText}
        onToggleLargeText={() => setLargeText((v) => !v)}
        autoSpeakReplies={autoSpeakReplies}
        onToggleAutoSpeak={() => setAutoSpeakReplies((v) => !v)}
        isAnyAudioPlaying={speakingId !== null}
        activeAudioEngine={activeAudioEngine}
        onTestAudio={() => void handleTestAudio()}
        onStopAllAudio={handleStopAllAudio}
        languageLocked={languageLocked}
        onToggleLanguageLock={() => setLanguageLocked((v) => !v)}
        account={account}
        backendSynced={backendSynced}
        offlineQueueCount={syncStatus.pendingCount}
        isFlushingQueue={syncStatus.flushing}
        onFlushOfflineQueue={() => void flushOfflineQueue()}
        onOpenAccountModal={() => setAccountModalOpen(true)}
        alerts={inAppAlerts}
        onMarkAllAlertsRead={() =>
          setInAppAlerts((prev) => prev.map((a) => ({ ...a, read: true })))
        }
        onClearAlerts={() => setInAppAlerts([])}
        onSpeakAlert={handleSpeakToggle}
      />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-5 sm:px-6 lg:px-8">
        {/* TAB 1 GROUP: VAANI (Voice Assistant, Today's Pulse, Saved-Records Strip) */}
        {showGroup('vaani') && (
          <>
            <HeroVoiceAssistant
              language={language}
              role={role}
              messages={messages}
              sessionMemory={sessionMemory}
              isProcessing={isProcessingQuery}
              speakingId={speakingId}
              onSubmitQuery={(q, viaVoice) => void handleSubmitAssistantQuery(q, viaVoice)}
              onSpeakMessage={handleSpeakToggle}
              onLocationDetected={(loc) => applyLocationAndStateSync(loc)}
              onConfirmDraft={handleConfirmDraft}
              onDiscardDraft={handleDiscardDraft}
              onClearMemory={() =>
                setSessionMemory({
                  lastCrop: null,
                  lastMarket: null,
                  lastState: location.state,
                  lastIntent: null,
                })
              }
            />

            <TodaysPulseBar
              language={language}
              role={role}
              metrics={pulseMetrics}
              pulseSpeechText={pulseSpeechText}
              speakingId={speakingId}
              onSpeak={handleSpeakToggle}
            />

            <SavedRecordsStrip
              records={records}
              speakingId={speakingId}
              onSpeak={handleSpeakToggle}
              onDelete={(id) => setRecords((prev) => prev.filter((r) => r.id !== id))}
              onExportCSV={handleExportCSV}
            />
          </>
        )}

        {/* TAB 5 GROUP (Weather appears above Markets in Full Page, or inside Harvest tab in App Tabs) */}
        {showGroup('harvest') && (
          <WeatherSprayCard
            language={language}
            location={location}
            weather={weather}
            isLoading={weatherLoading}
            speakingId={speakingId}
            onSearchLocation={(name) => void handleSearchWeatherLocation(name)}
            onLocationDetected={(loc) => applyLocationAndStateSync(loc)}
            onSimulateState={handleSimulateState}
            onRefresh={() => void refreshWeatherForLocation(location)}
            onSpeak={handleSpeakToggle}
          />
        )}

        {/* TAB 2 GROUP: MARKETS (5-State Market Hub + Role-Specific Innovations Hub) */}
        {showGroup('markets') && (
          <>
            <MarketIntelligenceHub
              language={language}
              role={role}
              activeState={location.state}
              stateFilter={marketStateFilter}
              onStateFilterChange={setMarketStateFilter}
              cropFilter={marketCropFilter}
              onCropFilterChange={setMarketCropFilter}
              locationFilter={marketLocationFilter}
              onLocationFilterChange={setMarketLocationFilter}
              speakingId={speakingId}
              onSpeak={handleSpeakToggle}
              onLoadIntoPatti={(draft) => {
                setPattiDraft(draft);
                if (layoutMode === 'app_tabs') setActiveBottomTab('bill_qr');
              }}
            />

            <InnovationsHub
              language={language}
              role={role}
              activeState={location.state}
              weather={weather}
              harvestReminders={harvestReminders}
              rateBook={rateBook}
              speakingId={speakingId}
              onSpeak={handleSpeakToggle}
              onAddRestockToGalla={(title, amount, loc) =>
                handleAddGallaEntry({
                  kind: 'expense',
                  category: 'Other',
                  title,
                  amount,
                  marketLocation: loc,
                  notes: 'Posted from Smart Low-Stock Wholesale Reorder Advisor',
                })
              }
            />
          </>
        )}

        {/* TAB 3 GROUP: LEDGER (BS Diary 5-Tab Operational Suite) */}
        {showGroup('ledger') && (
          <MiniLedgerSuite
            language={language}
            account={account}
            requestedSubTab={requestedLedgerSubTab}
            defaultLocationName={location.name}
            weather={weather}
            openingCash={openingCash}
            onOpeningCashChange={setOpeningCash}
            gallaEntries={gallaEntries}
            onAddGallaEntry={handleAddGallaEntry}
            onDeleteGallaEntry={(id) => setGallaEntries((prev) => prev.filter((g) => g.id !== id))}
            khataAccounts={khataAccounts}
            onAddKhataAccount={handleAddKhataAccount}
            onAddKhataCredit={handleAddKhataCredit}
            onRecordKhataPayment={handleRecordKhataPayment}
            onDeleteKhataAccount={(id) =>
              setKhataAccounts((prev) => prev.filter((k) => k.id !== id))
            }
            rateBook={rateBook}
            onUpdateRateBookItem={(id, buyRate, sellRate, stockQty) =>
              setRateBook((prev) =>
                prev.map((r) =>
                  r.id === id
                    ? { ...r, buyRate, sellRate, stockQty, updatedAt: new Date().toISOString() }
                    : r,
                ),
              )
            }
            onAdjustStock={(id, delta) =>
              setRateBook((prev) =>
                prev.map((r) =>
                  r.id === id
                    ? { ...r, stockQty: Math.max(0, r.stockQty + delta), updatedAt: new Date().toISOString() }
                    : r,
                ),
              )
            }
            onAddRateBookItem={(item) =>
              setRateBook((prev) => [
                { ...item, id: `rb-${Date.now()}`, updatedAt: new Date().toISOString() },
                ...prev,
              ])
            }
            onDeleteRateBookItem={(id) => setRateBook((prev) => prev.filter((r) => r.id !== id))}
            activityDiary={activityDiary}
            onAddActivityEntry={handleAddActivityEntry}
            onDeleteActivityEntry={(id) =>
              setActivityDiary((prev) => prev.filter((a) => a.id !== id))
            }
            records={records}
            onExportCSV={handleExportCSV}
            onExportJSON={handleExportJSON}
            onRestoreJSON={handleRestoreJSON}
            speakingId={speakingId}
            onSpeak={handleSpeakToggle}
          />
        )}

        {/* TAB 4 GROUP: BILL & QR (PhonePe / UPI QR Bill Generator + Mandi Patti Slip) */}
        {showGroup('bill_qr') && (
          <>
            <QrBillingSection
              language={language}
              account={account}
              bills={bills}
              speakingId={speakingId}
              onCreateBillAndSettle={handleCreateBillAndSettle}
              onUpdateBillStatus={handleUpdateBillStatus}
              onOpenAccountModal={() => setAccountModalOpen(true)}
              onSpeak={handleSpeakToggle}
            />

            <RecordsAndPattiSection
              language={language}
              incomingPattiDraft={pattiDraft}
              defaultLocationName={location.name}
              upiId={account.upiId}
              speakingId={speakingId}
              onSavePattiToGalla={handleSavePattiToGalla}
              onSavePattiToKhata={handleSavePattiToKhata}
              onSpeak={handleSpeakToggle}
            />
          </>
        )}

        {/* TAB 5 GROUP: HARVEST (Harvest Scheduler, Crop Health & Grade Advisor + Gov Schemes) */}
        {showGroup('harvest') && (
          <>
            <HarvestNotifierSection
              language={language}
              ownerName={account.ownerName}
              defaultLocationName={location.name}
              reminders={harvestReminders}
              onAddReminder={handleAddHarvestReminder}
              onDeleteReminder={handleDeleteHarvestReminder}
              onMarkCompleted={handleMarkHarvestCompleted}
              onTestAlertNow={(rem) => triggerHarvestAlert(rem, true)}
            />

            <CropAdvisorCard
              language={language}
              activeState={location.state}
              weather={weather}
              incomingTarget={cropAdvisorTarget}
              speakingId={speakingId}
              onSpeak={handleSpeakToggle}
            />

            <GovSchemesPanel
              language={language}
              searchQuery={schemeSearchQuery}
              onSearchQueryChange={setSchemeSearchQuery}
              speakingId={speakingId}
              onSpeak={handleSpeakToggle}
            />
          </>
        )}
      </main>

      {/* Account Profile & PhonePe QR Modal */}
      <AccountModal
        isOpen={accountModalOpen}
        account={account}
        language={language}
        backendSynced={backendSynced}
        onClose={() => setAccountModalOpen(false)}
        onSaveAccount={handleSaveAccount}
      />

      {/* Slim Auto-Dismissing Floating Toasts (Positioned cleanly above BottomNav) */}
      {(locationToast || audioToast) && (
        <div className="fixed bottom-20 right-4 z-50 flex max-w-md flex-col gap-2 print:hidden">
          {locationToast && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-300 bg-white px-3.5 py-2.5 text-xs shadow-lg">
              <div className="flex items-center gap-2 font-semibold text-slate-800">
                <MapPin className="h-4 w-4 shrink-0 text-[#0F5132]" />
                <span>{locationToast}</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setLanguageLocked((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-[10px] font-bold text-[#0F5132] cursor-pointer"
                >
                  {languageLocked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                  {languageLocked ? 'Unlock' : 'Lock'}
                </button>
                <button
                  type="button"
                  onClick={() => setLocationToast(null)}
                  aria-label="Dismiss toast"
                  className="rounded p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {audioToast && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-900 shadow-lg">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 text-amber-700" />
                <span>{audioToast}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void handleTestAudio()}
                  className="rounded-md bg-[#0F5132] px-2 py-1 text-[10px] font-bold text-white cursor-pointer"
                >
                  Test Audio
                </button>
                <button
                  type="button"
                  onClick={() => setAudioToast(null)}
                  aria-label="Dismiss audio toast"
                  className="rounded p-1 text-amber-800 hover:bg-amber-100 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <footer className="mt-8 border-t border-slate-200 bg-white print:hidden">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 font-semibold text-slate-700">
            <ShieldCheck className="h-4 w-4 text-[#0F5132]" />
            <span>BS Vaani &amp; BS Diary — Local JSON Backend, PhonePe UPI QR &amp; Harvest Alerts</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px]">
            <Wifi className="h-3.5 w-3.5 text-[#0F5132]" />
            <span>
              {backendSynced ? 'Synced to data/db.json' : 'Local Offline Mode'} · Cloud TTS (/api/tts) · LAN Ready
            </span>
          </div>
        </div>
      </footer>

      {/* Native-Style Fixed Bottom Navigation Bar */}
      <BottomNav
        activeTab={activeBottomTab}
        language={language}
        unreadHarvestCount={unreadAlertsCount}
        onSelectTab={handleSelectBottomTab}
      />
    </div>
  );
};

export default App;
