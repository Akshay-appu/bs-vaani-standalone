import React, { useMemo } from 'react';
import {
  BadgeIndianRupee,
  CheckSquare,
  FileCheck2,
  Landmark,
  PhoneCall,
  Search,
  Square,
  Volume2,
} from 'lucide-react';
import type { LanguageCode } from '../types/vaani';
import { UI_LABELS_BY_LANG } from '../vaani/languages';
import { GOV_SCHEMES } from '../vaani/schemesData';
import { SmartInput } from './SmartInput';

interface GovSchemesPanelProps {
  language: LanguageCode;
  searchQuery: string;
  onSearchQueryChange: (val: string) => void;
  speakingId: string | null;
  onSpeak: (id: string, text: string) => void;
}

export const GovSchemesPanel: React.FC<GovSchemesPanelProps> = ({
  language,
  searchQuery,
  onSearchQueryChange,
  speakingId,
  onSpeak,
}) => {
  const filteredSchemes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return GOV_SCHEMES;
    return GOV_SCHEMES.filter(
      (s) =>
        s.code.toLowerCase().includes(q) ||
        s.title.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.eligibility.toLowerCase().includes(q) ||
        s.benefitAmount.toLowerCase().includes(q),
    );
  }, [searchQuery]);

  return (
    <section
      id="gov-schemes"
      className="scroll-mt-32 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 md:flex-row md:items-end md:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#0F5132] border border-emerald-200/70">
            <Landmark className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">
              {UI_LABELS_BY_LANG[language].schemesHeading}
            </h2>
            <p className="text-xs text-slate-500">
              {UI_LABELS_BY_LANG[language].schemesSubtitle}
            </p>
          </div>
        </div>

        <div className="w-full md:max-w-sm">
          <SmartInput
            id="gov-scheme-search"
            value={searchQuery}
            onChange={onSearchQueryChange}
            language={language}
            clearable
            leadingIcon={<Search className="h-4 w-4 text-slate-400" />}
            placeholder="Search PM-KISAN, PMFBY, KCC, e-NAM, Soil..."
            ariaLabel="Search government schemes"
          />
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredSchemes.map((scheme) => {
          const speakKey = `scheme-${scheme.id}`;
          const isSpeaking = speakingId === speakKey;
          const spokenSummary = scheme.summaryByLang[language];

          return (
            <article
              key={scheme.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-slate-50/50 p-4 transition-all hover:border-[#0F5132]/40 hover:bg-white hover:shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-flex rounded-md bg-[#0F5132] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      {scheme.code}
                    </span>
                    <span className="ml-1.5 inline-flex rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-[#0F5132]">
                      {scheme.category}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSpeak(speakKey, spokenSummary)}
                    className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      isSpeaking
                        ? 'border-red-300 bg-red-600 text-white'
                        : 'border-emerald-200 bg-white text-[#0F5132] hover:bg-[#0F5132] hover:text-white'
                    }`}
                  >
                    {isSpeaking ? (
                      <>
                        <Square className="h-3 w-3 fill-current" />
                        Stop
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-3.5 w-3.5" />
                        Listen
                      </>
                    )}
                  </button>
                </div>

                <h3 className="mt-2.5 text-sm font-bold text-slate-900">{scheme.title}</h3>
                <p className="text-[11px] font-medium text-slate-500">{scheme.ministry}</p>

                <div className="mt-3 rounded-xl border border-emerald-200/70 bg-emerald-50/60 p-2.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#0F5132]">
                    <BadgeIndianRupee className="h-3.5 w-3.5 shrink-0" />
                    Benefit Amount
                  </div>
                  <p className="mt-0.5 text-xs font-semibold text-slate-800">
                    {scheme.benefitAmount}
                  </p>
                </div>

                <div className="mt-3 space-y-2 text-xs">
                  <div>
                    <div className="flex items-center gap-1.5 font-semibold text-slate-700">
                      <CheckSquare className="h-3.5 w-3.5 text-[#0F5132]" />
                      Eligibility
                    </div>
                    <p className="mt-0.5 text-slate-600 leading-relaxed">{scheme.eligibility}</p>
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 font-semibold text-slate-700">
                      <FileCheck2 className="h-3.5 w-3.5 text-[#0F5132]" />
                      Required Documents
                    </div>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {scheme.documents.map((doc) => (
                        <span
                          key={doc}
                          className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700"
                        >
                          {doc}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-3.5 flex items-center gap-1.5 border-t border-slate-200/80 pt-2.5 text-[11px] font-semibold text-slate-600">
                <PhoneCall className="h-3.5 w-3.5 text-[#0F5132]" />
                <span>Helpline / Portal: {scheme.helpline}</span>
              </div>
            </article>
          );
        })}
      </div>

      {filteredSchemes.length === 0 && (
        <p className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
          No schemes matched &quot;{searchQuery}&quot;. Try searching PM-KISAN, PMFBY, KCC, e-NAM, Soil, or Krishi Bhagya.
        </p>
      )}
    </section>
  );
};
