import type { LanguageCode, UserRole } from '../types/vaani';

export type PerishableCrop =
  | 'Tomato'
  | 'Banana'
  | 'Green Chilli'
  | 'Leafy Greens'
  | 'Onion'
  | 'Potato';

export const PERISHABLE_CROPS: PerishableCrop[] = [
  'Tomato',
  'Banana',
  'Green Chilli',
  'Leafy Greens',
  'Onion',
  'Potato',
];

export type SpoilageRiskLevel = 'low' | 'moderate' | 'high';

export interface SpoilageAssessment {
  crop: PerishableCrop;
  ambientHours: number;
  shadedCoolHours: number;
  risk: SpoilageRiskLevel;
  riskBadge: string;
  heatStressIndex: number;
  roleAdvice: string;
  generalTip: string;
}

interface CropShelfProfile {
  baseAmbientHours: number;
  baseCoolHours: number;
  heatSensitivity: number; // multiplier for temp above 25C
  humiditySensitivity: number; // multiplier for high humidity
}

const CROP_PROFILES: Record<PerishableCrop, CropShelfProfile> = {
  Tomato: {
    baseAmbientHours: 42,
    baseCoolHours: 108,
    heatSensitivity: 0.045,
    humiditySensitivity: 0.008,
  },
  Banana: {
    baseAmbientHours: 54,
    baseCoolHours: 132,
    heatSensitivity: 0.04,
    humiditySensitivity: 0.007,
  },
  'Green Chilli': {
    baseAmbientHours: 48,
    baseCoolHours: 120,
    heatSensitivity: 0.038,
    humiditySensitivity: 0.009,
  },
  'Leafy Greens': {
    baseAmbientHours: 14,
    baseCoolHours: 44,
    heatSensitivity: 0.055,
    humiditySensitivity: 0.01,
  },
  Onion: {
    baseAmbientHours: 240,
    baseCoolHours: 480,
    heatSensitivity: 0.015,
    humiditySensitivity: 0.012,
  },
  Potato: {
    baseAmbientHours: 210,
    baseCoolHours: 430,
    heatSensitivity: 0.018,
    humiditySensitivity: 0.01,
  },
};

export function evaluateProduceSpoilage(params: {
  crop: PerishableCrop;
  temperatureC: number;
  humidityPct: number;
  role: UserRole;
}): SpoilageAssessment {
  const { crop, temperatureC, humidityPct, role } = params;
  const profile = CROP_PROFILES[crop];

  const tempExcess = Math.max(0, temperatureC - 24);
  const humidityExcess = Math.max(0, humidityPct - 68);
  const penalty = Math.min(
    0.68,
    tempExcess * profile.heatSensitivity + humidityExcess * profile.humiditySensitivity,
  );

  const ambientHours = Math.max(6, Math.round(profile.baseAmbientHours * (1 - penalty)));
  const shadedCoolHours = Math.max(
    ambientHours + 10,
    Math.round(profile.baseCoolHours * (1 - penalty * 0.45)),
  );

  const heatStressIndex = Math.round(temperatureC + humidityPct * 0.12);

  let risk: SpoilageRiskLevel = 'low';
  let riskBadge = 'Low Risk';
  if (ambientHours <= 22 || temperatureC >= 34 || (temperatureC >= 30 && humidityPct >= 75)) {
    risk = 'high';
    riskBadge = 'High Heat Risk';
  } else if (ambientHours <= 44 || temperatureC >= 29 || humidityPct >= 72) {
    risk = 'moderate';
    riskBadge = 'Moderate Risk';
  }

  let roleAdvice = '';
  if (role === 'farmer') {
    roleAdvice =
      risk === 'high'
        ? `Harvest ${crop} before 8:00 AM, pre-cool in shaded ventilated plastic crates, and dispatch to mandi the same morning.`
        : risk === 'moderate'
          ? `Avoid mid-day field stacking for ${crop}. Cover crates with damp gunny cloth during transport to preserve grade-A shine.`
          : `Good ambient holding window for ${crop}. Grade out bruised produce before crating to earn top APMC modal pricing.`;
  } else if (role === 'retail') {
    roleAdvice =
      risk === 'high'
        ? `High shrinkage window (~${ambientHours}h). Use light water misting/wet cloth cover and schedule a 10% evening clearance discount before 6 PM.`
        : risk === 'moderate'
          ? `Rotate older ${crop} stock to front display and buy 1-day replenishment lots from wholesale rather than 2-day bulk.`
          : `Stable shop shelf window (~${ambientHours}h ambient). Keep ${crop} off direct sunlight and away from ethylene-heavy ripe fruits.`;
  } else {
    roleAdvice =
      risk === 'high'
        ? `Prioritize morning auction dispatch and ventilated reefer/night transit for ${crop}; avoid holding bulk lots past 18 hours.`
        : risk === 'moderate'
          ? `Leave air channels between stacked ${crop} crates in the mandi yard and move ripe lots to nearby retail hubs first.`
          : `Healthy bulk transit window (~${shadedCoolHours}h shaded). Suitable for interstate dispatch to higher-paying regional yards.`;
  }

  const generalTip = `At ${temperatureC}°C & ${humidityPct}% RH, ${crop} holds ~${ambientHours} hrs ambient vs ~${shadedCoolHours} hrs in shaded/cool storage.`;

  return {
    crop,
    ambientHours,
    shadedCoolHours,
    risk,
    riskBadge,
    heatStressIndex,
    roleAdvice,
    generalTip,
  };
}

export function buildSpoilageSpeechText(
  assessment: SpoilageAssessment,
  lang: LanguageCode,
): string {
  switch (lang) {
    case 'kn-IN':
      return `${assessment.crop} ಹಾಳಾಗುವ ಅಪಾಯ ${assessment.riskBadge}. ಸಾಮಾನ್ಯ ತಾಪಮಾನದಲ್ಲಿ ಸುಮಾರು ${assessment.ambientHours} ಗಂಟೆ ಮತ್ತು ನೆರಳಿನ ತಂಪು ಸಂಗ್ರಹದಲ್ಲಿ ${assessment.shadedCoolHours} ಗಂಟೆ ತಾಜಾ ಇರುತ್ತದೆ. ಸಲಹೆ: ${assessment.roleAdvice}`;
    case 'ta-IN':
      return `${assessment.crop} கெட்டுப்போகும் அபாயம் ${assessment.riskBadge}. சாதாரண வெப்பநிலையில் சுமார் ${assessment.ambientHours} மணி நேரமும், நிழலில் ${assessment.shadedCoolHours} மணி நேரமும் தாங்கும்.`;
    case 'te-IN':
      return `${assessment.crop} నిల్వ కాలం అంచనా ${assessment.riskBadge}. సాధారణ వాతావరణంలో సుமார் ${assessment.ambientHours} గంటలు, నీడలో ${assessment.shadedCoolHours} గంటలు తాజాగా ఉంటుంది.`;
    case 'ml-IN':
      return `${assessment.crop} സൂക്ഷിപ്പ് കാലാവധി ${assessment.riskBadge}. സാധാരണ താപനിലയിൽ ഏകദേശം ${assessment.ambientHours} മണിക്കൂറും തണലിൽ ${assessment.shadedCoolHours} മണിക്കൂറും കേടുകൂടാതെ ഇരിക്കും.`;
    case 'hi-IN':
      return `${assessment.crop} खराब होने का जोखिम ${assessment.riskBadge} है। सामान्य तापमान में लगभग ${assessment.ambientHours} घंटे और छांव में ${assessment.shadedCoolHours} घंटे सुरक्षित रहेगा।`;
    default:
      return `Shelf-life advisory for ${assessment.crop}: ${assessment.riskBadge}. Expected window is ${assessment.ambientHours} hours ambient versus ${assessment.shadedCoolHours} hours in shaded cool storage. ${assessment.roleAdvice}`;
  }
}
