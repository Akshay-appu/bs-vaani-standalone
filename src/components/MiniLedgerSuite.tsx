import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  BookOpen,
  CalendarCheck2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCopy,
  CloudSun,
  Download,
  FileSpreadsheet,
  MessageSquare,
  Minus,
  NotebookPen,
  Phone,
  Plus,
  PlusCircle,
  Printer,
  Search,
  Square,
  Tag,
  Trash2,
  Upload,
  Users,
  Volume2,
  Wallet,
  X,
} from 'lucide-react';
import type {
  AccountProfile,
  ActivityDiaryEntry,
  BsDiaryBackupPayload,
  DiaryActivityType,
  ExpenseCategory,
  GallaEntry,
  GallaEntryKind,
  KhataAccount,
  KhataDirection,
  LanguageCode,
  LedgerSubTab,
  RateBookItem,
  SavedRecord,
  WeatherData,
} from '../types/vaani';
import {
  buildKhataReminderWhatsAppText,
  buildRateCardBroadcastText,
  copyShareText,
  openWhatsAppShare,
} from '../vaani/whatsappShare';
import { UI_LABELS_BY_LANG } from '../vaani/languages';
import { MARKET_DATA } from '../vaani/marketData';
import { SmartInput } from './SmartInput';

interface MiniLedgerSuiteProps {
  language: LanguageCode;
  account: AccountProfile;
  requestedSubTab: LedgerSubTab | null;
  defaultLocationName: string;
  weather: WeatherData;
  openingCash: number;
  onOpeningCashChange: (val: number) => void;
  gallaEntries: GallaEntry[];
  onAddGallaEntry: (entry: Omit<GallaEntry, 'id' | 'createdAt'>) => void;
  onDeleteGallaEntry: (id: string) => void;
  khataAccounts: KhataAccount[];
  onAddKhataAccount: (acc: {
    partyName: string;
    roleTag: KhataAccount['roleTag'];
    phone: string;
    phoneOrVillage: string;
    direction: KhataDirection;
    balance: number;
    lastNote: string;
  }) => void;
  onAddKhataCredit: (accountId: string, amount: number, note: string) => void;
  onRecordKhataPayment: (accountId: string, paidAmount: number) => void;
  onDeleteKhataAccount: (id: string) => void;
  rateBook: RateBookItem[];
  onUpdateRateBookItem: (id: string, buyRate: number, sellRate: number, stockQty: number) => void;
  onAdjustStock: (id: string, delta: number) => void;
  onAddRateBookItem: (item: Omit<RateBookItem, 'id' | 'updatedAt'>) => void;
  onDeleteRateBookItem: (id: string) => void;
  activityDiary: ActivityDiaryEntry[];
  onAddActivityEntry: (entry: Omit<ActivityDiaryEntry, 'id' | 'createdAt'>, alsoLogExpense: boolean) => void;
  onDeleteActivityEntry: (id: string) => void;
  records: SavedRecord[];
  onExportCSV: () => void;
  onExportJSON: () => void;
  onRestoreJSON: (payload: BsDiaryBackupPayload) => void;
  speakingId: string | null;
  onSpeak: (id: string, text: string) => void;
}

type LedgerTab = LedgerSubTab;

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Seeds',
  'Fertilizer',
  'Labor',
  'Diesel',
  'Transport',
  'Crates/Packaging',
  'Shop Rent',
  'Other',
];

const ACTIVITY_TYPES: DiaryActivityType[] = [
  'Sowing',
  'Spraying',
  'Irrigation',
  'Harvest',
  'Dispatch',
  'Shop Note',
];

function findApmcModalPerUnit(cropName: string, unit: RateBookItem['unit']): number | null {
  const firstWord = cropName.toLowerCase().split(/[\s(]/)[0];
  if (!firstWord) return null;
  const match = MARKET_DATA.find((m) => m.crop.toLowerCase().includes(firstWord));
  if (!match) return null;
  if (unit === 'Quintal') return match.modalQuintal;
  if (unit === 'Crate (25kg)') return match.wholesaleCrate25Kg;
  return Math.round((match.modalQuintal / 100) * 10) / 10;
}

export const MiniLedgerSuite: React.FC<MiniLedgerSuiteProps> = ({
  language,
  account,
  requestedSubTab,
  defaultLocationName,
  weather,
  openingCash,
  onOpeningCashChange,
  gallaEntries,
  onAddGallaEntry,
  onDeleteGallaEntry,
  khataAccounts,
  onAddKhataAccount,
  onAddKhataCredit,
  onRecordKhataPayment,
  onDeleteKhataAccount,
  rateBook,
  onUpdateRateBookItem,
  onAdjustStock,
  onAddRateBookItem,
  onDeleteRateBookItem,
  activityDiary,
  onAddActivityEntry,
  onDeleteActivityEntry,
  records,
  onExportCSV,
  onExportJSON,
  onRestoreJSON,
  speakingId,
  onSpeak,
}) => {
  const [activeTab, setActiveTab] = useState<LedgerTab>('galla');
  const [copiedRates, setCopiedRates] = useState(false);
  const [copiedKhataId, setCopiedKhataId] = useState<string | null>(null);
  const ui = UI_LABELS_BY_LANG[language];

  useEffect(() => {
    if (requestedSubTab) {
      setActiveTab(requestedSubTab);
    }
  }, [requestedSubTab]);

  // Tab 1: Galla state
  const [gallaKind, setGallaKind] = useState<GallaEntryKind>('cash_in');
  const [gallaCategory, setGallaCategory] = useState<ExpenseCategory>('Fertilizer');
  const [gallaTitle, setGallaTitle] = useState('');
  const [gallaAmountStr, setGallaAmountStr] = useState('');
  const [gallaParty, setGallaParty] = useState('');
  const [gallaLocation, setGallaLocation] = useState(defaultLocationName);

  // Tab 2: Party Khata state
  const [khataSearch, setKhataSearch] = useState('');
  const [khataParty, setKhataParty] = useState('');
  const [khataPhone, setKhataPhone] = useState('');
  const [khataRole, setKhataRole] = useState<KhataAccount['roleTag']>('Buyer');
  const [khataVillage, setKhataVillage] = useState(defaultLocationName);
  const [khataDirection, setKhataDirection] = useState<KhataDirection>('get');
  const [khataAmountStr, setKhataAmountStr] = useState('');
  const [khataNote, setKhataNote] = useState('');
  const [expandedPartyId, setExpandedPartyId] = useState<string | null>(null);
  const [partyAction, setPartyAction] = useState<{
    id: string;
    mode: 'pay' | 'credit';
  } | null>(null);
  const [partyActionAmt, setPartyActionAmt] = useState('');
  const [partyActionNote, setPartyActionNote] = useState('');
  const [statementAccount, setStatementAccount] = useState<KhataAccount | null>(null);
  const [copiedStatement, setCopiedStatement] = useState(false);

  // Tab 3: Rate Book & Stock state
  const [editingRateId, setEditingRateId] = useState<string | null>(null);
  const [editBuyStr, setEditBuyStr] = useState('');
  const [editSellStr, setEditSellStr] = useState('');
  const [editStockStr, setEditStockStr] = useState('');
  const [newCropName, setNewCropName] = useState('');
  const [newBuyStr, setNewBuyStr] = useState('');
  const [newSellStr, setNewSellStr] = useState('');
  const [newStockStr, setNewStockStr] = useState('50');
  const [newUnit, setNewUnit] = useState<RateBookItem['unit']>('Kg');

  // Tab 4: Activity Diary state
  const [activityType, setActivityType] = useState<DiaryActivityType>('Spraying');
  const [activityCropPlot, setActivityCropPlot] = useState('Tomato — Plot A');
  const [activityCostStr, setActivityCostStr] = useState('');
  const [activityNotes, setActivityNotes] = useState('');
  const [activityLogToGalla, setActivityLogToGalla] = useState(true);

  // Tab 5: Day-End Closing & Restore state
  const [showClosingModal, setShowClosingModal] = useState(false);
  const [restoreFeedback, setRestoreFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Live Stats
  const gallaStats = useMemo(() => {
    const cashIn = gallaEntries
      .filter((e) => e.kind === 'cash_in')
      .reduce((s, e) => s + e.amount, 0);
    const cashOut = gallaEntries
      .filter((e) => e.kind === 'cash_out')
      .reduce((s, e) => s + e.amount, 0);
    const expenses = gallaEntries
      .filter((e) => e.kind === 'expense')
      .reduce((s, e) => s + e.amount, 0);
    const netClosingCash = openingCash + cashIn - cashOut - expenses;
    return { cashIn, cashOut, expenses, totalOutflow: cashOut + expenses, netClosingCash };
  }, [gallaEntries, openingCash]);

  const khataStats = useMemo(() => {
    const toGet = khataAccounts
      .filter((k) => k.direction === 'get')
      .reduce((s, k) => s + k.balance, 0);
    const toGive = khataAccounts
      .filter((k) => k.direction === 'give')
      .reduce((s, k) => s + k.balance, 0);
    return { toGet, toGive, netKhata: toGet - toGive };
  }, [khataAccounts]);

  const pattiCount = useMemo(
    () => records.filter((r) => r.type === 'Patti').length,
    [records],
  );

  const filteredKhata = useMemo(() => {
    const q = khataSearch.trim().toLowerCase();
    if (!q) return khataAccounts;
    return khataAccounts.filter(
      (k) =>
        k.partyName.toLowerCase().includes(q) ||
        k.phoneOrVillage.toLowerCase().includes(q) ||
        k.phone.toLowerCase().includes(q) ||
        k.roleTag.toLowerCase().includes(q) ||
        k.lastNote.toLowerCase().includes(q),
    );
  }, [khataAccounts, khataSearch]);

  const handleAddGallaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(gallaAmountStr) || 0;
    if (!amount) return;
    onAddGallaEntry({
      kind: gallaKind,
      category: gallaKind === 'expense' ? gallaCategory : undefined,
      title:
        gallaTitle.trim() ||
        (gallaKind === 'cash_in'
          ? 'Cash Sale / Collection'
          : gallaKind === 'expense'
            ? `${gallaCategory} Expense`
            : 'Cash Purchase / Payout'),
      partyName: gallaParty.trim() || undefined,
      amount,
      marketLocation: gallaLocation.trim() || defaultLocationName,
      notes: gallaKind === 'expense' ? `Category: ${gallaCategory}` : 'Logged in Galla Cashbook',
    });
    setGallaTitle('');
    setGallaAmountStr('');
    setGallaParty('');
  };

  const handleAddKhataSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const balance = Number(khataAmountStr) || 0;
    if (!khataParty.trim() || !balance) return;
    onAddKhataAccount({
      partyName: khataParty.trim(),
      roleTag: khataRole,
      phone: khataPhone.trim() || '98450-00000',
      phoneOrVillage: khataVillage.trim() || defaultLocationName,
      direction: khataDirection,
      balance,
      lastNote: khataNote.trim() || 'Credit entry added',
    });
    setKhataParty('');
    setKhataPhone('');
    setKhataAmountStr('');
    setKhataNote('');
  };

  const handleAddRateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCropName.trim()) return;
    onAddRateBookItem({
      crop: newCropName.trim(),
      unit: newUnit,
      buyRate: Number(newBuyStr) || 0,
      sellRate: Number(newSellStr) || 0,
      stockQty: Number(newStockStr) || 0,
      marketNote: defaultLocationName,
    });
    setNewCropName('');
    setNewBuyStr('');
    setNewSellStr('');
    setNewStockStr('50');
  };

  const handleAddActivitySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activityCropPlot.trim()) return;
    const cost = Number(activityCostStr) || 0;
    const weatherTag = `${weather.temperatureC}°C · ${weather.conditionLabel} · ${weather.advisory.badgeLabel}`;
    onAddActivityEntry(
      {
        activityType,
        cropOrPlot: activityCropPlot.trim(),
        cost,
        notes: activityNotes.trim() || `${activityType} logged for ${activityCropPlot.trim()}`,
        locationName: weather.locationName || defaultLocationName,
        weatherTag,
      },
      activityLogToGalla && cost > 0,
    );
    setActivityCostStr('');
    setActivityNotes('');
  };

  const handleCopyStatement = (acc: KhataAccount) => {
    const text = [
      `BS DIARY — PARTY KHATA STATEMENT`,
      `Party: ${acc.partyName} (${acc.roleTag})`,
      `Location: ${acc.phoneOrVillage} | Phone: ${acc.phone}`,
      `Status: ${acc.direction === 'get' ? 'To Collect (Jama)' : 'To Pay (Udhaar)'}: Rs.${acc.balance.toLocaleString('en-IN')}`,
      `--- Recent Transactions ---`,
      ...acc.transactions.map(
        (t) =>
          `${new Date(t.date).toLocaleDateString('en-IN')} | ${t.type === 'credit_added' ? '+Credit' : '-Payment'} Rs.${t.amount} | ${t.note}`,
      ),
    ].join('\n');
    void navigator.clipboard?.writeText(text);
    setCopiedStatement(true);
    window.setTimeout(() => setCopiedStatement(false), 2200);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<BsDiaryBackupPayload>;
        if (!Array.isArray(parsed.gallaEntries) || !Array.isArray(parsed.khataAccounts)) {
          setRestoreFeedback('Invalid backup file format. Expected a BS Diary JSON export.');
          return;
        }
        onRestoreJSON({
          version: parsed.version ?? 2,
          exportedAt: parsed.exportedAt ?? new Date().toISOString(),
          openingCash: Number(parsed.openingCash) || 0,
          gallaEntries: parsed.gallaEntries,
          khataAccounts: parsed.khataAccounts,
          rateBook: Array.isArray(parsed.rateBook) ? parsed.rateBook : rateBook,
          activityDiary: Array.isArray(parsed.activityDiary) ? parsed.activityDiary : activityDiary,
          records: Array.isArray(parsed.records) ? parsed.records : records,
        });
        setRestoreFeedback('Backup restored successfully across all 5 BS Diary modules.');
      } catch {
        setRestoreFeedback('Could not read JSON file. Please choose a valid BS Diary backup.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const gallaSpeechId = 'galla-summary-speech';
  const gallaSpeechText = `Galla Cashbook summary: Opening cash rupees ${openingCash}, Cash in rupees ${gallaStats.cashIn}, Total outflow and expenses rupees ${gallaStats.totalOutflow}. Net closing cash in hand is rupees ${gallaStats.netClosingCash}.`;

  const dayEndProfit = gallaStats.cashIn - gallaStats.totalOutflow;
  const dayEndSpeechId = 'day-end-closing-speech';
  const dayEndSpeechText = `BS Diary Day-End Closing Report: Total inflow rupees ${gallaStats.cashIn}, total outflow rupees ${gallaStats.totalOutflow}, net daily ${dayEndProfit >= 0 ? 'surplus' : 'deficit'} rupees ${Math.abs(dayEndProfit)}. Closing Galla cash is rupees ${gallaStats.netClosingCash}. Party Khata receivable is rupees ${khataStats.toGet}, payable is rupees ${khataStats.toGive}, with ${pattiCount} Mandi Patti slips recorded.`;

  return (
    <section
      id="mini-ledger"
      className="scroll-mt-32 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6"
    >
      {/* Header + 5-Tab Bar */}
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#0F5132] border border-emerald-200/70">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">{ui.ledgerHeading}</h2>
            <p className="text-xs text-slate-500">{ui.ledgerSubtitle}</p>
          </div>
        </div>

        <div
          className="inline-flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1"
          role="tablist"
          aria-label="BS Diary 5-Tab Ledger"
        >
          {(
            [
              { id: 'galla', label: ui.tabGalla, icon: <Wallet className="h-3.5 w-3.5" /> },
              { id: 'khata', label: ui.tabKhata, icon: <Users className="h-3.5 w-3.5" /> },
              { id: 'ratebook', label: ui.tabRateBook, icon: <Tag className="h-3.5 w-3.5" /> },
              { id: 'diary', label: ui.tabDiary, icon: <NotebookPen className="h-3.5 w-3.5" /> },
              { id: 'closing', label: ui.tabClosing, icon: <CalendarCheck2 className="h-3.5 w-3.5" /> },
            ] as Array<{ id: LedgerTab; label: string; icon: React.ReactNode }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#0F5132] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-white hover:text-slate-900'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ================= TAB 1: GALLA (DAILY CASHBOOK) ================= */}
      {activeTab === 'galla' && (
        <div className="mt-5 space-y-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
              <SmartInput
                id="galla-opening-cash"
                label="Opening Cash (₹)"
                value={String(openingCash)}
                onChange={(v) => onOpeningCashChange(Number(v) || 0)}
                language={language}
                numericOnly
                inputClassName="!h-9 font-bold"
              />
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
              <p className="text-[11px] font-bold uppercase text-[#0F5132]">Cash In (Sales)</p>
              <p className="mt-1.5 text-xl font-extrabold text-[#0F5132]">
                +₹{gallaStats.cashIn.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5">
              <p className="text-[11px] font-bold uppercase text-amber-800">Cash Out</p>
              <p className="mt-1.5 text-xl font-extrabold text-amber-800">
                -₹{gallaStats.cashOut.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-3.5">
              <p className="text-[11px] font-bold uppercase text-rose-700">Expenses</p>
              <p className="mt-1.5 text-xl font-extrabold text-rose-700">
                -₹{gallaStats.expenses.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="flex flex-col justify-between rounded-xl border-2 border-[#0F5132] bg-[#0F5132] p-3.5 text-white">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase text-emerald-100">Net Closing Cash</p>
                <button
                  type="button"
                  onClick={() => onSpeak(gallaSpeechId, gallaSpeechText)}
                  aria-label="Speak Galla closing balance"
                  className="rounded-lg bg-white/15 p-1 text-white hover:bg-white/25 cursor-pointer"
                >
                  {speakingId === gallaSpeechId ? (
                    <Square className="h-3.5 w-3.5 fill-current" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
              <p className="mt-1 text-2xl font-extrabold">
                ₹{gallaStats.netClosingCash.toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            <form
              onSubmit={handleAddGallaSubmit}
              className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 lg:col-span-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900">Voice Cashbook Entry</h3>
                <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
                  {(
                    [
                      { id: 'cash_in', label: 'Cash In' },
                      { id: 'cash_out', label: 'Cash Out' },
                      { id: 'expense', label: 'Expense' },
                    ] as Array<{ id: GallaEntryKind; label: string }>
                  ).map((k) => (
                    <button
                      key={k.id}
                      type="button"
                      onClick={() => setGallaKind(k.id)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                        gallaKind === k.id
                          ? 'bg-[#0F5132] text-white'
                          : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {k.label}
                    </button>
                  ))}
                </div>
              </div>

              {gallaKind === 'expense' && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Expense Category
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {EXPENSE_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setGallaCategory(cat)}
                        className={`rounded-lg border px-2 py-1 text-[11px] font-bold cursor-pointer ${
                          gallaCategory === cat
                            ? 'border-[#0F5132] bg-[#0F5132] text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-[#0F5132]'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <SmartInput
                id="galla-title"
                label="Description / Crop / Item"
                value={gallaTitle}
                onChange={setGallaTitle}
                language={language}
                placeholder="e.g. 15 Crates Tomato Cash Sale, Urea Bags, Diesel..."
              />
              <div className="grid gap-2.5 sm:grid-cols-2">
                <SmartInput
                  id="galla-amount"
                  label="Amount (₹)"
                  value={gallaAmountStr}
                  onChange={setGallaAmountStr}
                  language={language}
                  numericOnly
                  placeholder="1200"
                />
                <SmartInput
                  id="galla-party"
                  label="Party / Vendor"
                  value={gallaParty}
                  onChange={setGallaParty}
                  language={language}
                  placeholder="Ravi Traders"
                />
              </div>
              <SmartInput
                id="galla-loc"
                label="Market / Location (GPS & Voice)"
                value={gallaLocation}
                onChange={setGallaLocation}
                language={language}
                enableLocation
              />

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0F5132] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0a3b24] cursor-pointer"
              >
                <PlusCircle className="h-4 w-4" />
                Save to Galla Cashbook
              </button>
            </form>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 lg:col-span-7">
              <h3 className="text-sm font-bold text-slate-900">
                Daily Cashbook Entries ({gallaEntries.length})
              </h3>
              <div className="mt-3 max-h-[340px] space-y-2 overflow-y-auto pr-1">
                {gallaEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          entry.kind === 'cash_in'
                            ? 'bg-emerald-100 text-[#0F5132]'
                            : entry.kind === 'expense'
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {entry.kind === 'cash_in' ? (
                          <ArrowDownLeft className="h-4 w-4" />
                        ) : (
                          <ArrowUpRight className="h-4 w-4" />
                        )}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="text-xs font-bold text-slate-900">{entry.title}</p>
                          {entry.category && (
                            <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-700 border border-rose-200">
                              {entry.category}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500">
                          {entry.partyName ? `${entry.partyName} · ` : ''}
                          {entry.marketLocation} ·{' '}
                          {new Date(entry.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-sm font-extrabold ${
                          entry.kind === 'cash_in' ? 'text-[#0F5132]' : 'text-rose-700'
                        }`}
                      >
                        {entry.kind === 'cash_in' ? '+' : '-'}₹{entry.amount.toLocaleString('en-IN')}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteGallaEntry(entry.id)}
                        aria-label="Delete Galla entry"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: PARTY KHATA ================= */}
      {activeTab === 'khata' && (
        <div className="mt-5 space-y-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
              <p className="text-xs font-bold uppercase text-[#0F5132]">
                Jama / To Collect (Receivable)
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[#0F5132]">
                ₹{khataStats.toGet.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4">
              <p className="text-xs font-bold uppercase text-rose-700">
                Udhaar / To Pay (Payable)
              </p>
              <p className="mt-1 text-2xl font-extrabold text-rose-700">
                ₹{khataStats.toGive.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-bold uppercase text-slate-600">Net Khata Position</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">
                ₹{khataStats.netKhata.toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            {/* Add Party Form */}
            <form
              onSubmit={handleAddKhataSubmit}
              className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 lg:col-span-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">Add Party to Khata</h3>
                <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
                  <button
                    type="button"
                    onClick={() => setKhataDirection('get')}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                      khataDirection === 'get' ? 'bg-[#0F5132] text-white' : 'text-slate-600'
                    }`}
                  >
                    To Collect
                  </button>
                  <button
                    type="button"
                    onClick={() => setKhataDirection('give')}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                      khataDirection === 'give' ? 'bg-rose-600 text-white' : 'text-slate-600'
                    }`}
                  >
                    To Pay
                  </button>
                </div>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <SmartInput
                  id="khata-party"
                  label="Party Name"
                  value={khataParty}
                  onChange={setKhataParty}
                  language={language}
                  placeholder="Ramesh Gowda"
                />
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">Type</label>
                  <select
                    value={khataRole}
                    onChange={(e) => setKhataRole(e.target.value as KhataAccount['roleTag'])}
                    className="h-11 w-full rounded-xl border border-slate-300/90 bg-white px-2.5 text-sm font-semibold text-slate-800 cursor-pointer"
                  >
                    <option value="Farmer">Farmer</option>
                    <option value="Buyer">Buyer</option>
                    <option value="Retailer">Retailer</option>
                    <option value="Mandi Agent">Mandi Agent</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <SmartInput
                  id="khata-phone"
                  label="Phone Number"
                  value={khataPhone}
                  onChange={setKhataPhone}
                  language={language}
                  leadingIcon={<Phone className="h-4 w-4 text-slate-400" />}
                  placeholder="98450-11223"
                />
                <SmartInput
                  id="khata-amount"
                  label="Opening Balance (₹)"
                  value={khataAmountStr}
                  onChange={setKhataAmountStr}
                  language={language}
                  numericOnly
                  placeholder="2400"
                />
              </div>

              <SmartInput
                id="khata-village"
                label="Village / Market Hub (GPS & Voice)"
                value={khataVillage}
                onChange={setKhataVillage}
                language={language}
                enableLocation
              />

              <SmartInput
                id="khata-note"
                label="Lot / Credit Note"
                value={khataNote}
                onChange={setKhataNote}
                language={language}
                placeholder="15 crates tomato balance due Friday..."
              />

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0F5132] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0a3b24] cursor-pointer"
              >
                <PlusCircle className="h-4 w-4" />
                Save Party Account
              </button>
            </form>

            {/* Party Directory with Expandable History, +Credit, Record Payment, Statement */}
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 lg:col-span-7">
              <SmartInput
                id="khata-search"
                value={khataSearch}
                onChange={setKhataSearch}
                language={language}
                clearable
                leadingIcon={<Search className="h-4 w-4 text-slate-400" />}
                placeholder="Search party by name, village, phone, or note..."
                ariaLabel="Search Party Khata"
              />

              <div className="max-h-[370px] space-y-2.5 overflow-y-auto pr-1">
                {filteredKhata.map((acc) => {
                  const isExpanded = expandedPartyId === acc.id;
                  const remindKey = `khata-remind-${acc.id}`;
                  const isReminding = speakingId === remindKey;
                  const remindText =
                    acc.direction === 'get'
                      ? `Payment reminder for ${acc.partyName} from ${acc.phoneOrVillage}: pending khata balance to collect is rupees ${acc.balance} for ${acc.lastNote}.`
                      : `Payable reminder for ${acc.partyName}: pending amount to pay is rupees ${acc.balance} for ${acc.lastNote}.`;

                  return (
                    <div
                      key={acc.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h4 className="text-sm font-bold text-slate-900">{acc.partyName}</h4>
                            <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                              {acc.roleTag}
                            </span>
                            <span
                              className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                                acc.direction === 'get'
                                  ? 'bg-emerald-100 text-[#0F5132]'
                                  : 'bg-rose-100 text-rose-700'
                              }`}
                            >
                              {acc.direction === 'get' ? 'Jama · Collect' : 'Udhaar · Pay'}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-600">{acc.lastNote}</p>
                          <p className="text-[11px] text-slate-500">
                            {acc.phoneOrVillage} · {acc.phone}
                          </p>
                        </div>

                        <div className="text-right">
                          <p
                            className={`text-base font-extrabold ${
                              acc.direction === 'get' ? 'text-[#0F5132]' : 'text-rose-700'
                            }`}
                          >
                            ₹{acc.balance.toLocaleString('en-IN')}
                          </p>
                          <div className="mt-1.5 flex flex-wrap items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setPartyAction({ id: acc.id, mode: 'credit' });
                                setPartyActionAmt('');
                                setPartyActionNote('');
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2 py-1 text-[11px] font-bold text-amber-900 hover:bg-amber-100 cursor-pointer"
                            >
                              <Plus className="h-3 w-3" />
                              Give Credit
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setPartyAction({ id: acc.id, mode: 'pay' });
                                setPartyActionAmt(String(acc.balance));
                              }}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#0F5132] px-2 py-1 text-[11px] font-bold text-white hover:bg-[#0a3b24] cursor-pointer"
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              Record Payment
                            </button>
                            <button
                              type="button"
                              onClick={() => onSpeak(remindKey, remindText)}
                              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-bold cursor-pointer ${
                                isReminding
                                  ? 'border-red-500 bg-red-600 text-white'
                                  : 'border-emerald-200 bg-white text-[#0F5132] hover:bg-emerald-50'
                              }`}
                            >
                              {isReminding ? (
                                <Square className="h-3 w-3 fill-current" />
                              ) : (
                                <Volume2 className="h-3 w-3" />
                              )}
                              Remind
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                openWhatsAppShare(
                                  buildKhataReminderWhatsAppText({
                                    language,
                                    account,
                                    party: acc,
                                  }),
                                  acc.phone,
                                )
                              }
                              title="Send polite localized WhatsApp payment reminder"
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-bold text-[#0F5132] hover:bg-[#0F5132] hover:text-white cursor-pointer"
                            >
                              <MessageSquare className="h-3 w-3" />
                              WhatsApp
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                void copyShareText(
                                  buildKhataReminderWhatsAppText({
                                    language,
                                    account,
                                    party: acc,
                                  }),
                                );
                                setCopiedKhataId(acc.id);
                                window.setTimeout(() => setCopiedKhataId(null), 2000);
                              }}
                              title="Copy Khata reminder text"
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold text-slate-700 hover:border-[#0F5132] cursor-pointer"
                            >
                              {copiedKhataId === acc.id ? (
                                <Check className="h-3 w-3 text-[#0F5132]" />
                              ) : (
                                <ClipboardCopy className="h-3 w-3" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => setStatementAccount(acc)}
                              title="Copy or Print Party Khata Statement"
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold text-slate-700 hover:border-[#0F5132] cursor-pointer"
                            >
                              <Printer className="h-3 w-3" />
                              Statement
                            </button>
                            <button
                              type="button"
                              onClick={() => setExpandedPartyId(isExpanded ? null : acc.id)}
                              title="Toggle transaction history"
                              className="rounded-lg border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100 cursor-pointer"
                            >
                              {isExpanded ? (
                                <ChevronUp className="h-3.5 w-3.5" />
                              ) : (
                                <ChevronDown className="h-3.5 w-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteKhataAccount(acc.id)}
                              aria-label="Delete party"
                              className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Inline +Give Credit / Record Payment Panel */}
                      {partyAction?.id === acc.id && (
                        <div className="mt-3 grid gap-2 border-t border-slate-200 pt-2.5 sm:grid-cols-12 sm:items-end">
                          <div className="sm:col-span-4">
                            <SmartInput
                              id={`khata-action-amt-${acc.id}`}
                              label={
                                partyAction.mode === 'pay'
                                  ? 'Payment Received/Paid (₹)'
                                  : 'Additional Credit (₹)'
                              }
                              value={partyActionAmt}
                              onChange={setPartyActionAmt}
                              language={language}
                              numericOnly
                              inputClassName="!h-9"
                            />
                          </div>
                          {partyAction.mode === 'credit' && (
                            <div className="sm:col-span-5">
                              <SmartInput
                                id={`khata-action-note-${acc.id}`}
                                label="Item / Note"
                                value={partyActionNote}
                                onChange={setPartyActionNote}
                                language={language}
                                placeholder="e.g. 10 crates Onion"
                                inputClassName="!h-9"
                              />
                            </div>
                          )}
                          <div className="flex gap-1.5 sm:col-span-3">
                            <button
                              type="button"
                              onClick={() => {
                                const amt = Number(partyActionAmt) || 0;
                                if (amt > 0) {
                                  if (partyAction.mode === 'pay') {
                                    onRecordKhataPayment(acc.id, amt);
                                  } else {
                                    onAddKhataCredit(
                                      acc.id,
                                      amt,
                                      partyActionNote.trim() || 'Additional credit entry',
                                    );
                                  }
                                  setPartyAction(null);
                                }
                              }}
                              className="flex-1 h-9 rounded-lg bg-[#0F5132] px-2.5 text-xs font-bold text-white hover:bg-[#0a3b24] cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setPartyAction(null)}
                              className="h-9 rounded-lg border border-slate-300 bg-white px-2 text-xs font-bold text-slate-600 cursor-pointer"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Expandable Running Transaction History */}
                      {isExpanded && (
                        <div className="mt-3 rounded-lg border border-slate-200 bg-white p-2.5">
                          <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                            Party Transaction History ({acc.transactions.length})
                          </p>
                          <div className="mt-1.5 space-y-1.5">
                            {acc.transactions.map((tx) => (
                              <div
                                key={tx.id}
                                className="flex items-center justify-between text-[11px] border-b border-slate-100 pb-1 last:border-0 last:pb-0"
                              >
                                <span className="text-slate-600">
                                  {new Date(tx.date).toLocaleDateString('en-IN')} · {tx.note}
                                </span>
                                <span
                                  className={`font-bold ${
                                    tx.type === 'payment_settled'
                                      ? 'text-[#0F5132]'
                                      : 'text-amber-800'
                                  }`}
                                >
                                  {tx.type === 'payment_settled' ? '-Paid ' : '+Credit '}₹
                                  {tx.amount.toLocaleString('en-IN')}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 3: RATE BOOK & LIVE STOCK INVENTORY ================= */}
      {activeTab === 'ratebook' && (
        <div className="mt-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/50 px-3.5 py-2.5">
            <p className="text-xs font-semibold text-slate-700">
              Broadcast today&apos;s shop/farm Rate Book &amp; available stock to buyers in one click:
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  openWhatsAppShare(
                    buildRateCardBroadcastText({
                      language,
                      businessName: account.businessName,
                      location: account.location || defaultLocationName,
                      rateBook,
                    }),
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg bg-[#0F5132] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#0a3b24] cursor-pointer"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                Broadcast on WhatsApp
              </button>
              <button
                type="button"
                onClick={() => {
                  void copyShareText(
                    buildRateCardBroadcastText({
                      language,
                      businessName: account.businessName,
                      location: account.location || defaultLocationName,
                      rateBook,
                    }),
                  );
                  setCopiedRates(true);
                  window.setTimeout(() => setCopiedRates(false), 2000);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {copiedRates ? <Check className="h-3.5 w-3.5 text-[#0F5132]" /> : <ClipboardCopy className="h-3.5 w-3.5" />}
                {copiedRates ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {rateBook.map((item) => {
              const isEditing = editingRateId === item.id;
              const margin = item.sellRate - item.buyRate;
              const marginPct = item.buyRate > 0 ? Math.round((margin / item.buyRate) * 100) : 0;
              const apmcModal = findApmcModalPerUnit(item.crop, item.unit);

              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">{item.crop}</h4>
                        <p className="text-[11px] text-slate-500">
                          Unit: {item.unit} · {item.marketNote}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            if (isEditing) {
                              setEditingRateId(null);
                            } else {
                              setEditingRateId(item.id);
                              setEditBuyStr(String(item.buyRate));
                              setEditSellStr(String(item.sellRate));
                              setEditStockStr(String(item.stockQty));
                            }
                          }}
                          className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1 text-[11px] font-bold text-[#0F5132] hover:bg-emerald-50 cursor-pointer"
                        >
                          {isEditing ? 'Cancel' : 'Mic Update'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteRateBookItem(item.id)}
                          aria-label="Delete rate book item"
                          className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {isEditing ? (
                      <div className="mt-3 space-y-2 border-t border-slate-200 pt-2.5">
                        <div className="grid grid-cols-3 gap-2">
                          <SmartInput
                            id={`rate-buy-${item.id}`}
                            label="Buy ₹"
                            value={editBuyStr}
                            onChange={setEditBuyStr}
                            language={language}
                            numericOnly
                            inputClassName="!h-9"
                          />
                          <SmartInput
                            id={`rate-sell-${item.id}`}
                            label="Sell ₹"
                            value={editSellStr}
                            onChange={setEditSellStr}
                            language={language}
                            numericOnly
                            inputClassName="!h-9"
                          />
                          <SmartInput
                            id={`rate-stock-${item.id}`}
                            label="Stock"
                            value={editStockStr}
                            onChange={setEditStockStr}
                            language={language}
                            numericOnly
                            inputClassName="!h-9"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateRateBookItem(
                              item.id,
                              Number(editBuyStr) || 0,
                              Number(editSellStr) || 0,
                              Math.max(0, Number(editStockStr) || 0),
                            );
                            setEditingRateId(null);
                          }}
                          className="w-full rounded-lg bg-[#0F5132] py-1.5 text-xs font-bold text-white hover:bg-[#0a3b24] cursor-pointer"
                        >
                          Save Rate &amp; Stock
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg border border-slate-200 bg-white p-2.5 text-center">
                          <div>
                            <p className="text-[10px] font-semibold uppercase text-slate-500">Buy</p>
                            <p className="text-sm font-bold text-slate-800">₹{item.buyRate}</p>
                          </div>
                          <div className="border-x border-slate-100">
                            <p className="text-[10px] font-semibold uppercase text-[#0F5132]">Sell</p>
                            <p className="text-sm font-extrabold text-[#0F5132]">₹{item.sellRate}</p>
                          </div>
                          <div>
                            <p className="text-[10px] font-semibold uppercase text-slate-500">Margin</p>
                            <p className="text-xs font-bold text-teal-700">
                              +₹{margin} ({marginPct}%)
                            </p>
                          </div>
                        </div>

                        {apmcModal !== null && (
                          <p className="mt-2 text-[11px] font-semibold text-slate-600">
                            Live APMC Modal Benchmark:{' '}
                            <strong className="text-[#0F5132]">
                              ₹{apmcModal}/{item.unit}
                            </strong>
                          </p>
                        )}
                      </>
                    )}
                  </div>

                  {/* Live Stock Inventory +/- Controls */}
                  <div className="mt-3 flex items-center justify-between rounded-lg border border-emerald-200/80 bg-white px-3 py-2">
                    <span className="text-xs font-bold text-slate-700">
                      Live Stock:{' '}
                      <strong className="text-[#0F5132]">
                        {item.stockQty} {item.unit}
                      </strong>
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onAdjustStock(item.id, -5)}
                        aria-label="Decrease stock by 5"
                        className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-700 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onAdjustStock(item.id, 5)}
                        aria-label="Increase stock by 5"
                        className="flex h-7 w-7 items-center justify-center rounded-md border border-emerald-200 bg-emerald-50 text-[#0F5132] hover:bg-[#0F5132] hover:text-white cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <form
            onSubmit={handleAddRateSubmit}
            className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-6 sm:items-end"
          >
            <div className="sm:col-span-2">
              <SmartInput
                id="new-rate-crop"
                label="Add Crop to Rate Book & Stock"
                value={newCropName}
                onChange={setNewCropName}
                language={language}
                placeholder="e.g. Coriander, Ginger, Coconut..."
              />
            </div>
            <SmartInput
              id="new-rate-buy"
              label="Buy (₹)"
              value={newBuyStr}
              onChange={setNewBuyStr}
              language={language}
              numericOnly
              placeholder="30"
            />
            <SmartInput
              id="new-rate-sell"
              label="Sell (₹)"
              value={newSellStr}
              onChange={setNewSellStr}
              language={language}
              numericOnly
              placeholder="44"
            />
            <SmartInput
              id="new-rate-stock"
              label="Stock Qty"
              value={newStockStr}
              onChange={setNewStockStr}
              language={language}
              numericOnly
              placeholder="50"
            />
            <div className="flex gap-1.5">
              <select
                aria-label="Stock Unit"
                value={newUnit}
                onChange={(e) => setNewUnit(e.target.value as RateBookItem['unit'])}
                className="h-11 rounded-xl border border-slate-300 bg-white px-2 text-xs font-bold text-slate-800 cursor-pointer"
              >
                <option value="Kg">Kg</option>
                <option value="Crate (25kg)">Crate</option>
                <option value="Quintal">Qtl</option>
                <option value="Bag">Bag</option>
              </select>
              <button
                type="submit"
                className="flex-1 h-11 rounded-xl bg-[#0F5132] px-3 text-xs font-bold text-white hover:bg-[#0a3b24] cursor-pointer"
              >
                Add
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================= TAB 4: CROP & SHOP ACTIVITY DIARY ================= */}
      {activeTab === 'diary' && (
        <div className="mt-5 grid gap-5 lg:grid-cols-12">
          <form
            onSubmit={handleAddActivitySubmit}
            className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 lg:col-span-5"
          >
            <h3 className="text-sm font-bold text-slate-900">
              Voice-Logged Field &amp; Shop Activity
            </h3>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Activity Type
              </label>
              <div className="flex flex-wrap gap-1.5">
                {ACTIVITY_TYPES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setActivityType(t)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer ${
                      activityType === t
                        ? 'border-[#0F5132] bg-[#0F5132] text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-[#0F5132]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <SmartInput
              id="diary-crop-plot"
              label="Crop / Plot / Shop Section"
              value={activityCropPlot}
              onChange={setActivityCropPlot}
              language={language}
              placeholder="Tomato Plot A, Onion Godown, Shop Counter..."
            />

            <SmartInput
              id="diary-cost"
              label="Activity Cost (₹ — Optional)"
              value={activityCostStr}
              onChange={setActivityCostStr}
              language={language}
              numericOnly
              placeholder="450"
            />

            <SmartInput
              id="diary-notes"
              label="Voice Notes / Dosage / Observations"
              value={activityNotes}
              onChange={setActivityNotes}
              language={language}
              multiline
              rows={2}
              placeholder="Sprayed Neem Oil 1500 PPM at 3 ml/L in calm morning breeze..."
            />

            <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-[11px] font-semibold text-[#0F5132]">
              <span className="inline-flex items-center gap-1.5">
                <CloudSun className="h-3.5 w-3.5" />
                Auto-tags: {weather.locationName} ({weather.temperatureC}°C · {weather.advisory.badgeLabel})
              </span>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={activityLogToGalla}
                onChange={(e) => setActivityLogToGalla(e.target.checked)}
                className="rounded border-slate-300 accent-[#0F5132]"
              />
              Also post activity cost to Galla Expenses
            </label>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0F5132] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0a3b24] cursor-pointer"
            >
              <PlusCircle className="h-4 w-4" />
              Save to Activity Diary
            </button>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 lg:col-span-7">
            <h3 className="text-sm font-bold text-slate-900">
              Weather-Tagged Activity Journal ({activityDiary.length})
            </h3>
            <div className="mt-3 max-h-[370px] space-y-2.5 overflow-y-auto pr-1">
              {activityDiary.map((act) => (
                <div
                  key={act.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded bg-[#0F5132] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                          {act.activityType}
                        </span>
                        <span className="text-sm font-bold text-slate-900">{act.cropOrPlot}</span>
                        {act.cost > 0 && (
                          <span className="rounded bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-rose-700">
                            ₹{act.cost.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-700">{act.notes}</p>
                      <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#0F5132]">
                        <CloudSun className="h-3 w-3" />
                        {act.locationName} · {act.weatherTag} ·{' '}
                        {new Date(act.createdAt).toLocaleString('en-IN')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteActivityEntry(act.id)}
                      aria-label="Delete activity"
                      className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 5: DAY-END CLOSING & BACKUP ================= */}
      {activeTab === 'closing' && (
        <div className="mt-5 space-y-5">
          <div className="rounded-2xl border-2 border-[#0F5132]/25 bg-emerald-50/40 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-200/70 pb-3.5">
              <div>
                <h3 className="text-base font-extrabold text-[#0F5132]">
                  BS Diary Day-End Closing Summary
                </h3>
                <p className="text-xs text-slate-600">
                  {new Date().toLocaleDateString('en-IN', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}{' '}
                  · {defaultLocationName}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSpeak(dayEndSpeechId, dayEndSpeechText)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
                    speakingId === dayEndSpeechId
                      ? 'bg-red-600 text-white'
                      : 'bg-[#0F5132] text-white hover:bg-[#0a3b24]'
                  }`}
                >
                  {speakingId === dayEndSpeechId ? (
                    <>
                      <Square className="h-3.5 w-3.5 fill-current" />
                      Stop
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-3.5 w-3.5" />
                      Speak Day-End Summary
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowClosingModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#0F5132] bg-white px-3.5 py-2 text-xs font-bold text-[#0F5132] hover:bg-emerald-50 cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print Closing Report
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <div className="rounded-xl border border-emerald-200 bg-white p-3.5">
                <p className="text-[11px] font-bold uppercase text-slate-500">Total Inflow</p>
                <p className="mt-1 text-xl font-extrabold text-[#0F5132]">
                  +₹{gallaStats.cashIn.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="rounded-xl border border-rose-200 bg-white p-3.5">
                <p className="text-[11px] font-bold uppercase text-slate-500">Total Outflow</p>
                <p className="mt-1 text-xl font-extrabold text-rose-700">
                  -₹{gallaStats.totalOutflow.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                <p className="text-[11px] font-bold uppercase text-slate-500">Net Daily P&amp;L</p>
                <p
                  className={`mt-1 text-xl font-extrabold ${
                    dayEndProfit >= 0 ? 'text-[#0F5132]' : 'text-rose-700'
                  }`}
                >
                  {dayEndProfit >= 0 ? '+' : '-'}₹{Math.abs(dayEndProfit).toLocaleString('en-IN')}
                </p>
              </div>
              <div className="rounded-xl border border-amber-200 bg-white p-3.5">
                <p className="text-[11px] font-bold uppercase text-slate-500">Net Khata Change</p>
                <p className="mt-1 text-xl font-extrabold text-amber-800">
                  ₹{khataStats.netKhata.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                <p className="text-[11px] font-bold uppercase text-slate-500">Patti Slips Logged</p>
                <p className="mt-1 text-xl font-extrabold text-slate-900">{pattiCount}</p>
              </div>
            </div>

            {/* Export CSV + Full JSON Backup & Restore Controls */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-emerald-200/70 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onExportCSV}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-[#0F5132] hover:text-[#0F5132] cursor-pointer"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" />
                  Export Ledger CSV
                </button>
                <button
                  type="button"
                  onClick={onExportJSON}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-[#0F5132] hover:text-[#0F5132] cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  Full JSON Backup
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Restore JSON Backup
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>

              {restoreFeedback && (
                <span className="text-xs font-bold text-[#0F5132]">{restoreFeedback}</span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Party Khata Statement Copy/Print Modal */}
      {statementAccount && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Party Khata Statement"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-[#0F5132]">
                  BS Diary — Khata Statement
                </h3>
                <p className="text-xs text-slate-500">
                  {statementAccount.partyName} ({statementAccount.roleTag})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStatementAccount(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 print:hidden cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Village / Hub:</span>
                <span className="font-bold text-slate-900">{statementAccount.phoneOrVillage}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Phone:</span>
                <span className="font-bold text-slate-900">{statementAccount.phone}</span>
              </div>
              <div className="flex justify-between border-y border-dashed border-slate-300 py-2 text-sm font-extrabold">
                <span>
                  {statementAccount.direction === 'get' ? 'Balance to Collect:' : 'Balance to Pay:'}
                </span>
                <span className="text-[#0F5132]">
                  ₹{statementAccount.balance.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="space-y-1.5 pt-1 max-h-48 overflow-y-auto">
                {statementAccount.transactions.map((tx) => (
                  <div key={tx.id} className="flex justify-between text-[11px]">
                    <span className="text-slate-600">
                      {new Date(tx.date).toLocaleDateString('en-IN')} · {tx.note}
                    </span>
                    <span className="font-bold text-slate-900">
                      {tx.type === 'payment_settled' ? '-' : '+'}₹{tx.amount.toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2 print:hidden">
              <button
                type="button"
                onClick={() => handleCopyStatement(statementAccount)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {copiedStatement ? <Check className="h-3.5 w-3.5 text-[#0F5132]" /> : <ClipboardCopy className="h-3.5 w-3.5" />}
                {copiedStatement ? 'Copied!' : 'Copy Statement'}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F5132] px-4 py-2 text-xs font-bold text-white hover:bg-[#0a3b24] cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                Print
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Printable Day-End Closing Report Modal */}
      {showClosingModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Printable Day-End Closing Report"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-[#0F5132]">
                  BS Diary — Day-End Closing Report
                </h3>
                <p className="text-xs text-slate-500">
                  {defaultLocationName} · {new Date().toLocaleString('en-IN')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowClosingModal(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 print:hidden cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-600">Opening Cash:</span>
                <span className="font-bold">₹{openingCash.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-[#0F5132]">
                <span>Total Inflow (Sales / Collections):</span>
                <span className="font-bold">+₹{gallaStats.cashIn.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-rose-700">
                <span>Total Outflow &amp; Expenses:</span>
                <span className="font-bold">-₹{gallaStats.totalOutflow.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between border-y border-slate-300 py-2 text-sm font-extrabold text-[#0F5132]">
                <span>Net Closing Cash in Galla:</span>
                <span>₹{gallaStats.netClosingCash.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Party Khata Receivable (Jama):</span>
                <span className="font-bold text-[#0F5132]">₹{khataStats.toGet.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Party Khata Payable (Udhaar):</span>
                <span className="font-bold text-rose-700">₹{khataStats.toGive.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Mandi Patti Slips / Diary Logs:</span>
                <span className="font-bold">
                  {pattiCount} Pattis · {activityDiary.length} Activities
                </span>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2 print:hidden">
              <button
                type="button"
                onClick={onExportJSON}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-bold text-slate-700 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                JSON Backup
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F5132] px-4 py-2 text-xs font-bold text-white hover:bg-[#0a3b24] cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Report
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
