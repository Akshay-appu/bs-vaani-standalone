import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Brain,
  Check,
  CheckCircle2,
  Cpu,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Square,
  User,
  Volume2,
  X,
} from 'lucide-react';
import type {
  AssistantMessage,
  LanguageCode,
  LocationInfo,
  PendingDraftTarget,
  PendingFinanceDraft,
  UserRole,
  VaaniSessionMemory,
} from '../types/vaani';
import {
  getLanguageOption,
  ROLE_META,
  SAMPLE_QUERIES_BY_LANG,
  UI_LABELS_BY_LANG,
} from '../vaani/languages';
import { getSpeechRecognitionCtor, type SpeechRecognitionLike } from '../vaani/voice';
import { SmartInput } from './SmartInput';

interface HeroVoiceAssistantProps {
  language: LanguageCode;
  role: UserRole;
  messages: AssistantMessage[];
  sessionMemory: VaaniSessionMemory;
  isProcessing: boolean;
  speakingId: string | null;
  onSubmitQuery: (query: string, viaVoice?: boolean) => void;
  onSpeakMessage: (id: string, text: string) => void;
  onLocationDetected: (loc: LocationInfo) => void;
  onConfirmDraft: (messageId: string, editedDraft: PendingFinanceDraft) => void;
  onDiscardDraft: (messageId: string) => void;
  onClearMemory: () => void;
}

const INTENT_LABELS: Record<NonNullable<AssistantMessage['intent']>, string> = {
  weather_spray: 'Weather & Spray',
  market_price: 'Market Intelligence',
  gov_scheme: 'Govt Schemes',
  patti_calc: 'Patti Calculator',
  record_draft: 'BS Diary Draft',
  ledger_query: 'Galla / Khata',
  pulse_query: "Today's Pulse",
  stock_query: 'Rate Book & Stock',
  voice_command: 'Hands-Free Nav',
  crop_advisor: 'Crop Health & Grade',
  agri_advisory: 'Agri Advisory',
};

const HANDS_FREE_COMMAND_HINTS = [
  { label: 'Open Bill / QR', cmd: 'Open Bill / QR' },
  { label: 'Open Khata', cmd: 'Open Khata' },
  { label: 'Show Markets', cmd: 'Show Markets' },
  { label: 'Open Harvest', cmd: 'Open Harvest' },
  { label: 'Open Account', cmd: 'Open Account' },
  { label: 'Switch to Kannada', cmd: 'Switch to Kannada' },
  { label: 'Tomato Leaf Curl', cmd: 'tomato leaf curl' },
  { label: 'Grade A Tomato Price', cmd: 'grade A tomato price' },
];

const DRAFT_TARGET_LABELS: Record<PendingDraftTarget, string> = {
  galla_in: 'Galla Cash In (Sale)',
  galla_expense: 'Galla Expense',
  khata_get: "Party Khata — To Collect (Jama)",
  khata_give: "Party Khata — To Pay (Udhaar)",
  diary_activity: 'Crop & Shop Activity Diary',
};

const DraftConfirmationCard: React.FC<{
  messageId: string;
  draft: PendingFinanceDraft;
  language: LanguageCode;
  onConfirm: (messageId: string, edited: PendingFinanceDraft) => void;
  onDiscard: (messageId: string) => void;
}> = ({ messageId, draft, language, onConfirm, onDiscard }) => {
  const [target, setTarget] = useState<PendingDraftTarget>(draft.target);
  const [partyName, setPartyName] = useState(draft.partyName);
  const [cropOrItem, setCropOrItem] = useState(draft.cropOrItem);
  const [amountStr, setAmountStr] = useState(String(draft.amount));
  const [marketLocation, setMarketLocation] = useState(draft.marketLocation);

  if (draft.status === 'confirmed') {
    return (
      <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-[#0F5132]">
        <CheckCircle2 className="h-4 w-4 shrink-0" />
        <span>
          Confirmed &amp; saved: {draft.cropOrItem} — ₹{draft.amount.toLocaleString('en-IN')} (
          {DRAFT_TARGET_LABELS[draft.target]})
        </span>
      </div>
    );
  }

  if (draft.status === 'discarded') {
    return (
      <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-500">
        <X className="h-3.5 w-3.5 shrink-0" />
        <span>Draft discarded.</span>
      </div>
    );
  }

  const handleConfirmClick = () => {
    const parsedAmount = Math.max(0, Number(amountStr) || 0);
    onConfirm(messageId, {
      ...draft,
      target,
      partyName: partyName.trim() || 'Cash Party',
      cropOrItem: cropOrItem.trim() || 'Produce Entry',
      amount: parsedAmount,
      rate: draft.quantity > 1 ? Math.round((parsedAmount / draft.quantity) * 10) / 10 : parsedAmount,
      marketLocation: marketLocation.trim() || draft.marketLocation,
      status: 'confirmed',
    });
  };

  return (
    <div className="mt-3 rounded-xl border-2 border-[#0F5132]/30 bg-emerald-50/45 p-3.5 text-slate-800">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200/70 pb-2">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0F5132]">
          Editable BS Diary Draft — Verify &amp; Save
        </span>
        <select
          aria-label="Draft Ledger Category"
          value={target}
          onChange={(e) => setTarget(e.target.value as PendingDraftTarget)}
          className="rounded-lg border border-emerald-300 bg-white px-2 py-1 text-[11px] font-bold text-[#0F5132] focus:outline-none cursor-pointer"
        >
          {(Object.keys(DRAFT_TARGET_LABELS) as PendingDraftTarget[]).map((k) => (
            <option key={k} value={k}>
              {DRAFT_TARGET_LABELS[k]}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
        <SmartInput
          id={`draft-item-${messageId}`}
          label="Item / Activity / Plot"
          value={cropOrItem}
          onChange={setCropOrItem}
          language={language}
          inputClassName="!h-9 text-xs"
        />
        <SmartInput
          id={`draft-party-${messageId}`}
          label="Party / Farmer / Buyer"
          value={partyName}
          onChange={setPartyName}
          language={language}
          inputClassName="!h-9 text-xs"
        />
        <SmartInput
          id={`draft-amount-${messageId}`}
          label="Amount / Cost (₹)"
          value={amountStr}
          onChange={setAmountStr}
          language={language}
          numericOnly
          inputClassName="!h-9 text-xs font-bold"
        />
        <SmartInput
          id={`draft-loc-${messageId}`}
          label="Market / Village"
          value={marketLocation}
          onChange={setMarketLocation}
          language={language}
          enableLocation
          inputClassName="!h-9 text-xs"
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => onDiscard(messageId)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
          Discard
        </button>
        <button
          type="button"
          onClick={handleConfirmClick}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F5132] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-[#0a3b24] cursor-pointer"
        >
          <Check className="h-3.5 w-3.5" />
          Confirm &amp; Save to Ledger
        </button>
      </div>
    </div>
  );
};

export const HeroVoiceAssistant: React.FC<HeroVoiceAssistantProps> = ({
  language,
  role,
  messages,
  sessionMemory,
  isProcessing,
  speakingId,
  onSubmitQuery,
  onSpeakMessage,
  onLocationDetected,
  onConfirmDraft,
  onDiscardDraft,
  onClearMemory,
}) => {
  const [queryText, setQueryText] = useState('');
  const [orbListening, setOrbListening] = useState(false);
  const [orbError, setOrbError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const langOption = getLanguageOption(language);
  const uiLabels = UI_LABELS_BY_LANG[language];
  const sampleChips = SAMPLE_QUERIES_BY_LANG[language];
  const roleMeta = ROLE_META[role];

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const handleSend = () => {
    const trimmed = queryText.trim();
    if (!trimmed || isProcessing) return;
    onSubmitQuery(trimmed, false);
    setQueryText('');
  };

  const handleOrbToggle = () => {
    if (orbListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setOrbListening(false);
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setOrbError('Browser speech recognition unavailable. Use Chrome/Edge or type below.');
      return;
    }

    setOrbError(null);
    const recognition = new Ctor();
    recognition.lang = langOption.speechLang;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    let latestTranscript = '';

    recognition.onstart = () => setOrbListening(true);

    recognition.onresult = (event) => {
      let combined = '';
      for (let i = 0; i < event.results.length; i += 1) {
        combined += event.results[i][0].transcript;
      }
      latestTranscript = combined.trim();
      setQueryText(latestTranscript);
    };

    recognition.onerror = (event) => {
      setOrbListening(false);
      if (event.error === 'not-allowed') {
        setOrbError('Microphone permission denied. Allow mic access in browser settings.');
      } else if (event.error !== 'aborted') {
        setOrbError('No speech captured. Tap the orb and speak clearly.');
      }
    };

    recognition.onend = () => {
      setOrbListening(false);
      recognitionRef.current = null;
      if (latestTranscript) {
        onSubmitQuery(latestTranscript, true);
        setQueryText('');
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setOrbListening(false);
      setOrbError('Could not start voice microphone.');
    }
  };

  const hasContextMemory = Boolean(sessionMemory.lastCrop || sessionMemory.lastMarket);

  return (
    <section
      id="assistant"
      className="scroll-mt-32 rounded-2xl border border-slate-200/90 bg-white shadow-sm overflow-hidden"
    >
      <div className="bg-gradient-to-r from-[#0F5132] via-[#14643f] to-[#0b3d26] px-5 py-4 text-white sm:px-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-emerald-50">
              <Sparkles className="h-3.5 w-3.5" />
              PS 14 — Multilingual Voice Assistant &amp; BS Diary Operational Suite
            </div>
            <h2 className="mt-1.5 text-lg font-bold tracking-tight sm:text-xl">
              {uiLabels.assistantHeading}
            </h2>
          </div>
          <div className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs">
            <p className="font-semibold text-emerald-100">Active Role: {roleMeta.label}</p>
            <p className="text-[11px] text-emerald-50/85">{roleMeta.shortDesc}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-12">
        {/* Left: Voice Orb + SmartInput + Sample Chips */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-5">
          <div className="flex flex-col items-center rounded-2xl border border-emerald-100 bg-[#F6FBF8] px-5 py-5 text-center">
            <button
              type="button"
              onClick={handleOrbToggle}
              aria-label={orbListening ? 'Stop voice assistant listening' : 'Start voice assistant listening'}
              className={`relative flex h-22 w-22 items-center justify-center rounded-full shadow-lg transition-all cursor-pointer ${
                orbListening
                  ? 'vaani-orb-listening bg-red-600 text-white scale-105'
                  : 'bg-[#0F5132] text-white hover:bg-[#0a3b24] hover:scale-105'
              }`}
            >
              {orbListening ? <MicOff className="h-9 w-9" /> : <Mic className="h-9 w-9" />}
            </button>

            <p className="mt-3 text-sm font-bold text-slate-900">
              {orbListening ? uiLabels.listeningText : uiLabels.tapToSpeak}
            </p>
            <p className="mt-0.5 text-xs text-slate-600">
              Ask: &quot;How much does Ramesh owe?&quot; · &quot;Tomato rate in Kolar&quot; · &quot;Sprayed neem oil cost 450&quot;
            </p>
            {orbError && (
              <p className="mt-2 rounded-lg bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 border border-amber-200">
                {orbError}
              </p>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <div className="flex-1">
                <SmartInput
                  id="hero-vaani-query"
                  label={`Voice or Text Query (${langOption.scriptHint} · Mic & GPS)`}
                  value={queryText}
                  onChange={setQueryText}
                  language={language}
                  enableLocation
                  clearable
                  onLocationDetected={(loc) => {
                    onLocationDetected(loc);
                    setQueryText(`Weather and spray check in ${loc.name}`);
                  }}
                  onEnterPress={handleSend}
                  placeholder={`Speak or type in ${langOption.scriptHint}...`}
                />
              </div>
              <button
                type="button"
                onClick={handleSend}
                disabled={isProcessing || !queryText.trim()}
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0F5132] px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#0a3b24] disabled:opacity-50 cursor-pointer"
              >
                <Send className="h-4 w-4" />
                {uiLabels.askButton}
              </button>
            </div>

            <div>
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                One-Tap Voice &amp; BS Diary Demos ({langOption.shortLabel})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {sampleChips.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => onSubmitQuery(chip.query, true)}
                    className="rounded-full border border-emerald-200/80 bg-emerald-50/70 px-3 py-1 text-xs font-semibold text-[#0F5132] transition-all hover:border-[#0F5132] hover:bg-[#0F5132] hover:text-white cursor-pointer"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Hands-Free Voice Navigation & Crop Health Hint Chips */}
            <div className="border-t border-slate-100 pt-2.5">
              <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Hands-Free Navigation &amp; Crop Health Commands
              </p>
              <div className="flex flex-wrap gap-1">
                {HANDS_FREE_COMMAND_HINTS.map((h) => (
                  <button
                    key={h.label}
                    type="button"
                    onClick={() => onSubmitQuery(h.cmd, true)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#0F5132] hover:bg-emerald-50 hover:text-[#0F5132] transition-colors cursor-pointer"
                  >
                    {h.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Conversational Q&A Feed + Session Memory */}
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50/70 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-3 rounded-t-2xl">
            <div className="flex items-center gap-2">
              <Bot className="h-4 w-4 text-[#0F5132]" />
              <h3 className="text-sm font-bold text-slate-900">BS Vaani Live Conversation</h3>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {hasContextMemory && (
                <button
                  type="button"
                  onClick={onClearMemory}
                  title="Reset session context memory"
                  className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#0F5132] hover:bg-emerald-100 cursor-pointer"
                >
                  <Brain className="h-3 w-3" />
                  Memory: {[sessionMemory.lastCrop, sessionMemory.lastMarket].filter(Boolean).join(' · ')}
                  <X className="h-3 w-3" />
                </button>
              )}
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                <Cpu className="h-3 w-3 text-[#0F5132]" />
                Cloud Voice + Phonetic Router
              </span>
            </div>
          </div>

          <div className="max-h-[410px] space-y-3 overflow-y-auto p-4">
            {messages.map((msg) => {
              const isAssistant = msg.sender === 'assistant';
              const isSpeaking = speakingId === msg.id;

              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${isAssistant ? 'items-start' : 'flex-row-reverse items-start'}`}
                >
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      isAssistant ? 'bg-[#0F5132] text-white' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {isAssistant ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
                  </div>

                  <div
                    className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm shadow-xs ${
                      isAssistant
                        ? 'border border-slate-200 bg-white text-slate-800'
                        : 'bg-[#0F5132] text-white'
                    }`}
                  >
                    {isAssistant && (msg.intent || msg.engine) && (
                      <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                        {msg.intent && (
                          <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0F5132]">
                            {INTENT_LABELS[msg.intent]}
                          </span>
                        )}
                        <span className="text-[11px] text-slate-400">{msg.timestamp}</span>
                      </div>
                    )}

                    <p className="leading-relaxed whitespace-pre-line">{msg.text}</p>

                    {isAssistant && msg.actionSummary && !msg.draft && (
                      <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 py-1 text-xs font-semibold text-[#0F5132]">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        <span>{msg.actionSummary}</span>
                      </div>
                    )}

                    {isAssistant && msg.draft && (
                      <DraftConfirmationCard
                        messageId={msg.id}
                        draft={msg.draft}
                        language={language}
                        onConfirm={onConfirmDraft}
                        onDiscard={onDiscardDraft}
                      />
                    )}

                    {isAssistant && (
                      <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2">
                        <span className="text-[11px] text-slate-400">
                          {msg.engine === 'gemini-ai' ? 'Gemini AI Advisory' : 'BS Vaani Cloud Audio'}
                        </span>
                        <button
                          type="button"
                          onClick={() => onSpeakMessage(msg.id, msg.text)}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                            isSpeaking
                              ? 'border-red-300 bg-red-600 text-white'
                              : 'border-emerald-200 bg-emerald-50 text-[#0F5132] hover:bg-[#0F5132] hover:text-white'
                          }`}
                        >
                          {isSpeaking ? (
                            <>
                              <Square className="h-3 w-3 fill-current" />
                              {uiLabels.stopAudio}
                            </>
                          ) : (
                            <>
                              <Volume2 className="h-3.5 w-3.5" />
                              Play Audio
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isProcessing && (
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-600">
                <span className="h-2 w-2 rounded-full bg-[#0F5132] animate-bounce" />
                BS Vaani is routing your multilingual query...
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
