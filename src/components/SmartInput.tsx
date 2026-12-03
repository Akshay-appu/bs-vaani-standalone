import React, { useEffect, useRef, useState } from 'react';
import { Crosshair, Loader2, MapPin, Mic, MicOff, X } from 'lucide-react';
import type { LanguageCode, LocationInfo } from '../types/vaani';
import { getLanguageOption } from '../vaani/languages';
import { detectBrowserLocation } from '../vaani/geolocation';
import {
  extractFirstNumber,
  getSpeechRecognitionCtor,
  type SpeechRecognitionLike,
} from '../vaani/voice';

export interface SmartInputProps {
  id?: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  language: LanguageCode;
  enableLocation?: boolean;
  onLocationDetected?: (location: LocationInfo) => void;
  onEnterPress?: () => void;
  multiline?: boolean;
  rows?: number;
  numericOnly?: boolean;
  leadingIcon?: React.ReactNode;
  helperText?: string;
  className?: string;
  inputClassName?: string;
  clearable?: boolean;
  ariaLabel?: string;
}

export const SmartInput: React.FC<SmartInputProps> = ({
  id,
  label,
  value,
  onChange,
  placeholder,
  language,
  enableLocation = false,
  onLocationDetected,
  onEnterPress,
  multiline = false,
  rows = 2,
  numericOnly = false,
  leadingIcon,
  helperText,
  className = '',
  inputClassName = '',
  clearable = false,
  ariaLabel,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore cleanup error
        }
      }
    };
  }, []);

  const handleToggleMic = () => {
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setStatusNotice('Voice dictation requires Chrome or Edge Web Speech API.');
      return;
    }

    setStatusNotice(null);
    const recognition = new Ctor();
    const langOpt = getLanguageOption(language);
    recognition.lang = langOpt.speechLang;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; i += 1) {
        transcript += event.results[i][0].transcript;
      }
      const trimmed = transcript.trim();
      if (!trimmed) return;

      if (numericOnly) {
        const num = extractFirstNumber(trimmed);
        if (num !== null) {
          onChange(num);
        }
      } else {
        onChange(trimmed);
      }
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      if (event.error === 'not-allowed') {
        setStatusNotice('Microphone permission denied.');
      } else if (event.error !== 'aborted') {
        setStatusNotice('Could not capture voice. Please try again.');
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setIsListening(false);
      setStatusNotice('Unable to start voice recognition.');
    }
  };

  const handleDetectLocation = async () => {
    if (isLocating) return;
    setIsLocating(true);
    setStatusNotice(null);
    try {
      const result = await detectBrowserLocation();
      onChange(result.location.name);
      onLocationDetected?.(result.location);
      if (result.message) {
        setStatusNotice(result.message);
      }
    } finally {
      setIsLocating(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !multiline && onEnterPress) {
      e.preventDefault();
      onEnterPress();
    }
  };

  const rightPaddingClass = enableLocation
    ? clearable && value
      ? 'pr-28'
      : 'pr-21'
    : clearable && value
      ? 'pr-18'
      : 'pr-11';

  const leftPaddingClass = leadingIcon || enableLocation ? 'pl-10' : 'pl-3.5';

  const baseFieldClasses = `w-full rounded-xl border bg-white text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:outline-none focus:ring-2 focus:ring-[#0F5132]/25 focus:border-[#0F5132] ${
    isListening ? 'border-red-400 ring-2 ring-red-100' : 'border-slate-300/90 hover:border-slate-400'
  } ${leftPaddingClass} ${rightPaddingClass} ${inputClassName}`;

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 flex items-center justify-between text-xs font-semibold tracking-wide text-slate-700"
        >
          <span>{label}</span>
          {isListening && (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-700">
              <span className="h-1.5 w-1.5 rounded-full bg-red-600 animate-pulse" />
              Listening ({getLanguageOption(language).shortLabel})
            </span>
          )}
        </label>
      )}

      <div className="relative flex items-center">
        {(leadingIcon || enableLocation) && (
          <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            {leadingIcon ?? <MapPin className="h-4 w-4 text-[#0F5132]" />}
          </div>
        )}

        {multiline ? (
          <textarea
            id={id}
            rows={rows}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            aria-label={ariaLabel ?? label ?? placeholder}
            className={`${baseFieldClasses} py-2.5 resize-none`}
          />
        ) : (
          <input
            id={id}
            type="text"
            inputMode={numericOnly ? 'decimal' : 'text'}
            value={value}
            onChange={(e) => {
              const raw = e.target.value;
              if (numericOnly) {
                if (/^\d*\.?\d*$/.test(raw)) onChange(raw);
              } else {
                onChange(raw);
              }
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            aria-label={ariaLabel ?? label ?? placeholder}
            className={`${baseFieldClasses} h-11`}
          />
        )}

        <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {clearable && value && (
            <button
              type="button"
              onClick={() => onChange('')}
              title="Clear input"
              aria-label="Clear input"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}

          {enableLocation && (
            <button
              type="button"
              onClick={handleDetectLocation}
              disabled={isLocating}
              title="Detect GPS location automatically"
              aria-label="Detect GPS location"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-[#0F5132] hover:bg-emerald-100 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {isLocating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Crosshair className="h-4 w-4" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={handleToggleMic}
            title={isListening ? 'Stop voice dictation' : `Dictate in ${getLanguageOption(language).label}`}
            aria-label={isListening ? 'Stop microphone' : 'Start voice dictation'}
            className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-all cursor-pointer ${
              isListening
                ? 'mic-btn-listening border-red-500 bg-red-600 text-white'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-[#0F5132] hover:bg-emerald-50 hover:text-[#0F5132]'
            }`}
          >
            {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {(statusNotice || helperText) && (
        <p className={`mt-1 text-[11px] ${statusNotice ? 'text-amber-700 font-medium' : 'text-slate-500'}`}>
          {statusNotice ?? helperText}
        </p>
      )}
    </div>
  );
};
