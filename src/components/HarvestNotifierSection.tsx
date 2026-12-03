import React, { useState } from 'react';
import {
  AlarmClock,
  Bell,
  BellRing,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Clock,
  MessageSquare,
  PlusCircle,
  Sprout,
  Trash2,
} from 'lucide-react';
import {
  buildHarvestBroadcastWhatsAppText,
  copyShareText,
  openWhatsAppShare,
} from '../vaani/whatsappShare';
import type {
  HarvestCadence,
  HarvestReminder,
  LanguageCode,
} from '../types/vaani';
import {
  calculateSuggestedHarvestDate,
  CROP_MATURITY_PRESETS,
  getNotificationPermissionState,
  requestBrowserNotificationPermission,
} from '../vaani/harvestNotifications';
import { SmartInput } from './SmartInput';

interface HarvestNotifierSectionProps {
  language: LanguageCode;
  ownerName: string;
  defaultLocationName: string;
  reminders: HarvestReminder[];
  onAddReminder: (reminder: HarvestReminder) => void;
  onDeleteReminder: (id: string) => void;
  onMarkCompleted: (id: string) => void;
  onTestAlertNow: (reminder: HarvestReminder) => void;
}

const CADENCE_OPTIONS: Array<{ id: HarvestCadence; label: string }> = [
  { id: 'exact_time', label: 'At Exact Harvest Time' },
  { id: 'one_day_before', label: '1 Day Before + Harvest Day' },
  { id: 'three_days_before', label: '3 Days Before + Morning Alert' },
];

export const HarvestNotifierSection: React.FC<HarvestNotifierSectionProps> = ({
  language,
  ownerName,
  defaultLocationName,
  reminders,
  onAddReminder,
  onDeleteReminder,
  onMarkCompleted,
  onTestAlertNow,
}) => {
  const todayStr = new Date().toISOString().slice(0, 10);
  const [crop, setCrop] = useState('Tomato');
  const [maturityDays, setMaturityDays] = useState(65);
  const [plotName, setPlotName] = useState('Plot B — East Drip Block');
  const [areaAcresStr, setAreaAcresStr] = useState('2.0');
  const [location, setLocation] = useState(defaultLocationName);
  const [sowingDate, setSowingDate] = useState(todayStr);
  const [harvestDate, setHarvestDate] = useState(() =>
    calculateSuggestedHarvestDate(todayStr, 65),
  );
  const [notifyTime, setNotifyTime] = useState('06:00');
  const [cadence, setCadence] = useState<HarvestCadence>('one_day_before');
  const [channelBrowserPush, setChannelBrowserPush] = useState(true);
  const [channelVoiceAlert, setChannelVoiceAlert] = useState(true);
  const [channelInAppBell, setChannelInAppBell] = useState(true);
  const [permState, setPermState] = useState(() => getNotificationPermissionState());
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSelectCropPreset = (presetCrop: string, days: number) => {
    setCrop(presetCrop);
    setMaturityDays(days);
    setHarvestDate(calculateSuggestedHarvestDate(sowingDate, days));
  };

  const handleSowingDateChange = (nextDate: string) => {
    setSowingDate(nextDate);
    setHarvestDate(calculateSuggestedHarvestDate(nextDate, maturityDays));
  };

  const handleRequestPerm = async () => {
    const next = await requestBrowserNotificationPermission();
    setPermState(next);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!crop.trim() || !harvestDate) return;

    const created: HarvestReminder = {
      id: `harv-${Date.now()}`,
      crop: crop.trim(),
      maturityDays,
      plotName: plotName.trim() || 'Main Plot',
      areaAcres: Math.max(0.25, Number(areaAcresStr) || 1),
      location: location.trim() || defaultLocationName,
      sowingDate,
      harvestDate,
      notifyTime: notifyTime || '06:00',
      cadence,
      channelBrowserPush,
      channelVoiceAlert,
      channelInAppBell,
      status: 'scheduled',
      createdAt: new Date().toISOString(),
    };

    onAddReminder(created);
    setFeedback(`Scheduled ${created.crop} harvest alert for ${created.harvestDate} at ${created.notifyTime} (synced to data/db.json).`);
    window.setTimeout(() => setFeedback(null), 4000);
  };

  const handleShareBuyer = (rem: HarvestReminder) => {
    const msg = buildHarvestBroadcastWhatsAppText({
      language,
      reminder: rem,
      ownerName,
    });
    void copyShareText(msg);
    setCopiedId(rem.id);
    window.setTimeout(() => setCopiedId((cur) => (cur === rem.id ? null : cur)), 2500);
  };

  return (
    <section
      id="harvest-scheduler"
      className="scroll-mt-32 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6"
    >
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#0F5132] border border-emerald-200/70">
            <AlarmClock className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">
              Farmer Harvesting Time Notification &amp; Custom Scheduler
            </h2>
            <p className="text-xs text-slate-500">
              Pick sowing date + exact harvest hour/minute for OS push notifications, Bell alerts &amp; spoken regional voice reminders
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void handleRequestPerm()}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
            permState === 'granted'
              ? 'border-emerald-200 bg-emerald-50 text-[#0F5132]'
              : 'border-[#0F5132] bg-[#0F5132] text-white hover:bg-[#0a3b24]'
          }`}
        >
          <Bell className="h-3.5 w-3.5" />
          {permState === 'granted'
            ? 'Browser Notifications Enabled'
            : permState === 'denied'
              ? 'Notifications Blocked (Check Browser)'
              : 'Enable Browser Alerts'}
        </button>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-12">
        {/* Left: Schedule Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5 lg:col-span-6"
        >
          <div>
            <p className="mb-1.5 text-xs font-bold text-slate-700">
              Select Crop Maturity Preset (Auto-calculates Suggested Harvest Date)
            </p>
            <div className="flex flex-wrap gap-1.5">
              {CROP_MATURITY_PRESETS.map((p) => (
                <button
                  key={p.crop}
                  type="button"
                  onClick={() => handleSelectCropPreset(p.crop, p.maturityDays)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                    crop.toLowerCase() === p.crop.toLowerCase()
                      ? 'border-[#0F5132] bg-[#0F5132] text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-[#0F5132]'
                  }`}
                >
                  {p.crop} ({p.maturityDays}d)
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <SmartInput
              id="harvest-crop"
              label="Crop Name (or Custom)"
              value={crop}
              onChange={setCrop}
              language={language}
              placeholder="Tomato, Onion, Paddy..."
            />
            <SmartInput
              id="harvest-plot"
              label="Plot / Field Name"
              value={plotName}
              onChange={setPlotName}
              language={language}
              placeholder="Plot A — Drip Block 1"
            />
            <SmartInput
              id="harvest-area"
              label="Area (Acres)"
              value={areaAcresStr}
              onChange={setAreaAcresStr}
              language={language}
              numericOnly
              placeholder="1.5"
            />
            <SmartInput
              id="harvest-loc"
              label="Village / Farm Location (GPS)"
              value={location}
              onChange={setLocation}
              language={language}
              enableLocation
            />

            {/* Sowing Date -> Suggested Harvest Date + Custom Date & Exact Time */}
            <div>
              <label
                htmlFor="harvest-sowing-date"
                className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-slate-700"
              >
                <Calendar className="h-3.5 w-3.5 text-[#0F5132]" />
                Sowing Date
              </label>
              <input
                id="harvest-sowing-date"
                type="date"
                value={sowingDate}
                onChange={(e) => handleSowingDateChange(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-300/90 bg-white px-3 text-sm font-medium text-slate-900 focus:border-[#0F5132] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="harvest-custom-date"
                  className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-slate-700"
                >
                  <Sprout className="h-3.5 w-3.5 text-[#0F5132]" />
                  Harvest Date
                </label>
                <input
                  id="harvest-custom-date"
                  type="date"
                  value={harvestDate}
                  onChange={(e) => setHarvestDate(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-300/90 bg-white px-2 text-xs font-bold text-slate-900 focus:border-[#0F5132] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="harvest-notify-time"
                  className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-slate-700"
                >
                  <Clock className="h-3.5 w-3.5 text-[#0F5132]" />
                  Alert Time
                </label>
                <input
                  id="harvest-notify-time"
                  type="time"
                  value={notifyTime}
                  onChange={(e) => setNotifyTime(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-300/90 bg-white px-2 text-xs font-bold text-slate-900 focus:border-[#0F5132] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Cadence */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Reminder Cadence
            </label>
            <div className="grid gap-1.5 sm:grid-cols-3">
              {CADENCE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setCadence(opt.id)}
                  className={`rounded-lg border px-2.5 py-2 text-[11px] font-bold cursor-pointer ${
                    cadence === opt.id
                      ? 'border-[#0F5132] bg-[#0F5132] text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-[#0F5132]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Alert Channels */}
          <div className="flex flex-wrap gap-3 rounded-xl border border-slate-200 bg-white p-3 text-xs font-semibold text-slate-700">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={channelBrowserPush}
                onChange={(e) => setChannelBrowserPush(e.target.checked)}
                className="accent-[#0F5132]"
              />
              Browser Push Notification
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={channelVoiceAlert}
                onChange={(e) => setChannelVoiceAlert(e.target.checked)}
                className="accent-[#0F5132]"
              />
              Spoken Regional Voice Alert
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={channelInAppBell}
                onChange={(e) => setChannelInAppBell(e.target.checked)}
                className="accent-[#0F5132]"
              />
              In-App Bell Alert
            </label>
          </div>

          {feedback && (
            <div className="flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-[#0F5132]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{feedback}</span>
            </div>
          )}

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0F5132] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0a3b24] cursor-pointer"
          >
            <PlusCircle className="h-4 w-4" />
            Schedule Harvest Notification
          </button>
        </form>

        {/* Right: Active Harvest Schedules */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/40 p-4 sm:p-5 lg:col-span-6">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
            <h3 className="text-sm font-bold text-slate-900">
              Scheduled Harvest Alerts ({reminders.length})
            </h3>
            <span className="text-[11px] font-semibold text-[#0F5132]">
              15s live checker active
            </span>
          </div>

          <div className="mt-3 max-h-[430px] space-y-3 overflow-y-auto pr-1">
            {reminders.length === 0 ? (
              <p className="py-10 text-center text-xs text-slate-500">
                No harvest alerts scheduled yet. Add a crop on the left to receive timed voice &amp; push notifications.
              </p>
            ) : (
              reminders.map((rem) => {
                const daysLeft = Math.ceil(
                  (new Date(`${rem.harvestDate}T00:00:00`).getTime() - Date.now()) /
                    (24 * 3600 * 1000),
                );
                return (
                  <div
                    key={rem.id}
                    className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-extrabold text-slate-900">{rem.crop}</span>
                          <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-[#0F5132]">
                            {rem.areaAcres} Acres
                          </span>
                          <span
                            className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                              rem.status === 'completed'
                                ? 'bg-slate-200 text-slate-700'
                                : rem.status === 'notified'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-emerald-50 text-[#0F5132] border border-emerald-200'
                            }`}
                          >
                            {rem.status === 'completed'
                              ? 'Harvested'
                              : daysLeft <= 0
                                ? 'Due Now'
                                : `${daysLeft}d left`}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs font-semibold text-slate-700">
                          {rem.plotName} · {rem.location}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          Harvest: <strong>{rem.harvestDate}</strong> at{' '}
                          <strong>{rem.notifyTime}</strong> (Sown: {rem.sowingDate})
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onDeleteReminder(rem.id)}
                        aria-label="Delete harvest schedule"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2.5">
                      <button
                        type="button"
                        onClick={() => onTestAlertNow(rem)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#0F5132] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#0a3b24] cursor-pointer"
                      >
                        <BellRing className="h-3.5 w-3.5" />
                        Test Harvest Alert Now
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          openWhatsAppShare(
                            buildHarvestBroadcastWhatsAppText({
                              language,
                              reminder: rem,
                              ownerName,
                            }),
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-[#0F5132] hover:bg-[#0F5132] hover:text-white cursor-pointer"
                      >
                        <MessageSquare className="h-3 w-3" />
                        WhatsApp Buyers
                      </button>

                      <button
                        type="button"
                        onClick={() => handleShareBuyer(rem)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        {copiedId === rem.id ? (
                          <>
                            <Check className="h-3 w-3 text-[#0F5132]" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <ClipboardCopy className="h-3 w-3" />
                            Copy
                          </>
                        )}
                      </button>

                      {rem.status !== 'completed' && (
                        <button
                          type="button"
                          onClick={() => onMarkCompleted(rem.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          Mark Harvested
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
