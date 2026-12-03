import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Clock,
  Flame,
  Navigation,
  PackageSearch,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sprout,
  Square,
  ThermometerSun,
  TrendingUp,
  Truck,
  Volume2,
  Wallet,
} from 'lucide-react';
import type {
  HarvestReminder,
  LanguageCode,
  RateBookItem,
  UserRole,
  WeatherData,
} from '../types/vaani';
import { ROLE_META, UI_LABELS_BY_LANG } from '../vaani/languages';
import { ALL_CROPS, computeBestMandiArbitrage, MARKET_DATA } from '../vaani/marketData';
import { CROP_MATURITY_PRESETS } from '../vaani/harvestNotifications';
import {
  buildSpoilageSpeechText,
  evaluateProduceSpoilage,
  PERISHABLE_CROPS,
  type PerishableCrop,
} from '../vaani/spoilage';
import { SmartInput } from './SmartInput';

interface InnovationsHubProps {
  language: LanguageCode;
  role: UserRole;
  activeState: string;
  weather: WeatherData;
  harvestReminders: HarvestReminder[];
  rateBook: RateBookItem[];
  speakingId: string | null;
  onSpeak: (id: string, text: string) => void;
  onAddRestockToGalla: (title: string, amount: number, location: string) => void;
}

const VEHICLE_PRESETS = [
  { id: 'ace', label: 'Tata Ace (750 kg)', capacityKg: 750 },
  { id: 'bolero', label: 'Bolero Pickup (1,500 kg)', capacityKg: 1500 },
  { id: 'eicher', label: 'Eicher Truck (4,000 kg)', capacityKg: 4000 },
];

export const InnovationsHub: React.FC<InnovationsHubProps> = ({
  language,
  role,
  activeState,
  weather,
  harvestReminders,
  rateBook,
  speakingId,
  onSpeak,
  onAddRestockToGalla,
}) => {
  // 1. Best Mandi Net-Profit Arbitrage Finder
  const [arbCrop, setArbCrop] = useState('Tomato');
  const [arbQtyStr, setArbQtyStr] = useState('25');
  const [arbUnit, setArbUnit] = useState<'Kg' | 'Quintal' | 'Crate'>('Crate');
  const [transportPerKmStr, setTransportPerKmStr] = useState('14');
  const [preferStateFirst, setPreferStateFirst] = useState(true);

  // 2. Live Heat & Spoilage Advisor
  const [selectedPerishable, setSelectedPerishable] = useState<PerishableCrop>('Tomato');

  // 3. Retail Low-Stock Reorder Advisor
  const [lowStockThresholdStr, setLowStockThresholdStr] = useState('50');
  const [reorderAddedMsg, setReorderAddedMsg] = useState<string | null>(null);

  // 4. Wholesaler Truck Load & Break-Even Dispatch Calculator
  const [truckCrop, setTruckCrop] = useState('Tomato');
  const [truckCratesStr, setTruckCratesStr] = useState('48');
  const [truckCrateKgStr, setTruckCrateKgStr] = useState('25');
  const [vehicleCapacityKg, setVehicleCapacityKg] = useState(1500);
  const [truckBuyRateStr, setTruckBuyRateStr] = useState('28');
  const [truckTargetSellStr, setTruckTargetSellStr] = useState('37');
  const [truckFreightStr, setTruckFreightStr] = useState('2800');
  const [truckHamaliStr, setTruckHamaliStr] = useState('650');
  const [truckCommPctStr, setTruckCommPctStr] = useState('5');

  const uiLabels = UI_LABELS_BY_LANG[language];
  const roleMeta = ROLE_META[role];

  const arbitrageResults = useMemo(
    () =>
      computeBestMandiArbitrage({
        crop: arbCrop || 'Tomato',
        quantity: Math.max(1, Number(arbQtyStr) || 1),
        unit: arbUnit,
        transportRatePerKm: Math.max(0, Number(transportPerKmStr) || 0),
        activeState,
        preferStateFirst,
      }),
    [arbCrop, arbQtyStr, arbUnit, transportPerKmStr, activeState, preferStateFirst],
  );
  const bestMandi = arbitrageResults[0];

  const spoilage = useMemo(
    () =>
      evaluateProduceSpoilage({
        crop: selectedPerishable,
        temperatureC: weather.temperatureC,
        humidityPct: weather.humidityPct,
        role,
      }),
    [selectedPerishable, weather.temperatureC, weather.humidityPct, role],
  );

  // Role Innovation 1: Farmer — Harvest Window Price & Yield Forecaster
  const harvestForecast = useMemo(() => {
    const activeRem = harvestReminders[0];
    const cropName = activeRem?.crop ?? 'Tomato';
    const areaAcres = activeRem?.areaAcres ?? 1.5;
    const preset = CROP_MATURITY_PRESETS.find(
      (p) => p.crop.toLowerCase() === cropName.toLowerCase(),
    );
    const estQuintals = Math.round((preset?.expectedYieldQuintalsPerAcre ?? 80) * areaAcres);
    const estCrates = estQuintals * 4;

    const cropMarkets = MARKET_DATA.filter((m) =>
      m.crop.toLowerCase().includes(cropName.toLowerCase()),
    );
    const stateMatch = cropMarkets.find(
      (m) => m.state.toLowerCase() === activeState.toLowerCase(),
    );
    const bestWholesale = [...cropMarkets].sort((a, b) => b.modalQuintal - a.modalQuintal)[0];
    const refApmc = stateMatch ?? cropMarkets[0] ?? MARKET_DATA[0];
    const refWholesale = bestWholesale ?? refApmc;

    const apmcRevenue = estQuintals * refApmc.modalQuintal;
    const wholesaleRevenue = estQuintals * refWholesale.modalQuintal;
    const recommendedWindow =
      weather.temperatureC >= 31
        ? '5:30 AM – 8:00 AM (before peak heat)'
        : '6:00 AM – 9:30 AM (cool morning window)';

    return {
      cropName,
      plotName: activeRem?.plotName ?? 'Primary Field',
      areaAcres,
      harvestDate: activeRem?.harvestDate ?? new Date().toISOString().slice(0, 10),
      estQuintals,
      estCrates,
      apmcMarket: refApmc.marketName,
      apmcModal: refApmc.modalQuintal,
      trend7d: refApmc.trend7dPct,
      wholesaleMarket: refWholesale.marketName,
      apmcRevenue,
      wholesaleRevenue,
      recommendedWindow,
    };
  }, [harvestReminders, activeState, weather.temperatureC]);

  // Role Innovation 2: Retail Shop — Smart Low-Stock Wholesale Reorder Advisor
  const reorderPlan = useMemo(() => {
    const threshold = Math.max(5, Number(lowStockThresholdStr) || 15);
    const lowItems = rateBook
      .filter((item) => item.stockQty < threshold)
      .map((item) => {
        const firstWord = item.crop.toLowerCase().split(/[\s(]/)[0];
        const candidates = MARKET_DATA.filter((m) =>
          m.crop.toLowerCase().includes(firstWord),
        );
        const stateCandidates = candidates.filter(
          (m) => m.state.toLowerCase() === activeState.toLowerCase(),
        );
        const pool = stateCandidates.length ? stateCandidates : candidates;
        const cheapest = [...pool].sort((a, b) => a.modalQuintal - b.modalQuintal)[0];
        const reorderQty = Math.max(15, threshold - item.stockQty + 15);
        const unitCost = cheapest
          ? item.unit === 'Crate (25kg)'
            ? cheapest.wholesaleCrate25Kg
            : Math.round((cheapest.modalQuintal / 100) * 10) / 10
          : item.buyRate;
        const estCost = Math.round(reorderQty * unitCost);
        return {
          item,
          reorderQty,
          cheapestHub: cheapest?.marketName ?? `${activeState} Wholesale Yard`,
          unitCost,
          estCost,
        };
      });
    const totalBudget = lowItems.reduce((sum, x) => sum + x.estCost, 0);
    return { threshold, lowItems, totalBudget };
  }, [rateBook, lowStockThresholdStr, activeState]);

  // Role Innovation 3: Wholesaler / Mandi — Truck Load & Break-Even Dispatch Calculator
  const truckCalc = useMemo(() => {
    const crates = Math.max(1, Number(truckCratesStr) || 1);
    const kgPerCrate = Math.max(1, Number(truckCrateKgStr) || 25);
    const totalKg = crates * kgPerCrate;
    const utilizationPct = Math.round((totalKg / Math.max(1, vehicleCapacityKg)) * 100);
    const buyRate = Math.max(0, Number(truckBuyRateStr) || 0);
    const targetSell = Math.max(0, Number(truckTargetSellStr) || 0);
    const freight = Math.max(0, Number(truckFreightStr) || 0);
    const hamali = Math.max(0, Number(truckHamaliStr) || 0);
    const commPct = Math.max(0, Number(truckCommPctStr) || 0);

    const purchaseCost = Math.round(totalKg * buyRate);
    const grossTargetRevenue = Math.round(totalKg * targetSell);
    const commCost = Math.round((grossTargetRevenue * commPct) / 100);
    const totalLandedCost = purchaseCost + freight + hamali + commCost;
    const breakEvenPerKg =
      totalKg > 0 ? Math.round(((purchaseCost + freight + hamali) / (totalKg * (1 - commPct / 100))) * 10) / 10 : 0;
    const targetNetProfit = grossTargetRevenue - totalLandedCost;

    return {
      totalKg,
      utilizationPct,
      purchaseCost,
      totalLandedCost,
      breakEvenPerKg,
      targetNetProfit,
    };
  }, [
    truckCratesStr,
    truckCrateKgStr,
    vehicleCapacityKg,
    truckBuyRateStr,
    truckTargetSellStr,
    truckFreightStr,
    truckHamaliStr,
    truckCommPctStr,
  ]);

  const arbSpeakId = 'best-mandi-arbitrage-speech';
  const arbSpeechText = bestMandi
    ? `Best net-profit mandi for ${arbQtyStr} ${arbUnit} of ${bestMandi.entry.crop} is ${bestMandi.entry.marketName} in ${bestMandi.entry.state}. Net in pocket is rupees ${bestMandi.netInPocket}, earning rupees ${bestMandi.extraProfitVsWorst} more than the lowest nearby mandi.`
    : 'Select a crop and quantity to compare nearby mandis.';

  const forecastSpeakId = 'harvest-forecast-speech';
  const forecastSpeechText = `Harvest yield and revenue forecast for ${harvestForecast.cropName} across ${harvestForecast.areaAcres} acres: Expected yield is ${harvestForecast.estQuintals} quintals or ${harvestForecast.estCrates} crates. At ${harvestForecast.apmcMarket}, expected gross revenue is rupees ${harvestForecast.apmcRevenue}. Recommended harvest window is ${harvestForecast.recommendedWindow}.`;

  const reorderSpeakId = 'retail-reorder-speech';
  const reorderSpeechText =
    reorderPlan.lowItems.length > 0
      ? `Retail low-stock reorder list has ${reorderPlan.lowItems.length} items needing restock for total budget rupees ${reorderPlan.totalBudget}. ${reorderPlan.lowItems
          .map((x) => `${x.item.crop}: buy ${x.reorderQty} ${x.item.unit} at ${x.cheapestHub}`)
          .join('. ')}.`
      : 'All Rate Book stock levels are healthy above your threshold.';

  const truckSpeakId = 'truck-dispatch-speech';
  const truckSpeechText = `Wholesaler dispatch plan for ${truckCalc.totalKg} kg of ${truckCrop}: Vehicle load utilization is ${truckCalc.utilizationPct} percent. Total landed cost is rupees ${truckCalc.totalLandedCost}, break-even selling rate is rupees ${truckCalc.breakEvenPerKg} per kg, and expected net profit is rupees ${truckCalc.targetNetProfit}.`;

  return (
    <section id="innovations" className="scroll-mt-32 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F5132] text-white">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">
              {uiLabels.innovationsHeading}
            </h2>
            <p className="text-xs text-slate-500">
              {uiLabels.innovationsSubtitle} · Active Persona: <strong>{roleMeta.label}</strong>
            </p>
          </div>
        </div>
      </div>

      {/* ROW 1: Arbitrage Finder + Heat Spoilage Advisor */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Best Mandi Net-Profit Arbitrage Finder */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#0F5132] border border-emerald-200">
                  <Navigation className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 sm:text-base">
                    {uiLabels.arbitrageTitle}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Compares top 4 nearby APMCs minus transport, commission &amp; hamali
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSpeak(arbSpeakId, arbSpeechText)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer ${
                  speakingId === arbSpeakId
                    ? 'bg-red-600 text-white'
                    : 'bg-[#0F5132] text-white hover:bg-[#0a3b24]'
                }`}
              >
                {speakingId === arbSpeakId ? (
                  <>
                    <Square className="h-3 w-3 fill-current" />
                    Stop
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5" />
                    Speak Best Mandi
                  </>
                )}
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <SmartInput
                  id="arb-crop-input"
                  label="Crop (Voice or Type)"
                  value={arbCrop}
                  onChange={setArbCrop}
                  language={language}
                />
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {ALL_CROPS.slice(0, 6).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setArbCrop(c)}
                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold cursor-pointer ${
                        arbCrop.toLowerCase() === c.toLowerCase()
                          ? 'bg-[#0F5132] text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-emerald-50'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 sm:col-span-4">
                <div className="flex-1">
                  <SmartInput
                    id="arb-qty-input"
                    label="Quantity"
                    value={arbQtyStr}
                    onChange={setArbQtyStr}
                    language={language}
                    numericOnly
                  />
                </div>
                <div className="w-24">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">Unit</label>
                  <select
                    aria-label="Arbitrage Unit"
                    value={arbUnit}
                    onChange={(e) => setArbUnit(e.target.value as 'Kg' | 'Quintal' | 'Crate')}
                    className="h-11 w-full rounded-xl border border-slate-300/90 bg-white px-2 text-xs font-bold text-slate-800 cursor-pointer"
                  >
                    <option value="Crate">Crate</option>
                    <option value="Quintal">Quintal</option>
                    <option value="Kg">Kg</option>
                  </select>
                </div>
              </div>

              <div className="sm:col-span-4">
                <SmartInput
                  id="arb-transport"
                  label="Transport (₹/km)"
                  value={transportPerKmStr}
                  onChange={setTransportPerKmStr}
                  language={language}
                  numericOnly
                  leadingIcon={<Truck className="h-4 w-4 text-slate-400" />}
                />
                <label className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preferStateFirst}
                    onChange={(e) => setPreferStateFirst(e.target.checked)}
                    className="rounded border-slate-300 accent-[#0F5132]"
                  />
                  Prioritize {activeState} first
                </label>
              </div>
            </div>

            {bestMandi && (
              <div className="mt-4 rounded-xl border-2 border-[#0F5132] bg-emerald-50/75 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#0F5132] px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                      <Award className="h-3.5 w-3.5" />
                      #1 Net-In-Pocket Mandi
                    </span>
                    <span className="text-sm font-extrabold text-slate-900">
                      {bestMandi.entry.marketName} ({bestMandi.entry.state})
                    </span>
                  </div>
                  <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-extrabold text-[#0F5132] border border-emerald-200">
                    +₹{bestMandi.extraProfitVsWorst.toLocaleString('en-IN')} Extra Profit
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-slate-700">
                  Net in pocket: <strong>₹{bestMandi.netInPocket.toLocaleString('en-IN')}</strong> (
                  ₹{bestMandi.netPerKg}/kg net for {bestMandi.totalKg} kg).
                </p>
              </div>
            )}

            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {arbitrageResults.map((item, idx) => (
                <div
                  key={item.entry.id}
                  className={`rounded-xl border p-3 ${
                    idx === 0 ? 'border-[#0F5132] bg-white shadow-xs' : 'border-slate-200 bg-slate-50/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold text-slate-900">
                      #{idx + 1} {item.entry.marketName}
                    </span>
                    <span className="text-[10px] font-bold text-slate-500">
                      {item.entry.distanceKm} km · {item.entry.state}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-baseline justify-between">
                    <span className="text-base font-extrabold text-[#0F5132]">
                      ₹{item.netInPocket.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-600">
                      Gross ₹{item.grossRevenue.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <p className="mt-1 text-[10px] text-slate-500">
                    Transport -₹{item.transportCost} · Comm -₹{item.commissionCost} · Hamali -₹
                    {item.hamaliCost}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Live Heat & Spoilage Advisor */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm lg:col-span-5">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700 border border-amber-200">
                  <ThermometerSun className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 sm:text-base">
                    {uiLabels.spoilageTitle}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Live {weather.temperatureC}°C &amp; {weather.humidityPct}% RH ({weather.locationName})
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSpeak('spoilage-advisor-speech', buildSpoilageSpeechText(spoilage, language))}
                className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer ${
                  speakingId === 'spoilage-advisor-speech'
                    ? 'bg-red-600 text-white'
                    : 'bg-[#0F5132] text-white hover:bg-[#0a3b24]'
                }`}
              >
                {speakingId === 'spoilage-advisor-speech' ? (
                  <Square className="h-3 w-3 fill-current" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
                Speak
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {PERISHABLE_CROPS.map((crop) => (
                <button
                  key={crop}
                  type="button"
                  onClick={() => setSelectedPerishable(crop)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold cursor-pointer ${
                    selectedPerishable === crop
                      ? 'border-[#0F5132] bg-[#0F5132] text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-[#0F5132]'
                  }`}
                >
                  {crop}
                </button>
              ))}
            </div>

            <div
              className={`mt-4 rounded-xl border p-4 ${
                spoilage.risk === 'high'
                  ? 'border-rose-200 bg-rose-50/90 text-rose-950'
                  : spoilage.risk === 'moderate'
                    ? 'border-amber-200 bg-amber-50/90 text-amber-950'
                    : 'border-emerald-200 bg-emerald-50/80 text-emerald-950'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase">
                  {spoilage.risk === 'high' ? (
                    <Flame className="h-4 w-4 text-rose-600" />
                  ) : spoilage.risk === 'moderate' ? (
                    <ShieldAlert className="h-4 w-4 text-amber-600" />
                  ) : (
                    <ShieldCheck className="h-4 w-4 text-[#0F5132]" />
                  )}
                  {spoilage.crop} Risk
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold text-white ${
                    spoilage.risk === 'high'
                      ? 'bg-rose-600'
                      : spoilage.risk === 'moderate'
                        ? 'bg-amber-600'
                        : 'bg-[#0F5132]'
                  }`}
                >
                  {spoilage.riskBadge}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <div className="rounded-lg bg-white/90 p-3 border border-black/5">
                  <div className="flex items-center gap-1 text-[10px] font-bold uppercase text-slate-500">
                    <Clock className="h-3 w-3" />
                    Ambient
                  </div>
                  <p className="mt-1 text-xl font-extrabold text-slate-900">
                    ~{spoilage.ambientHours} hrs
                  </p>
                </div>
                <div className="rounded-lg bg-white/90 p-3 border border-black/5">
                  <div className="flex items-center gap-1 text-[10px] font-bold uppercase text-[#0F5132]">
                    <Clock className="h-3 w-3" />
                    Shade / Cool
                  </div>
                  <p className="mt-1 text-xl font-extrabold text-[#0F5132]">
                    ~{spoilage.shadedCoolHours} hrs
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0F5132]">
                Action Plan for {roleMeta.label}
              </p>
              <p className="mt-1 text-xs font-semibold leading-relaxed text-slate-800">
                {spoilage.roleAdvice}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ROW 2: THREE NEW ROLE-SPECIFIC AGRI INNOVATIONS */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* 1. FARMER — Harvest Window Price & Yield Forecaster */}
        <div
          className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-sm transition-all ${
            role === 'farmer'
              ? 'border-[#0F5132] ring-2 ring-[#0F5132]/20'
              : 'border-slate-200/90'
          }`}
        >
          <div>
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F5132] text-white">
                  <Sprout className="h-4 w-4" />
                </div>
                <div>
                  <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#0F5132]">
                    Farmer Innovation
                  </span>
                  <h3 className="mt-0.5 text-sm font-extrabold text-slate-900">
                    Harvest Window Price &amp; Yield Forecaster
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSpeak(forecastSpeakId, forecastSpeechText)}
                aria-label="Speak harvest yield forecast"
                className={`rounded-lg p-1.5 cursor-pointer ${
                  speakingId === forecastSpeakId
                    ? 'bg-red-600 text-white'
                    : 'bg-emerald-50 text-[#0F5132] hover:bg-[#0F5132] hover:text-white'
                }`}
              >
                {speakingId === forecastSpeakId ? (
                  <Square className="h-3.5 w-3.5 fill-current" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 text-xs">
              <div className="flex justify-between font-bold text-slate-900">
                <span>
                  {harvestForecast.cropName} ({harvestForecast.areaAcres} Acres)
                </span>
                <span className="text-[#0F5132]">
                  {harvestForecast.trend7d >= 0 ? '+' : ''}
                  {harvestForecast.trend7d}% 7d trend
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-slate-600">
                Linked Schedule: {harvestForecast.plotName} · Due {harvestForecast.harvestDate}
              </p>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[10px] font-bold uppercase text-slate-500">Expected Yield</p>
                <p className="mt-1 text-base font-extrabold text-slate-900">
                  {harvestForecast.estQuintals} Qtl
                </p>
                <p className="text-[11px] text-slate-500">~{harvestForecast.estCrates} Crates</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[10px] font-bold uppercase text-[#0F5132]">Gross Revenue Range</p>
                <p className="mt-1 text-sm font-extrabold text-[#0F5132]">
                  ₹{Math.round(harvestForecast.apmcRevenue / 1000)}k – ₹
                  {Math.round(harvestForecast.wholesaleRevenue / 1000)}k
                </p>
                <p className="text-[11px] text-slate-500">APMC vs Wholesale</p>
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3 text-xs">
              <p className="flex items-center gap-1.5 font-bold text-[#0F5132]">
                <TrendingUp className="h-3.5 w-3.5" />
                Best Harvest Window Today
              </p>
              <p className="mt-1 font-semibold text-slate-800">
                {harvestForecast.recommendedWindow}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                Local APMC: {harvestForecast.apmcMarket} (₹{harvestForecast.apmcModal}/qtl) · Top Hub:{' '}
                {harvestForecast.wholesaleMarket}
              </p>
            </div>
          </div>
        </div>

        {/* 2. RETAIL SHOP — Smart Low-Stock Wholesale Reorder Advisor */}
        <div
          className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-sm transition-all ${
            role === 'retail'
              ? 'border-[#0F5132] ring-2 ring-[#0F5132]/20'
              : 'border-slate-200/90'
          }`}
        >
          <div>
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-white">
                  <PackageSearch className="h-4 w-4" />
                </div>
                <div>
                  <span className="rounded bg-teal-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-teal-800">
                    Retail Innovation
                  </span>
                  <h3 className="mt-0.5 text-sm font-extrabold text-slate-900">
                    Low-Stock Wholesale Reorder Advisor
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSpeak(reorderSpeakId, reorderSpeechText)}
                aria-label="Speak reorder list"
                className={`rounded-lg p-1.5 cursor-pointer ${
                  speakingId === reorderSpeakId
                    ? 'bg-red-600 text-white'
                    : 'bg-emerald-50 text-[#0F5132] hover:bg-[#0F5132] hover:text-white'
                }`}
              >
                {speakingId === reorderSpeakId ? (
                  <Square className="h-3.5 w-3.5 fill-current" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            <div className="mt-3">
              <SmartInput
                id="retail-low-stock-threshold"
                label="Alert When Rate Book Stock Below (Units)"
                value={lowStockThresholdStr}
                onChange={setLowStockThresholdStr}
                language={language}
                numericOnly
                inputClassName="!h-9 text-xs"
              />
            </div>

            <div className="mt-3 space-y-2 max-h-40 overflow-y-auto pr-0.5">
              {reorderPlan.lowItems.length === 0 ? (
                <p className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs font-semibold text-[#0F5132]">
                  All Rate Book stock levels are healthy above {reorderPlan.threshold} units.
                </p>
              ) : (
                reorderPlan.lowItems.map((row) => (
                  <div
                    key={row.item.id}
                    className="rounded-xl border border-amber-200 bg-amber-50/50 p-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{row.item.crop}</span>
                      <span className="inline-flex items-center gap-0.5 rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
                        <AlertTriangle className="h-2.5 w-2.5" />
                        {row.item.stockQty} left
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-600">
                      Restock <strong>+{row.reorderQty} {row.item.unit}</strong> via{' '}
                      <strong>{row.cheapestHub}</strong> (~₹{row.estCost.toLocaleString('en-IN')})
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-3 border-t border-slate-100 pt-3">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-semibold text-slate-600">Estimated Restock Budget:</span>
              <span className="text-sm font-extrabold text-[#0F5132]">
                ₹{reorderPlan.totalBudget.toLocaleString('en-IN')}
              </span>
            </div>
            {reorderAddedMsg && (
              <p className="mb-2 text-[11px] font-bold text-[#0F5132]">{reorderAddedMsg}</p>
            )}
            <button
              type="button"
              disabled={reorderPlan.totalBudget <= 0}
              onClick={() => {
                onAddRestockToGalla(
                  `Wholesale Restock (${reorderPlan.lowItems.map((x) => x.item.crop.split(' ')[0]).join(', ')})`,
                  reorderPlan.totalBudget,
                  reorderPlan.lowItems[0]?.cheapestHub ?? activeState,
                );
                setReorderAddedMsg('Posted wholesale restock estimate to Galla!');
                window.setTimeout(() => setReorderAddedMsg(null), 3500);
              }}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0F5132] px-3 py-2 text-xs font-bold text-white hover:bg-[#0a3b24] disabled:opacity-50 cursor-pointer"
            >
              <Wallet className="h-3.5 w-3.5" />
              Post Reorder Budget to Galla
            </button>
          </div>
        </div>

        {/* 3. WHOLESALER / MANDI — Truck Load & Break-Even Dispatch Calculator */}
        <div
          className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-sm transition-all ${
            role === 'wholesaler'
              ? 'border-[#0F5132] ring-2 ring-[#0F5132]/20'
              : 'border-slate-200/90'
          }`}
        >
          <div>
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-white">
                  <Truck className="h-4 w-4" />
                </div>
                <div>
                  <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-800">
                    Wholesaler Innovation
                  </span>
                  <h3 className="mt-0.5 text-sm font-extrabold text-slate-900">
                    Truck Load &amp; Break-Even Dispatch
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSpeak(truckSpeakId, truckSpeechText)}
                aria-label="Speak dispatch plan"
                className={`rounded-lg p-1.5 cursor-pointer ${
                  speakingId === truckSpeakId
                    ? 'bg-red-600 text-white'
                    : 'bg-emerald-50 text-[#0F5132] hover:bg-[#0F5132] hover:text-white'
                }`}
              >
                {speakingId === truckSpeakId ? (
                  <Square className="h-3.5 w-3.5 fill-current" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <SmartInput
                id="truck-crop"
                label="Crop"
                value={truckCrop}
                onChange={setTruckCrop}
                language={language}
                inputClassName="!h-9 text-xs"
              />
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">Vehicle</label>
                <select
                  aria-label="Vehicle Capacity"
                  value={vehicleCapacityKg}
                  onChange={(e) => setVehicleCapacityKg(Number(e.target.value))}
                  className="h-9 w-full rounded-xl border border-slate-300 bg-white px-2 text-xs font-bold text-slate-800 cursor-pointer"
                >
                  {VEHICLE_PRESETS.map((v) => (
                    <option key={v.id} value={v.capacityKg}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>
              <SmartInput
                id="truck-crates"
                label="Crates/Bags"
                value={truckCratesStr}
                onChange={setTruckCratesStr}
                language={language}
                numericOnly
                inputClassName="!h-9 text-xs"
              />
              <SmartInput
                id="truck-crate-kg"
                label="Kg / Crate"
                value={truckCrateKgStr}
                onChange={setTruckCrateKgStr}
                language={language}
                numericOnly
                inputClassName="!h-9 text-xs"
              />
              <SmartInput
                id="truck-buy-rate"
                label="Buy ₹/kg"
                value={truckBuyRateStr}
                onChange={setTruckBuyRateStr}
                language={language}
                numericOnly
                inputClassName="!h-9 text-xs"
              />
              <SmartInput
                id="truck-sell-rate"
                label="Target Sell ₹/kg"
                value={truckTargetSellStr}
                onChange={setTruckTargetSellStr}
                language={language}
                numericOnly
                inputClassName="!h-9 text-xs"
              />
              <SmartInput
                id="truck-freight"
                label="Freight (₹)"
                value={truckFreightStr}
                onChange={setTruckFreightStr}
                language={language}
                numericOnly
                inputClassName="!h-9 text-xs"
              />
              <div className="grid grid-cols-2 gap-1.5">
                <SmartInput
                  id="truck-hamali"
                  label="Hamali"
                  value={truckHamaliStr}
                  onChange={setTruckHamaliStr}
                  language={language}
                  numericOnly
                  inputClassName="!h-9 text-xs"
                />
                <SmartInput
                  id="truck-comm"
                  label="Comm%"
                  value={truckCommPctStr}
                  onChange={setTruckCommPctStr}
                  language={language}
                  numericOnly
                  inputClassName="!h-9 text-xs"
                />
              </div>
            </div>

            {/* Utilization Bar */}
            <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 text-xs">
              <div className="flex justify-between font-bold">
                <span className="text-slate-700">
                  Load Utilization ({truckCalc.totalKg} / {vehicleCapacityKg} kg)
                </span>
                <span
                  className={
                    truckCalc.utilizationPct > 100 ? 'text-rose-700' : 'text-[#0F5132]'
                  }
                >
                  {truckCalc.utilizationPct}%
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full rounded-full transition-all ${
                    truckCalc.utilizationPct > 100 ? 'bg-rose-600' : 'bg-[#0F5132]'
                  }`}
                  style={{ width: `${Math.min(100, truckCalc.utilizationPct)}%` }}
                />
              </div>
              <div className="mt-2.5 grid grid-cols-3 gap-1.5 text-center">
                <div className="rounded bg-white p-1.5 border border-slate-200">
                  <p className="text-[9px] font-bold uppercase text-slate-500">Landed Cost</p>
                  <p className="font-extrabold text-slate-900">
                    ₹{truckCalc.totalLandedCost.toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="rounded bg-white p-1.5 border border-slate-200">
                  <p className="text-[9px] font-bold uppercase text-amber-800">Break-Even</p>
                  <p className="font-extrabold text-amber-800">₹{truckCalc.breakEvenPerKg}/kg</p>
                </div>
                <div className="rounded bg-emerald-50 p-1.5 border border-emerald-200">
                  <p className="text-[9px] font-bold uppercase text-[#0F5132]">Net Profit</p>
                  <p
                    className={`font-extrabold ${
                      truckCalc.targetNetProfit >= 0 ? 'text-[#0F5132]' : 'text-rose-700'
                    }`}
                  >
                    ₹{truckCalc.targetNetProfit.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
