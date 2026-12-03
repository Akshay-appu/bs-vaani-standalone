import React from 'react';
import {
  Activity,
  AlertTriangle,
  BadgeIndianRupee,
  PackageCheck,
  ReceiptText,
  ShieldCheck,
  Square,
  TrendingUp,
  Users,
  Volume2,
  Wallet,
} from 'lucide-react';
import type { LanguageCode, UserRole } from '../types/vaani';
import { UI_LABELS_BY_LANG } from '../vaani/languages';

export interface TodaysPulseMetrics {
  // Farmer
  harvestValue: number;
  cropExpenses: number;
  pendingMandiPatti: number;
  sprayReadinessLabel: string;
  sprayStatus: 'safe' | 'caution' | 'avoid';
  // Retail Shop
  gallaCashInHand: number;
  todaysSales: number;
  customerKhataReceivable: number;
  spoilageRiskCount: number;
  // Wholesaler / Mandi
  totalPattiVolume: number;
  commissionEarned: number;
  pendingSettlements: number;
  cratesDispatched: number;
}

interface TodaysPulseBarProps {
  language: LanguageCode;
  role: UserRole;
  metrics: TodaysPulseMetrics;
  pulseSpeechText: string;
  speakingId: string | null;
  onSpeak: (id: string, text: string) => void;
}

interface PulseCardItem {
  label: string;
  value: string;
  subtext: string;
  tone: 'emerald' | 'rose' | 'amber' | 'slate';
  icon: React.ReactNode;
}

export const TodaysPulseBar: React.FC<TodaysPulseBarProps> = ({
  language,
  role,
  metrics,
  pulseSpeechText,
  speakingId,
  onSpeak,
}) => {
  const ui = UI_LABELS_BY_LANG[language];
  const speakId = 'todays-pulse-audio';
  const isSpeaking = speakingId === speakId;

  const cards: PulseCardItem[] =
    role === 'farmer'
      ? [
          {
            label: 'Harvest Value (Inflow)',
            value: `₹${metrics.harvestValue.toLocaleString('en-IN')}`,
            subtext: 'Auction sales + Patti receipts',
            tone: 'emerald',
            icon: <TrendingUp className="h-4 w-4 text-[#0F5132]" />,
          },
          {
            label: 'Crop Expenses',
            value: `₹${metrics.cropExpenses.toLocaleString('en-IN')}`,
            subtext: 'Seeds, fertilizer, spray & diesel',
            tone: 'rose',
            icon: <BadgeIndianRupee className="h-4 w-4 text-rose-700" />,
          },
          {
            label: 'Pending Mandi Patti',
            value: `₹${metrics.pendingMandiPatti.toLocaleString('en-IN')}`,
            subtext: 'Receivable from buyers & agents',
            tone: 'amber',
            icon: <ReceiptText className="h-4 w-4 text-amber-700" />,
          },
          {
            label: 'Spray Readiness',
            value: metrics.sprayReadinessLabel,
            subtext: 'Live Open-Meteo wind & rain check',
            tone:
              metrics.sprayStatus === 'safe'
                ? 'emerald'
                : metrics.sprayStatus === 'caution'
                  ? 'amber'
                  : 'rose',
            icon:
              metrics.sprayStatus === 'safe' ? (
                <ShieldCheck className="h-4 w-4 text-[#0F5132]" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-amber-700" />
              ),
          },
        ]
      : role === 'retail'
        ? [
            {
              label: 'Galla Cash-in-Hand',
              value: `₹${metrics.gallaCashInHand.toLocaleString('en-IN')}`,
              subtext: 'Opening + cash in - expenses',
              tone: 'emerald',
              icon: <Wallet className="h-4 w-4 text-[#0F5132]" />,
            },
            {
              label: "Today's Shop Sales",
              value: `₹${metrics.todaysSales.toLocaleString('en-IN')}`,
              subtext: 'Counter cash & UPI collections',
              tone: 'emerald',
              icon: <TrendingUp className="h-4 w-4 text-[#0F5132]" />,
            },
            {
              label: 'Customer Khata Receivable',
              value: `₹${metrics.customerKhataReceivable.toLocaleString('en-IN')}`,
              subtext: 'Pending Jama across parties',
              tone: 'amber',
              icon: <Users className="h-4 w-4 text-amber-700" />,
            },
            {
              label: 'Spoilage Risk Count',
              value: `${metrics.spoilageRiskCount} / 6 Crops`,
              subtext: 'High/Moderate heat alert today',
              tone: metrics.spoilageRiskCount >= 3 ? 'rose' : 'amber',
              icon: <AlertTriangle className="h-4 w-4 text-rose-700" />,
            },
          ]
        : [
            {
              label: 'Total Patti Volume',
              value: `₹${metrics.totalPattiVolume.toLocaleString('en-IN')}`,
              subtext: 'Gross mandi auction turnover',
              tone: 'emerald',
              icon: <ReceiptText className="h-4 w-4 text-[#0F5132]" />,
            },
            {
              label: 'Commission Earned',
              value: `₹${metrics.commissionEarned.toLocaleString('en-IN')}`,
              subtext: 'Net mandi brokerage across slips',
              tone: 'emerald',
              icon: <BadgeIndianRupee className="h-4 w-4 text-[#0F5132]" />,
            },
            {
              label: 'Pending Settlements',
              value: `₹${metrics.pendingSettlements.toLocaleString('en-IN')}`,
              subtext: 'Open buyer & farmer Khata',
              tone: 'amber',
              icon: <Users className="h-4 w-4 text-amber-700" />,
            },
            {
              label: 'Crates / Stock Dispatched',
              value: `${metrics.cratesDispatched} Units`,
              subtext: 'Live inventory & lot dispatch',
              tone: 'slate',
              icon: <PackageCheck className="h-4 w-4 text-slate-700" />,
            },
          ];

  const toneClasses: Record<PulseCardItem['tone'], string> = {
    emerald: 'border-emerald-200/90 bg-emerald-50/50',
    rose: 'border-rose-200/90 bg-rose-50/50',
    amber: 'border-amber-200/90 bg-amber-50/50',
    slate: 'border-slate-200 bg-slate-50/70',
  };

  return (
    <section
      id="todays-pulse"
      className="scroll-mt-32 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F5132] text-white">
            <Activity className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 sm:text-base">
              {ui.pulseHeading}
            </h2>
            <p className="text-[11px] text-slate-500">{ui.pulseSubtitle}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onSpeak(speakId, pulseSpeechText)}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
            isSpeaking
              ? 'bg-red-600 text-white'
              : 'border border-emerald-200 bg-emerald-50 text-[#0F5132] hover:bg-[#0F5132] hover:text-white'
          }`}
        >
          {isSpeaking ? (
            <>
              <Square className="h-3 w-3 fill-current" />
              {ui.stopAudio}
            </>
          ) : (
            <>
              <Volume2 className="h-3.5 w-3.5" />
              {ui.speakPulse}
            </>
          )}
        </button>
      </div>

      <div className="mt-3.5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className={`rounded-xl border p-3.5 transition-all ${toneClasses[card.tone]}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wide text-slate-600">
                {card.label}
              </span>
              {card.icon}
            </div>
            <p className="mt-1.5 text-lg font-extrabold text-slate-900 sm:text-xl">
              {card.value}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-slate-600">{card.subtext}</p>
          </div>
        ))}
      </div>
    </section>
  );
};
