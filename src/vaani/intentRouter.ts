import type {
  AssistantIntent,
  DiaryActivityType,
  ExpenseCategory,
  KhataAccount,
  LanguageCode,
  LocationInfo,
  PattiDraft,
  PendingFinanceDraft,
  RateBookItem,
  SavedRecord,
  UserRole,
  VaaniSessionMemory,
  VoiceCommandAction,
  WeatherData,
} from '../types/vaani';
import {
  buildCropHealthSpeech,
  buildGradeAdviceSpeech,
  computeGradePriceBands,
  CROP_SYMPTOMS,
  detectSymptomFromText,
  type CropSymptomId,
} from './cropAdvisor';
import { geocodeLocationName, matchKnownPlace } from './geolocation';
import { getLanguageOption } from './languages';
import { buildMarketSpeechSummary, computeMarketSummary, MARKET_DATA } from './marketData';
import { normalizeRegionalText } from './normalizer';
import { GOV_SCHEMES } from './schemesData';
import { buildWeatherSpeechText, fetchLiveWeather } from './weather';

export interface LedgerSnapshot {
  gallaBalance: number;
  gallaCashIn: number;
  gallaExpenses: number;
  khataToGet: number;
  khataToGive: number;
  khataAccounts: KhataAccount[];
  rateBook: RateBookItem[];
  pattiCount: number;
  pattiVolume: number;
  commissionEarned: number;
  pulseSummarySpeech: string;
}

export interface IntentRouterContext {
  language: LanguageCode;
  role: UserRole;
  activeLocation: LocationInfo;
  activeWeather: WeatherData | null;
  sessionMemory: VaaniSessionMemory;
  ledgerSnapshot: LedgerSnapshot;
}

export interface IntentRouterResult {
  intent: AssistantIntent;
  reply: string;
  replyLanguage?: LanguageCode;
  engine: 'offline-router' | 'gemini-ai';
  actionSummary?: string;
  updatedSessionMemory: VaaniSessionMemory;
  updatedLocation?: LocationInfo;
  updatedWeather?: WeatherData;
  marketCropFilter?: string;
  marketLocationFilter?: string;
  schemeSearchQuery?: string;
  pattiDraft?: PattiDraft;
  pendingDraft?: PendingFinanceDraft;
  voiceCommand?: VoiceCommandAction;
  cropAdvisorTarget?: { crop?: string; symptomId?: CropSymptomId };
}

function extractNumbers(query: string): number[] {
  const cleaned = query.replace(/,/g, '');
  const matches = cleaned.match(/\d+(\.\d+)?/g);
  if (!matches) return [];
  return matches.map((m) => Number(m)).filter((n) => !Number.isNaN(n));
}

function extractCommissionPct(query: string): number {
  const pctMatch = query.match(/(\d+(?:\.\d+)?)\s*(%|percent|pct|ಶೇಕಡಾ|प्रतिशत)/i);
  if (pctMatch) return Number(pctMatch[1]);
  return 5;
}

function extractUnit(query: string): SavedRecord['unit'] {
  const lower = query.toLowerCase();
  if (lower.includes('quintal') || lower.includes('ಕ್ವಿಂಟಾಲ್') || lower.includes('क्विंटल')) {
    return 'Quintal';
  }
  if (
    lower.includes('crate') ||
    lower.includes('ಕ್ರೇಟ್') ||
    lower.includes('क्रेट') ||
    lower.includes('கிரேட்') ||
    lower.includes('క్రేట్') ||
    lower.includes('ക്രേറ്റ്')
  ) {
    return 'Crate';
  }
  if (lower.includes('bag') || lower.includes('ಚೀಲ') || lower.includes('बोरी')) {
    return 'Bag';
  }
  if (lower.includes('kg') || lower.includes('kilo') || lower.includes('ಕೆಜಿ') || lower.includes('किलो')) {
    return 'Kg';
  }
  return 'Kg';
}

function extractPartyName(raw: string): string {
  const toMatch = raw.match(/\b(?:to|from)\s+([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)?)/);
  if (toMatch?.[1]) return toMatch[1].trim();

  const owesMatch = raw.match(/^([A-Za-z]+(?:\s+[A-Za-z]+)?)\s+(?:owes|baaki|khata|gave|paid)/i);
  if (
    owesMatch?.[1] &&
    !['log', 'add', 'save', 'spent', 'sold', 'how'].includes(owesMatch[1].toLowerCase())
  ) {
    return owesMatch[1].trim();
  }

  return '';
}

function detectExpenseCategory(text: string): ExpenseCategory {
  const lower = text.toLowerCase();
  if (lower.includes('seed') || lower.includes('ಬೀಜ')) return 'Seeds';
  if (
    lower.includes('fertilizer') ||
    lower.includes('gobbara') ||
    lower.includes('npk') ||
    lower.includes('urea') ||
    lower.includes('ಗೊಬ್ಬರ') ||
    lower.includes('உரம்') ||
    lower.includes('ఎరువు') ||
    lower.includes('വളം')
  ) {
    return 'Fertilizer';
  }
  if (lower.includes('labor') || lower.includes('labour') || lower.includes('wage')) return 'Labor';
  if (lower.includes('diesel') || lower.includes('petrol') || lower.includes('fuel')) return 'Diesel';
  if (lower.includes('transport') || lower.includes('tempo') || lower.includes('freight')) {
    return 'Transport';
  }
  if (lower.includes('crate') || lower.includes('bag') || lower.includes('pack')) {
    return 'Crates/Packaging';
  }
  if (lower.includes('rent')) return 'Shop Rent';
  return 'Other';
}

function detectDiaryActivity(text: string): DiaryActivityType | null {
  const lower = text.toLowerCase();
  if (lower.includes('sowed') || lower.includes('sowing') || lower.includes('planted')) return 'Sowing';
  if (lower.includes('sprayed') || lower.includes('neem oil') || lower.includes('fungicide') || lower.includes('pesticide')) {
    return 'Spraying';
  }
  if (lower.includes('irrigat') || lower.includes('watered') || lower.includes('drip')) return 'Irrigation';
  if (lower.includes('harvested') || lower.includes('picked')) return 'Harvest';
  if (lower.includes('dispatched') || lower.includes('loaded truck')) return 'Dispatch';
  if (lower.includes('diary') || lower.includes('journal') || lower.includes('plot ')) return 'Shop Note';
  return null;
}

function detectHandsFreeVoiceCommand(raw: string): {
  action: VoiceCommandAction;
  label: string;
  reply: string;
  replyLanguage?: LanguageCode;
} | null {
  const lower = raw.trim().toLowerCase();

  // Language switching commands
  const langTrigger =
    /\b(switch|change|set|speak|talk|language|bhasha|bhashe)\b/i.test(lower) ||
    /(ಭಾಷೆ|மொழி|భాష|ഭാഷ|भाषा)/.test(raw);
  if (langTrigger) {
    const langPairs: Array<{ code: LanguageCode; patterns: string[]; confirm: string }> = [
      {
        code: 'kn-IN',
        patterns: ['kannada', 'ಕನ್ನಡ'],
        confirm: 'ಕನ್ನಡ ಭಾಷೆಗೆ ಬದಲಾಯಿಸಲಾಗಿದೆ. ಈಗ ಕನ್ನಡದಲ್ಲಿ ಕೇಳಿ.',
      },
      {
        code: 'kanglish',
        patterns: ['kanglish'],
        confirm: 'Kanglish bilingual mode activate aagide. Iga kelu.',
      },
      {
        code: 'ta-IN',
        patterns: ['tamil', 'தமிழ்'],
        confirm: 'தமிழ் மொழிக்கு மாற்றப்பட்டது. இப்போது தமிழில் கேளுங்கள்.',
      },
      {
        code: 'te-IN',
        patterns: ['telugu', 'తెలుగు'],
        confirm: 'తెలుగు భాషకు మార్చబడింది. ఇప్పుడు తెలుగులో అడగండి.',
      },
      {
        code: 'ml-IN',
        patterns: ['malayalam', 'മലയാളം'],
        confirm: 'മലയാളത്തിലേക്ക് മാറ്റിയിരിക്കുന്നു. ഇപ്പോൾ മലയാളത്തിൽ ചോദിക്കൂ.',
      },
      {
        code: 'hi-IN',
        patterns: ['hindi', 'हिन्दी', 'हिंदी'],
        confirm: 'हिन्दी भाषा चालू हो गई है। अब हिन्दी में पूछें।',
      },
      {
        code: 'en-IN',
        patterns: ['english'],
        confirm: 'Switched to English India. Ready for your next command.',
      },
    ];
    for (const lp of langPairs) {
      if (lp.patterns.some((p) => lower.includes(p) || raw.includes(p))) {
        return {
          action: { switchLanguage: lp.code },
          label: `Switched language to ${getLanguageOption(lp.code).label}`,
          reply: lp.confirm,
          replyLanguage: lp.code,
        };
      }
    }
  }

  // Navigation commands ("Open ...", "Show ...", "Go to ...", regional verbs)
  const navTrigger =
    /\b(open|show|go to|navigate|take me to)\b/i.test(lower) ||
    /(ತೆರೆಯಿರಿ|ತೋರಿಸಿ|திற|காட்டு|తెరవండి|చూపించు|തുറക്കൂ|खोलें|दिखाएं)/.test(raw);

  if (!navTrigger) return null;

  if (lower.includes('account') || lower.includes('profile') || lower.includes('upi settings') || lower.includes('phonepe qr')) {
    return {
      action: { openAccountModal: true },
      label: 'Opened Account & PhonePe QR Settings',
      reply: 'Opening your Account Profile and PhonePe UPI QR settings now.',
    };
  }
  if (lower.includes('bill') || lower.includes('qr') || lower.includes('invoice') || raw.includes('ಬಿಲ್') || raw.includes('பில்')) {
    return {
      action: { navigateTab: 'bill_qr', scrollToElementId: 'bill-qr' },
      label: 'Opened Bill & UPI QR Generator',
      reply: 'Opening the Instant Bill and PhonePe UPI QR Generator.',
    };
  }
  if (lower.includes('khata') || raw.includes('ಖಾತಾ') || raw.includes('காதா') || raw.includes('ఖాతా') || raw.includes('खाता')) {
    return {
      action: { navigateTab: 'ledger', ledgerSubTab: 'khata', scrollToElementId: 'mini-ledger' },
      label: 'Opened Party Khata Ledger',
      reply: 'Opening your Party Khata credit and payment ledger.',
    };
  }
  if (lower.includes('galla') || lower.includes('cashbook') || raw.includes('ಗಲ್ಲಾ')) {
    return {
      action: { navigateTab: 'ledger', ledgerSubTab: 'galla', scrollToElementId: 'mini-ledger' },
      label: 'Opened Galla Cashbook',
      reply: 'Opening your Galla daily cashbook.',
    };
  }
  if (lower.includes('rate book') || lower.includes('stock')) {
    return {
      action: { navigateTab: 'ledger', ledgerSubTab: 'ratebook', scrollToElementId: 'mini-ledger' },
      label: 'Opened Rate Book & Live Stock',
      reply: 'Opening your Rate Book and Live Stock inventory.',
    };
  }
  if (lower.includes('closing') || lower.includes('backup')) {
    return {
      action: { navigateTab: 'ledger', ledgerSubTab: 'closing', scrollToElementId: 'mini-ledger' },
      label: 'Opened Day-End Closing & Backup',
      reply: 'Opening Day-End Closing and JSON Backup controls.',
    };
  }
  if (lower.includes('ledger') || lower.includes('diary')) {
    return {
      action: { navigateTab: 'ledger', scrollToElementId: 'mini-ledger' },
      label: 'Opened BS Diary Ledger',
      reply: 'Opening your BS Diary 5-tab ledger.',
    };
  }
  if (lower.includes('market') || lower.includes('apmc') || lower.includes('mandi') || raw.includes('ಮಾರುಕಟ್ಟೆ') || raw.includes('சந்தை')) {
    return {
      action: { navigateTab: 'markets', scrollToElementId: 'market-hub' },
      label: 'Opened South India Markets Hub',
      reply: 'Showing South India APMC, Mandi, Wholesale, and Retail markets.',
    };
  }
  if (lower.includes('harvest') || lower.includes('alert') || lower.includes('reminder') || raw.includes('ಕೊಯ್ಲು') || raw.includes('அறுவடை')) {
    return {
      action: { navigateTab: 'harvest', scrollToElementId: 'harvest-scheduler' },
      label: 'Opened Harvest Scheduler & Alerts',
      reply: 'Opening the Farmer Harvest Time Notification Scheduler.',
    };
  }
  if (lower.includes('crop advisor') || lower.includes('grade') || lower.includes('health')) {
    return {
      action: { navigateTab: 'harvest', scrollToElementId: 'crop-advisor' },
      label: 'Opened Crop Health & Grade A/B/C Advisor',
      reply: 'Opening the Crop Health and Grade A, B, C Fair-Price Advisor.',
    };
  }
  if (lower.includes('scheme') || lower.includes('pm-kisan') || raw.includes('ಯೋಜನೆ')) {
    return {
      action: { navigateTab: 'harvest', scrollToElementId: 'gov-schemes' },
      label: 'Opened Government Schemes',
      reply: 'Showing Government Farmer Welfare Schemes.',
    };
  }

  return null;
}

function buildOfflineAgriKnowledge(lang: LanguageCode): string {
  if (lang === 'kn-IN') {
    return 'BS ವಾಣಿ ಸಹಾಯ: "Open Bill / QR", "Open Khata", "Show Markets", "Tomato leaf curl", "Grade A tomato price" ಅಥವಾ "Ramesh khata" ಎಂದು ಕೇಳಿ.';
  }
  if (lang === 'ta-IN') {
    return 'BS வாணி உதவி: "Open Bill / QR", "Open Khata", "Show Markets", "Tomato leaf curl", அல்லது "Grade A tomato price" எனக் கேளுங்கள்.';
  }
  return 'BS Vaani Offline Multilingual Engine: Try hands-free commands ("Open Bill / QR", "Open Khata", "Show Markets", "Switch to Kannada"), ask "Tomato leaf curl" or "Grade A tomato price", or dictate a sale/expense draft.';
}

async function queryGeminiFallback(
  query: string,
  lang: LanguageCode,
  role: UserRole,
): Promise<string | null> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
  if (!apiKey || !apiKey.trim()) return null;

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey.trim())}`;
    const prompt = [
      'You are BS Vaani, a concise, practical South Indian agricultural voice assistant.',
      `Active user role: ${role}.`,
      `Respond clearly in language code "${lang}" (if kanglish, reply in natural English + Kannada mix in Latin script).`,
      'Keep the answer under 3 short sentences suitable for text-to-speech playback. Do not use emojis or markdown.',
      `User question: ${query}`,
    ].join('\n');

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    });

    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return text ? text.replace(/[*#_`]/g, '') : null;
  } catch {
    return null;
  }
}

export async function routeVaaniIntent(
  rawQuery: string,
  context: IntentRouterContext,
): Promise<IntentRouterResult> {
  const norm = normalizeRegionalText(rawQuery);
  const lower = norm.cleaned.toLowerCase();
  const detectedPlace = matchKnownPlace(norm.cleaned);
  const detectedCrop = norm.detectedCrop;
  const nums = extractNumbers(norm.cleaned);
  const { sessionMemory, ledgerSnapshot } = context;

  // 0. Hands-Free Voice Navigation & Language Switch Commands
  const voiceCmd = detectHandsFreeVoiceCommand(rawQuery);
  if (voiceCmd) {
    return {
      intent: 'voice_command',
      reply: voiceCmd.reply,
      replyLanguage: voiceCmd.replyLanguage,
      engine: 'offline-router',
      actionSummary: voiceCmd.label,
      voiceCommand: voiceCmd.action,
      updatedSessionMemory: { ...sessionMemory, lastIntent: 'voice_command' },
    };
  }

  // 1. Voice Crop Health Quick-Check & Grade A/B/C Fair-Price Queries
  const detectedSymptomId: CropSymptomId | null = detectSymptomFromText(rawQuery);
  const isGradeQuery = /\bgrade\s*[abc]?\b|fair\s*price\s*band/i.test(lower);

  if (detectedSymptomId || isGradeQuery) {
    const targetCrop = detectedCrop ?? sessionMemory.lastCrop ?? 'Tomato';
    if (detectedSymptomId) {
      const sym = CROP_SYMPTOMS.find((s) => s.id === detectedSymptomId) ?? CROP_SYMPTOMS[0];
      const weatherForSpray =
        context.activeWeather ?? (await fetchLiveWeather(context.activeLocation));
      const reply = buildCropHealthSpeech(targetCrop, sym, weatherForSpray, context.language);
      return {
        intent: 'crop_advisor',
        reply,
        engine: 'offline-router',
        actionSummary: `Crop Health: ${targetCrop} — ${sym.label} (${weatherForSpray.advisory.badgeLabel})`,
        cropAdvisorTarget: { crop: targetCrop, symptomId: sym.id },
        voiceCommand: { scrollToElementId: 'crop-advisor' },
        updatedSessionMemory: {
          ...sessionMemory,
          lastCrop: targetCrop,
          lastIntent: 'crop_advisor',
        },
      };
    }

    const bands = computeGradePriceBands(targetCrop, context.activeLocation.state);
    const reply = buildGradeAdviceSpeech(bands, context.language);
    return {
      intent: 'crop_advisor',
      reply,
      engine: 'offline-router',
      actionSummary: `${bands.crop} Fair Bands: A ₹${bands.gradeA.perKg}/kg · B ₹${bands.gradeB.perKg}/kg · C ₹${bands.gradeC.perKg}/kg`,
      cropAdvisorTarget: { crop: bands.crop },
      voiceCommand: { scrollToElementId: 'crop-advisor' },
      updatedSessionMemory: {
        ...sessionMemory,
        lastCrop: bands.crop,
        lastIntent: 'crop_advisor',
      },
    };
  }

  // 2. Today's Pulse Query
  if (
    lower.includes('pulse') ||
    lower.includes('daily summary') ||
    lower.includes('day end') ||
    lower.includes('today summary') ||
    lower.includes('ivattina')
  ) {
    return {
      intent: 'pulse_query',
      reply: ledgerSnapshot.pulseSummarySpeech,
      engine: 'offline-router',
      actionSummary: `Live Today's Pulse (${context.role}) read out`,
      updatedSessionMemory: { ...sessionMemory, lastIntent: 'pulse_query' },
    };
  }

  // 3. Rate Book & Stock Query
  if (lower.includes('stock') || lower.includes('inventory') || lower.includes('rate book')) {
    const matchedItem = detectedCrop
      ? ledgerSnapshot.rateBook.find((r) =>
          r.crop.toLowerCase().includes(detectedCrop.toLowerCase()),
        )
      : null;

    const reply = matchedItem
      ? `Rate Book & Stock for ${matchedItem.crop}: Current stock is ${matchedItem.stockQty} ${matchedItem.unit}. Buy rate ₹${matchedItem.buyRate}, sell rate ₹${matchedItem.sellRate}.`
      : `Rate Book has ${ledgerSnapshot.rateBook.length} active crops: ${ledgerSnapshot.rateBook
          .slice(0, 4)
          .map((r) => `${r.crop} (${r.stockQty} ${r.unit}, sell ₹${r.sellRate})`)
          .join('; ')}.`;

    return {
      intent: 'stock_query',
      reply,
      engine: 'offline-router',
      actionSummary: matchedItem
        ? `${matchedItem.crop}: ${matchedItem.stockQty} ${matchedItem.unit} · Sell ₹${matchedItem.sellRate}`
        : `${ledgerSnapshot.rateBook.length} items in Rate Book & Stock`,
      updatedSessionMemory: {
        ...sessionMemory,
        lastCrop: detectedCrop ?? sessionMemory.lastCrop,
        lastIntent: 'stock_query',
      },
    };
  }

  // 4. Specific Party Khata Balance Question
  const matchedParty = ledgerSnapshot.khataAccounts.find((acc) => {
    const firstWord = acc.partyName.toLowerCase().split(/\s+/)[0];
    return firstWord.length >= 3 && lower.includes(firstWord);
  });

  if (
    matchedParty &&
    (lower.includes('how much') ||
      lower.includes('owe') ||
      lower.includes('balance') ||
      lower.includes('estu') ||
      norm.tags.khata) &&
    nums.length === 0
  ) {
    const reply =
      matchedParty.direction === 'get'
        ? `${matchedParty.partyName} (${matchedParty.roleTag}, ${matchedParty.phoneOrVillage}) currently owes you ₹${matchedParty.balance.toLocaleString('en-IN')} (Jama / To Collect). Last note: ${matchedParty.lastNote}.`
        : `You currently owe ${matchedParty.partyName} (${matchedParty.roleTag}) ₹${matchedParty.balance.toLocaleString('en-IN')} (Udhaar / To Pay). Last note: ${matchedParty.lastNote}.`;

    return {
      intent: 'ledger_query',
      reply,
      engine: 'offline-router',
      actionSummary: `${matchedParty.partyName}: ₹${matchedParty.balance.toLocaleString('en-IN')} (${matchedParty.direction === 'get' ? 'To Collect' : 'To Pay'})`,
      updatedSessionMemory: { ...sessionMemory, lastIntent: 'ledger_query' },
    };
  }

  // 5. General Galla / Khata Balance Query
  if ((norm.tags.galla || norm.tags.khata) && nums.length === 0 && !norm.tags.sale && !norm.tags.expense) {
    const isKhataQuery = norm.tags.khata && !norm.tags.galla;
    const reply = isKhataQuery
      ? `Party Khata summary across ${ledgerSnapshot.khataAccounts.length} parties: You will collect ₹${ledgerSnapshot.khataToGet.toLocaleString('en-IN')}, and you will pay ₹${ledgerSnapshot.khataToGive.toLocaleString('en-IN')}.`
      : `Your live Galla closing cash balance is ₹${ledgerSnapshot.gallaBalance.toLocaleString('en-IN')} (Cash In ₹${ledgerSnapshot.gallaCashIn.toLocaleString('en-IN')}, Expenses ₹${ledgerSnapshot.gallaExpenses.toLocaleString('en-IN')}).`;

    return {
      intent: 'ledger_query',
      reply,
      engine: 'offline-router',
      actionSummary: isKhataQuery
        ? `Khata Jama ₹${ledgerSnapshot.khataToGet.toLocaleString('en-IN')} · Udhaar ₹${ledgerSnapshot.khataToGive.toLocaleString('en-IN')}`
        : `Live Galla Balance: ₹${ledgerSnapshot.gallaBalance.toLocaleString('en-IN')}`,
      updatedSessionMemory: { ...sessionMemory, lastIntent: 'ledger_query' },
    };
  }

  // 6. Activity Diary Draft
  const diaryActivity = detectDiaryActivity(norm.cleaned);
  if (
    diaryActivity &&
    (nums.length > 0 ||
      lower.includes('plot') ||
      lower.includes('neem') ||
      lower.includes('sowed') ||
      lower.includes('harvested'))
  ) {
    const cost = nums.length > 0 ? nums[nums.length - 1] : 0;
    const cropPlot = detectedCrop ? `${detectedCrop} Field / Plot` : 'Farm / Shop Activity';
    const pendingDraft: PendingFinanceDraft = {
      id: `draft-${Date.now()}`,
      target: 'diary_activity',
      title: `${diaryActivity}: ${cropPlot}`,
      partyName: 'Field / Shop Log',
      cropOrItem: cropPlot,
      activityType: diaryActivity,
      quantity: 1,
      unit: 'Unit',
      rate: cost,
      amount: cost,
      marketLocation: detectedPlace?.name ?? context.activeLocation.name,
      notes: rawQuery,
      status: 'pending',
    };

    return {
      intent: 'record_draft',
      reply: `Prepared Activity Diary draft: ${diaryActivity} for ${cropPlot}${cost > 0 ? ` (cost ₹${cost})` : ''}. Review and tap Confirm & Save.`,
      engine: 'offline-router',
      actionSummary: `Activity Diary Draft: ${diaryActivity} · ₹${cost}`,
      pendingDraft,
      updatedSessionMemory: {
        ...sessionMemory,
        lastCrop: detectedCrop ?? sessionMemory.lastCrop,
        lastIntent: 'record_draft',
      },
    };
  }

  // 7. Voice-to-Draft Confirmation Flow (Sale / Expense / Khata)
  if ((norm.tags.sale || norm.tags.expense || norm.tags.khata) && nums.length > 0 && !norm.tags.patti) {
    const partyName = extractPartyName(norm.cleaned) || (norm.tags.khata ? 'Ramesh' : 'Cash Party');
    const unit = extractUnit(norm.cleaned);
    const expenseCat = detectExpenseCategory(norm.cleaned);
    const cropOrItem =
      detectedCrop ??
      (norm.tags.expense ? `${expenseCat} Expense` : sessionMemory.lastCrop ?? 'Farm Produce');

    let target: PendingFinanceDraft['target'] = 'galla_expense';
    let quantity = 1;
    let rate = nums[0] ?? 500;
    let amount = rate;

    if (norm.tags.khata) {
      target = lower.includes('give') || lower.includes('udhaar') ? 'khata_give' : 'khata_get';
      amount = nums[0] ?? 1000;
      rate = amount;
      quantity = 1;
    } else if (norm.tags.sale) {
      target = 'galla_in';
      if (nums.length >= 2) {
        quantity = nums[0];
        rate = nums[1];
        amount = Math.round(quantity * rate);
      } else {
        quantity = 1;
        rate = nums[0];
        amount = rate;
      }
    } else {
      target = 'galla_expense';
      quantity = nums.length >= 2 ? nums[0] : 1;
      rate = nums.length >= 2 ? nums[1] : nums[0];
      amount = Math.round(quantity * rate);
    }

    const marketLocation = detectedPlace?.name ?? context.activeLocation.name;
    const title =
      target === 'khata_get'
        ? `${partyName} Khata (You'll Get)`
        : target === 'khata_give'
          ? `${partyName} Khata (You'll Give)`
          : target === 'galla_in'
            ? `Sale: ${quantity} ${unit} ${cropOrItem}`
            : `Expense (${expenseCat}): ${cropOrItem}`;

    const pendingDraft: PendingFinanceDraft = {
      id: `draft-${Date.now()}`,
      target,
      title,
      partyName,
      cropOrItem,
      category: expenseCat,
      quantity,
      unit,
      rate,
      amount,
      marketLocation,
      notes: rawQuery,
      status: 'pending',
    };

    return {
      intent: 'record_draft',
      reply: `Prepared BS Diary draft: ${title} for ₹${amount.toLocaleString('en-IN')}. Review the editable card below and tap Confirm & Save to Ledger.`,
      engine: 'offline-router',
      actionSummary: `Draft ready: ₹${amount.toLocaleString('en-IN')} — awaiting confirmation`,
      pendingDraft,
      updatedSessionMemory: {
        ...sessionMemory,
        lastCrop: detectedCrop ?? sessionMemory.lastCrop,
        lastMarket: detectedPlace?.name ?? sessionMemory.lastMarket,
        lastIntent: 'record_draft',
      },
    };
  }

  // 8. Patti Calculation Intent
  if (norm.tags.patti) {
    const commissionPct = extractCommissionPct(norm.cleaned);
    const filteredNums = nums.filter((n) => n !== commissionPct);
    const cropOrItem = detectedCrop ?? sessionMemory.lastCrop ?? 'Tomato';
    const unit = extractUnit(norm.cleaned);

    const refMarket =
      MARKET_DATA.find((m) => m.crop.toLowerCase() === cropOrItem.toLowerCase()) ?? MARKET_DATA[0];
    const defaultRate =
      unit === 'Crate'
        ? refMarket.wholesaleCrate25Kg
        : unit === 'Quintal'
          ? refMarket.modalQuintal
          : Math.round((refMarket.modalQuintal / 100) * 10) / 10;

    const quantity = filteredNums[0] ?? 25;
    const rate = filteredNums[1] ?? defaultRate;
    const hamaliDeduction = Math.round(
      quantity * (unit === 'Quintal' ? 40 : unit === 'Crate' ? 12 : 0.4),
    );
    const gross = Math.round(quantity * rate);
    const commissionAmount = Math.round((gross * commissionPct) / 100);
    const netPayable = Math.max(0, gross - commissionAmount - hamaliDeduction);

    const pattiDraft: PattiDraft = {
      cropOrItem,
      quantity,
      unit,
      bagCount: unit === 'Crate' || unit === 'Bag' ? quantity : Math.max(1, Math.round(quantity / 25)),
      kgPerBag: 25,
      rate,
      commissionPct,
      hamaliDeduction,
      weighingDeduction: 40,
      transportDeduction: 0,
      marketLocation: detectedPlace?.name ?? sessionMemory.lastMarket ?? context.activeLocation.name,
    };

    return {
      intent: 'patti_calc',
      reply: `Patti calculated for ${quantity} ${unit} of ${cropOrItem} at ₹${rate}/${unit}: Gross ₹${gross.toLocaleString('en-IN')}, Commission (${commissionPct}%) ₹${commissionAmount.toLocaleString('en-IN')}, Net Payable ₹${netPayable.toLocaleString('en-IN')}. Loaded into the Mandi Patti Slip.`,
      engine: 'offline-router',
      actionSummary: `Patti Loaded (${cropOrItem}): Net ₹${netPayable.toLocaleString('en-IN')}`,
      pattiDraft,
      updatedSessionMemory: {
        ...sessionMemory,
        lastCrop: cropOrItem,
        lastMarket: pattiDraft.marketLocation ?? sessionMemory.lastMarket,
        lastIntent: 'patti_calc',
      },
    };
  }

  // 9. Weather & Spray Window Intent
  if (norm.tags.weather) {
    let targetLocation = context.activeLocation;
    let weather = context.activeWeather;

    if (detectedPlace) {
      targetLocation = detectedPlace;
      weather = await fetchLiveWeather(targetLocation);
    } else {
      const inMatch = norm.cleaned.match(/\bin\s+([A-Za-z][A-Za-z\s]{2,24})/i);
      if (inMatch?.[1]) {
        targetLocation = await geocodeLocationName(inMatch[1].trim());
        weather = await fetchLiveWeather(targetLocation);
      } else if (!weather) {
        weather = await fetchLiveWeather(targetLocation);
      }
    }

    const reply = buildWeatherSpeechText(weather, context.language);
    return {
      intent: 'weather_spray',
      reply,
      engine: 'offline-router',
      actionSummary: `${weather.locationName}: ${weather.advisory.badgeLabel} (${weather.temperatureC}°C, Wind ${weather.windSpeedKmh} km/h)`,
      updatedLocation: targetLocation,
      updatedWeather: weather,
      updatedSessionMemory: {
        ...sessionMemory,
        lastMarket: targetLocation.name,
        lastState: targetLocation.state,
        lastIntent: 'weather_spray',
      },
    };
  }

  // 10. Government Schemes Intent
  if (norm.tags.scheme) {
    const matchedScheme =
      GOV_SCHEMES.find(
        (s) =>
          lower.includes(s.code.toLowerCase()) ||
          lower.includes(s.id.replace('-', '')) ||
          (s.id === 'pmfby' && (lower.includes('insurance') || lower.includes('bima') || lower.includes('vime') || lower.includes('ವಿಮೆ') || lower.includes('बीमा'))) ||
          (s.id === 'kcc' && (lower.includes('credit') || lower.includes('loan') || lower.includes('ಸಾಲ') || lower.includes('ऋण'))) ||
          (s.id === 'soil-health-card' && (lower.includes('soil') || lower.includes('ಮಣ್ಣು') || lower.includes('मिट्टी'))) ||
          (s.id === 'krishi-bhagya' && (lower.includes('bhagya') || lower.includes('pond') || lower.includes('subsidy') || lower.includes('drip'))),
      ) ?? GOV_SCHEMES[0];

    const reply = `${matchedScheme.title} (${matchedScheme.code}): ${matchedScheme.summaryByLang[context.language]} Benefit: ${matchedScheme.benefitAmount}.`;

    return {
      intent: 'gov_scheme',
      reply,
      engine: 'offline-router',
      actionSummary: `Matched Scheme: ${matchedScheme.code} (${matchedScheme.category})`,
      schemeSearchQuery: matchedScheme.code,
      updatedSessionMemory: { ...sessionMemory, lastIntent: 'gov_scheme' },
    };
  }

  // 11. Market Price Intent + Session Memory Follow-Up
  const isFollowUpMarket =
    sessionMemory.lastIntent === 'market_price' &&
    (Boolean(detectedCrop) ||
      norm.tags.wholesale ||
      norm.tags.retail ||
      Boolean(detectedPlace) ||
      /what about|how about|and /i.test(norm.cleaned));

  if (norm.tags.price || detectedCrop || isFollowUpMarket) {
    const resolvedCrop = detectedCrop ?? sessionMemory.lastCrop;
    const resolvedPlaceName =
      detectedPlace?.name ?? (isFollowUpMarket ? sessionMemory.lastMarket : null);

    let filtered = MARKET_DATA.filter((row) => {
      const cropOk = resolvedCrop
        ? row.crop.toLowerCase() === resolvedCrop.toLowerCase()
        : true;
      const placeOk = resolvedPlaceName
        ? row.district.toLowerCase().includes(resolvedPlaceName.toLowerCase()) ||
          row.marketName.toLowerCase().includes(resolvedPlaceName.toLowerCase()) ||
          row.state.toLowerCase().includes(resolvedPlaceName.toLowerCase())
        : true;
      return cropOk && placeOk;
    });

    if (!filtered.length && resolvedCrop) {
      filtered = MARKET_DATA.filter(
        (row) => row.crop.toLowerCase() === resolvedCrop.toLowerCase(),
      );
    }
    if (!filtered.length) {
      filtered = MARKET_DATA.filter(
        (row) => row.state.toLowerCase() === context.activeLocation.state.toLowerCase(),
      );
    }

    const activeRows = filtered.length ? filtered : MARKET_DATA;
    const summary = computeMarketSummary(activeRows);
    const cropLabel = resolvedCrop ?? `${context.activeLocation.state} Crops`;

    let reply = buildMarketSpeechSummary({
      entries: activeRows,
      cropLabel,
      role: context.role,
      lang: context.language,
    });

    if (norm.tags.wholesale) {
      reply = `Wholesale bulk rate for ${cropLabel}: Average 25 kg crate is ₹${summary.wholesaleCrateAvg} (₹${summary.wholesalePerKg}/kg, ₹${summary.wholesaleQuintalAvg}/qtl). Best wholesale hub is ${summary.bestWholesaleHub}.`;
    } else if (norm.tags.retail) {
      reply = `Local retail rate for ${cropLabel}: Average retail shelf price is ₹${summary.retailAvgPerKg}/kg (+${summary.farmToRetailSpreadPct}% over APMC modal).`;
    }

    return {
      intent: 'market_price',
      reply,
      engine: 'offline-router',
      actionSummary: `${cropLabel}${resolvedPlaceName ? ` · ${resolvedPlaceName}` : ''}: APMC ₹${summary.apmcModalQuintal}/qtl · Wholesale ₹${summary.wholesaleCrateAvg}/crate · Retail ₹${summary.retailAvgPerKg}/kg`,
      marketCropFilter: resolvedCrop ?? '',
      marketLocationFilter: detectedPlace?.name ?? '',
      updatedSessionMemory: {
        lastCrop: resolvedCrop ?? sessionMemory.lastCrop,
        lastMarket: detectedPlace?.name ?? sessionMemory.lastMarket,
        lastState: detectedPlace?.state ?? sessionMemory.lastState,
        lastIntent: 'market_price',
      },
    };
  }

  // 12. Gemini AI Fallback or Offline Engine
  const aiAnswer = await queryGeminiFallback(rawQuery, context.language, context.role);
  if (aiAnswer) {
    return {
      intent: 'agri_advisory',
      reply: aiAnswer,
      engine: 'gemini-ai',
      actionSummary: 'Answered via Gemini AI Advisory',
      updatedSessionMemory: { ...sessionMemory, lastIntent: 'agri_advisory' },
    };
  }

  return {
    intent: 'agri_advisory',
    reply: buildOfflineAgriKnowledge(context.language),
    engine: 'offline-router',
    actionSummary: 'Answered via Offline Multilingual Agri Engine',
    updatedSessionMemory: { ...sessionMemory, lastIntent: 'agri_advisory' },
  };
}
