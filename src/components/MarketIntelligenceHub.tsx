import React, { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpDown,
  ArrowUpRight,
  BarChart3,
  Building2,
  Calculator,
  Check,
  ClipboardCopy,
  MessageSquare,
  Minus,
  Scale,
  Search,
  ShoppingBag,
  Square,
  Store,
  TrendingUp,
  Volume2,
  Warehouse,
} from 'lucide-react';
import {
  buildRateCardBroadcastText,
  copyShareText,
  openWhatsAppShare,
} from '../vaani/whatsappShare';
import type {
  LanguageCode,
  MarketEntry,
  MarketTierFilter,
  PattiDraft,
  UserRole,
} from '../types/vaani';
import { ROLE_META, UI_LABELS_BY_LANG } from '../vaani/languages';
import {
  buildMarketSpeechSummary,
  computeMarketSummary,
  MARKET_DATA,
  SOUTH_INDIAN_STATES,
} from '../vaani/marketData';
import { SmartInput } from './SmartInput';

interface MarketIntelligenceHubProps {
  language: LanguageCode;
  role: UserRole;
  activeState: string;
  stateFilter: string;
  onStateFilterChange: (state: string) => void;
  cropFilter: string;
  onCropFilterChange: (val: string) => void;
  locationFilter: string;
  onLocationFilterChange: (val: string) => void;
  speakingId: string | null;
  onSpeak: (id: string, text: string) => void;
  onLoadIntoPatti: (draft: PattiDraft) => void;
}

type SortKey =
  | 'crop'
  | 'modalQuintal'
  | 'wholesaleCrate25Kg'
  | 'retailPerKg'
  | 'spread'
  | 'distanceKm'
  | 'trend7dPct';

export const MarketIntelligenceHub: React.FC<MarketIntelligenceHubProps> = ({
  language,
  role,
  activeState,
  stateFilter,
  onStateFilterChange,
  cropFilter,
  onCropFilterChange,
  locationFilter,
  onLocationFilterChange,
  speakingId,
  onSpeak,
  onLoadIntoPatti,
}) => {
  const [tierFilter, setTierFilter] = useState<MarketTierFilter>('ALL');
  const [sortKey, setSortKey] = useState<SortKey>('distanceKm');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [copiedMarketBroadcast, setCopiedMarketBroadcast] = useState(false);

  const ui = UI_LABELS_BY_LANG[language];

  const tierPills: Array<{ id: MarketTierFilter; label: string }> = [
    { id: 'ALL', label: ui.allMarketsPill },
    { id: 'APMC', label: 'APMC' },
    { id: 'Mandi', label: 'Mandi' },
    { id: 'Wholesale', label: 'Wholesale' },
    { id: 'Retail', label: 'Retail' },
  ];

  const filteredEntries = useMemo(() => {
    const cropNeedle = cropFilter.trim().toLowerCase();
    const locNeedle = locationFilter.trim().toLowerCase();

    const matched = MARKET_DATA.filter((item) => {
      const tierOk = tierFilter === 'ALL' || item.marketType === tierFilter;
      const stateOk =
        stateFilter === 'ALL' || item.state.toLowerCase() === stateFilter.toLowerCase();
      const cropOk =
        !cropNeedle ||
        item.crop.toLowerCase().includes(cropNeedle) ||
        item.variety.toLowerCase().includes(cropNeedle);
      const locOk =
        !locNeedle ||
        item.marketName.toLowerCase().includes(locNeedle) ||
        item.district.toLowerCase().includes(locNeedle) ||
        item.state.toLowerCase().includes(locNeedle);
      return tierOk && stateOk && cropOk && locOk;
    });

    return [...matched].sort((a, b) => {
      if (stateFilter === 'ALL') {
        const aIsState = a.state.toLowerCase() === activeState.toLowerCase() ? 1 : 0;
        const bIsState = b.state.toLowerCase() === activeState.toLowerCase() ? 1 : 0;
        if (aIsState !== bIsState) return bIsState - aIsState;
      }

      const spreadA =
        a.modalQuintal > 0
          ? ((a.retailPerKg - a.modalQuintal / 100) / (a.modalQuintal / 100)) * 100
          : 0;
      const spreadB =
        b.modalQuintal > 0
          ? ((b.retailPerKg - b.modalQuintal / 100) / (b.modalQuintal / 100)) * 100
          : 0;

      if (sortKey === 'crop') {
        return sortDir === 'asc'
          ? a.crop.localeCompare(b.crop)
          : b.crop.localeCompare(a.crop);
      }

      const valA = sortKey === 'spread' ? spreadA : a[sortKey];
      const valB = sortKey === 'spread' ? spreadB : b[sortKey];
      return sortDir === 'asc' ? valA - valB : valB - valA;
    });
  }, [cropFilter, locationFilter, tierFilter, stateFilter, activeState, sortKey, sortDir]);

  const summary = useMemo(() => computeMarketSummary(filteredEntries), [filteredEntries]);
  const roleMeta = ROLE_META[role];

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'distanceKm' ? 'asc' : 'desc');
    }
  };

  const speakId = 'market-hub-summary';
  const isSpeaking = speakingId === speakId;

  const handleLoadRowToPatti = (entry: MarketEntry) => {
    onLoadIntoPatti({
      cropOrItem: `${entry.crop} (${entry.variety})`,
      quantity: 250,
      unit: 'Kg',
      bagCount: 10,
      kgPerBag: 25,
      rate: Math.round((entry.modalQuintal / 100) * 10) / 10,
      commissionPct: entry.commissionPct,
      hamaliDeduction: Math.round(entry.hamaliPerQuintal * 2.5),
      weighingDeduction: 40,
      transportDeduction: entry.distanceKm * 10,
      marketLocation: `${entry.marketName}, ${entry.state}`,
    });
    const el = document.getElementById('records-patti');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const maxBarPrice = Math.max(
    summary.apmcFloorPerKg,
    summary.apmcModalPerKg,
    summary.wholesalePerKg,
    summary.retailAvgPerKg,
    1,
  );

  const fairPriceStages = [
    {
      label: 'APMC Floor (Min)',
      priceKg: summary.apmcFloorPerKg,
      pctOfRetail: Math.round((summary.apmcFloorPerKg / maxBarPrice) * 100),
      barColor: 'bg-slate-500',
      note: 'Minimum floor auction',
    },
    {
      label: 'Mandi Modal',
      priceKg: summary.apmcModalPerKg,
      pctOfRetail: Math.round((summary.apmcModalPerKg / maxBarPrice) * 100),
      barColor: 'bg-[#0F5132]',
      note: 'Primary farmer realization',
    },
    {
      label: 'Wholesale Bulk',
      priceKg: summary.wholesalePerKg,
      pctOfRetail: Math.round((summary.wholesalePerKg / maxBarPrice) * 100),
      barColor: 'bg-emerald-600',
      note: `+${Math.max(0, Math.round(((summary.wholesalePerKg - summary.apmcModalPerKg) / Math.max(1, summary.apmcModalPerKg)) * 100))}% over modal`,
    },
    {
      label: 'Retail Shelf',
      priceKg: summary.retailAvgPerKg,
      pctOfRetail: Math.round((summary.retailAvgPerKg / maxBarPrice) * 100),
      barColor: 'bg-teal-600',
      note: `+${summary.farmToRetailSpreadPct}% farm-to-retail spread`,
    },
  ];

  const activeScopeLabel = stateFilter === 'ALL' ? `All 5 States (${activeState} first)` : stateFilter;

  return (
    <section
      id="market-hub"
      className="scroll-mt-32 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#0F5132] border border-emerald-200/70">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">{ui.marketHeading}</h2>
            <p className="text-xs text-slate-500">
              {ui.marketSubtitle} · Active View:{' '}
              <strong className="text-[#0F5132]">{activeScopeLabel}</strong>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              openWhatsAppShare(
                buildRateCardBroadcastText({
                  language,
                  businessName: 'BS Vaani Market Hub',
                  location: activeScopeLabel,
                  marketEntries: filteredEntries,
                }),
              )
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-[#0F5132] hover:bg-[#0F5132] hover:text-white cursor-pointer"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            WhatsApp Rates
          </button>
          <button
            type="button"
            onClick={() => {
              void copyShareText(
                buildRateCardBroadcastText({
                  language,
                  businessName: 'BS Vaani Market Hub',
                  location: activeScopeLabel,
                  marketEntries: filteredEntries,
                }),
              );
              setCopiedMarketBroadcast(true);
              window.setTimeout(() => setCopiedMarketBroadcast(false), 2000);
            }}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-bold text-slate-700 hover:border-[#0F5132] cursor-pointer"
          >
            {copiedMarketBroadcast ? (
              <Check className="h-3.5 w-3.5 text-[#0F5132]" />
            ) : (
              <ClipboardCopy className="h-3.5 w-3.5" />
            )}
            {copiedMarketBroadcast ? 'Copied' : 'Copy'}
          </button>
          <button
            type="button"
            onClick={() =>
              onSpeak(
                speakId,
                buildMarketSpeechSummary({
                  entries: filteredEntries,
                  cropLabel: cropFilter || `${stateFilter === 'ALL' ? activeState : stateFilter} crops`,
                  role,
                  lang: language,
                }),
              )
            }
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              isSpeaking
                ? 'bg-red-600 text-white'
                : 'bg-[#0F5132] text-white hover:bg-[#0a3b24]'
            }`}
          >
            {isSpeaking ? (
              <>
                <Square className="h-3.5 w-3.5 fill-current" />
                {ui.stopAudio}
              </>
            ) : (
              <>
                <Volume2 className="h-3.5 w-3.5" />
                {ui.speakMarketSummary}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Role Focus Banner + Synchronized State Filter Pills */}
      <div className="mt-4 flex flex-col gap-2.5 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs font-bold text-[#0F5132]">{roleMeta.focusLabel}</p>
          <p className="text-xs text-slate-700">{roleMeta.marketTip}</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['ALL', ...SOUTH_INDIAN_STATES] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => onStateFilterChange(st)}
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                stateFilter === st
                  ? 'border-[#0F5132] bg-[#0F5132] text-white'
                  : 'border-emerald-200 bg-white text-slate-700 hover:border-[#0F5132]'
              }`}
            >
              {st === 'ALL' ? ui.allStatesPill : st}
            </button>
          ))}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="mt-4 grid gap-3 md:grid-cols-12">
        <div className="md:col-span-4">
          <SmartInput
            id="market-crop-search"
            label="Crop Search (Voice or Text)"
            value={cropFilter}
            onChange={onCropFilterChange}
            language={language}
            clearable
            leadingIcon={<Search className="h-4 w-4 text-slate-400" />}
            placeholder="Tomato, Onion, Chilli, Banana, Coconut, Ginger..."
          />
        </div>
        <div className="md:col-span-4">
          <SmartInput
            id="market-location-search"
            label="District / Market Hub (GPS or Voice)"
            value={locationFilter}
            onChange={onLocationFilterChange}
            language={language}
            enableLocation
            clearable
            onLocationDetected={(loc) => {
              onLocationFilterChange(loc.district);
              onStateFilterChange(loc.state);
            }}
            placeholder="Kolar, Koyambedu, Guntur, Bowenpally, Ernakulam..."
          />
        </div>
        <div className="flex flex-col justify-end md:col-span-4">
          <span className="mb-1.5 text-xs font-semibold tracking-wide text-slate-700">
            Market Tier Filter
          </span>
          <div className="flex flex-wrap gap-1.5">
            {tierPills.map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setTierFilter(pill.id)}
                className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                  tierFilter === pill.id
                    ? 'border-[#0F5132] bg-[#0F5132] text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-[#0F5132] hover:text-[#0F5132]'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3 Comparison Summary Cards */}
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <div
          className={`rounded-2xl border p-4 transition-all ${
            role === 'farmer'
              ? 'border-[#0F5132] bg-emerald-50/40 ring-2 ring-[#0F5132]/15'
              : 'border-slate-200 bg-slate-50/60'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F5132] text-white">
                <Scale className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">APMC &amp; Regulated Mandi</h3>
                <p className="text-[11px] text-slate-500">Min / Modal / Max Auction</p>
              </div>
            </div>
            <span
              className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                summary.dominantTrend === 'up'
                  ? 'bg-emerald-100 text-[#0F5132]'
                  : summary.dominantTrend === 'down'
                    ? 'bg-rose-100 text-rose-700'
                    : 'bg-slate-200 text-slate-700'
              }`}
            >
              {summary.dominantTrend === 'up' && <ArrowUpRight className="h-3 w-3" />}
              {summary.dominantTrend === 'down' && <ArrowDownRight className="h-3 w-3" />}
              {summary.dominantTrend === 'stable' && <Minus className="h-3 w-3" />}
              {summary.dominantTrend === 'up' ? 'Firm' : summary.dominantTrend === 'down' ? 'Soft' : 'Steady'}
            </span>
          </div>

          <div className="mt-3.5 grid grid-cols-3 gap-2 rounded-xl border border-slate-200/80 bg-white p-3 text-center">
            <div>
              <p className="text-[10px] font-semibold uppercase text-slate-500">Min / Qtl</p>
              <p className="mt-0.5 text-sm font-bold text-slate-800">
                ₹{summary.apmcMinQuintal.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="border-x border-slate-100">
              <p className="text-[10px] font-semibold uppercase text-[#0F5132]">Modal / Qtl</p>
              <p className="mt-0.5 text-base font-extrabold text-[#0F5132]">
                ₹{summary.apmcModalQuintal.toLocaleString('en-IN')}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase text-slate-500">Max / Qtl</p>
              <p className="mt-0.5 text-sm font-bold text-slate-800">
                ₹{summary.apmcMaxQuintal.toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between text-xs text-slate-600">
            <span>
              Modal/Kg: <strong className="text-slate-900">₹{summary.apmcModalPerKg}/kg</strong>
            </span>
            <span>
              Arrivals: <strong className="text-slate-900">{summary.totalArrivalsTonnes.toLocaleString('en-IN')} T</strong>
            </span>
          </div>
        </div>

        <div
          className={`rounded-2xl border p-4 transition-all ${
            role === 'wholesaler'
              ? 'border-[#0F5132] bg-emerald-50/40 ring-2 ring-[#0F5132]/15'
              : 'border-slate-200 bg-slate-50/60'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-white">
                <Warehouse className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Wholesale Bulk Market</h3>
                <p className="text-[11px] text-slate-500">25 Kg Crate &amp; Yard Arbitrage</p>
              </div>
            </div>
            <Building2 className="h-4 w-4 text-slate-400" />
          </div>

          <div className="mt-3.5 grid grid-cols-2 gap-2 rounded-xl border border-slate-200/80 bg-white p-3">
            <div>
              <p className="text-[10px] font-semibold uppercase text-slate-500">Avg 25 Kg Crate</p>
              <p className="mt-0.5 text-base font-extrabold text-slate-900">
                ₹{summary.wholesaleCrateAvg.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="border-l border-slate-100 pl-3">
              <p className="text-[10px] font-semibold uppercase text-slate-500">Comm + Hamali</p>
              <p className="mt-0.5 text-sm font-bold text-slate-800">
                {summary.avgCommissionPct}% · ₹{summary.avgHamali}/qtl
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between text-xs text-slate-600">
            <span className="truncate">
              Best Hub: <strong className="text-[#0F5132]">{summary.bestWholesaleHub}</strong>
            </span>
          </div>
        </div>

        <div
          className={`rounded-2xl border p-4 transition-all ${
            role === 'retail'
              ? 'border-[#0F5132] bg-emerald-50/40 ring-2 ring-[#0F5132]/15'
              : 'border-slate-200 bg-slate-50/60'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-white">
                <Store className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Retail &amp; Local Market</h3>
                <p className="text-[11px] text-slate-500">Shelf Price &amp; Direct-Buyer Spread</p>
              </div>
            </div>
            <ShoppingBag className="h-4 w-4 text-slate-400" />
          </div>

          <div className="mt-3.5 grid grid-cols-2 gap-2 rounded-xl border border-slate-200/80 bg-white p-3">
            <div>
              <p className="text-[10px] font-semibold uppercase text-slate-500">Avg Retail / Kg</p>
              <p className="mt-0.5 text-base font-extrabold text-slate-900">
                ₹{summary.retailAvgPerKg}/kg
              </p>
            </div>
            <div className="border-l border-slate-100 pl-3">
              <p className="text-[10px] font-semibold uppercase text-slate-500">Farm-to-Retail Spread</p>
              <p className="mt-0.5 text-base font-extrabold text-teal-700">
                +{summary.farmToRetailSpreadPct}%
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between text-xs text-slate-600">
            <span>
              Direct-Buyer Gain:{' '}
              <strong className="text-[#0F5132]">+₹{summary.directBuyerAdvantagePerKg}/kg</strong>
            </span>
            <span className="text-[11px] text-slate-400">{filteredEntries.length} listings</span>
          </div>
        </div>
      </div>

      {/* Fair-Price Visualizer Bars */}
      <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/75 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-[#0F5132]" />
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
              {ui.fairPriceTitle} ({cropFilter || activeScopeLabel} · ₹/Kg)
            </h3>
          </div>
          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-[#0F5132]">
            Live Value-Chain Margin: +{summary.farmToRetailSpreadPct}%
          </span>
        </div>

        <div className="mt-3.5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {fairPriceStages.map((stage) => (
            <div key={stage.label} className="rounded-xl border border-slate-200 bg-white p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700">{stage.label}</span>
                <span className="font-extrabold text-slate-900">₹{stage.priceKg}/kg</span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${stage.barColor}`}
                  style={{ width: `${Math.max(12, stage.pctOfRetail)}%` }}
                />
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500">{stage.note}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Market Directory Table */}
      <div className="mt-5 overflow-hidden rounded-xl border border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 px-4 py-2.5 border-b border-slate-200">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            South India District &amp; Market Directory ({filteredEntries.length} records)
          </h3>
          <span className="text-[11px] text-slate-500">
            Showing: <strong>{activeScopeLabel}</strong> · Click headers to sort
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-white text-[11px] font-bold uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-3.5 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort('crop')}
                    className="inline-flex items-center gap-1 hover:text-[#0F5132] cursor-pointer"
                  >
                    Crop &amp; Variety
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3.5 py-3">Market &amp; State</th>
                <th className="px-3.5 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort('distanceKm')}
                    className="inline-flex items-center gap-1 hover:text-[#0F5132] cursor-pointer"
                  >
                    Dist.
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th
                  className={`px-3.5 py-3 ${
                    role === 'farmer' ? 'bg-emerald-50/90 text-[#0F5132]' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleSort('modalQuintal')}
                    className="inline-flex items-center gap-1 hover:text-[#0F5132] cursor-pointer"
                  >
                    APMC Modal
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th
                  className={`px-3.5 py-3 ${
                    role === 'wholesaler' ? 'bg-emerald-50/90 text-[#0F5132]' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleSort('wholesaleCrate25Kg')}
                    className="inline-flex items-center gap-1 hover:text-[#0F5132] cursor-pointer"
                  >
                    Wholesale 25kg
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th
                  className={`px-3.5 py-3 ${
                    role === 'retail' ? 'bg-emerald-50/90 text-[#0F5132]' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleSort('retailPerKg')}
                    className="inline-flex items-center gap-1 hover:text-[#0F5132] cursor-pointer"
                  >
                    Retail / Kg
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3.5 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort('trend7dPct')}
                    className="inline-flex items-center gap-1 hover:text-[#0F5132] cursor-pointer"
                  >
                    7-Day Trend
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3.5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredEntries.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-sm text-slate-500">
                    No markets match your filters.{' '}
                    <button
                      type="button"
                      onClick={() => {
                        onStateFilterChange('ALL');
                        onCropFilterChange('');
                        onLocationFilterChange('');
                        setTierFilter('ALL');
                      }}
                      className="font-bold text-[#0F5132] underline cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  </td>
                </tr>
              ) : (
                filteredEntries.map((row) => {
                  const modalKg = Math.round((row.modalQuintal / 100) * 10) / 10;
                  const spreadPct = Math.round(((row.retailPerKg - modalKg) / modalKg) * 100);
                  const isActiveStateRow =
                    row.state.toLowerCase() === activeState.toLowerCase();

                  return (
                    <tr
                      key={row.id}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        isActiveStateRow ? 'bg-emerald-50/15' : ''
                      }`}
                    >
                      <td className="px-3.5 py-3">
                        <p className="font-bold text-slate-900">{row.crop}</p>
                        <p className="text-[11px] text-slate-500">{row.variety}</p>
                      </td>
                      <td className="px-3.5 py-3">
                        <div className="flex flex-wrap items-center gap-1">
                          <span className="font-semibold text-slate-800">{row.marketName}</span>
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                            {row.marketType}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          {row.district},{' '}
                          <span className={isActiveStateRow ? 'font-bold text-[#0F5132]' : ''}>
                            {row.state}
                          </span>
                        </p>
                      </td>
                      <td className="px-3.5 py-3 font-semibold text-slate-700">
                        ~{row.distanceKm} km
                      </td>
                      <td
                        className={`px-3.5 py-3 ${role === 'farmer' ? 'bg-emerald-50/50' : ''}`}
                      >
                        <p className="font-extrabold text-[#0F5132]">
                          ₹{row.modalQuintal.toLocaleString('en-IN')}/qtl
                        </p>
                        <p className="text-[11px] text-slate-500">
                          ₹{modalKg}/kg (Min ₹{row.minQuintal} · Max ₹{row.maxQuintal})
                        </p>
                      </td>
                      <td
                        className={`px-3.5 py-3 ${role === 'wholesaler' ? 'bg-emerald-50/50' : ''}`}
                      >
                        <p className="font-bold text-slate-900">
                          ₹{row.wholesaleCrate25Kg.toLocaleString('en-IN')}/crate
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Comm {row.commissionPct}% · Hamali ₹{row.hamaliPerQuintal}
                        </p>
                      </td>
                      <td
                        className={`px-3.5 py-3 ${role === 'retail' ? 'bg-emerald-50/50' : ''}`}
                      >
                        <p className="font-bold text-slate-900">₹{row.retailPerKg}/kg</p>
                        <span className="inline-flex rounded bg-teal-50 px-1.5 py-0.5 text-[10px] font-bold text-teal-800">
                          +{spreadPct}% spread
                        </span>
                      </td>
                      <td className="px-3.5 py-3">
                        <span
                          className={`inline-flex items-center gap-0.5 font-bold ${
                            row.trend7dPct >= 0 ? 'text-[#0F5132]' : 'text-rose-600'
                          }`}
                        >
                          {row.trend7dPct >= 0 ? (
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          ) : (
                            <ArrowDownRight className="h-3.5 w-3.5" />
                          )}
                          {row.trend7dPct > 0 ? `+${row.trend7dPct}%` : `${row.trend7dPct}%`}
                        </span>
                        <p className="text-[10px] text-slate-400">{row.arrivalTonnes} T arrivals</p>
                      </td>
                      <td className="px-3.5 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleLoadRowToPatti(row)}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-[#0F5132] hover:bg-[#0F5132] hover:text-white transition-colors cursor-pointer"
                        >
                          <Calculator className="h-3 w-3" />
                          Patti
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
