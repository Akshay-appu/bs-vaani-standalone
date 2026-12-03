import type { LanguageCode, MarketEntry, UserRole } from '../types/vaani';

export const SOUTH_INDIAN_STATES = [
  'Karnataka',
  'Tamil Nadu',
  'Andhra Pradesh',
  'Telangana',
  'Kerala',
] as const;

export const MARKET_DATA: MarketEntry[] = [
  // ================= KARNATAKA =================
  {
    id: 'ka-kolar-tomato',
    crop: 'Tomato',
    variety: 'Nati / Hybrid A-Grade',
    marketName: 'Kolar APMC',
    district: 'Kolar',
    state: 'Karnataka',
    marketType: 'APMC',
    minQuintal: 2250,
    modalQuintal: 2880,
    maxQuintal: 3380,
    wholesaleCrate25Kg: 745,
    commissionPct: 5.0,
    hamaliPerQuintal: 45,
    retailPerKg: 42,
    distanceKm: 18,
    arrivalTonnes: 640,
    trend: 'up',
    trendPct: 6.4,
    trend7dPct: 11.2,
    updatedAt: 'Today, 09:30 AM',
  },
  {
    id: 'ka-bangarapet-tomato',
    crop: 'Tomato',
    variety: 'Hybrid Crate',
    marketName: 'Bangarapet Mandi',
    district: 'Kolar',
    state: 'Karnataka',
    marketType: 'Mandi',
    minQuintal: 2100,
    modalQuintal: 2720,
    maxQuintal: 3180,
    wholesaleCrate25Kg: 705,
    commissionPct: 4.5,
    hamaliPerQuintal: 40,
    retailPerKg: 39,
    distanceKm: 6,
    arrivalTonnes: 215,
    trend: 'up',
    trendPct: 4.1,
    trend7dPct: 8.5,
    updatedAt: 'Today, 09:15 AM',
  },
  {
    id: 'ka-yeshwanthpur-tomato',
    crop: 'Tomato',
    variety: 'Sorted Wholesale',
    marketName: 'Yeshwanthpur Wholesale',
    district: 'Bengaluru Urban',
    state: 'Karnataka',
    marketType: 'Wholesale',
    minQuintal: 2550,
    modalQuintal: 3180,
    maxQuintal: 3650,
    wholesaleCrate25Kg: 815,
    commissionPct: 6.0,
    hamaliPerQuintal: 55,
    retailPerKg: 47,
    distanceKm: 74,
    arrivalTonnes: 520,
    trend: 'up',
    trendPct: 5.8,
    trend7dPct: 12.6,
    updatedAt: 'Today, 08:50 AM',
  },
  {
    id: 'ka-krmarket-tomato',
    crop: 'Tomato',
    variety: 'Retail Selection',
    marketName: 'KR Market Retail',
    district: 'Bengaluru Urban',
    state: 'Karnataka',
    marketType: 'Retail',
    minQuintal: 2800,
    modalQuintal: 3420,
    maxQuintal: 3900,
    wholesaleCrate25Kg: 870,
    commissionPct: 4.0,
    hamaliPerQuintal: 50,
    retailPerKg: 48,
    distanceKm: 69,
    arrivalTonnes: 185,
    trend: 'stable',
    trendPct: 1.2,
    trend7dPct: 6.1,
    updatedAt: 'Today, 10:00 AM',
  },
  {
    id: 'ka-chikkaballapur-potato',
    crop: 'Potato',
    variety: 'Jyoti Table Grade',
    marketName: 'Chikkaballapur APMC',
    district: 'Chikkaballapur',
    state: 'Karnataka',
    marketType: 'APMC',
    minQuintal: 1880,
    modalQuintal: 2380,
    maxQuintal: 2740,
    wholesaleCrate25Kg: 620,
    commissionPct: 5.0,
    hamaliPerQuintal: 40,
    retailPerKg: 35,
    distanceKm: 52,
    arrivalTonnes: 310,
    trend: 'stable',
    trendPct: 0.9,
    trend7dPct: 3.2,
    updatedAt: 'Today, 09:20 AM',
  },
  {
    id: 'ka-yeshwanthpur-onion',
    crop: 'Onion',
    variety: 'Bellary Red Big',
    marketName: 'Yeshwanthpur Wholesale',
    district: 'Bengaluru Urban',
    state: 'Karnataka',
    marketType: 'Wholesale',
    minQuintal: 2450,
    modalQuintal: 3140,
    maxQuintal: 3680,
    wholesaleCrate25Kg: 805,
    commissionPct: 6.0,
    hamaliPerQuintal: 50,
    retailPerKg: 46,
    distanceKm: 74,
    arrivalTonnes: 790,
    trend: 'up',
    trendPct: 7.8,
    trend7dPct: 14.3,
    updatedAt: 'Today, 08:50 AM',
  },
  {
    id: 'ka-hubballi-onion',
    crop: 'Onion',
    variety: 'Telagi Red',
    marketName: 'Hubballi APMC',
    district: 'Dharwad',
    state: 'Karnataka',
    marketType: 'APMC',
    minQuintal: 2200,
    modalQuintal: 2890,
    maxQuintal: 3420,
    wholesaleCrate25Kg: 740,
    commissionPct: 4.5,
    hamaliPerQuintal: 38,
    retailPerKg: 41,
    distanceKm: 135,
    arrivalTonnes: 610,
    trend: 'up',
    trendPct: 5.9,
    trend7dPct: 10.4,
    updatedAt: 'Today, 09:10 AM',
  },
  {
    id: 'ka-hubballi-drychilli',
    crop: 'Dry Chilli',
    variety: 'Byadgi Kaddi Red',
    marketName: 'Hubballi APMC',
    district: 'Dharwad',
    state: 'Karnataka',
    marketType: 'APMC',
    minQuintal: 14800,
    modalQuintal: 18400,
    maxQuintal: 22600,
    wholesaleCrate25Kg: 4660,
    commissionPct: 4.0,
    hamaliPerQuintal: 60,
    retailPerKg: 248,
    distanceKm: 135,
    arrivalTonnes: 165,
    trend: 'down',
    trendPct: -2.1,
    trend7dPct: -4.5,
    updatedAt: 'Today, 09:10 AM',
  },
  {
    id: 'ka-bangarapet-paddy',
    crop: 'Paddy',
    variety: 'Sona Masoori Fine',
    marketName: 'Bangarapet Mandi',
    district: 'Kolar',
    state: 'Karnataka',
    marketType: 'Mandi',
    minQuintal: 2350,
    modalQuintal: 2690,
    maxQuintal: 2940,
    wholesaleCrate25Kg: 690,
    commissionPct: 3.5,
    hamaliPerQuintal: 35,
    retailPerKg: 38,
    distanceKm: 6,
    arrivalTonnes: 420,
    trend: 'stable',
    trendPct: 0.5,
    trend7dPct: 2.1,
    updatedAt: 'Today, 09:00 AM',
  },
  {
    id: 'ka-chikkaballapur-ragi',
    crop: 'Ragi',
    variety: 'Cleaned Finger Millet',
    marketName: 'Chikkaballapur APMC',
    district: 'Chikkaballapur',
    state: 'Karnataka',
    marketType: 'APMC',
    minQuintal: 3520,
    modalQuintal: 3980,
    maxQuintal: 4260,
    wholesaleCrate25Kg: 1015,
    commissionPct: 3.5,
    hamaliPerQuintal: 35,
    retailPerKg: 54,
    distanceKm: 52,
    arrivalTonnes: 225,
    trend: 'up',
    trendPct: 2.2,
    trend7dPct: 5.4,
    updatedAt: 'Today, 09:25 AM',
  },
  {
    id: 'ka-mysuru-banana',
    crop: 'Banana',
    variety: 'Yelakki / Nanjangud',
    marketName: 'Mysuru Bandipalya',
    district: 'Mysuru',
    state: 'Karnataka',
    marketType: 'APMC',
    minQuintal: 3850,
    modalQuintal: 4680,
    maxQuintal: 5350,
    wholesaleCrate25Kg: 1195,
    commissionPct: 5.0,
    hamaliPerQuintal: 45,
    retailPerKg: 68,
    distanceKm: 118,
    arrivalTonnes: 240,
    trend: 'up',
    trendPct: 4.8,
    trend7dPct: 9.1,
    updatedAt: 'Today, 09:35 AM',
  },
  {
    id: 'ka-kolar-greenchilli',
    crop: 'Green Chilli',
    variety: 'G4 Fresh Spicy',
    marketName: 'Kolar APMC',
    district: 'Kolar',
    state: 'Karnataka',
    marketType: 'APMC',
    minQuintal: 4100,
    modalQuintal: 4950,
    maxQuintal: 5650,
    wholesaleCrate25Kg: 1265,
    commissionPct: 5.0,
    hamaliPerQuintal: 45,
    retailPerKg: 70,
    distanceKm: 18,
    arrivalTonnes: 140,
    trend: 'up',
    trendPct: 5.3,
    trend7dPct: 9.8,
    updatedAt: 'Today, 09:30 AM',
  },
  {
    id: 'ka-kolar-groundnut',
    crop: 'Groundnut',
    variety: 'TMV-2 Pods Dry',
    marketName: 'Kolar APMC',
    district: 'Kolar',
    state: 'Karnataka',
    marketType: 'APMC',
    minQuintal: 5850,
    modalQuintal: 6490,
    maxQuintal: 7100,
    wholesaleCrate25Kg: 1650,
    commissionPct: 3.5,
    hamaliPerQuintal: 40,
    retailPerKg: 94,
    distanceKm: 18,
    arrivalTonnes: 155,
    trend: 'up',
    trendPct: 2.9,
    trend7dPct: 4.6,
    updatedAt: 'Today, 09:12 AM',
  },
  {
    id: 'ka-hubballi-turdal',
    crop: 'Tur Dal',
    variety: 'Kalaburagi Red Gram',
    marketName: 'Hubballi APMC',
    district: 'Dharwad',
    state: 'Karnataka',
    marketType: 'APMC',
    minQuintal: 8950,
    modalQuintal: 9880,
    maxQuintal: 10650,
    wholesaleCrate25Kg: 2515,
    commissionPct: 3.0,
    hamaliPerQuintal: 42,
    retailPerKg: 138,
    distanceKm: 135,
    arrivalTonnes: 280,
    trend: 'down',
    trendPct: -1.5,
    trend7dPct: -2.8,
    updatedAt: 'Today, 09:15 AM',
  },

  // ================= TAMIL NADU =================
  {
    id: 'tn-koyambedu-tomato',
    crop: 'Tomato',
    variety: 'Nattu / Hybrid Box',
    marketName: 'Koyambedu Wholesale',
    district: 'Chennai',
    state: 'Tamil Nadu',
    marketType: 'Wholesale',
    minQuintal: 2500,
    modalQuintal: 3120,
    maxQuintal: 3600,
    wholesaleCrate25Kg: 800,
    commissionPct: 5.5,
    hamaliPerQuintal: 50,
    retailPerKg: 46,
    distanceKm: 82,
    arrivalTonnes: 840,
    trend: 'up',
    trendPct: 5.1,
    trend7dPct: 10.7,
    updatedAt: 'Today, 08:40 AM',
  },
  {
    id: 'tn-salem-tomato',
    crop: 'Tomato',
    variety: 'Farm Fresh Direct',
    marketName: 'Salem Uzhavar Sandhai',
    district: 'Salem',
    state: 'Tamil Nadu',
    marketType: 'Retail',
    minQuintal: 2650,
    modalQuintal: 3250,
    maxQuintal: 3700,
    wholesaleCrate25Kg: 825,
    commissionPct: 2.0,
    hamaliPerQuintal: 25,
    retailPerKg: 40,
    distanceKm: 12,
    arrivalTonnes: 195,
    trend: 'up',
    trendPct: 3.4,
    trend7dPct: 7.9,
    updatedAt: 'Today, 09:05 AM',
  },
  {
    id: 'tn-oddanchatram-onion',
    crop: 'Onion',
    variety: 'Sambar Small Shallot',
    marketName: 'Oddanchatram Mandi',
    district: 'Dindigul',
    state: 'Tamil Nadu',
    marketType: 'Mandi',
    minQuintal: 3400,
    modalQuintal: 4250,
    maxQuintal: 4900,
    wholesaleCrate25Kg: 1085,
    commissionPct: 4.5,
    hamaliPerQuintal: 40,
    retailPerKg: 62,
    distanceKm: 48,
    arrivalTonnes: 410,
    trend: 'up',
    trendPct: 6.8,
    trend7dPct: 13.5,
    updatedAt: 'Today, 09:15 AM',
  },
  {
    id: 'tn-madurai-banana',
    crop: 'Banana',
    variety: 'Poovan & Rasthali',
    marketName: 'Madurai Mattuthavani',
    district: 'Madurai',
    state: 'Tamil Nadu',
    marketType: 'APMC',
    minQuintal: 3300,
    modalQuintal: 4150,
    maxQuintal: 4850,
    wholesaleCrate25Kg: 1060,
    commissionPct: 4.0,
    hamaliPerQuintal: 42,
    retailPerKg: 60,
    distanceKm: 64,
    arrivalTonnes: 310,
    trend: 'up',
    trendPct: 3.7,
    trend7dPct: 6.4,
    updatedAt: 'Today, 09:20 AM',
  },
  {
    id: 'tn-salem-coconut',
    crop: 'Coconut',
    variety: 'Pollachi Mature Dehusked',
    marketName: 'Salem Uzhavar Sandhai',
    district: 'Salem',
    state: 'Tamil Nadu',
    marketType: 'Retail',
    minQuintal: 3100,
    modalQuintal: 3650,
    maxQuintal: 4100,
    wholesaleCrate25Kg: 930,
    commissionPct: 2.5,
    hamaliPerQuintal: 30,
    retailPerKg: 52,
    distanceKm: 12,
    arrivalTonnes: 220,
    trend: 'stable',
    trendPct: 1.1,
    trend7dPct: 4.2,
    updatedAt: 'Today, 09:10 AM',
  },
  {
    id: 'tn-koyambedu-greenchilli',
    crop: 'Green Chilli',
    variety: 'Samba Dark Green',
    marketName: 'Koyambedu Wholesale',
    district: 'Chennai',
    state: 'Tamil Nadu',
    marketType: 'Wholesale',
    minQuintal: 4300,
    modalQuintal: 5200,
    maxQuintal: 6050,
    wholesaleCrate25Kg: 1330,
    commissionPct: 5.5,
    hamaliPerQuintal: 48,
    retailPerKg: 74,
    distanceKm: 82,
    arrivalTonnes: 260,
    trend: 'up',
    trendPct: 4.9,
    trend7dPct: 8.8,
    updatedAt: 'Today, 08:45 AM',
  },

  // ================= ANDHRA PRADESH =================
  {
    id: 'ap-guntur-drychilli',
    crop: 'Dry Chilli',
    variety: 'Teja S17 Export Grade',
    marketName: 'Guntur Mirchi Yard',
    district: 'Guntur',
    state: 'Andhra Pradesh',
    marketType: 'APMC',
    minQuintal: 16200,
    modalQuintal: 19800,
    maxQuintal: 23400,
    wholesaleCrate25Kg: 5020,
    commissionPct: 3.5,
    hamaliPerQuintal: 55,
    retailPerKg: 265,
    distanceKm: 14,
    arrivalTonnes: 980,
    trend: 'up',
    trendPct: 4.6,
    trend7dPct: 8.9,
    updatedAt: 'Today, 09:00 AM',
  },
  {
    id: 'ap-madanapalle-tomato',
    crop: 'Tomato',
    variety: 'A-Grade Export Box',
    marketName: 'Madanapalle Tomato Market',
    district: 'Annamayya',
    state: 'Andhra Pradesh',
    marketType: 'APMC',
    minQuintal: 2300,
    modalQuintal: 2980,
    maxQuintal: 3520,
    wholesaleCrate25Kg: 765,
    commissionPct: 4.0,
    hamaliPerQuintal: 40,
    retailPerKg: 43,
    distanceKm: 42,
    arrivalTonnes: 760,
    trend: 'up',
    trendPct: 6.9,
    trend7dPct: 13.1,
    updatedAt: 'Today, 09:10 AM',
  },
  {
    id: 'ap-vijayawada-onion',
    crop: 'Onion',
    variety: 'Kurnool Red Medium',
    marketName: 'Vijayawada Rythu Bazaar',
    district: 'NTR',
    state: 'Andhra Pradesh',
    marketType: 'Retail',
    minQuintal: 2400,
    modalQuintal: 2950,
    maxQuintal: 3450,
    wholesaleCrate25Kg: 755,
    commissionPct: 2.0,
    hamaliPerQuintal: 30,
    retailPerKg: 38,
    distanceKm: 36,
    arrivalTonnes: 290,
    trend: 'stable',
    trendPct: 1.4,
    trend7dPct: 5.0,
    updatedAt: 'Today, 09:25 AM',
  },
  {
    id: 'ap-vijayawada-paddy',
    crop: 'Paddy',
    variety: 'BPT 5204 Samba',
    marketName: 'Vijayawada Rythu Bazaar',
    district: 'NTR',
    state: 'Andhra Pradesh',
    marketType: 'Mandi',
    minQuintal: 2380,
    modalQuintal: 2760,
    maxQuintal: 3040,
    wholesaleCrate25Kg: 710,
    commissionPct: 2.5,
    hamaliPerQuintal: 32,
    retailPerKg: 40,
    distanceKm: 36,
    arrivalTonnes: 540,
    trend: 'up',
    trendPct: 2.1,
    trend7dPct: 4.3,
    updatedAt: 'Today, 09:20 AM',
  },

  // ================= TELANGANA =================
  {
    id: 'ts-bowenpally-tomato',
    crop: 'Tomato',
    variety: 'Hybrid Wholesale Crate',
    marketName: 'Bowenpally Wholesale',
    district: 'Hyderabad',
    state: 'Telangana',
    marketType: 'Wholesale',
    minQuintal: 2450,
    modalQuintal: 3060,
    maxQuintal: 3580,
    wholesaleCrate25Kg: 790,
    commissionPct: 5.5,
    hamaliPerQuintal: 50,
    retailPerKg: 45,
    distanceKm: 68,
    arrivalTonnes: 690,
    trend: 'up',
    trendPct: 4.8,
    trend7dPct: 9.6,
    updatedAt: 'Today, 08:50 AM',
  },
  {
    id: 'ts-warangal-drychilli',
    crop: 'Dry Chilli',
    variety: 'Wonder Hot / US 341',
    marketName: 'Warangal Enumamula APMC',
    district: 'Warangal',
    state: 'Telangana',
    marketType: 'APMC',
    minQuintal: 15600,
    modalQuintal: 19100,
    maxQuintal: 22500,
    wholesaleCrate25Kg: 4840,
    commissionPct: 3.5,
    hamaliPerQuintal: 50,
    retailPerKg: 255,
    distanceKm: 15,
    arrivalTonnes: 620,
    trend: 'up',
    trendPct: 3.9,
    trend7dPct: 7.4,
    updatedAt: 'Today, 09:15 AM',
  },
  {
    id: 'ts-warangal-turdal',
    crop: 'Tur Dal',
    variety: 'Tandur Red Gram',
    marketName: 'Warangal Enumamula APMC',
    district: 'Warangal',
    state: 'Telangana',
    marketType: 'APMC',
    minQuintal: 9100,
    modalQuintal: 10150,
    maxQuintal: 10950,
    wholesaleCrate25Kg: 2580,
    commissionPct: 3.0,
    hamaliPerQuintal: 40,
    retailPerKg: 142,
    distanceKm: 15,
    arrivalTonnes: 340,
    trend: 'up',
    trendPct: 2.3,
    trend7dPct: 5.1,
    updatedAt: 'Today, 09:15 AM',
  },
  {
    id: 'ts-bowenpally-potato',
    crop: 'Potato',
    variety: 'Agra / Indore Cold Store',
    marketName: 'Bowenpally Wholesale',
    district: 'Hyderabad',
    state: 'Telangana',
    marketType: 'Wholesale',
    minQuintal: 1950,
    modalQuintal: 2480,
    maxQuintal: 2860,
    wholesaleCrate25Kg: 640,
    commissionPct: 5.0,
    hamaliPerQuintal: 45,
    retailPerKg: 36,
    distanceKm: 68,
    arrivalTonnes: 470,
    trend: 'stable',
    trendPct: 0.7,
    trend7dPct: 2.6,
    updatedAt: 'Today, 08:55 AM',
  },

  // ================= KERALA =================
  {
    id: 'kl-ernakulam-banana',
    crop: 'Banana',
    variety: 'Nendran Grade-1',
    marketName: 'Ernakulam Market',
    district: 'Ernakulam',
    state: 'Kerala',
    marketType: 'APMC',
    minQuintal: 4600,
    modalQuintal: 5450,
    maxQuintal: 6200,
    wholesaleCrate25Kg: 1390,
    commissionPct: 4.0,
    hamaliPerQuintal: 45,
    retailPerKg: 76,
    distanceKm: 10,
    arrivalTonnes: 285,
    trend: 'up',
    trendPct: 5.4,
    trend7dPct: 10.2,
    updatedAt: 'Today, 09:05 AM',
  },
  {
    id: 'kl-kozhikode-ginger',
    crop: 'Ginger',
    variety: 'Wayanad Fresh Bold',
    marketName: 'Kozhikode Palayam Wholesale',
    district: 'Kozhikode',
    state: 'Kerala',
    marketType: 'Wholesale',
    minQuintal: 8200,
    modalQuintal: 9600,
    maxQuintal: 11200,
    wholesaleCrate25Kg: 2450,
    commissionPct: 4.5,
    hamaliPerQuintal: 50,
    retailPerKg: 132,
    distanceKm: 64,
    arrivalTonnes: 175,
    trend: 'up',
    trendPct: 6.2,
    trend7dPct: 11.8,
    updatedAt: 'Today, 08:50 AM',
  },
  {
    id: 'kl-thrissur-coconut',
    crop: 'Coconut',
    variety: 'Malabar Mature Husked',
    marketName: 'Thrissur VFPCK',
    district: 'Thrissur',
    state: 'Kerala',
    marketType: 'Mandi',
    minQuintal: 3350,
    modalQuintal: 3920,
    maxQuintal: 4400,
    wholesaleCrate25Kg: 1005,
    commissionPct: 2.5,
    hamaliPerQuintal: 32,
    retailPerKg: 56,
    distanceKm: 44,
    arrivalTonnes: 320,
    trend: 'up',
    trendPct: 3.1,
    trend7dPct: 6.8,
    updatedAt: 'Today, 09:15 AM',
  },
  {
    id: 'kl-ernakulam-tomato',
    crop: 'Tomato',
    variety: 'Interstate Fresh Crate',
    marketName: 'Ernakulam Market',
    district: 'Ernakulam',
    state: 'Kerala',
    marketType: 'Retail',
    minQuintal: 2950,
    modalQuintal: 3580,
    maxQuintal: 4100,
    wholesaleCrate25Kg: 920,
    commissionPct: 4.5,
    hamaliPerQuintal: 48,
    retailPerKg: 52,
    distanceKm: 10,
    arrivalTonnes: 210,
    trend: 'up',
    trendPct: 4.2,
    trend7dPct: 9.0,
    updatedAt: 'Today, 09:20 AM',
  },
];

export const ALL_CROPS = Array.from(new Set(MARKET_DATA.map((m) => m.crop))).sort();

export interface MarketSummaryStats {
  apmcFloorPerKg: number;
  apmcMinQuintal: number;
  apmcModalQuintal: number;
  apmcMaxQuintal: number;
  apmcModalPerKg: number;
  wholesaleCrateAvg: number;
  wholesalePerKg: number;
  wholesaleQuintalAvg: number;
  avgCommissionPct: number;
  avgHamali: number;
  bestWholesaleHub: string;
  retailAvgPerKg: number;
  farmToRetailSpreadPct: number;
  directBuyerAdvantagePerKg: number;
  totalArrivalsTonnes: number;
  dominantTrend: 'up' | 'down' | 'stable';
}

export function computeMarketSummary(entries: MarketEntry[]): MarketSummaryStats {
  const list = entries.length ? entries : MARKET_DATA;

  const apmcMinQuintal = Math.min(...list.map((e) => e.minQuintal));
  const apmcMaxQuintal = Math.max(...list.map((e) => e.maxQuintal));
  const apmcModalQuintal = Math.round(
    list.reduce((sum, e) => sum + e.modalQuintal, 0) / list.length,
  );
  const apmcFloorPerKg = Math.round((apmcMinQuintal / 100) * 10) / 10;
  const apmcModalPerKg = Math.round((apmcModalQuintal / 100) * 10) / 10;

  const wholesaleCrateAvg = Math.round(
    list.reduce((sum, e) => sum + e.wholesaleCrate25Kg, 0) / list.length,
  );
  const wholesalePerKg = Math.round((wholesaleCrateAvg / 25) * 10) / 10;
  const wholesaleQuintalAvg = wholesaleCrateAvg * 4;
  const avgCommissionPct =
    Math.round((list.reduce((sum, e) => sum + e.commissionPct, 0) / list.length) * 10) / 10;
  const avgHamali = Math.round(
    list.reduce((sum, e) => sum + e.hamaliPerQuintal, 0) / list.length,
  );

  const sortedByModal = [...list].sort((a, b) => b.modalQuintal - a.modalQuintal);
  const bestWholesaleHub = sortedByModal[0]?.marketName ?? 'Yeshwanthpur Wholesale';

  const retailAvgPerKg =
    Math.round((list.reduce((sum, e) => sum + e.retailPerKg, 0) / list.length) * 10) / 10;

  const farmToRetailSpreadPct =
    apmcModalPerKg > 0
      ? Math.round(((retailAvgPerKg - apmcModalPerKg) / apmcModalPerKg) * 100)
      : 0;

  const directBuyerAdvantagePerKg = Math.max(
    0,
    Math.round((retailAvgPerKg * 0.86 - apmcModalPerKg) * 10) / 10,
  );

  const totalArrivalsTonnes = list.reduce((sum, e) => sum + e.arrivalTonnes, 0);
  const upCount = list.filter((e) => e.trend === 'up').length;
  const downCount = list.filter((e) => e.trend === 'down').length;
  const dominantTrend: 'up' | 'down' | 'stable' =
    upCount > downCount ? 'up' : downCount > upCount ? 'down' : 'stable';

  return {
    apmcFloorPerKg,
    apmcMinQuintal,
    apmcModalQuintal,
    apmcMaxQuintal,
    apmcModalPerKg,
    wholesaleCrateAvg,
    wholesalePerKg,
    wholesaleQuintalAvg,
    avgCommissionPct,
    avgHamali,
    bestWholesaleHub,
    retailAvgPerKg,
    farmToRetailSpreadPct,
    directBuyerAdvantagePerKg,
    totalArrivalsTonnes,
    dominantTrend,
  };
}

export interface ArbitrageOption {
  entry: MarketEntry;
  totalKg: number;
  grossRevenue: number;
  commissionCost: number;
  hamaliCost: number;
  transportCost: number;
  netInPocket: number;
  netPerKg: number;
  extraProfitVsWorst: number;
  extraProfitVsRunnerUp: number;
}

export function computeBestMandiArbitrage(params: {
  crop: string;
  quantity: number;
  unit: 'Kg' | 'Quintal' | 'Crate';
  transportRatePerKm: number;
  activeState: string;
  preferStateFirst: boolean;
}): ArbitrageOption[] {
  const totalKg =
    params.unit === 'Quintal'
      ? params.quantity * 100
      : params.unit === 'Crate'
        ? params.quantity * 25
        : params.quantity;

  const cropLower = params.crop.trim().toLowerCase();
  const exactCrop = MARKET_DATA.filter((m) => m.crop.toLowerCase().includes(cropLower));
  const pool = exactCrop.length ? exactCrop : MARKET_DATA.filter((m) => m.crop === 'Tomato');

  const prioritized = params.preferStateFirst
    ? [
        ...pool.filter((m) => m.state.toLowerCase() === params.activeState.toLowerCase()),
        ...pool.filter((m) => m.state.toLowerCase() !== params.activeState.toLowerCase()),
      ]
    : pool;

  const top4 = prioritized.slice(0, 4);
  const quintals = totalKg / 100;

  const scored = top4.map((entry) => {
    const grossRevenue = Math.round((entry.modalQuintal / 100) * totalKg);
    const commissionCost = Math.round((grossRevenue * entry.commissionPct) / 100);
    const hamaliCost = Math.round(entry.hamaliPerQuintal * quintals);
    const transportCost = Math.round(entry.distanceKm * params.transportRatePerKm);
    const netInPocket = Math.max(0, grossRevenue - commissionCost - hamaliCost - transportCost);
    const netPerKg = totalKg > 0 ? Math.round((netInPocket / totalKg) * 10) / 10 : 0;
    return {
      entry,
      totalKg,
      grossRevenue,
      commissionCost,
      hamaliCost,
      transportCost,
      netInPocket,
      netPerKg,
      extraProfitVsWorst: 0,
      extraProfitVsRunnerUp: 0,
    };
  });

  scored.sort((a, b) => b.netInPocket - a.netInPocket);
  const worstNet = scored[scored.length - 1]?.netInPocket ?? 0;
  const runnerUpNet = scored[1]?.netInPocket ?? worstNet;

  return scored.map((item, idx) => ({
    ...item,
    extraProfitVsWorst: item.netInPocket - worstNet,
    extraProfitVsRunnerUp: idx === 0 ? item.netInPocket - runnerUpNet : 0,
  }));
}

export function buildMarketSpeechSummary(params: {
  entries: MarketEntry[];
  cropLabel: string;
  role: UserRole;
  lang: LanguageCode;
}): string {
  const { entries, cropLabel, role, lang } = params;
  const summary = computeMarketSummary(entries);
  const label = cropLabel || 'selected crops';

  const roleNote =
    role === 'farmer'
      ? `Direct buyer selling can add about rupees ${summary.directBuyerAdvantagePerKg} per kg over APMC modal.`
      : role === 'retail'
        ? `Average farm to retail spread is ${summary.farmToRetailSpreadPct} percent with retail averaging rupees ${summary.retailAvgPerKg} per kg.`
        : `Top wholesale hub is ${summary.bestWholesaleHub} with average commission ${summary.avgCommissionPct} percent and total arrivals ${summary.totalArrivalsTonnes} tonnes.`;

  switch (lang) {
    case 'kn-IN':
      return `${label} ಮಾರುಕಟ್ಟೆ ಸಾರಾಂಶ: APMC ಸರಾಸರಿ ದರ ಕ್ವಿಂಟಾಲ್‌ಗೆ ${summary.apmcModalQuintal} ರೂಪಾಯಿ, ಅಂದರೆ ಕೆಜಿಗೆ ${summary.apmcModalPerKg} ರೂಪಾಯಿ. ಹೋಲ್‌ಸೇಲ್ ಕ್ರೇಟ್ ${summary.wholesaleCrateAvg} ರೂಪಾಯಿ, ಚಿಲ್ಲರೆ ದರ ಕೆಜಿಗೆ ${summary.retailAvgPerKg} ರೂಪಾಯಿ. ಪ್ರಮುಖ ಮಾರುಕಟ್ಟೆ ${summary.bestWholesaleHub}.`;
    case 'ta-IN':
      return `${label} சந்தை நிலவரம்: APMC மாதிரி விலை குவிண்டாலுக்கு ${summary.apmcModalQuintal} ரூபாய், கிலோவுக்கு ${summary.apmcModalPerKg} ரூபாய். மொத்த கிரேட் விலை ${summary.wholesaleCrateAvg} ரூபாய், சில்லறை விலை கிலோ ${summary.retailAvgPerKg} ரூபாய்.`;
    case 'te-IN':
      return `${label} మార్కెట్ నివేదిక: APMC మోడల్ ధర క్వింటాల్‌కు ${summary.apmcModalQuintal} రూపాయలు, కిలోకు ${summary.apmcModalPerKg} రూపాయలు. హోల్‌సేల్ క్రేట్ ${summary.wholesaleCrateAvg} రూపాయలు, రిటైల్ ధర కిలో ${summary.retailAvgPerKg} రూపాయలు.`;
    case 'ml-IN':
      return `${label} വിപണി വിവരം: APMC മോഡൽ വില ക്വിന്റലിന് ${summary.apmcModalQuintal} രൂപ, കിലോയ്ക്ക് ${summary.apmcModalPerKg} രൂപ. ഹോൾസെയിൽ ക്രേറ്റ് ${summary.wholesaleCrateAvg} രൂപ, റീട്ടെയിൽ വില കിലോയ്ക്ക് ${summary.retailAvgPerKg} രൂപ.`;
    case 'hi-IN':
      return `${label} बाज़ार सारांश: APMC मॉडल भाव ${summary.apmcModalQuintal} रुपये प्रति क्विंटल (${summary.apmcModalPerKg} रुपये प्रति किलो) है। थोक क्रेट ${summary.wholesaleCrateAvg} रुपये और खुदरा भाव ${summary.retailAvgPerKg} रुपये प्रति किलो है।`;
    case 'kanglish':
      return `${label} market summary: APMC modal rate quintal ge ${summary.apmcModalQuintal} rupees, per kg ${summary.apmcModalPerKg} rupees. Wholesale crate ${summary.wholesaleCrateAvg} rupees, retail ${summary.retailAvgPerKg} rupees per kg. Best hub ${summary.bestWholesaleHub}.`;
    default:
      return `Market summary for ${label}: APMC modal rate is rupees ${summary.apmcModalQuintal} per quintal, or rupees ${summary.apmcModalPerKg} per kg. Wholesale 25 kg crate averages rupees ${summary.wholesaleCrateAvg}, and local retail averages rupees ${summary.retailAvgPerKg} per kg. ${roleNote}`;
  }
}
