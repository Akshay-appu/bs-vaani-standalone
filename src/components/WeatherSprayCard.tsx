import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CloudRain,
  CloudSun,
  Compass,
  Droplets,
  MapPin,
  Radio,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Square,
  Thermometer,
  Volume2,
  WifiOff,
  Wind,
} from 'lucide-react';
import type { LanguageCode, LocationInfo, WeatherData } from '../types/vaani';
import { SIMULATED_STATE_LOCATIONS, type SimulatedStatePreset } from '../vaani/geolocation';
import { UI_LABELS_BY_LANG } from '../vaani/languages';
import { buildFallbackWeather, buildWeatherSpeechText } from '../vaani/weather';
import { SmartInput } from './SmartInput';

interface WeatherSprayCardProps {
  language: LanguageCode;
  location: LocationInfo;
  weather: WeatherData | null;
  isLoading: boolean;
  speakingId: string | null;
  onSearchLocation: (name: string) => void;
  onLocationDetected: (loc: LocationInfo) => void;
  onSimulateState: (preset: SimulatedStatePreset) => void;
  onRefresh: () => void;
  onSpeak: (id: string, text: string) => void;
}

export const WeatherSprayCard: React.FC<WeatherSprayCardProps> = ({
  language,
  location,
  weather,
  isLoading,
  speakingId,
  onSearchLocation,
  onLocationDetected,
  onSimulateState,
  onRefresh,
  onSpeak,
}) => {
  const [locationInput, setLocationInput] = useState(location.name);
  const ui = UI_LABELS_BY_LANG[language];

  // Always guarantee non-blank weather metrics using live data or safe fallback
  const displayWeather: WeatherData = weather ?? buildFallbackWeather(location);

  useEffect(() => {
    setLocationInput(location.name);
  }, [location.name]);

  const handleApply = () => {
    if (!locationInput.trim()) return;
    onSearchLocation(locationInput.trim());
  };

  const speakId = 'weather-spray-readout';
  const isSpeaking = speakingId === speakId;

  const advisoryStyle =
    displayWeather.advisory.status === 'safe'
      ? {
          container: 'border-emerald-200 bg-emerald-50/90 text-emerald-950',
          badge: 'bg-[#0F5132] text-white',
          icon: <ShieldCheck className="h-5 w-5 text-[#0F5132]" />,
        }
      : displayWeather.advisory.status === 'caution'
        ? {
            container: 'border-amber-200 bg-amber-50/95 text-amber-950',
            badge: 'bg-amber-600 text-white',
            icon: <AlertTriangle className="h-5 w-5 text-amber-600" />,
          }
        : {
            container: 'border-rose-200 bg-rose-50/95 text-rose-950',
            badge: 'bg-rose-600 text-white',
            icon: <ShieldAlert className="h-5 w-5 text-rose-600" />,
          };

  return (
    <section
      id="weather-spray"
      className="scroll-mt-32 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#0F5132] border border-emerald-200/70">
            <CloudSun className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-slate-900 sm:text-lg">
                {ui.weatherHeading}
              </h2>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  displayWeather.isOfflineCached
                    ? 'bg-amber-100 text-amber-800 border border-amber-200'
                    : 'bg-emerald-50 text-[#0F5132] border border-emerald-200'
                }`}
              >
                {displayWeather.isOfflineCached ? (
                  <>
                    <WifiOff className="h-3 w-3" />
                    Offline Cached
                  </>
                ) : (
                  <>
                    <Radio className="h-3 w-3" />
                    Live Open-Meteo
                  </>
                )}
              </span>
            </div>
            <p className="text-xs text-slate-500">{ui.weatherSubtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-[#0F5132] hover:text-[#0F5132] disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            {ui.refreshBtn}
          </button>

          <button
            type="button"
            onClick={() => onSpeak(speakId, buildWeatherSpeechText(displayWeather, language))}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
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
                {ui.speakAdvisory}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Location Input Bar + Simulate State Location Demo Switcher */}
      <div className="mt-4 grid gap-3 lg:grid-cols-12 lg:items-end">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end lg:col-span-6">
          <div className="flex-1">
            <SmartInput
              id="weather-location-input"
              label="Village, Taluk, or District (GPS Auto-Language + Voice)"
              value={locationInput}
              onChange={setLocationInput}
              language={language}
              enableLocation
              clearable
              onLocationDetected={onLocationDetected}
              onEnterPress={handleApply}
              placeholder="Kolar, Salem, Guntur, Warangal, Ernakulam..."
            />
          </div>
          <button
            type="button"
            onClick={handleApply}
            disabled={isLoading || !locationInput.trim()}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#0F5132] px-4 text-sm font-semibold text-white hover:bg-[#0a3b24] disabled:opacity-50 cursor-pointer"
          >
            <MapPin className="h-4 w-4" />
            {ui.checkBtn}
          </button>
        </div>

        <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-3 lg:col-span-6">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0F5132]">
            <Compass className="h-3.5 w-3.5" />
            {ui.simulateStateLabel}
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {SIMULATED_STATE_LOCATIONS.map((preset) => {
              const isSelected =
                location.state.toLowerCase() === preset.location.state.toLowerCase() &&
                location.district.toLowerCase() === preset.location.district.toLowerCase();
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSimulateState(preset)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#0F5132] bg-[#0F5132] text-white shadow-xs'
                      : 'border-emerald-200 bg-white text-slate-700 hover:border-[#0F5132] hover:text-[#0F5132]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Always-Visible High-Contrast Weather KPI Cards + Spray Advisory */}
      <div className="mt-5 grid gap-4 lg:grid-cols-12">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-7">
          <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-3.5">
            <div className="flex items-center justify-between text-slate-600">
              <span className="text-[11px] font-bold uppercase tracking-wide">{ui.tempLabel}</span>
              <Thermometer className="h-4 w-4 shrink-0 text-[#0F5132]" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-slate-900">
              {displayWeather.temperatureC}°C
            </p>
            <p className="mt-0.5 text-[11px] font-semibold text-slate-600">
              {displayWeather.conditionLabel}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-3.5">
            <div className="flex items-center justify-between text-slate-600">
              <span className="text-[11px] font-bold uppercase tracking-wide">{ui.humidityLabel}</span>
              <Droplets className="h-4 w-4 shrink-0 text-sky-600" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-slate-900">
              {displayWeather.humidityPct}%
            </p>
            <p className="mt-0.5 text-[11px] font-semibold text-slate-600">
              Relative RH
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-3.5">
            <div className="flex items-center justify-between text-slate-600">
              <span className="text-[11px] font-bold uppercase tracking-wide">{ui.windLabel}</span>
              <Wind className="h-4 w-4 shrink-0 text-teal-600" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-slate-900">
              {displayWeather.windSpeedKmh}
              <span className="ml-1 text-xs font-bold text-slate-600">km/h</span>
            </p>
            <p className="mt-0.5 text-[11px] font-semibold text-slate-600">
              Drift limit &lt;12 km/h
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-3.5">
            <div className="flex items-center justify-between text-slate-600">
              <span className="text-[11px] font-bold uppercase tracking-wide">{ui.rainLabel}</span>
              <CloudRain className="h-4 w-4 shrink-0 text-indigo-600" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-slate-900">
              {displayWeather.rainProbPct}%
            </p>
            <p className="mt-0.5 text-[11px] font-semibold text-slate-600">
              Next 4-hr window
            </p>
          </div>
        </div>

        <div
          className={`flex flex-col justify-between rounded-xl border p-4 lg:col-span-5 ${advisoryStyle.container}`}
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {advisoryStyle.icon}
                <span className="text-xs font-bold uppercase tracking-wide">
                  {ui.sprayAdvisoryLabel}
                </span>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${advisoryStyle.badge}`}>
                {displayWeather.advisory.badgeLabel}
              </span>
            </div>
            <p className="mt-2.5 text-sm font-semibold leading-snug">
              {displayWeather.advisory.reason}
            </p>
            <p className="mt-1.5 text-xs opacity-90 leading-relaxed">
              {displayWeather.advisory.recommendation}
            </p>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-black/10 pt-2 text-[11px] opacity-85">
            <span>
              <strong>{displayWeather.locationName}</strong> ({displayWeather.state})
            </span>
            <span>
              {new Date(displayWeather.fetchedAt).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
