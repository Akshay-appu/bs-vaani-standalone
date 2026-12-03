import type { LanguageCode, WeatherData } from '../types/vaani';
import { MARKET_DATA } from './marketData';

export type CropSymptomId =
  | 'leaf_curl'
  | 'late_blight'
  | 'wilt'
  | 'fruit_borer'
  | 'powdery_mildew'
  | 'yellowing';

export interface CropSymptomInfo {
  id: CropSymptomId;
  label: string;
  keywords: string[];
  firstAidByLang: Record<LanguageCode, string>;
  organicControl: string;
  chemicalSafetyNote: string;
  needsFoliarSpray: boolean;
}

export const CROP_SYMPTOMS: CropSymptomInfo[] = [
  {
    id: 'leaf_curl',
    label: 'Leaf Curl',
    keywords: ['leaf curl', 'curl', 'curling', 'whitefly', 'ಮುರುಟು', 'இலை சுருட்டல்', 'ఆకు ముడత', 'ഇല ചുരുളൽ', 'पत्ती मरोड़'],
    firstAidByLang: {
      'en-IN':
        'Leaf Curl is usually spread by whiteflies/thrips. Remove severely curled plants early, install 10 yellow sticky traps per acre, and spray Neem Oil 1500 PPM (3 ml/L) in calm morning hours.',
      'kn-IN':
        'ಎಲೆ ಮುರುಟು ರೋಗವು ಬಿಳಿನೊಣದಿಂದ ಹರಡುತ್ತದೆ. ತೀವ್ರ ಬಾಧಿತ ಗಿಡಗಳನ್ನು ತೆಗೆದುಹಾಕಿ, ಎಕರೆಗೆ 10 ಹಳದಿ ಅಂಟು ಬಲೆಗಳನ್ನು ಹಾಕಿ ಮತ್ತು ಬೆಳಗಿನ ಜಾವ ಬೇವಿನ ಎಣ್ಣೆ (3 ml/L) ಸಿಂಪಡಿಸಿ.',
      kanglish:
        'Leaf Curl whitefly inda spread aagutte. Infected plants remove madi, 10 yellow sticky traps/acre haki, mattu morning Neem Oil 1500 PPM (3 ml/L) spray madi.',
      'ta-IN':
        'இலை சுருட்டல் வெள்ளை ஈக்களால் பரவுகிறது. பாதிக்கப்பட்ட செடிகளை அகற்றி, ஏக்கருக்கு 10 மஞ்சள் ஒட்டும் பொறிகளை வைத்து, வேப்பெண்ணெய் (3 மி.லி/லி) தெளிக்கவும்.',
      'te-IN':
        'ఆకు ముడత తెల్లదోమ వల్ల వ్యాపిస్తుంది. తీవ్రంగా దెబ్బతిన్న మొక్కలను తొలగించి, ఎకరానికి 10 పసుపు జిగురు అట్టలు పెట్టి, వేప నూనె (3 మి.లీ/లీ) పిచికారీ చేయండి.',
      'ml-IN':
        'ഇല ചുരുളൽ വെള്ളീച്ചകളിലൂടെയാണ് പടരുന്നത്. രോഗബാധിതമായ ചെടികൾ നീക്കം ചെയ്ത് മഞ്ഞക്കെണികൾ വെച്ച് രാവിലെ വേപ്പെണ്ണ (3 ml/L) തളിക്കുക.',
      'hi-IN':
        'पत्ती मरोड़ रोग सफेद मक्खी से फैलता है। संक्रमित पौधे हटाएं, 10 पीले चिपचिपे ट्रैप प्रति एकड़ लगाएं और सुबह नीम का तेल (3 मिली/लीटर) छिड़कें।',
    },
    organicControl: 'Neem Oil 1500 PPM (3 ml/L) + Yellow Sticky Traps (10/acre) + Butter-milk foliar boost.',
    chemicalSafetyNote: 'If vector population is heavy, consult local RSK/KVK before using systemic insecticides; observe 7-day pre-harvest interval (PHI).',
    needsFoliarSpray: true,
  },
  {
    id: 'late_blight',
    label: 'Late Blight',
    keywords: ['late blight', 'blight', 'dark spots', 'ಅಂಗಮಾರಿ', 'கருகல்', 'మాడు తెగులు', 'ബ്ലൈറ്റ്', 'झुलसा'],
    firstAidByLang: {
      'en-IN':
        'Late Blight spreads fast in cool humid weather. Stop evening overhead watering immediately, prune lower infected leaves, and apply Copper Oxychloride (2.5 g/L) when wind is calm.',
      'kn-IN':
        'ಅಂಗಮಾರಿ ರೋಗವು ತೇವಾಂಶ ಹೆಚ್ಚಿದ್ದಾಗ ವೇಗವಾಗಿ ಹರಡುತ್ತದೆ. ಸಂಜೆ ನೀರು ಹಾಯಿಸುವುದನ್ನು ನಿಲ್ಲಿಸಿ, ಕೆಳಗಿನ ಬಾಧಿತ ಎಲೆಗಳನ್ನು ಕತ್ತರಿಸಿ ಮತ್ತು ತಾಮ್ರ ಆಧಾರಿತ ಶಿಲೀಂಧ್ರನಾಶಕ (2.5 g/L) ಸಿಂಪಡಿಸಿ.',
      kanglish:
        'Late Blight high humidity alli fast spread aagutte. Evening watering stop madi, lower infected leaves prune madi, mattu Copper Oxychloride (2.5 g/L) spray madi.',
      'ta-IN':
        'கருகல் நோய் ஈரப்பதத்தில் வேகமாக பரவும். மாலை நீர் பாய்ச்சுவதை நிறுத்தி, பாதிக்கப்பட்ட இலைகளை அகற்றி காப்பர் ஆக்சிகுளோரைடு (2.5 கிராம்/லி) தெளிக்கவும்.',
      'te-IN':
        'మాడు తెగులు తేమ ఎక్కువగా ఉన్నప్పుడు వేగంగా వ్యాపిస్తుంది. సాయంత్రం నీరు పెట్టడం ఆపి, కింది ఆకులను తొలగించి కాపర్ ఆక్సీక్లోరైడ్ (2.5 గ్రా/లీ) పిచికారీ చేయండి.',
      'ml-IN':
        'ബ്ലൈറ്റ് രോഗം ഈർപ്പത്തിൽ വേഗത്തിൽ പടരും. വൈകുന്നേരം നനയ്ക്കുന്നത് നിർത്തി രോഗബാധിത ഇലകൾ നീക്കി കോപ്പർ ഓക്സിക്ലോറൈഡ് (2.5g/L) തളിക്കുക.',
      'hi-IN':
        'झुलसा रोग नमी में तेजी से फैलता है। शाम को सिंचाई बंद करें, निचली संक्रमित पत्तियां हटाएं और कॉपर ऑक्सीक्लोराइड (2.5 ग्राम/लीटर) का छिड़काव करें।',
    },
    organicControl: 'Trichoderma viride / Pseudomonas fluorescens (5 g/L) preventive spray + improved plant spacing.',
    chemicalSafetyNote: 'Wear mask and gloves when mixing copper fungicides; do not spray if rain probability exceeds 40%.',
    needsFoliarSpray: true,
  },
  {
    id: 'wilt',
    label: 'Wilt',
    keywords: ['wilt', 'drooping', 'wilting', 'ಸೊರಗು', 'வாடல்', 'ఎండు తెగులు', 'വാട്ടം', 'उकठा'],
    firstAidByLang: {
      'en-IN':
        'Wilt affects root water transport. Avoid waterlogging around the stem, uproot dead plants to stop soil spread, and drench the root zone with Trichoderma viride (5 g/L).',
      'kn-IN':
        'ಸೊರಗು ರೋಗವು ಬೇರುಗಳ ಮೂಲಕ ಹರಡುತ್ತದೆ. ಬುಡದಲ್ಲಿ ನೀರು ನಿಲ್ಲದಂತೆ ನೋಡಿಕೊಳ್ಳಿ ಮತ್ತು ಬೇರು ಭಾಗಕ್ಕೆ ಟ್ರೈಕೋಡರ್ಮಾ (5 g/L) ದ್ರಾವಣ ಸುರಿಯಿರಿ.',
      kanglish:
        'Wilt root zone inda barutte. Stem pakka waterlogging avoid madi, dead plants remove madi, mattu Trichoderma viride (5 g/L) root drench madi.',
      'ta-IN':
        'வாடல் நோய் வேர் வழியே பரவுகிறது. நீர் தேங்குவதை தவிர்த்து வேர் பகுதியில் டிரைக்கோடெர்மா (5 கிராம்/லி) ஊற்றவும்.',
      'te-IN':
        'ఎండు తెగులు వేర్ల ద్వారా వ్యాపిస్తుంది. నీరు నిల్వ ఉండకుండా చూసి వేర్ల వద్ద ట్రైకోడెర్మా (5 గ్రా/లీ) పోయండి.',
      'ml-IN':
        'വാട്ടരോഗം വേരുകളിലൂടെ പടരുന്നു. വെള്ളക്കെട്ട് ഒഴിവാക്കി തടത്തിൽ ട്രൈക്കോഡെർമ (5g/L) ഒഴിച്ചു കൊടുക്കുക.',
      'hi-IN':
        'उकठा रोग जड़ों से फैलता है। जलभराव रोकें और जड़ क्षेत्र में ट्राइकोडर्मा विरिडी (5 ग्राम/लीटर) से ड्रेंचिंग करें।',
    },
    organicControl: 'Trichoderma viride + Neem Cake (100 kg/acre) soil enrichment; rotate with non-solanaceous crops.',
    chemicalSafetyNote: 'Root drenching works better than foliar spraying for wilt; avoid excess nitrogen fertilizer.',
    needsFoliarSpray: false,
  },
  {
    id: 'fruit_borer',
    label: 'Fruit Borer',
    keywords: ['borer', 'fruit borer', 'worm', 'caterpillar', 'ಕಾಯಿ ಕೊರಕ', 'காய் துளைப்பான்', 'కాయ తొలుచు', 'കായ്തുരപ്പൻ', 'फल छेदक'],
    firstAidByLang: {
      'en-IN':
        'Fruit Borer larvae bore directly into fruits. Install 5 pheromone traps per acre, hand-pick damaged fruits, and spray Bacillus thuringiensis (Bt 2 g/L) or Neem Seed Kernel Extract (5%) at dusk.',
      'kn-IN':
        'ಕಾಯಿ ಕೊರಕ ಹುಳು ನಿಯಂತ್ರಣಕ್ಕೆ ಎಕರೆಗೆ 5 ಫೆರೋಮೋನ್ ಬಲೆಗಳನ್ನು ಹಾಕಿ, ಬಾಧಿತ ಕಾಯಿಗಳನ್ನು ಬೇರ್ಪಡಿಸಿ ಮತ್ತು ಸಂಜೆ Bt (2 g/L) ಅಥವಾ ಬೇವಿನ ಬೀಜದ ಕಷಾಯ ಸಿಂಪಡಿಸಿ.',
      kanglish:
        'Fruit Borer control ge 5 pheromone traps/acre haki, damaged fruits pick madi, mattu dusk time alli Bt (2 g/L) athava NSKE 5% spray madi.',
      'ta-IN':
        'காய் துளைப்பானை கட்டுப்படுத்த ஏக்கருக்கு 5 இனக்கவர்ச்சி பொறிகள் வைத்து, மாலையில் Bt (2 கிராம்/லி) அல்லது வேப்பங்கொட்டை சாறு தெளிக்கவும்.',
      'te-IN':
        'కాయ తొలుచు పురుగు నివారణకు ఎకరానికి 5 లింగాకర్షక బుట్టలు పెట్టి, సాయంత్రం Bt (2 గ్రా/లీ) పిచికారీ చేయండి.',
      'ml-IN':
        'കായ്തുരപ്പനെ നിയന്ത്രിക്കാൻ ഫെറോമോൺ കെണികൾ സ്ഥാപിച്ച് വൈകുന്നേരം Bt (2g/L) തളിക്കുക.',
      'hi-IN':
        'फल छेदक के लिए 5 फेरोमोन ट्रैप प्रति एकड़ लगाएं, खराब फल हटाएं और शाम को बीटी (2 ग्राम/लीटर) का छिड़काव करें।',
    },
    organicControl: 'Pheromone Traps (5/acre) + Marigold trap border crop + Bt (Bacillus thuringiensis 2 g/L).',
    chemicalSafetyNote: 'Avoid harsh pyrethroids during flowering to protect honeybees; strictly follow 5–7 day PHI before harvest.',
    needsFoliarSpray: true,
  },
  {
    id: 'powdery_mildew',
    label: 'Powdery Mildew',
    keywords: ['powdery', 'mildew', 'white powder', 'ಬೂದಿ ರೋಗ', 'சாம்பல் நோய்', 'బూడిద తెగులు', 'ചൂർണ്ണ പൂപ്പ്', 'चूर्णिल आसिता'],
    firstAidByLang: {
      'en-IN':
        'Powdery Mildew appears as white flour-like spots on upper leaves. Improve airflow between rows and spray Wettable Sulphur (2 g/L) or Potassium Bicarbonate early morning.',
      'kn-IN':
        'ಬೂದಿ ರೋಗವು ಎಲೆಗಳ ಮೇಲೆ ಬಿಳಿ ಪುಡಿಯಂತೆ ಕಾಣಿಸುತ್ತದೆ. ಗಾಳಿಯಾಡುವಂತೆ ನೋಡಿಕೊಂಡು ಬೆಳಗಿನ ಜಾವ ವೆಟ್ಟಬಲ್ ಸಲ್ಫರ್ (2 g/L) ಸಿಂಪಡಿಸಿ.',
      kanglish:
        'Powdery Mildew white powder tara kanisutte. Airflow improve madi mattu morning Wettable Sulphur (2 g/L) spray madi (avoid hot sun).',
      'ta-IN':
        'சாம்பல் நோய்க்கு காலை நேரத்தில் நனையும் கந்தகம் (2 கிராம்/லி) தெளிக்கவும். அதிக வெயிலில் தெளிக்க வேண்டாம்.',
      'te-IN':
        'బూడిద తెగులు నివారణకు ఉదయం వేళ వెట్టబుల్ సల్ఫర్ (2 గ్రా/లీ) పిచికారీ చేయండి.',
      'ml-IN':
        'ചൂർണ്ണ പൂപ്പ് നിയന്ത്രിക്കാൻ രാവിലെ വെറ്റബിൾ സൾഫർ (2g/L) തളിക്കുക.',
      'hi-IN':
        'चूर्णिल आसिता के लिए सुबह घुलनशील गंधक (2 ग्राम/लीटर) का छिड़काव करें; तेज धूप में न छिड़कें।',
    },
    organicControl: 'Baking soda / Potassium bicarbonate (3 g/L) + Neem Oil (2 ml/L) preventive spray.',
    chemicalSafetyNote: 'Never spray Sulphur when daytime temperature exceeds 32°C to prevent leaf scorching.',
    needsFoliarSpray: true,
  },
  {
    id: 'yellowing',
    label: 'Yellowing',
    keywords: ['yellow', 'yellowing', 'chlorosis', 'ಹಳದಿ', 'மஞ்சள்', 'పసుపు', 'മഞ്ഞളിപ്പ്', 'पीलापन'],
    firstAidByLang: {
      'en-IN':
        'Leaf Yellowing often signals nitrogen, iron, or magnesium deficiency or root stress. Check soil moisture first and apply balanced 19:19:19 + micronutrient chelate foliar feed (4 g/L).',
      'kn-IN':
        'ಎಲೆ ಹಳದಿಯಾಗುವುದು ಸಾರಜನಕ ಅಥವಾ ಸೂಕ್ಷ್ಮ ಪೋಷಕಾಂಶ ಕೊರತೆಯಿಂದ ಆಗುತ್ತದೆ. ತೇವಾಂಶ ಪರೀಕ್ಷಿಸಿ 19:19:19 ಮತ್ತು ಮೈಕ್ರೋನ್ಯೂಟ್ರಿಯೆಂಟ್ (4 g/L) ಸಿಂಪಡಿಸಿ.',
      kanglish:
        'Leaf Yellowing NPK athava micronutrient deficiency inda barutte. Moisture check madi 19:19:19 + chelated micronutrient (4 g/L) foliar spray madi.',
      'ta-IN':
        'இலை மஞ்சளாவது சத்து குறைபாட்டால் ஏற்படும். 19:19:19 மற்றும் நுண்ணூட்ட உரம் (4 கிராம்/லி) தெளிக்கவும்.',
      'te-IN':
        'ఆకులు పసుపు రంగులోకి మారడం పోషక లోపం వల్ల కలుగుతుంది. 19:19:19 మరియు సూక్ష్మ పోషకాలు (4 గ్రా/లీ) పిచికారీ చేయండి.',
      'ml-IN':
        'ഇല മഞ്ഞളിപ്പ് പോഷക കുറവുകൊണ്ടാണ്. 19:19:19 വളവും മൈക്രോന്യൂട്രിയന്റുകളും (4g/L) തളിക്കുക.',
      'hi-IN':
        'पत्तियों का पीलापन पोषक तत्व की कमी दर्शाता है। नमी जांचें और 19:19:19 + सूक्ष्म पोषक तत्व (4 ग्राम/लीटर) का छिड़काव करें।',
    },
    organicControl: 'Vermicompost tea or Seaweed extract (2 ml/L) + Soil Health Card NPK check.',
    chemicalSafetyNote: 'Avoid over-irrigating when leaves yellow; confirm root health before applying urea.',
    needsFoliarSpray: true,
  },
];

export function detectSymptomFromText(text: string): CropSymptomId | null {
  const lower = text.toLowerCase();
  for (const sym of CROP_SYMPTOMS) {
    if (sym.keywords.some((kw) => lower.includes(kw.toLowerCase()))) {
      return sym.id;
    }
  }
  return null;
}

export interface GradePriceBands {
  crop: string;
  referenceMarket: string;
  referenceState: string;
  modalQuintal: number;
  gradeA: { perKg: number; perCrate25Kg: number; label: string };
  gradeB: { perKg: number; perCrate25Kg: number; label: string };
  gradeC: { perKg: number; perCrate25Kg: number; label: string };
}

export function computeGradePriceBands(crop: string, activeState: string): GradePriceBands {
  const cropLower = crop.trim().toLowerCase();
  const cropMatches = MARKET_DATA.filter((m) =>
    m.crop.toLowerCase().includes(cropLower),
  );
  const stateMatch = cropMatches.find(
    (m) => m.state.toLowerCase() === activeState.toLowerCase(),
  );
  const ref = stateMatch ?? cropMatches[0] ?? MARKET_DATA[0];

  const baseKg = ref.modalQuintal / 100;
  const gradeAKg = Math.round(baseKg * 1.12 * 10) / 10;
  const gradeBKg = Math.round(baseKg * 10) / 10;
  const gradeCKg = Math.round(baseKg * 0.82 * 10) / 10;

  return {
    crop: ref.crop,
    referenceMarket: ref.marketName,
    referenceState: ref.state,
    modalQuintal: ref.modalQuintal,
    gradeA: {
      perKg: gradeAKg,
      perCrate25Kg: Math.round(gradeAKg * 25),
      label: 'Grade A (+12% Premium)',
    },
    gradeB: {
      perKg: gradeBKg,
      perCrate25Kg: Math.round(gradeBKg * 25),
      label: 'Grade B (APMC Modal)',
    },
    gradeC: {
      perKg: gradeCKg,
      perCrate25Kg: Math.round(gradeCKg * 25),
      label: 'Grade C (-18% Local/Proc)',
    },
  };
}

export function buildGradeAdviceSpeech(bands: GradePriceBands, lang: LanguageCode): string {
  switch (lang) {
    case 'kn-IN':
      return `${bands.crop} ಗ್ರೇಡ್ ದರ ಮಾರ್ಗದರ್ಶಿ (${bands.referenceMarket} ಆಧಾರಿತ): ಗ್ರೇಡ್ ಎ ಪ್ರತಿ ಕೆಜಿಗೆ ${bands.gradeA.perKg} ರೂಪಾಯಿ ಅಥವಾ ಕ್ರೇಟ್‌ಗೆ ${bands.gradeA.perCrate25Kg} ರೂಪಾಯಿ. ಗ್ರೇಡ್ ಬಿ ಪ್ರತಿ ಕೆಜಿಗೆ ${bands.gradeB.perKg} ರೂಪಾಯಿ. ಗ್ರೇಡ್ ಸಿ ಪ್ರತಿ ಕೆಜಿಗೆ ${bands.gradeC.perKg} ರೂಪಾಯಿ.`;
    case 'ta-IN':
      return `${bands.crop} தர விலை வழிகாட்டி (${bands.referenceMarket}): கிரேடு A கிலோ ${bands.gradeA.perKg} ரூபாய், கிரேட் ${bands.gradeA.perCrate25Kg} ரூபாய். கிரேடு B கிலோ ${bands.gradeB.perKg} ரூபாய். கிரேடு C கிலோ ${bands.gradeC.perKg} ரூபாய்.`;
    case 'te-IN':
      return `${bands.crop} గ్రేడ్ ధరలు (${bands.referenceMarket}): గ్రేడ్ A కిలో ${bands.gradeA.perKg} రూపాయలు, క్రేట్ ${bands.gradeA.perCrate25Kg} రూపాయలు. గ్రేడ్ B కిలో ${bands.gradeB.perKg} రూపాయలు. గ్రేడ్ C కిలో ${bands.gradeC.perKg} రూపాయలు.`;
    case 'ml-IN':
      return `${bands.crop} ഗ്രേഡ് വില നിർദ്ദേശം (${bands.referenceMarket}): ഗ്രേഡ് A കിലോ ${bands.gradeA.perKg} രൂപ, ക്രേറ്റ് ${bands.gradeA.perCrate25Kg} രൂപ. ഗ്രേഡ് B കിലോ ${bands.gradeB.perKg} രൂപ. ഗ്രേഡ് C കിലോ ${bands.gradeC.perKg} രൂപ.`;
    case 'hi-IN':
      return `${bands.crop} ग्रेड उचित मूल्य (${bands.referenceMarket}): ग्रेड ए ${bands.gradeA.perKg} रुपये प्रति किलो या ${bands.gradeA.perCrate25Kg} रुपये प्रति क्रेट। ग्रेड बी ${bands.gradeB.perKg} रुपये प्रति किलो और ग्रेड सी ${bands.gradeC.perKg} रुपये प्रति किलो है।`;
    default:
      return `Fair price bands for ${bands.crop} based on ${bands.referenceMarket}: Grade A premium is rupees ${bands.gradeA.perKg} per kg or rupees ${bands.gradeA.perCrate25Kg} per 25 kg crate. Grade B standard modal is rupees ${bands.gradeB.perKg} per kg. Grade C local lot is rupees ${bands.gradeC.perKg} per kg. Sort damaged pieces out to earn the Grade A premium.`;
  }
}

export function buildCropHealthSpeech(
  crop: string,
  symptom: CropSymptomInfo,
  weather: WeatherData,
  lang: LanguageCode,
): string {
  const sprayNote = symptom.needsFoliarSpray
    ? ` Live weather spray status in ${weather.locationName} is ${weather.advisory.badgeLabel} (${weather.temperatureC} degrees, wind ${weather.windSpeedKmh} km per hour).`
    : ' Soil root drenching is preferred over foliar spraying.';
  return `${crop} ${symptom.label} advice: ${symptom.firstAidByLang[lang]}${sprayNote}`;
}
