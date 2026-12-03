import type {
  AccountProfile,
  BillLineItem,
  HarvestReminder,
  KhataAccount,
  LanguageCode,
  MarketEntry,
  RateBookItem,
} from '../types/vaani';
import { CROP_MATURITY_PRESETS } from './harvestNotifications';

function sanitizeIndianPhone(phone?: string): string {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  if (digits.length >= 11 && digits.length <= 13) return digits;
  return '';
}

export function openWhatsAppShare(text: string, phone?: string): void {
  const cleanPhone = sanitizeIndianPhone(phone);
  const encoded = encodeURIComponent(text);
  const url = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

export async function copyShareText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // ignore clipboard failure
  }
  return false;
}

const GREETING_BY_LANG: Record<LanguageCode, string> = {
  'en-IN': 'Namaskara',
  'kn-IN': 'ನಮಸ್ಕಾರ',
  kanglish: 'Namaskara',
  'ta-IN': 'வணக்கம்',
  'te-IN': 'నమస్కారం',
  'ml-IN': 'നമസ്കാരം',
  'hi-IN': 'नमस्कार',
};

export function buildBillWhatsAppText(params: {
  language: LanguageCode;
  account: AccountProfile;
  billNo: string;
  customerName: string;
  items: BillLineItem[];
  grandTotal: number;
  upiUri: string;
}): string {
  const { language, account, billNo, customerName, items, grandTotal } = params;
  const greeting = GREETING_BY_LANG[language];
  const lines = items
    .filter((i) => i.item.trim())
    .map(
      (i) =>
        `- ${i.item}: ${i.quantity} ${i.unit} x Rs.${i.rate} = Rs.${(i.quantity * i.rate).toLocaleString('en-IN')}`,
    );

  const headerNote =
    language === 'kn-IN'
      ? `ಬಿಲ್ ಸಂಖ್ಯೆ ${billNo} (${account.businessName})`
      : language === 'ta-IN'
        ? `பில் எண் ${billNo} (${account.businessName})`
        : language === 'te-IN'
          ? `బిల్ నం. ${billNo} (${account.businessName})`
          : language === 'ml-IN'
            ? `ബിൽ നമ്പർ ${billNo} (${account.businessName})`
            : language === 'hi-IN'
              ? `बिल संख्या ${billNo} (${account.businessName})`
              : `Bill ${billNo} — ${account.businessName}`;

  const totalLine =
    language === 'kn-IN'
      ? `ಒಟ್ಟು ಪಾವತಿ ಮೊತ್ತ: Rs.${grandTotal.toLocaleString('en-IN')}`
      : language === 'ta-IN'
        ? `மொத்த தொகை: Rs.${grandTotal.toLocaleString('en-IN')}`
        : language === 'te-IN'
          ? `మొత్తం చెల్లింపు: Rs.${grandTotal.toLocaleString('en-IN')}`
          : language === 'ml-IN'
            ? `ആകെ തുക: Rs.${grandTotal.toLocaleString('en-IN')}`
            : language === 'hi-IN'
              ? `कुल देय राशि: Rs.${grandTotal.toLocaleString('en-IN')}`
              : `Grand Total: Rs.${grandTotal.toLocaleString('en-IN')}`;

  return [
    `${greeting} ${customerName || ''},`.trim(),
    headerNote,
    ...lines,
    totalLine,
    `PhonePe / UPI ID: ${account.upiId} (${account.upiPayeeName})`,
    `Location: ${account.location}`,
    `Sent via BS Vaani`,
  ].join('\n');
}

export function buildPattiWhatsAppText(params: {
  language: LanguageCode;
  sellerName: string;
  buyerName: string;
  cropOrItem: string;
  quantity: number;
  unit: string;
  rate: number;
  grossAmount: number;
  totalDeductions: number;
  netPayable: number;
  marketLocation: string;
  upiId: string;
}): string {
  const greeting = GREETING_BY_LANG[params.language];
  return [
    `${greeting}, BS Vaani Mandi Patti Slip`,
    `Market: ${params.marketLocation}`,
    `Seller: ${params.sellerName} | Buyer: ${params.buyerName}`,
    `Produce: ${params.cropOrItem} (${params.quantity} ${params.unit} x Rs.${params.rate})`,
    `Gross: Rs.${params.grossAmount.toLocaleString('en-IN')} | Deductions: -Rs.${params.totalDeductions.toLocaleString('en-IN')}`,
    `Net Payable: Rs.${params.netPayable.toLocaleString('en-IN')}`,
    `UPI Settlement ID: ${params.upiId}`,
  ].join('\n');
}

export function buildKhataReminderWhatsAppText(params: {
  language: LanguageCode;
  account: AccountProfile;
  party: KhataAccount;
}): string {
  const { language, account, party } = params;
  const amt = party.balance.toLocaleString('en-IN');

  switch (language) {
    case 'kn-IN':
      return `ನಮಸ್ಕಾರ ${party.partyName} ಅವರೇ,\n${account.businessName} ಖಾತಾ ನೆನಪು: ಬಾಕಿ ಮೊತ್ತ Rs.${amt} (${party.lastNote}).\nದಯವಿಟ್ಟು PhonePe/UPI ಮೂಲಕ ಪಾವತಿಸಿ: ${account.upiId}`;
    case 'ta-IN':
      return `வணக்கம் ${party.partyName},\n${account.businessName} காதா நினைவூட்டல்: நிலுவை தொகை Rs.${amt} (${party.lastNote}).\nUPI ID: ${account.upiId}`;
    case 'te-IN':
      return `నమస్కారం ${party.partyName} గారు,\n${account.businessName} ఖాతా రిమైండర్: బాకీ మొత్తం Rs.${amt} (${party.lastNote}).\nUPI ID: ${account.upiId}`;
    case 'ml-IN':
      return `നമസ്കാരം ${party.partyName},\n${account.businessName} ഖാത ഓർമ്മപ്പെടുത്തൽ: ബാക്കി തുക Rs.${amt} (${party.lastNote}).\nUPI ID: ${account.upiId}`;
    case 'hi-IN':
      return `नमस्कार ${party.partyName} जी,\n${account.businessName} खाता रिमाइंडर: बकाया राशि Rs.${amt} (${party.lastNote})।\nUPI ID: ${account.upiId}`;
    case 'kanglish':
      return `Namaskara ${party.partyName},\n${account.businessName} Khata reminder: Pending balance Rs.${amt} (${party.lastNote}).\nDayavittu UPI moolaka settle madi: ${account.upiId}`;
    default:
      return `Namaskara ${party.partyName},\nPolite Khata reminder from ${account.businessName}: Pending balance is Rs.${amt} (${party.lastNote}).\nPay conveniently via PhonePe/UPI: ${account.upiId}`;
  }
}

export function buildRateCardBroadcastText(params: {
  language: LanguageCode;
  businessName: string;
  location: string;
  rateBook?: RateBookItem[];
  marketEntries?: MarketEntry[];
}): string {
  const greeting = GREETING_BY_LANG[params.language];
  const dateLabel = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });

  if (params.rateBook && params.rateBook.length > 0) {
    const lines = params.rateBook.map(
      (r) => `- ${r.crop}: Rs.${r.sellRate}/${r.unit} (Stock: ${r.stockQty} ${r.unit})`,
    );
    return [
      `${greeting}! Today's Fresh Rate Card (${dateLabel})`,
      `${params.businessName} — ${params.location}`,
      ...lines,
      `Reply to confirm your order / crate booking. — BS Vaani`,
    ].join('\n');
  }

  const topMarkets = (params.marketEntries ?? []).slice(0, 6);
  const lines = topMarkets.map(
    (m) =>
      `- ${m.crop} (${m.marketName}): APMC Rs.${m.modalQuintal}/qtl | Wholesale Rs.${m.wholesaleCrate25Kg}/crate | Retail Rs.${m.retailPerKg}/kg`,
  );

  return [
    `${greeting}! Live South India Market Rates (${dateLabel})`,
    ...lines,
    `Shared via BS Vaani Market Hub`,
  ].join('\n');
}

export function buildHarvestBroadcastWhatsAppText(params: {
  language: LanguageCode;
  reminder: HarvestReminder;
  ownerName: string;
}): string {
  const { language, reminder, ownerName } = params;
  const greeting = GREETING_BY_LANG[language];
  const preset = CROP_MATURITY_PRESETS.find(
    (p) => p.crop.toLowerCase() === reminder.crop.toLowerCase(),
  );
  const estQuintals = preset
    ? Math.round(preset.expectedYieldQuintalsPerAcre * reminder.areaAcres)
    : Math.round(50 * reminder.areaAcres);

  return [
    `${greeting}! Upcoming Fresh Harvest Alert`,
    `Farmer: ${ownerName}`,
    `Crop: ${reminder.crop} (${reminder.plotName} · ${reminder.areaAcres} Acres)`,
    `Expected Lot: ~${estQuintals} Quintals (~${estQuintals * 4} Crates)`,
    `Harvest Schedule: ${reminder.harvestDate} at ${reminder.notifyTime}`,
    `Location: ${reminder.location}`,
    `Buyers / Mandi agents please reply with your best bid & crate count.`,
  ].join('\n');
}
