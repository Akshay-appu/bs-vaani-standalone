import type { HarvestReminder, LanguageCode, WeatherData } from '../types/vaani';
import { MARKET_DATA } from './marketData';

export interface CropMaturityPreset {
  crop: string;
  maturityDays: number;
  expectedYieldQuintalsPerAcre: number;
}

export const CROP_MATURITY_PRESETS: CropMaturityPreset[] = [
  { crop: 'Tomato', maturityDays: 65, expectedYieldQuintalsPerAcre: 140 },
  { crop: 'Onion', maturityDays: 100, expectedYieldQuintalsPerAcre: 95 },
  { crop: 'Potato', maturityDays: 90, expectedYieldQuintalsPerAcre: 105 },
  { crop: 'Paddy', maturityDays: 120, expectedYieldQuintalsPerAcre: 24 },
  { crop: 'Ragi', maturityDays: 105, expectedYieldQuintalsPerAcre: 12 },
  { crop: 'Green Chilli', maturityDays: 70, expectedYieldQuintalsPerAcre: 55 },
  { crop: 'Banana', maturityDays: 300, expectedYieldQuintalsPerAcre: 180 },
  { crop: 'Groundnut', maturityDays: 110, expectedYieldQuintalsPerAcre: 10 },
];

export function calculateSuggestedHarvestDate(sowingDateStr: string, maturityDays: number): string {
  const base = sowingDateStr ? new Date(`${sowingDateStr}T00:00:00`) : new Date();
  if (Number.isNaN(base.getTime())) return new Date().toISOString().slice(0, 10);
  const target = new Date(base.getTime() + maturityDays * 24 * 3600 * 1000);
  return target.toISOString().slice(0, 10);
}

export function getNotificationPermissionState(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestBrowserNotificationPermission(): Promise<
  NotificationPermission | 'unsupported'
> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'granted') return 'granted';
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export function isReminderDueNow(reminder: HarvestReminder, now = new Date()): boolean {
  if (reminder.status !== 'scheduled') return false;
  const scheduled = new Date(`${reminder.harvestDate}T${reminder.notifyTime || '06:00'}:00`);
  if (Number.isNaN(scheduled.getTime())) return false;

  let triggerTimeMs = scheduled.getTime();
  if (reminder.cadence === 'one_day_before') {
    triggerTimeMs -= 24 * 3600 * 1000;
  } else if (reminder.cadence === 'three_days_before') {
    triggerTimeMs -= 3 * 24 * 3600 * 1000;
  }

  return now.getTime() >= triggerTimeMs;
}

export function buildHarvestAlertText(
  reminder: HarvestReminder,
  weather: WeatherData,
  lang: LanguageCode,
): { title: string; body: string; spoken: string } {
  const marketMatch = MARKET_DATA.find((m) =>
    m.crop.toLowerCase().includes(reminder.crop.toLowerCase()),
  );
  const rateHint = marketMatch
    ? `${marketMatch.marketName} APMC modal ₹${marketMatch.modalQuintal}/qtl`
    : 'Check live APMC modal rate';

  const title = `Harvest Alert: ${reminder.crop} (${reminder.plotName})`;
  const body = `Scheduled for ${reminder.harvestDate} at ${reminder.notifyTime} (${reminder.areaAcres} acres, ${reminder.location}). Weather: ${weather.temperatureC}°C ${weather.conditionLabel}. ${rateHint}.`;

  let spoken = `Harvest reminder for ${reminder.crop} at ${reminder.plotName}, ${reminder.location}. Scheduled time ${reminder.notifyTime} on ${reminder.harvestDate}. Current temperature is ${weather.temperatureC} degrees Celsius. ${rateHint}. Start picking early morning for best grade.`;

  if (lang === 'kn-IN') {
    spoken = `ಕೊಯ್ಲು ಎಚ್ಚರಿಕೆ: ${reminder.plotName} ನಲ್ಲಿರುವ ${reminder.crop} ಬೆಳೆ ಕೊಯ್ಲಿಗೆ ಸಿದ್ಧವಾಗಿದೆ. ಸಮಯ ${reminder.notifyTime}. ಇಂದಿನ ತಾಪಮಾನ ${weather.temperatureC} ಡಿಗ್ರಿ. ${rateHint}.`;
  } else if (lang === 'ta-IN') {
    spoken = `அறுவடை நினைவூட்டல்: ${reminder.plotName} பகுதியில் ${reminder.crop} அறுவடை நேரம் ${reminder.notifyTime}. இன்றைய வெப்பநிலை ${weather.temperatureC} டிகிரி. ${rateHint}.`;
  } else if (lang === 'te-IN') {
    spoken = `కోత అలర్ట్: ${reminder.plotName} లోని ${reminder.crop} పంట కోత సమయం ${reminder.notifyTime}. ప్రస్తుత ఉష్ణోగ్రత ${weather.temperatureC} డిగ్రీలు. ${rateHint}.`;
  } else if (lang === 'ml-IN') {
    spoken = `വിളവെടുപ്പ് അറിയിപ്പ്: ${reminder.plotName} ലെ ${reminder.crop} വിളവെടുപ്പ് സമയം ${reminder.notifyTime}. താപനില ${weather.temperatureC} ഡിഗ്രി. ${rateHint}.`;
  } else if (lang === 'hi-IN') {
    spoken = `कटाई अलर्ट: ${reminder.plotName} में ${reminder.crop} की कटाई का समय ${reminder.notifyTime} है। तापमान ${weather.temperatureC} डिग्री है। ${rateHint}।`;
  }

  return { title, body, spoken };
}

export function fireOsNotification(title: string, body: string): boolean {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;
  try {
    new Notification(title, {
      body,
      tag: `bs-vaani-harvest-${Date.now()}`,
    });
    return true;
  } catch {
    return false;
  }
}

export function buildBuyerShareText(reminder: HarvestReminder, ownerName: string): string {
  const preset = CROP_MATURITY_PRESETS.find(
    (p) => p.crop.toLowerCase() === reminder.crop.toLowerCase(),
  );
  const estQuintals = preset
    ? Math.round(preset.expectedYieldQuintalsPerAcre * reminder.areaAcres)
    : Math.round(50 * reminder.areaAcres);

  return [
    `BS Vaani Harvest Dispatch Notice`,
    `Farmer: ${ownerName}`,
    `Crop: ${reminder.crop} (${reminder.plotName} · ${reminder.areaAcres} acres)`,
    `Estimated Harvest Lot: ~${estQuintals} quintals`,
    `Harvest Schedule: ${reminder.harvestDate} at ${reminder.notifyTime}`,
    `Location: ${reminder.location}`,
    `Reply with your best APMC/wholesale bid or crate booking.`,
  ].join('\n');
}
