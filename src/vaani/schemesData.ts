import type { GovScheme } from '../types/vaani';

export const GOV_SCHEMES: GovScheme[] = [
  {
    id: 'pm-kisan',
    code: 'PM-KISAN',
    title: 'PM-KISAN Samman Nidhi',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    category: 'Income Support',
    benefitAmount: '₹6,000 / year (3 installments of ₹2,000 via DBT)',
    eligibility: 'All landholding farmer families with cultivable land records (RTC / Pahani) and completed e-KYC.',
    documents: ['Aadhaar Card', 'Land Record (RTC / Pahani / Khata)', 'Aadhaar-seeded Bank Passbook'],
    helpline: '155261 / pmkisan.gov.in',
    summaryByLang: {
      'en-IN':
        'PM-KISAN provides ₹6,000 per year directly to eligible landholding farmers in three ₹2,000 installments. Keep Aadhaar e-KYC and land RTC linked to your bank account.',
      'kn-IN':
        'PM-KISAN ಯೋಜನೆಯಡಿ ಅರ್ಹ ರೈತರಿಗೆ ವರ್ಷಕ್ಕೆ ₹6,000 ಸಹಾಯಧನವನ್ನು ತಲಾ ₹2,000 ರಂತೆ ಮೂರು ಕಂತುಗಳಲ್ಲಿ ನೇರವಾಗಿ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ಜಮಾ ಮಾಡಲಾಗುತ್ತದೆ. ಆಧಾರ್ e-KYC ಮತ್ತು RTC ದಾಖಲೆ ಅಗತ್ಯ.',
      kanglish:
        'PM-KISAN scheme nalli eligible farmers ge varshakke ₹6,000 direct bank account ge 3 installments alli ₹2,000 barutte. Aadhaar e-KYC mattu RTC link agiddre saaku.',
      'hi-IN':
        'PM-KISAN योजना के तहत पात्र किसानों को प्रति वर्ष ₹6,000 तीन ₹2,000 की किश्तों में सीधे बैंक खाते में मिलते हैं। आधार ई-केवाईसी और भूमि रिकॉर्ड जरूरी हैं।',
      'ta-IN':
        'PM-KISAN திட்டத்தில் தகுதியான விவசாயிகளுக்கு ஆண்டுக்கு ₹6,000 மூன்று ₹2,000 தவணைகளாக வங்கி கணக்கில் நேரடியாக வழங்கப்படும்.',
      'te-IN':
        'PM-KISAN పథకం ద్వారా అర్హులైన రైతులకు సంవత్సరానికి ₹6,000 మూడు ₹2,000 విడతలుగా నేరుగా బ్యాంక్ ఖాతాలో జమ అవుతుంది.',
      'ml-IN':
        'PM-KISAN പദ്ധതിയിലൂടെ അർഹരായ കർഷകർക്ക് വർഷത്തിൽ ₹6,000 മൂന്ന് ₹2,000 ഗഡുക്കളായി നേരിട്ട് ബാങ്ക് അക്കൗണ്ടിൽ ലഭിക്കും.',
    },
  },
  {
    id: 'pmfby',
    code: 'PMFBY',
    title: 'Pradhan Mantri Fasal Bima Yojana (Crop Insurance)',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    category: 'Insurance',
    benefitAmount: 'Full sum insured payout for crop loss; farmer premium capped at 2% Kharif, 1.5% Rabi, 5% Horticulture',
    eligibility: 'Loanee and non-loanee farmers growing notified crops in notified villages/hoblis before seasonal cut-off.',
    documents: ['Aadhaar Card', 'Sowing Certificate / RTC', 'Bank Account Details'],
    helpline: '14447 / pmfby.gov.in',
    summaryByLang: {
      'en-IN':
        'PMFBY protects crops against drought, hail, unseasonal rain, and pests. Farmers pay only 2 percent premium for Kharif, 1.5 percent for Rabi, and 5 percent for commercial horticulture crops.',
      'kn-IN':
        'PMFBY ಬೆಳೆ ವಿಮೆ ಯೋಜನೆಯು ಬರ, ಅಕಾಲಿಕ ಮಳೆ ಮತ್ತು ಕೀಟ ಹಾನಿಯಿಂದ ರಕ್ಷಣೆ ನೀಡುತ್ತದೆ. ಮುಂಗಾರು ಬೆಳೆಗೆ 2%, ಹಿಂಗಾರು ಬೆಳೆಗೆ 1.5% ಹಾಗೂ ತೋಟಗಾರಿಕಾ ಬೆಳೆಗೆ 5% ವಿಮಾ ಕಂತು ಮಾತ್ರ.',
      kanglish:
        'PMFBY crop insurance drought, unseasonal rain mattu pest loss inda protection kodutte. Kharif ge 2%, Rabi ge 1.5%, horticulture ge 5% premium maatra.',
      'hi-IN':
        'PMFBY फसल बीमा सूखा, ओलावृष्टि और बेमौसम बारिश से सुरक्षा देता है। किसान प्रीमियम खरीफ के लिए 2%, रबी के लिए 1.5% और बागवानी के लिए 5% है।',
      'ta-IN':
        'PMFBY பயிர் காப்பீடு வறட்சி மற்றும் பருவம் தவறிய மழையால் ஏற்படும் பயிர் இழப்பை ஈடுகட்டுகிறது. விவசாயி பிரீமியம் 1.5% முதல் 5% வரை மட்டுமே.',
      'te-IN':
        'PMFBY పంట బీమా కరువు, అకాల వర్షాలు మరియు తెగుళ్ల నష్టానికి రక్షణ కల్పిస్తుంది. రైతు ప్రీమియం 1.5% నుండి 5% మాత్రమే.',
      'ml-IN':
        'PMFBY വിള ഇൻഷുറൻസ് വരൾച്ചയും അകാല മഴയും മൂലമുള്ള വിളനാശത്തിൽ നിന്ന് സംരക്ഷണം നൽകുന്നു. കർഷക പ്രീമിയം 1.5% മുതൽ 5% വരെ മാത്രം.',
    },
  },
  {
    id: 'kcc',
    code: 'KCC',
    title: 'Kisan Credit Card (KCC)',
    ministry: 'RBI / NABARD / Department of Financial Services',
    category: 'Credit',
    benefitAmount: 'Short-term crop loans up to ₹3 Lakh at 4% effective interest (with timely repayment subvention)',
    eligibility: 'Owner cultivators, tenant farmers, sharecroppers, dairy & fisheries farmers.',
    documents: ['Aadhaar & PAN', 'Land Ownership / Lease Proof', 'Passport Photo & Bank KYC'],
    helpline: '1800-180-1551 (Kisan Call Centre)',
    summaryByLang: {
      'en-IN':
        'Kisan Credit Card offers working capital for seeds, fertilizers, and harvest expenses up to ₹3 Lakh at 4 percent effective annual interest when repaid on time.',
      'kn-IN':
        'ಕಿಸಾನ್ ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್ ಮೂಲಕ ಬೀಜ, ಗೊಬ್ಬರ ಮತ್ತು ಕೃಷಿ ವೆಚ್ಚಗಳಿಗೆ ₹3 ಲಕ್ಷದವರೆಗೆ ಸಾಲ ಲಭ್ಯವಿದೆ. ಸಮಯಕ್ಕೆ ಸರಿಯಾಗಿ ಮರುಪಾವತಿಸಿದರೆ ಕೇವಲ 4% ಬಡ್ಡಿ ದರ ಅನ್ವಯಿಸುತ್ತದೆ.',
      kanglish:
        'Kisan Credit Card alli seeds, gobbara mattu harvest kharchu ge ₹3 Lakh tanka loan sigutte. Time ge repay madidre effective interest 4% maatra.',
      'hi-IN':
        'किसान क्रेडिट कार्ड से बीज, खाद और खेती खर्च के लिए ₹3 लाख तक का ऋण समय पर भुगतान करने पर केवल 4% प्रभावी ब्याज पर मिलता है।',
      'ta-IN':
        'கிசான் கிரெடிட் கார்டு மூலம் விதை மற்றும் உர செலவுகளுக்கு ₹3 லட்சம் வரை 4% வட்டியில் பயிர்க்கடன் பெறலாம்.',
      'te-IN':
        'కిసాన్ క్రెడిట్ కార్డ్ ద్వారా విత్తనాలు మరియు ఎరువుల కోసం ₹3 లక్షల వరకు సకాలంలో చెల్లిస్తే 4% వడ్డీతో రుణం లభిస్తుంది.',
      'ml-IN':
        'കിസാൻ ക്രെഡിറ്റ് കാർഡ് വഴി വിത്ത്, വളം ചെലവുകൾക്കായി ₹3 ലക്ഷം വരെ കൃത്യസമയത്ത് തിരിച്ചടച്ചാൽ 4% പലിശയ്ക്ക് വായ്പ ലഭിക്കും.',
    },
  },
  {
    id: 'enam',
    code: 'e-NAM',
    title: 'National Agriculture Market (e-NAM)',
    ministry: 'Small Farmers Agribusiness Consortium (SFAC)',
    category: 'Market Access',
    benefitAmount: 'Transparent online bidding across 1,389+ APMCs with direct digital settlement and assaying',
    eligibility: 'Registered farmers, FPOs, and licensed traders selling produce at integrated APMC mandis.',
    documents: ['Aadhaar Card', 'Bank Account & IFSC', 'APMC Gate Pass / Mobile Number'],
    helpline: '1800-270-0224 / enam.gov.in',
    summaryByLang: {
      'en-IN':
        'e-NAM connects APMC mandis online so farmers receive transparent competitive bids from multiple buyers and direct bank payment without hidden deductions.',
      'kn-IN':
        'e-NAM ಪೋರ್ಟಲ್ ದೇಶದ APMC ಮಾರುಕಟ್ಟೆಗಳನ್ನು ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಜೋಡಿಸುತ್ತದೆ. ರೈತರಿಗೆ ಪಾರದರ್ಶಕ ಹರಾಜು ದರ ಮತ್ತು ನೇರ ಬ್ಯಾಂಕ್ ಪಾವತಿ ಸಿಗುತ್ತದೆ.',
      kanglish:
        'e-NAM online mandi portal moolaka farmers ge transparent competitive bidding mattu direct bank payment sigutte across linked APMCs.',
      'hi-IN':
        'e-NAM देश की APMC मंडियों को ऑनलाइन जोड़ता है जिससे किसानों को पारदर्शी बोली और सीधे बैंक भुगतान का लाभ मिलता है।',
      'ta-IN':
        'e-NAM தளம் APMC சந்தைகளை ஆன்லைனில் இணைத்து வெளிப்படையான ஏல விலையும் நேரடி வங்கி பணப் பரிமாற்றமும் வழங்குகிறது.',
      'te-IN':
        'e-NAM ఆన్‌లైన్ మార్కెట్ ద్వారా APMC మండీలలో పారదర్శక వేలం మరియు నేరుగా బ్యాంక్ చెల్లింపు లభిస్తుంది.',
      'ml-IN':
        'e-NAM ഓൺലൈൻ വിപണിയിലൂടെ APMC മണ്ടികളിൽ സുതാര്യമായ ലേലവും നേരിട്ടുള്ള ബാങ്ക് പേയ്‌മെന്റും ലഭിക്കും.',
    },
  },
  {
    id: 'soil-health-card',
    code: 'SHC',
    title: 'Soil Health Card Scheme',
    ministry: 'Department of Agriculture & Cooperation',
    category: 'Soil & Input',
    benefitAmount: 'Free soil testing every 2 years across 12 nutrient parameters + custom NPK dosage advice',
    eligibility: 'All farmers across India via nearest Raitha Samparka Kendra (RSK) or Krishi Vigyan Kendra.',
    documents: ['Aadhaar Card', 'Survey / Plot Number', 'Soil Sample (~500g)'],
    helpline: 'soilhealth.dac.gov.in',
    summaryByLang: {
      'en-IN':
        'Soil Health Card provides free lab testing of pH, NPK, organic carbon, and micronutrients every two years, helping farmers cut excess fertilizer spending by 15 to 20 percent.',
      'kn-IN':
        'ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಕಾರ್ಡ್ ಯೋಜನೆಯಡಿ ಪ್ರತಿ ಎರಡು ವರ್ಷಗಳಿಗೊಮ್ಮೆ ಉಚಿತ ಮಣ್ಣು ಪರೀಕ್ಷೆ ಮತ್ತು ಸರಿಯಾದ NPK ಗೊಬ್ಬರ ಪ್ರಮಾಣದ ಸಲಹೆ ದೊರೆಯುತ್ತದೆ.',
      kanglish:
        'Soil Health Card nalli every 2 years free soil test (pH, NPK, micronutrients) sigutte, idarinda extra fertilizer kharchu 15 to 20 percent ulisabahudu.',
      'hi-IN':
        'मृदा स्वास्थ्य कार्ड के तहत हर दो साल में मुफ्त मिट्टी जांच और संतुलित NPK खाद की सिफारिश मिलती है जिससे खाद खर्च कम होता है।',
      'ta-IN':
        'மண் வள அட்டை திட்டம் 2 ஆண்டுகளுக்கு ஒருமுறை இலவச மண் பரிசோதனை மற்றும் சரியான உர அளவு பரிந்துரையை வழங்குகிறது.',
      'te-IN':
        'సాయిల్ హెల్త్ కార్డ్ ద్వారా ప్రతి రెండు సంవత్సరాలకు ఉచిత మట్టి పరీక్ష మరియు సరైన ఎరువుల మోతాదు సూచన లభిస్తుంది.',
      'ml-IN':
        'സോയിൽ ഹെൽത്ത് കാർഡ് പദ്ധതിയിലൂടെ രണ്ട് വർഷത്തിലൊരിക്കൽ സൗജന്യ മണ്ണ് പരിശോധനയും കൃത്യമായ വളപ്രയോഗ നിർദ്ദേശവും ലഭിക്കും.',
    },
  },
  {
    id: 'krishi-bhagya',
    code: 'STATE',
    title: 'Krishi Bhagya & State Farmer Welfare',
    ministry: 'Karnataka Dept. of Agriculture / State Agri Missions',
    category: 'State Welfare',
    benefitAmount: '80%–90% subsidy on farm ponds (Krishi Honda), polythene lining, drip/sprinkler sets & diesel pumps',
    eligibility: 'Dryland and small/marginal farmers registered under FRUITS Farmer ID in state agriculture offices.',
    documents: ['FRUITS Farmer ID', 'Aadhaar & Caste Certificate (if applicable)', 'RTC & Bank Passbook'],
    helpline: 'Raitha Samparka Kendra (RSK) / raitamitra.karnataka.gov.in',
    summaryByLang: {
      'en-IN':
        'Krishi Bhagya supports dryland farmers with 80 to 90 percent subsidy for rainwater harvesting farm ponds, polythene lining, micro-irrigation drip sets, and protective polyhouses.',
      'kn-IN':
        'ಕೃಷಿ ಭಾಗ್ಯ ಯೋಜನೆಯಡಿ ಒಣಭೂಮಿ ರೈತರಿಗೆ ಕೃಷಿ ಹೊಂಡ, ಪಾಲಿಥಿನ್ ಹೊದಿಕೆ, ಹನಿ ನೀರಾವರಿ ಮತ್ತು ಪಂಪ್‌ಸೆಟ್‌ಗಳಿಗೆ ಶೇ.80 ರಿಂದ 90 ರವರೆಗೆ ಸಹಾಯಧನ ಲಭ್ಯವಿದೆ.',
      kanglish:
        'Krishi Bhagya state scheme nalli dryland farmers ge Krishi Honda farm pond, lining, drip irrigation ge 80 to 90 percent subsidy sigutte via RSK.',
      'hi-IN':
        'कृषि भाग्य और राज्य किसान कल्याण योजनाओं के तहत खेत तालाब, ड्रिप सिंचाई और पंप सेट पर 80 से 90 प्रतिशत तक सब्सिडी मिलती है।',
      'ta-IN':
        'மாநில வேளாண் நலத்திட்டங்கள் மற்றும் கிருஷி பாக்யா மூலம் பண்ணைக்குட்டை மற்றும் சொட்டு நீர் பாசனத்திற்கு 80 முதல் 90 சதவீதம் மானியம் கிடைக்கும்.',
      'te-IN':
        'రాష్ట్ర రైతు సంక్షేమ మరియు కృషి భాగ్య పథకాల ద్వారా పంట కుంటలు మరియు డ్రిప్ ఇరిగేషన్‌కు 80 నుండి 90 శాతం సబ్సిడీ లభిస్తుంది.',
      'ml-IN':
        'സംസ്ഥാന കർഷക ക്ഷേമ പദ്ധതികളിലൂടെ ഫാം പോണ്ടുകൾക്കും ഡ്രിപ് ഇറിഗേഷനും 80 മുതൽ 90 ശതമാനം വരെ സബ്സിഡി ലഭിക്കും.',
    },
  },
];
