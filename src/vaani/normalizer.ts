/**
 * Regional & Kanglish Phonetic Normalizer for BS Vaani.
 * Maps spoken / transliterated South Indian & Hindi agri terms into canonical tokens
 * so the Smart Intent Router resolves Kannada, Kanglish, Tamil, Telugu, Malayalam, Hindi, and English seamlessly.
 */

export interface NormalizedQuery {
  raw: string;
  cleaned: string;
  canonical: string;
  detectedCrop: string | null;
  tags: {
    price: boolean;
    wholesale: boolean;
    retail: boolean;
    weather: boolean;
    scheme: boolean;
    patti: boolean;
    galla: boolean;
    khata: boolean;
    expense: boolean;
    sale: boolean;
  };
}

const PHONETIC_REPLACEMENTS: Array<[RegExp, string]> = [
  // Price / Rate
  [/\b(bele|dara|dar|vilai|dhara|vila|bhav|rate|estu|enna|entha|ethra)\b/gi, ' price '],
  [/(ಬೆಲೆ|ದರ|விலை|ధర|വില|भाव)/g, ' price '],
  // Weather / Rain / Spray
  [/\b(male|mazhai|varsham|mazha|havamaana|vanilai|vatavaranam|kalavastha|simpadane|madbahuda|barutta|spray|spraying)\b/gi, ' weather spray '],
  [/(ಹವಾಮಾನ|ಸಿಂಪಡಣೆ|ಮಳೆ|வானிலை|மழை|தெளிப்பு|மருந்து|వాతావరణం|వర్షం|పిచికారీ|స్ప్రే|കാലാവസ്ഥ|മഴ|തളിക്കാൻ|സ്പ്രേ|मौसम|बारिश|छिड़काव)/g, ' weather spray '],
  // Khata / Credit / Dues
  [/\b(khata|baaki|baki|udhaar|udhar|jama|owes|kadan|appu|kadam|dues|credit)\b/gi, ' khata '],
  [/(ಖಾತಾ|ಬಾಕಿ|காதா|கடன்|ఖాతా|బాకీ|ഖാത|കുടിശ്ശിക|खाता|बकाया)/g, ' khata '],
  // Galla / Cash box
  [/\b(galla|cash\s*box|nagadu|rokkam|drawer)\b/gi, ' galla '],
  [/(ಗಲ್ಲಾ|கல்லா|గల్లా|ഗല്ല|गल्ला)/g, ' galla '],
  // Patti / Bill
  [/\b(patti|lekkha|lekka|hisab|kanakku|bill|commission)\b/gi, ' patti '],
  [/(ಪಟ್ಟಿ|ಲೆಕ್ಕ|பட்டி|கணக்கிடு|పట్టీ|లెక్క|പട്ടി|കണക്ക്|पट्टी|हिसाब)/g, ' patti '],
  // Expense
  [/\b(kharchu|selavu|chelavu|kharch|kharcha|spent|expense|gobbara|fertilizer|diesel|labour|labor)\b/gi, ' expense '],
  [/(ಖರ್ಚು|ಗೊಬ್ಬರ|செலவு|உரம்|ఖర్చు|ఎరువు|ചെലവ്|വളം|खर्च|खाद)/g, ' expense '],
  // Sale
  [/\b(sold|sale|sell|marata|virpanai|ammakam|vilppana|becha)\b/gi, ' sale '],
  [/(ಮಾರಾಟ|விற்பனை|అమ్మకం|വിൽപ്പന|बिक्री|बेचा)/g, ' sale '],
  // Wholesale / Retail
  [/\b(wholesale|thok|motha|bulk)\b/gi, ' wholesale '],
  [/\b(retail|chillare|sillarai|khudra)\b/gi, ' retail '],
  // Schemes
  [/\b(yojana|yojane|thittam|pathakam|padhathi|subsidy|pm-kisan|pmkisan|pmfby|kcc|e-nam|enam|insurance|bima|vime)\b/gi, ' scheme '],
  [/(ಯೋಜನೆ|ಅರ್ಹತೆ|திட்டம்|தகுதி|పథకం|అర్హత|പദ്ധതി|യോഗ്യത|योजना|पात्रता)/g, ' scheme '],
];

export const CROP_SYNONYMS: Record<string, string[]> = {
  Tomato: ['tomato', 'tomoto', 'tamatar', 'ಟೊಮ್ಯಾಟೊ', 'टमाटर', 'தக்காளி', 'టమోటా', 'തക്കാളി'],
  Onion: ['onion', 'eerulli', 'ullagadde', 'vengayam', 'ullipaya', 'ulli', 'pyaz', 'pyaaz', 'ಈರುಳ್ಳಿ', 'प्याज', 'வெங்காயம்', 'ఉల్లిపాయ', 'ഉള്ളി'],
  Potato: ['potato', 'aaloo', 'aloo', 'alugadde', 'urulai', 'ಆಲೂಗಡ್ಡೆ', 'आलू', 'உருளைக்கிழங்கு', 'బంగాళాదుంప', 'ഉരുളക്കിഴങ്ങ്'],
  'Green Chilli': ['green chilli', 'green chili', 'pachai milagai', 'pachi mirchi', 'hasiru menasu', 'pachamulaku'],
  'Dry Chilli': ['dry chilli', 'red chilli', 'byadgi', 'guntur chilli', 'mirchi', 'chilli', 'chili', 'menasinakayi', 'mirch', 'ಮೆಣಸಿನಕಾಯಿ', 'मिर्च', 'மிளகாய்', 'మిరప', 'മുളക്'],
  Paddy: ['paddy', 'bhatta', 'nellu', 'vari', 'rice', 'dhan', 'ಭತ್ತ', 'धान', 'நெல்', 'వరి', 'നെല്ല്'],
  Ragi: ['ragi', 'millet', 'kezhvaragu', 'ರಾಗಿ', 'रागी', 'கேழ்வரகு', 'రాగి', 'റാഗി'],
  Banana: ['banana', 'balehannu', 'vazhaipazham', 'arati', 'pazham', 'kela', 'ಬಾಳೆಹಣ್ಣು', 'केला', 'வாழைப்பழம்', 'అరటి', 'വാഴപ്പഴം'],
  Coconut: ['coconut', 'tengu', 'thengai', 'kobbari', 'thenga', 'nariyal', 'ತೆಂಗು', 'தேங்காய்', 'కొబ్బరి', 'തേങ്ങ'],
  Groundnut: ['groundnut', 'peanut', 'kadalekayi', 'verkadalai', 'verusanaga', 'moongfali', 'ಕಡಲೆಕಾಯಿ', 'मूंगफली', 'நிலக்கடலை', 'వేరుశనగ', 'നിലക്കടല'],
  'Tur Dal': ['tur', 'toor', 'togari', 'thuvaram', 'kandi', 'arhar', 'ತೊಗರಿ', 'अरहर', 'துவரம்', 'కంది', 'തുവര'],
  Ginger: ['ginger', 'shunti', 'inji', 'allam', 'adrak', 'ಶುಂಠಿ', 'இஞ்சி', 'అల్లం', 'ഇഞ്ചി'],
  'Silk Cocoon': ['silk', 'cocoon', 'reshme', 'pattu', 'ರೇಷ್ಮೆ', 'रेशम', 'பட்டு', 'పట్టు', 'പട്ട്'],
};

export function detectCropFromText(input: string): string | null {
  const lower = input.toLowerCase();
  // Check multi-word crops first (e.g., Green Chilli before Dry Chilli)
  for (const [crop, aliases] of Object.entries(CROP_SYNONYMS)) {
    if (aliases.some((alias) => lower.includes(alias.toLowerCase()))) {
      return crop;
    }
  }
  return null;
}

export function normalizeRegionalText(raw: string): NormalizedQuery {
  const cleaned = raw
    .replace(/[₹,]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  let canonical = ` ${cleaned.toLowerCase()} `;
  for (const [pattern, replacement] of PHONETIC_REPLACEMENTS) {
    canonical = canonical.replace(pattern, replacement);
  }
  canonical = canonical.replace(/\s+/g, ' ').trim();

  const has = (token: string) =>
    new RegExp(`\\b${token}\\b`, 'i').test(canonical);

  const detectedCrop = detectCropFromText(cleaned);

  return {
    raw,
    cleaned,
    canonical,
    detectedCrop,
    tags: {
      price: has('price') || has('apmc') || has('mandi') || has('market') || has('wholesale') || has('retail'),
      wholesale: has('wholesale'),
      retail: has('retail'),
      weather: has('weather') || has('spray') || has('rain') || has('wind') || has('humidity') || has('temperature'),
      scheme: has('scheme') || has('soil') || has('credit') || has('loan') || has('krishi') || has('eligibility'),
      patti: has('patti') || has('calculate'),
      galla: has('galla'),
      khata: has('khata'),
      expense: has('expense'),
      sale: has('sale'),
    },
  };
}
