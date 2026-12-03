import type { LanguageCode, VoiceSpeed } from '../types/vaani';
import { getLanguageOption } from './languages';

export const CLOUD_VOICE_ID = 'cloud';

export interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [altIndex: number]: {
        transcript: string;
        confidence: number;
      };
    };
  };
}

export interface SpeechRecognitionErrorEventLike {
  error: string;
  message?: string;
}

export interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
}

export type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  }
}

export function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null;
}

const FEMALE_INDIAN_HINTS = [
  'neerja',
  'swara',
  'sapna',
  'pallavi',
  'shruti',
  'sobhana',
  'sobhna',
  'heera',
  'veena',
  'aditi',
  'priya',
  'kanya',
  'ananya',
  'kavya',
  'sangeeta',
  'lekha',
  'vani',
  'meera',
  'female',
  'zira',
  'aria',
  'jenny',
];

const MALE_HINTS = [
  'male',
  'ravi',
  'prabhat',
  'madhur',
  'valluvar',
  'mohan',
  'gagan',
  'midhun',
  'hemant',
  'david',
  'mark',
  'george',
  'daniel',
  'guy',
];

export function scoreVoiceForLanguage(voice: SpeechSynthesisVoice, targetLang: string): number {
  const name = voice.name.toLowerCase();
  const lang = voice.lang.toLowerCase();
  const target = targetLang.toLowerCase();
  const targetBase = target.split('-')[0];

  let score = 0;

  if (lang === target) {
    score += 130;
  } else if (lang.startsWith(`${targetBase}-`)) {
    score += 100;
  } else if (lang === 'en-in') {
    score += 55;
  } else if (lang.endsWith('-in')) {
    score += 45;
  } else if (lang.startsWith('en')) {
    score += 20;
  }

  if (name.includes('india') || lang.endsWith('-in')) {
    score += 35;
  }

  if (FEMALE_INDIAN_HINTS.some((hint) => name.includes(hint))) {
    score += 65;
  }

  if (MALE_HINTS.some((hint) => name.includes(hint))) {
    score -= 45;
  }

  if (name.includes('natural') || name.includes('neural') || name.includes('google')) {
    score += 25;
  }

  return score;
}

export function selectBestFemaleIndianVoice(
  voices: SpeechSynthesisVoice[],
  languageCode: LanguageCode,
  preferredVoiceURI?: string,
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;

  if (
    preferredVoiceURI &&
    preferredVoiceURI !== CLOUD_VOICE_ID &&
    preferredVoiceURI !== 'auto'
  ) {
    const exact = voices.find((v) => v.voiceURI === preferredVoiceURI);
    if (exact) return exact;
  }

  const targetLang = getLanguageOption(languageCode).ttsLang;
  const sorted = [...voices].sort(
    (a, b) => scoreVoiceForLanguage(b, targetLang) - scoreVoiceForLanguage(a, targetLang),
  );
  return sorted[0] ?? null;
}

export function getSortedVoiceList(
  voices: SpeechSynthesisVoice[],
  languageCode: LanguageCode,
): SpeechSynthesisVoice[] {
  const targetLang = getLanguageOption(languageCode).ttsLang;
  return [...voices].sort(
    (a, b) => scoreVoiceForLanguage(b, targetLang) - scoreVoiceForLanguage(a, targetLang),
  );
}

export function splitTextIntoChunks(rawText: string, maxLen = 170): string[] {
  const clean = rawText
    .replace(/[*#_`]/g, '')
    .replace(/₹/g, ' rupees ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];

  const sentences = clean.split(/(?<=[.!?।])\s+/);
  const chunks: string[] = [];
  let current = '';

  for (const sentence of sentences) {
    if (!sentence) continue;
    if ((current ? `${current} ${sentence}` : sentence).length <= maxLen) {
      current = current ? `${current} ${sentence}` : sentence;
    } else {
      if (current) {
        chunks.push(current);
        current = '';
      }
      if (sentence.length <= maxLen) {
        current = sentence;
      } else {
        const words = sentence.split(/\s+/);
        for (const word of words) {
          if ((current ? `${current} ${word}` : word).length <= maxLen) {
            current = current ? `${current} ${word}` : word;
          } else {
            if (current) chunks.push(current);
            current = word.slice(0, maxLen);
          }
        }
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

function resolveProxyLang(languageCode: LanguageCode, text: string): string {
  if (languageCode === 'kanglish') {
    const hasKannadaScript = /[\u0C80-\u0CFF]/.test(text);
    return hasKannadaScript ? 'kn' : 'en';
  }
  return languageCode.split('-')[0];
}

let activeSessionToken = 0;
let activeAudioEl: HTMLAudioElement | null = null;
let pendingSpeechTimer: number | null = null;
let audioUnlocked = false;
let unlockListenerInstalled = false;

export async function unlockBrowserAudio(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (audioUnlocked) return true;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      gain.gain.value = 0.0001;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.02);
    }
    audioUnlocked = true;
    return true;
  } catch {
    return false;
  }
}

/**
 * Installs a one-time silent audio unlock on the user's very first click/tap/keypress
 * anywhere in the app so HTML5 Audio never hits autoplay restrictions.
 */
export function installGlobalAudioUnlock(): () => void {
  if (typeof window === 'undefined' || unlockListenerInstalled) {
    return () => {};
  }
  unlockListenerInstalled = true;

  const handler = () => {
    void unlockBrowserAudio();
    window.removeEventListener('pointerdown', handler);
    window.removeEventListener('keydown', handler);
    unlockListenerInstalled = false;
  };

  window.addEventListener('pointerdown', handler, { once: true, passive: true });
  window.addEventListener('keydown', handler, { once: true, passive: true });

  return () => {
    window.removeEventListener('pointerdown', handler);
    window.removeEventListener('keydown', handler);
    unlockListenerInstalled = false;
  };
}

export function stopSpeech(): void {
  activeSessionToken += 1;

  if (pendingSpeechTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(pendingSpeechTimer);
    pendingSpeechTimer = null;
  }

  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.src = '';
    } catch {
      // ignore audio stop error
    }
    activeAudioEl = null;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore synthesis cancel error
    }
  }
}

function playSingleAudioChunk(
  url: string,
  speed: VoiceSpeed,
  token: number,
): Promise<{ ok: boolean; blocked?: boolean }> {
  return new Promise((resolve) => {
    if (token !== activeSessionToken) {
      resolve({ ok: false });
      return;
    }

    const audio = new Audio(url);
    audio.playbackRate = speed;
    audio.preload = 'auto';
    activeAudioEl = audio;

    let settled = false;
    const finish = (result: { ok: boolean; blocked?: boolean }) => {
      if (settled) return;
      settled = true;
      if (activeAudioEl === audio) activeAudioEl = null;
      resolve(result);
    };

    audio.onended = () => finish({ ok: true });
    audio.onerror = () => finish({ ok: false });

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise.catch((err: unknown) => {
        const name = err instanceof Error ? err.name : '';
        finish({ ok: false, blocked: name === 'NotAllowedError' });
      });
    }
  });
}

function speakViaBrowserSynthesis(options: {
  text: string;
  languageCode: LanguageCode;
  speed: VoiceSpeed;
  voices: SpeechSynthesisVoice[];
  preferredVoiceURI?: string;
  token: number;
  userInitiated: boolean;
  onStart?: (engine: 'regional-tts' | 'browser-tts') => void;
  onEnd?: () => void;
  onError?: (reason?: string) => void;
}): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (options.userInitiated) {
      options.onError?.('Offline browser speech is unavailable in this browser.');
    } else {
      options.onEnd?.();
    }
    return;
  }

  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }

  pendingSpeechTimer = window.setTimeout(() => {
    pendingSpeechTimer = null;
    if (options.token !== activeSessionToken) return;

    const synth = window.speechSynthesis;
    const liveVoices = synth.getVoices().length ? synth.getVoices() : options.voices;
    const langOption = getLanguageOption(options.languageCode);
    const selectedVoice = selectBestFemaleIndianVoice(
      liveVoices,
      options.languageCode,
      options.preferredVoiceURI,
    );

    const utterance = new SpeechSynthesisUtterance(options.text.replace(/₹/g, ' rupees '));
    if (selectedVoice) {
      utterance.voice = selectedVoice;
      utterance.lang = selectedVoice.lang || langOption.ttsLang;
    } else {
      utterance.lang = langOption.ttsLang;
    }

    utterance.rate = options.speed;
    utterance.pitch = 1.03;
    utterance.volume = 1;

    utterance.onstart = () => {
      if (options.token === activeSessionToken) options.onStart?.('browser-tts');
    };
    utterance.onend = () => {
      if (options.token === activeSessionToken) options.onEnd?.();
    };
    utterance.onerror = (evt) => {
      if (options.token !== activeSessionToken) return;
      // Silently ignore expected interruption/cancellation events
      if (evt.error === 'canceled' || evt.error === 'interrupted') {
        options.onEnd?.();
        return;
      }
      if (options.userInitiated) {
        options.onError?.('Offline voice engine unavailable. Tap "Test Audio" when online.');
      } else {
        options.onEnd?.();
      }
    };

    try {
      synth.resume();
      synth.speak(utterance);
    } catch {
      if (options.userInitiated) {
        options.onError?.('Audio playback blocked. Tap "Test Audio" in the header.');
      } else {
        options.onEnd?.();
      }
    }
  }, 60);
}

export interface SpeakTextOptions {
  text: string;
  languageCode: LanguageCode;
  speed: VoiceSpeed;
  voices: SpeechSynthesisVoice[];
  preferredVoiceURI?: string;
  userInitiated?: boolean;
  onStart?: (engine: 'regional-tts' | 'browser-tts') => void;
  onEnd?: () => void;
  onError?: (reason?: string) => void;
}

/**
 * 3-Tier Cloud-First Multilingual Audio Engine:
 * Default voice = BS Vaani Cloud Voice (/api/tts) supporting KN, TA, TE, ML, HI, EN.
 * Only falls back to window.speechSynthesis if /api/tts returns a network error or user explicitly picks a local voice.
 */
export function speakText(options: SpeakTextOptions): boolean {
  if (typeof window === 'undefined') {
    options.onEnd?.();
    return false;
  }

  const chunks = splitTextIntoChunks(options.text);
  if (!chunks.length) {
    options.onEnd?.();
    return false;
  }

  stopSpeech();
  const token = activeSessionToken;
  const userInitiated = options.userInitiated ?? true;

  const useExplicitLocalVoice =
    Boolean(options.preferredVoiceURI) &&
    options.preferredVoiceURI !== CLOUD_VOICE_ID &&
    options.preferredVoiceURI !== 'auto';

  const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine;

  if (useExplicitLocalVoice || !isOnline) {
    speakViaBrowserSynthesis({
      text: chunks.join(' '),
      languageCode: options.languageCode,
      speed: options.speed,
      voices: options.voices,
      preferredVoiceURI: options.preferredVoiceURI,
      token,
      userInitiated,
      onStart: options.onStart,
      onEnd: options.onEnd,
      onError: options.onError,
    });
    return true;
  }

  const proxyLang = resolveProxyLang(options.languageCode, options.text);

  void (async () => {
    let started = false;
    for (const chunk of chunks) {
      if (token !== activeSessionToken) return;
      const url = `/api/tts?lang=${encodeURIComponent(proxyLang)}&text=${encodeURIComponent(chunk)}`;

      if (!started) {
        started = true;
        options.onStart?.('regional-tts');
      }

      const res = await playSingleAudioChunk(url, options.speed, token);
      if (token !== activeSessionToken) return;

      if (!res.ok) {
        if (res.blocked) {
          if (userInitiated) {
            options.onError?.('Browser paused audio autoplay. Tap "Test Audio" once to enable sound.');
          } else {
            options.onEnd?.();
          }
          return;
        }
        // Only fall back to local browser SpeechSynthesis when /api/tts fails over network
        speakViaBrowserSynthesis({
          text: chunks.join(' '),
          languageCode: options.languageCode,
          speed: options.speed,
          voices: options.voices,
          preferredVoiceURI: options.preferredVoiceURI,
          token,
          userInitiated,
          onStart: options.onStart,
          onEnd: options.onEnd,
          onError: options.onError,
        });
        return;
      }
    }

    if (token === activeSessionToken) {
      options.onEnd?.();
    }
  })();

  return true;
}

const NUMBER_WORDS: Record<string, number> = {
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  fifteen: 15,
  twenty: 20,
  twentyfive: 25,
  thirty: 30,
  forty: 40,
  fifty: 50,
  hundred: 100,
  thousand: 1000,
};

export function extractFirstNumber(input: string): string | null {
  const direct = input.replace(/,/g, '').match(/\d+(\.\d+)?/);
  if (direct) return direct[0];

  const words = input.toLowerCase().split(/\s+/);
  let total = 0;
  let found = false;
  for (const w of words) {
    if (w in NUMBER_WORDS) {
      found = true;
      const val = NUMBER_WORDS[w];
      if (val === 100 || val === 1000) {
        total = (total || 1) * val;
      } else {
        total += val;
      }
    }
  }
  return found ? String(total) : null;
}
