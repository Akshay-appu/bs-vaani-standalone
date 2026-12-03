export type LanguageCode =
  | 'kn-IN'
  | 'kanglish'
  | 'ta-IN'
  | 'te-IN'
  | 'ml-IN'
  | 'en-IN'
  | 'hi-IN';

export type UserRole = 'farmer' | 'retail' | 'wholesaler';

export type VoiceSpeed = 0.75 | 1.0 | 1.25;

export type MarketTierFilter = 'ALL' | 'APMC' | 'Mandi' | 'Wholesale' | 'Retail';

export type BottomNavTab = 'vaani' | 'markets' | 'ledger' | 'bill_qr' | 'harvest';

export type LayoutMode = 'full_page' | 'app_tabs';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  shortLabel: string;
  regionHint: string;
  speechLang: string;
  ttsLang: string;
  scriptHint: string;
}

export interface LocationInfo {
  name: string;
  district: string;
  state: string;
  latitude: number;
  longitude: number;
  source: 'gps' | 'search' | 'default' | 'simulated';
}

export type SprayStatus = 'safe' | 'caution' | 'avoid';

export interface SprayAdvisory {
  status: SprayStatus;
  badgeLabel: string;
  reason: string;
  recommendation: string;
}

export interface WeatherData {
  locationName: string;
  district: string;
  state: string;
  latitude: number;
  longitude: number;
  temperatureC: number;
  humidityPct: number;
  windSpeedKmh: number;
  rainProbPct: number;
  weatherCode: number;
  conditionLabel: string;
  fetchedAt: string;
  isOfflineCached: boolean;
  advisory: SprayAdvisory;
}

export interface MarketEntry {
  id: string;
  crop: string;
  variety: string;
  marketName: string;
  district: string;
  state: string;
  marketType: 'APMC' | 'Mandi' | 'Wholesale' | 'Retail';
  minQuintal: number;
  modalQuintal: number;
  maxQuintal: number;
  wholesaleCrate25Kg: number;
  commissionPct: number;
  hamaliPerQuintal: number;
  retailPerKg: number;
  distanceKm: number;
  arrivalTonnes: number;
  trend: 'up' | 'down' | 'stable';
  trendPct: number;
  trend7dPct: number;
  updatedAt: string;
}

export interface GovScheme {
  id: string;
  code: string;
  title: string;
  ministry: string;
  category:
    | 'Income Support'
    | 'Insurance'
    | 'Credit'
    | 'Market Access'
    | 'Soil & Input'
    | 'State Welfare';
  benefitAmount: string;
  eligibility: string;
  documents: string[];
  helpline: string;
  summaryByLang: Record<LanguageCode, string>;
}

export type RecordType = 'Sale' | 'Expense' | 'Note' | 'Galla' | 'Khata' | 'Patti' | 'Diary';

export interface SavedRecord {
  id: string;
  type: RecordType;
  cropOrItem: string;
  partyName?: string;
  quantity: number;
  unit: 'Kg' | 'Quintal' | 'Crate' | 'Bag' | 'Unit';
  rate: number;
  commissionPct: number;
  hamaliDeduction: number;
  weighingDeduction?: number;
  transportDeduction?: number;
  grossAmount: number;
  commissionAmount: number;
  netPayable: number;
  marketLocation: string;
  notes: string;
  createdAt: string;
}

export interface PattiDraft {
  buyerName?: string;
  sellerName?: string;
  cropOrItem: string;
  quantity: number;
  unit: SavedRecord['unit'];
  bagCount?: number;
  kgPerBag?: number;
  rate: number;
  commissionPct: number;
  hamaliDeduction: number;
  weighingDeduction?: number;
  transportDeduction?: number;
  marketLocation?: string;
}

export type GallaEntryKind = 'cash_in' | 'cash_out' | 'expense';

export type ExpenseCategory =
  | 'Seeds'
  | 'Fertilizer'
  | 'Labor'
  | 'Diesel'
  | 'Transport'
  | 'Crates/Packaging'
  | 'Shop Rent'
  | 'Other';

export interface GallaEntry {
  id: string;
  kind: GallaEntryKind;
  category?: ExpenseCategory;
  title: string;
  partyName?: string;
  amount: number;
  marketLocation: string;
  notes: string;
  createdAt: string;
}

export type KhataDirection = 'get' | 'give';

export interface KhataTransaction {
  id: string;
  type: 'credit_added' | 'payment_settled';
  amount: number;
  note: string;
  date: string;
}

export interface KhataAccount {
  id: string;
  partyName: string;
  roleTag: 'Farmer' | 'Buyer' | 'Retailer' | 'Mandi Agent';
  phone: string;
  phoneOrVillage: string;
  direction: KhataDirection;
  balance: number;
  lastNote: string;
  transactions: KhataTransaction[];
  updatedAt: string;
}

export interface RateBookItem {
  id: string;
  crop: string;
  unit: 'Kg' | 'Crate (25kg)' | 'Quintal' | 'Bag';
  buyRate: number;
  sellRate: number;
  stockQty: number;
  marketNote: string;
  updatedAt: string;
}

export type DiaryActivityType =
  | 'Sowing'
  | 'Spraying'
  | 'Irrigation'
  | 'Harvest'
  | 'Dispatch'
  | 'Shop Note';

export interface ActivityDiaryEntry {
  id: string;
  activityType: DiaryActivityType;
  cropOrPlot: string;
  cost: number;
  notes: string;
  locationName: string;
  weatherTag: string;
  createdAt: string;
}

export type PendingDraftTarget =
  | 'galla_in'
  | 'galla_expense'
  | 'khata_get'
  | 'khata_give'
  | 'diary_activity';

export interface PendingFinanceDraft {
  id: string;
  target: PendingDraftTarget;
  title: string;
  partyName: string;
  cropOrItem: string;
  category?: ExpenseCategory;
  activityType?: DiaryActivityType;
  quantity: number;
  unit: SavedRecord['unit'];
  rate: number;
  amount: number;
  marketLocation: string;
  notes: string;
  status: 'pending' | 'confirmed' | 'discarded';
}

export type AssistantIntent =
  | 'weather_spray'
  | 'market_price'
  | 'gov_scheme'
  | 'patti_calc'
  | 'record_draft'
  | 'ledger_query'
  | 'pulse_query'
  | 'stock_query'
  | 'voice_command'
  | 'crop_advisor'
  | 'agri_advisory';

export type LedgerSubTab = 'galla' | 'khata' | 'ratebook' | 'diary' | 'closing';

export interface VoiceCommandAction {
  navigateTab?: BottomNavTab;
  ledgerSubTab?: LedgerSubTab;
  openAccountModal?: boolean;
  switchLanguage?: LanguageCode;
  scrollToElementId?: string;
}

export interface AssistantMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  intent?: AssistantIntent;
  engine?: 'offline-router' | 'gemini-ai';
  timestamp: string;
  actionSummary?: string;
  draft?: PendingFinanceDraft;
}

export interface VaaniSessionMemory {
  lastCrop: string | null;
  lastMarket: string | null;
  lastState: string | null;
  lastIntent: AssistantIntent | null;
}

// ===== Account Profile & PhonePe / UPI QR Billing =====
export type QrBillingMode = 'dynamic_upi' | 'uploaded_qr';

export interface AccountProfile {
  ownerName: string;
  businessName: string;
  role: UserRole;
  phone: string;
  location: string;
  gstin: string;
  upiId: string;
  upiPayeeName: string;
  phonePeQrDataUrl: string;
  qrMode: QrBillingMode;
  defaultAlertLeadHours: number;
}

export type BillType = 'Retail Bill' | 'Farm Direct Sale' | 'Wholesale Invoice';

export type BillPaymentStatus = 'Pending' | 'Paid via UPI' | 'Cash Paid' | 'Khata Credit';

export interface BillLineItem {
  id: string;
  item: string;
  quantity: number;
  unit: 'Kg' | 'Crate' | 'Quintal' | 'Bag' | 'Piece';
  rate: number;
}

export interface GeneratedBill {
  id: string;
  billNo: string;
  billType: BillType;
  customerName: string;
  customerPhone: string;
  items: BillLineItem[];
  subtotal: number;
  discount: number;
  transport: number;
  gstPct: number;
  gstAmount: number;
  grandTotal: number;
  upiUri: string;
  qrModeUsed: QrBillingMode;
  paymentStatus: BillPaymentStatus;
  paidAt?: string;
  createdAt: string;
}

// ===== Farmer Harvest Time Notification Scheduler =====
export type HarvestCadence =
  | 'exact_time'
  | 'one_day_before'
  | 'three_days_before';

export interface HarvestReminder {
  id: string;
  crop: string;
  maturityDays: number;
  plotName: string;
  areaAcres: number;
  location: string;
  sowingDate: string;
  harvestDate: string;
  notifyTime: string; // HH:mm
  cadence: HarvestCadence;
  channelBrowserPush: boolean;
  channelVoiceAlert: boolean;
  channelInAppBell: boolean;
  status: 'scheduled' | 'notified' | 'completed';
  lastNotifiedAt?: string;
  createdAt: string;
}

export interface InAppAlert {
  id: string;
  reminderId?: string;
  title: string;
  message: string;
  crop?: string;
  createdAt: string;
  read: boolean;
}

export interface PersistedLedgerPayload {
  openingCash: number;
  gallaEntries: GallaEntry[];
  khataAccounts: KhataAccount[];
  rateBook: RateBookItem[];
  activityDiary: ActivityDiaryEntry[];
  records: SavedRecord[];
}

export interface BackendStatePayload {
  account: AccountProfile;
  bills: GeneratedBill[];
  harvestReminders: HarvestReminder[];
  ledger: PersistedLedgerPayload | null;
  updatedAt: string;
}

export interface BsDiaryBackupPayload extends PersistedLedgerPayload {
  version: number;
  exportedAt: string;
  account?: AccountProfile;
  bills?: GeneratedBill[];
  harvestReminders?: HarvestReminder[];
}
