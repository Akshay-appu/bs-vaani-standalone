import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  HeartPulse,
  Leaf,
  ShieldAlert,
  ShieldCheck,
  Square,
  Volume2,
} from 'lucide-react';
import type { LanguageCode, WeatherData } from '../types/vaani';
import {
  buildCropHealthSpeech,
  buildGradeAdviceSpeech,
  computeGradePriceBands,
  CROP_SYMPTOMS,
  type CropSymptomId,
} from '../vaani/cropAdvisor';
import { ALL_CROPS } from '../vaani/marketData';
import { SmartInput } from './SmartInput';

interface CropAdvisorCardProps {
  language: LanguageCode;
  activeState: string;
  weather: WeatherData;
  incomingTarget: { crop?: string; symptomId?: CropSymptomId } | null;
  speakingId: string | null;
  onSpeak: (id: string, text: string) => void;
}

export const CropAdvisorCard: React.FC<CropAdvisorCardProps> = ({
  language,
  activeState,
  weather,
  incomingTarget,
  speakingId,
  onSpeak,
}) => {
  const [crop, setCrop] = useState('Tomato');
  const [symptomId, setSymptomId] = useState<CropSymptomId>('leaf_curl');

  useEffect(() => {
    if (!incomingTarget) return;
    if (incomingTarget.crop) setCrop(incomingTarget.crop);
    if (incomingTarget.symptomId) setSymptomId(incomingTarget.symptomId);
  }, [incomingTarget]);

  const activeSymptom = useMemo(
    () => CROP_SYMPTOMS.find((s) => s.id === symptomId) ?? CROP_SYMPTOMS[0],
    [symptomId],
  );

  const gradeBands = useMemo(
    () => computeGradePriceBands(crop || 'Tomato', activeState),
    [crop, activeState],
  );

  const healthSpeakId = 'crop-health-first-aid-speech';
  const gradeSpeakId = 'crop-grade-advice-speech';

  return (
    <section
      id="crop-advisor"
      className="scroll-mt-32 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#0F5132] border border-emerald-200/70">
            <HeartPulse className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">
              Voice Crop Health &amp; Grade A / B / C Fair-Price Advisor
            </h2>
            <p className="text-xs text-slate-500">
              Immediate localized symptom first-aid, live spray clearance &amp; fair mandi negotiation bands
            </p>
          </div>
        </div>

        <div className="w-full md:max-w-xs">
          <SmartInput
            id="crop-advisor-crop"
            value={crop}
            onChange={setCrop}
            language={language}
            leadingIcon={<Leaf className="h-4 w-4 text-[#0F5132]" />}
            placeholder="Dictate crop: Tomato, Onion, Chilli..."
            ariaLabel="Select crop for health and grade price advisor"
          />
        </div>
      </div>

      {/* Quick Crop Pills */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {ALL_CROPS.slice(0, 8).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCrop(c)}
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
              crop.toLowerCase() === c.toLowerCase()
                ? 'border-[#0F5132] bg-[#0F5132] text-white'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-[#0F5132]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-5 lg:grid-cols-12">
        {/* Left: Crop Health Quick-Check */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/60 p-4 lg:col-span-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-slate-900">
                Crop Health Quick-Check ({crop || 'Crop'})
              </h3>
              <button
                type="button"
                onClick={() =>
                  onSpeak(
                    healthSpeakId,
                    buildCropHealthSpeech(crop || 'Tomato', activeSymptom, weather, language),
                  )
                }
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer ${
                  speakingId === healthSpeakId
                    ? 'bg-red-600 text-white'
                    : 'bg-[#0F5132] text-white hover:bg-[#0a3b24]'
                }`}
              >
                {speakingId === healthSpeakId ? (
                  <>
                    <Square className="h-3 w-3 fill-current" />
                    Stop
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5" />
                    Speak First-Aid
                  </>
                )}
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {CROP_SYMPTOMS.map((sym) => (
                <button
                  key={sym.id}
                  type="button"
                  onClick={() => setSymptomId(sym.id)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold cursor-pointer ${
                    symptomId === sym.id
                      ? 'border-[#0F5132] bg-[#0F5132] text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-[#0F5132]'
                  }`}
                >
                  {sym.label}
                </button>
              ))}
            </div>

            <div className="mt-3.5 rounded-xl border border-emerald-200 bg-white p-3.5 space-y-2 text-xs">
              <p className="font-bold text-slate-900 leading-relaxed">
                {activeSymptom.firstAidByLang[language]}
              </p>
              <div className="rounded-lg bg-emerald-50/70 p-2.5 text-[11px] text-emerald-950">
                <strong>Organic / IPM:</strong> {activeSymptom.organicControl}
              </div>
              <div className="rounded-lg bg-amber-50/70 p-2.5 text-[11px] text-amber-950">
                <strong>Safety Note:</strong> {activeSymptom.chemicalSafetyNote}
              </div>
            </div>
          </div>

          {/* Live Weather Spray Clearance Strip */}
          <div
            className={`mt-3 flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs font-bold ${
              weather.advisory.status === 'safe'
                ? 'border-emerald-200 bg-emerald-50 text-[#0F5132]'
                : weather.advisory.status === 'caution'
                  ? 'border-amber-200 bg-amber-50 text-amber-900'
                  : 'border-rose-200 bg-rose-50 text-rose-900'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              {weather.advisory.status === 'safe' ? (
                <ShieldCheck className="h-4 w-4 shrink-0" />
              ) : weather.advisory.status === 'caution' ? (
                <AlertTriangle className="h-4 w-4 shrink-0" />
              ) : (
                <ShieldAlert className="h-4 w-4 shrink-0" />
              )}
              Live Weather Spray Check ({weather.locationName}): {weather.advisory.badgeLabel}
            </span>
            <span className="text-[11px] font-semibold">
              {weather.temperatureC}°C · {weather.windSpeedKmh} km/h
            </span>
          </div>
        </div>

        {/* Right: Grade A / B / C Fair-Price Band Calculator */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/60 p-4 lg:col-span-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Grade A / B / C Fair-Price Bands ({gradeBands.crop})
                </h3>
                <p className="text-[11px] text-slate-500">
                  Benchmarked to {gradeBands.referenceMarket} ({gradeBands.referenceState} · Modal ₹
                  {gradeBands.modalQuintal.toLocaleString('en-IN')}/qtl)
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSpeak(gradeSpeakId, buildGradeAdviceSpeech(gradeBands, language))}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer ${
                  speakingId === gradeSpeakId
                    ? 'bg-red-600 text-white'
                    : 'bg-[#0F5132] text-white hover:bg-[#0a3b24]'
                }`}
              >
                {speakingId === gradeSpeakId ? (
                  <>
                    <Square className="h-3 w-3 fill-current" />
                    Stop
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5" />
                    Speak Grade Advice
                  </>
                )}
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              {/* Grade A */}
              <div className="flex items-center justify-between rounded-xl border-2 border-[#0F5132] bg-emerald-50/70 p-3.5">
                <div>
                  <div className="flex items-center gap-1.5">
                    <Award className="h-4 w-4 text-[#0F5132]" />
                    <span className="text-xs font-extrabold text-[#0F5132]">
                      {gradeBands.gradeA.label}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-600">
                    Uniform size, firm, zero blemish, sorted crates
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-base font-extrabold text-[#0F5132]">
                    ₹{gradeBands.gradeA.perKg}/kg
                  </p>
                  <p className="text-[11px] font-bold text-slate-700">
                    ₹{gradeBands.gradeA.perCrate25Kg.toLocaleString('en-IN')} / 25kg crate
                  </p>
                </div>
              </div>

              {/* Grade B */}
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3.5">
                <div>
                  <span className="text-xs font-extrabold text-slate-900">
                    {gradeBands.gradeB.label}
                  </span>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Standard mandi auction modal lot (mixed medium size)
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-base font-extrabold text-slate-900">
                    ₹{gradeBands.gradeB.perKg}/kg
                  </p>
                  <p className="text-[11px] font-bold text-slate-600">
                    ₹{gradeBands.gradeB.perCrate25Kg.toLocaleString('en-IN')} / 25kg crate
                  </p>
                </div>
              </div>

              {/* Grade C */}
              <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/50 p-3.5">
                <div>
                  <span className="text-xs font-extrabold text-amber-900">
                    {gradeBands.gradeC.label}
                  </span>
                  <p className="mt-0.5 text-[11px] text-amber-800">
                    Soft/over-ripe/small lot for local market or processing
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-base font-extrabold text-amber-900">
                    ₹{gradeBands.gradeC.perKg}/kg
                  </p>
                  <p className="text-[11px] font-bold text-amber-800">
                    ₹{gradeBands.gradeC.perCrate25Kg.toLocaleString('en-IN')} / 25kg crate
                  </p>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-3 text-[11px] font-medium text-slate-600">
            Negotiation tip: Separating 15% soft pieces out of a mixed lot lets the remaining 85% fetch the{' '}
            <strong className="text-[#0F5132]">+12% Grade A</strong> mandi rate.
          </p>
        </div>
      </div>
    </section>
  );
};
