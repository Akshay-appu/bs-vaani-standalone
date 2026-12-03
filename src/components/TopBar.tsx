import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  AudioLines,
  Bell,
  BookOpen,
  CheckCheck,
  CloudSun,
  Gauge,
  Landmark,
  Languages,
  LayoutGrid,
  Lock,
  Mic,
  QrCode,
  ReceiptText,
  ScrollText,
  SlidersHorizontal,
  Sparkles,
  Sprout,
  Store,
  Trash2,
  TrendingUp,
  Type,
  Unlock,
  UserCircle2,
  Volume2,
  VolumeX,
  Warehouse,
} from 'lucide-react';
import type {
  AccountProfile,
  InAppAlert,
  LanguageCode,
  LayoutMode,
  UserRole,
  VoiceSpeed,
} from '../types/vaani';
import { LANGUAGE_OPTIONS, UI_LABELS_BY_LANG } from '../vaani/languages';
import { CLOUD_VOICE_ID, getSortedVoiceList } from '../vaani/voice';

interface TopBarProps {
  role: UserRole;
  onRoleChange: (role: UserRole) => void;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  layoutMode: LayoutMode;
  onLayoutModeChange: (mode: LayoutMode) => void;
  voices: SpeechSynthesisVoice[];
  selectedVoiceURI: string;
  onVoiceChange: (uri: string) => void;
  voiceSpeed: VoiceSpeed;
  onVoiceSpeedChange: (speed: VoiceSpeed) => void;
  largeText: boolean;
  onToggleLargeText: () => void;
  autoSpeakReplies: boolean;
  onToggleAutoSpeak: () => void;
  isAnyAudioPlaying: boolean;
  activeAudioEngine: 'regional-tts' | 'browser-tts' | null;
  onTestAudio: () => void;
  onStopAllAudio: () => void;
  languageLocked: boolean;
  onToggleLanguageLock: () => void;
  account: AccountProfile;
  backendSynced: boolean;
  offlineQueueCount: number;
  isFlushingQueue: boolean;
  onFlushOfflineQueue: () => void;
  onOpenAccountModal: () => void;
  alerts: InAppAlert[];
  onMarkAllAlertsRead: () => void;
  onClearAlerts: () => void;
  onSpeakAlert: (id: string, text: string) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  role,
  onRoleChange,
  language,
  onLanguageChange,
  layoutMode,
  onLayoutModeChange,
  voices,
  selectedVoiceURI,
  onVoiceChange,
  voiceSpeed,
  onVoiceSpeedChange,
  largeText,
  onToggleLargeText,
  autoSpeakReplies,
  onToggleAutoSpeak,
  isAnyAudioPlaying,
  activeAudioEngine,
  onTestAudio,
  onStopAllAudio,
  languageLocked,
  onToggleLanguageLock,
  account,
  backendSynced,
  offlineQueueCount,
  isFlushingQueue,
  onFlushOfflineQueue,
  onOpenAccountModal,
  alerts,
  onMarkAllAlertsRead,
  onClearAlerts,
  onSpeakAlert,
}) => {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const settingsRef = useRef<HTMLDivElement | null>(null);
  const alertsRef = useRef<HTMLDivElement | null>(null);
  const ui = UI_LABELS_BY_LANG[language];
  const sortedVoices = getSortedVoiceList(voices, language);
  const unreadCount = alerts.filter((a) => !a.read).length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target as Node)) {
        setSettingsOpen(false);
      }
      if (alertsRef.current && !alertsRef.current.contains(e.target as Node)) {
        setAlertsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const initials = account.ownerName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('') || 'BS';

  const roleButtons: Array<{ id: UserRole; label: string; icon: React.ReactNode }> = [
    { id: 'farmer', label: ui.roleFarmer, icon: <Sprout className="h-3.5 w-3.5" /> },
    { id: 'retail', label: ui.roleRetail, icon: <Store className="h-3.5 w-3.5" /> },
    { id: 'wholesaler', label: ui.roleWholesaler, icon: <Warehouse className="h-3.5 w-3.5" /> },
  ];

  const anchorPills = [
    { href: '#assistant', label: ui.navVoice, icon: <Mic className="h-3.5 w-3.5" /> },
    { href: '#todays-pulse', label: ui.navPulse, icon: <Activity className="h-3.5 w-3.5" /> },
    { href: '#weather-spray', label: ui.navWeather, icon: <CloudSun className="h-3.5 w-3.5" /> },
    { href: '#market-hub', label: ui.navMarkets, icon: <TrendingUp className="h-3.5 w-3.5" /> },
    { href: '#innovations', label: ui.navInnovations, icon: <Sparkles className="h-3.5 w-3.5" /> },
    { href: '#mini-ledger', label: ui.navLedger, icon: <BookOpen className="h-3.5 w-3.5" /> },
    { href: '#bill-qr', label: 'Bill & QR', icon: <QrCode className="h-3.5 w-3.5" /> },
    { href: '#records-patti', label: ui.navPatti, icon: <ReceiptText className="h-3.5 w-3.5" /> },
    { href: '#harvest-scheduler', label: 'Harvest Alerts', icon: <Sprout className="h-3.5 w-3.5" /> },
    { href: '#gov-schemes', label: ui.navSchemes, icon: <Landmark className="h-3.5 w-3.5" /> },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-md print:hidden">
      <div className="mx-auto max-w-7xl px-3 py-2 sm:px-6 lg:px-8">
        {/* ROW 1: Compact Single Primary Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Brand */}
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0F5132] text-white shadow-xs">
              <AudioLines className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <div className="flex items-center gap-1.5">
                <h1 className="text-base font-extrabold tracking-tight text-slate-900">BS Vaani</h1>
                <span className="hidden rounded-full border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#0F5132] xl:inline-flex">
                  BS Diary
                </span>
              </div>
              <p className="hidden text-[11px] font-medium text-slate-500 xl:block">
                {ui.brandSubtitle}
              </p>
            </div>
          </div>

          {/* Role Switcher */}
          <div
            className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-100/80 p-0.5"
            role="tablist"
            aria-label="Select User Role"
          >
            {roleButtons.map((btn) => {
              const active = role === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onRoleChange(btn.id)}
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#0F5132] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-white/70 hover:text-slate-900'
                  }`}
                >
                  {btn.icon}
                  <span className="whitespace-nowrap">{btn.label}</span>
                </button>
              );
            })}
          </div>

          {/* Right Compact Controls */}
          <div className="flex items-center gap-1.5">
            {/* Language Selector */}
            <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5">
              <Languages className="h-3.5 w-3.5 shrink-0 text-[#0F5132]" />
              <select
                aria-label="Select Language"
                value={language}
                onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
                className="max-w-[110px] bg-transparent text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer sm:max-w-[138px]"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Full Page vs App Tabs Compact Mode Toggle */}
            <div
              className="hidden items-center rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 md:inline-flex"
              role="group"
              aria-label="Layout Mode"
            >
              <button
                type="button"
                onClick={() => onLayoutModeChange('full_page')}
                title="Show all sections on one scrollable page"
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold cursor-pointer ${
                  layoutMode === 'full_page'
                    ? 'bg-[#0F5132] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ScrollText className="h-3 w-3" />
                Full Page
              </button>
              <button
                type="button"
                onClick={() => onLayoutModeChange('app_tabs')}
                title="Native mobile app tabs mode"
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold cursor-pointer ${
                  layoutMode === 'app_tabs'
                    ? 'bg-[#0F5132] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LayoutGrid className="h-3 w-3" />
                App Tabs
              </button>
            </div>

            {/* Test Audio / Stop Audio */}
            <button
              type="button"
              onClick={isAnyAudioPlaying ? onStopAllAudio : onTestAudio}
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                isAnyAudioPlaying
                  ? 'border-red-500 bg-red-600 text-white'
                  : 'border-[#0F5132] bg-emerald-50 text-[#0F5132] hover:bg-[#0F5132] hover:text-white'
              }`}
              title="Test regional cloud voice audio"
            >
              {isAnyAudioPlaying ? (
                <>
                  <AudioLines className="h-3.5 w-3.5 animate-pulse" />
                  <span className="hidden lg:inline">
                    {activeAudioEngine === 'browser-tts' ? 'Local' : 'Cloud'}
                  </span>
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5" />
                  <span className="hidden lg:inline">{ui.testAudio}</span>
                </>
              )}
            </button>

            {/* Voice Settings Popover */}
            <div className="relative" ref={settingsRef}>
              <button
                type="button"
                onClick={() => {
                  setSettingsOpen((v) => !v);
                  setAlertsOpen(false);
                }}
                aria-expanded={settingsOpen}
                aria-label="Voice and layout settings"
                title="Voice Speed, Engine, Auto-Speak, Language Lock & View Mode"
                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  settingsOpen
                    ? 'border-[#0F5132] bg-[#0F5132] text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-[#0F5132] hover:text-[#0F5132]'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
              </button>

              {settingsOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl z-50 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                      Voice &amp; Display Settings
                    </span>
                    <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-[#0F5132]">
                      3-Tier Engine
                    </span>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-slate-600">
                      Speech Voice Engine
                    </label>
                    <select
                      aria-label="Select Speech Voice"
                      value={selectedVoiceURI}
                      onChange={(e) => onVoiceChange(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-[#0F5132] focus:outline-none cursor-pointer"
                    >
                      <option value={CLOUD_VOICE_ID}>
                        BS Vaani Cloud Voice (Recommended — All South Indian Languages)
                      </option>
                      {sortedVoices.slice(0, 18).map((voice) => (
                        <option key={voice.voiceURI} value={voice.voiceURI}>
                          Offline Local: {voice.name} [{voice.lang}]
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 flex items-center gap-1 text-[11px] font-bold text-slate-600">
                      <Gauge className="h-3.5 w-3.5" />
                      Playback Speed
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {([0.75, 1.0, 1.25] as VoiceSpeed[]).map((spd) => (
                        <button
                          key={spd}
                          type="button"
                          onClick={() => onVoiceSpeedChange(spd)}
                          className={`rounded-lg border py-1.5 text-xs font-bold cursor-pointer ${
                            voiceSpeed === spd
                              ? 'border-[#0F5132] bg-[#0F5132] text-white'
                              : 'border-slate-200 bg-slate-50 text-slate-700'
                          }`}
                        >
                          {spd === 1.0 ? '1.0x' : `${spd}x`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Mobile Layout Mode Toggle inside popover too */}
                  <div className="grid grid-cols-2 gap-1.5 md:hidden">
                    <button
                      type="button"
                      onClick={() => onLayoutModeChange('full_page')}
                      className={`rounded-lg border py-1.5 text-xs font-bold cursor-pointer ${
                        layoutMode === 'full_page'
                          ? 'border-[#0F5132] bg-[#0F5132] text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700'
                      }`}
                    >
                      Full Page
                    </button>
                    <button
                      type="button"
                      onClick={() => onLayoutModeChange('app_tabs')}
                      className={`rounded-lg border py-1.5 text-xs font-bold cursor-pointer ${
                        layoutMode === 'app_tabs'
                          ? 'border-[#0F5132] bg-[#0F5132] text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700'
                      }`}
                    >
                      App Tabs
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={onToggleAutoSpeak}
                      aria-pressed={autoSpeakReplies}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-bold cursor-pointer ${
                        autoSpeakReplies
                          ? 'border-emerald-200 bg-emerald-50 text-[#0F5132]'
                          : 'border-slate-200 bg-slate-50 text-slate-500'
                      }`}
                    >
                      {autoSpeakReplies ? (
                        <Volume2 className="h-3.5 w-3.5" />
                      ) : (
                        <VolumeX className="h-3.5 w-3.5" />
                      )}
                      Auto-Speak {autoSpeakReplies ? 'ON' : 'OFF'}
                    </button>

                    <button
                      type="button"
                      onClick={onToggleLanguageLock}
                      aria-pressed={languageLocked}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-bold cursor-pointer ${
                        languageLocked
                          ? 'border-[#0F5132] bg-emerald-50 text-[#0F5132]'
                          : 'border-slate-200 bg-slate-50 text-slate-600'
                      }`}
                    >
                      {languageLocked ? (
                        <Lock className="h-3.5 w-3.5" />
                      ) : (
                        <Unlock className="h-3.5 w-3.5" />
                      )}
                      {languageLocked ? 'Lang Locked' : 'Auto Lang'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Notification Bell + Alerts Drawer */}
            <div className="relative" ref={alertsRef}>
              <button
                type="button"
                onClick={() => {
                  setAlertsOpen((v) => !v);
                  setSettingsOpen(false);
                }}
                aria-label="Open Harvest Alerts"
                title="Harvest Time Alerts & Notifications"
                className={`relative inline-flex items-center justify-center rounded-lg border p-1.5 transition-colors cursor-pointer ${
                  alertsOpen
                    ? 'border-[#0F5132] bg-[#0F5132] text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-[#0F5132] hover:text-[#0F5132]'
                }`}
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-extrabold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {alertsOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl z-50">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <div>
                      <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
                        Harvest Alerts ({alerts.length})
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        Due &amp; triggered farmer harvest notifications
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={onMarkAllAlertsRead}
                          title="Mark all read"
                          className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-[10px] font-bold text-[#0F5132] cursor-pointer"
                        >
                          <CheckCheck className="h-3 w-3" />
                          Read
                        </button>
                      )}
                      {alerts.length > 0 && (
                        <button
                          type="button"
                          onClick={onClearAlerts}
                          title="Clear alerts"
                          className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="mt-2.5 max-h-72 space-y-2 overflow-y-auto pr-0.5">
                    {alerts.length === 0 ? (
                      <p className="py-6 text-center text-xs text-slate-500">
                        No triggered harvest alerts yet. Schedule a crop or tap &quot;Test Harvest Alert Now&quot; in the Harvest section.
                      </p>
                    ) : (
                      alerts.map((al) => (
                        <div
                          key={al.id}
                          className={`rounded-xl border p-3 text-xs ${
                            al.read
                              ? 'border-slate-200 bg-slate-50/70'
                              : 'border-emerald-300 bg-emerald-50/70'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-bold text-slate-900">{al.title}</p>
                            <button
                              type="button"
                              onClick={() => onSpeakAlert(`alert-${al.id}`, `${al.title}. ${al.message}`)}
                              aria-label="Speak alert"
                              className="rounded-md border border-emerald-200 bg-white p-1 text-[#0F5132] hover:bg-[#0F5132] hover:text-white cursor-pointer"
                            >
                              <Volume2 className="h-3 w-3" />
                            </button>
                          </div>
                          <p className="mt-1 text-[11px] text-slate-700 leading-relaxed">{al.message}</p>
                          <p className="mt-1 text-[10px] text-slate-400">
                            {new Date(al.createdAt).toLocaleString('en-IN')}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Calm Zero-Flicker Sync Queue Status Pill */}
            <button
              type="button"
              onClick={offlineQueueCount > 0 ? onFlushOfflineQueue : onOpenAccountModal}
              title={
                offlineQueueCount > 0
                  ? `${offlineQueueCount} pending change(s) queued offline — click to retry sync now`
                  : 'Local JSON backend synced (data/db.json)'
              }
              className={`hidden items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-bold transition-colors xl:inline-flex cursor-pointer ${
                offlineQueueCount > 0
                  ? 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                  : backendSynced
                    ? 'border-emerald-200 bg-emerald-50/80 text-[#0F5132]'
                    : 'border-slate-200 bg-slate-50 text-slate-600'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  offlineQueueCount > 0
                    ? 'bg-amber-500'
                    : backendSynced
                      ? 'bg-emerald-500'
                      : 'bg-slate-400'
                }`}
              />
              <span>
                {isFlushingQueue
                  ? 'Syncing...'
                  : offlineQueueCount > 0
                    ? `Offline Queue (${offlineQueueCount})`
                    : backendSynced
                      ? 'Synced'
                      : 'Local'}
              </span>
            </button>

            {/* Account Profile + Backend Sync Indicator */}
            <button
              type="button"
              onClick={onOpenAccountModal}
              title={`Account Profile & PhonePe QR (${backendSynced ? 'Backend Synced' : 'Local Mode'})`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-bold text-slate-800 hover:border-[#0F5132] hover:bg-emerald-50 hover:text-[#0F5132] transition-colors cursor-pointer"
            >
              <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-[#0F5132] text-[10px] font-extrabold text-white">
                {initials}
                <span
                  title={backendSynced ? 'Local JSON Backend Synced' : 'Offline Local Storage'}
                  className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white ${
                    backendSynced ? 'bg-emerald-500' : 'bg-amber-400'
                  }`}
                />
              </span>
              <span className="hidden max-w-[82px] truncate sm:inline">
                {account.ownerName.split(' ')[0]}
              </span>
              <UserCircle2 className="hidden h-3.5 w-3.5 text-slate-500 xl:inline" />
            </button>

            {/* Inline A+ Accessibility Button */}
            <button
              type="button"
              onClick={onToggleLargeText}
              aria-pressed={largeText}
              title="Toggle Large Text Mode"
              className={`inline-flex items-center gap-0.5 rounded-lg border px-2 py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
                largeText
                  ? 'border-[#0F5132] bg-[#0F5132] text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-[#0F5132] hover:text-[#0F5132]'
              }`}
            >
              <Type className="h-3.5 w-3.5" />
              <span>A+</span>
            </button>
          </div>
        </div>

        {/* ROW 2: Slim Scrollbar-Free Section Anchor Pills (Shown in Full Page mode) */}
        {layoutMode === 'full_page' && (
          <nav
            aria-label="Dashboard Sections"
            className="mt-2 flex items-center gap-1.5 overflow-x-auto scrollbar-none border-t border-slate-100 pt-2"
          >
            {anchorPills.map((pill) => (
              <a
                key={pill.href}
                href={pill.href}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200/90 bg-slate-50/70 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-[#0F5132] hover:bg-emerald-50 hover:text-[#0F5132]"
              >
                {pill.icon}
                {pill.label}
              </a>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
};
