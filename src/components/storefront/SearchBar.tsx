"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

interface SpeechRecognitionResultLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionResultLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function SearchBar({
  initialQuery = "",
  placeholder = "Search bouquets, flower gifts, resin art, photo frames...",
  className = "",
  inputId = "site-search-input",
  compact = false,
}: {
  initialQuery?: string;
  placeholder?: string;
  className?: string;
  inputId?: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const [value, setValue] = useState(initialQuery);
  const [listening, setListening] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  function submitQuery(next: string) {
    const trimmed = next.trim();
    if (!trimmed) {
      router.push("/shop");
      return;
    }
    router.push(`/shop?q=${encodeURIComponent(trimmed)}`);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    submitQuery(value);
  }

  function handleVoiceSearch() {
    setVoiceMessage(null);
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setVoiceMessage("Voice search is not supported in this browser. Please type to search.");
      return;
    }

    try {
      const recognition = new Ctor();
      recognitionRef.current = recognition;
      recognition.lang = "en-IN";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim() ?? "";
        if (transcript) {
          setValue(transcript);
          setVoiceMessage(null);
          submitQuery(transcript);
        }
      };

      recognition.onerror = (event) => {
        setListening(false);
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          setVoiceMessage("Microphone permission was denied. Please type to search.");
        } else if (event.error === "no-speech") {
          setVoiceMessage("No speech detected. Please try again.");
        } else {
          setVoiceMessage("Voice search could not start. Please type to search.");
        }
      };

      recognition.onend = () => {
        setListening(false);
      };

      setListening(true);
      recognition.start();
    } catch {
      setListening(false);
      setVoiceMessage("Voice search is unavailable. Please type to search.");
    }
  }

  const heightClass = compact ? "min-h-[38px]" : "min-h-[46px]";

  return (
    <div className={`w-full space-y-1.5 ${className}`}>
      <form
        onSubmit={handleSubmit}
        role="search"
        aria-label="Product search"
        className="flex w-full items-stretch gap-2"
      >
        <div className="relative flex-1">
          <label htmlFor={inputId} className="sr-only">
            Search products
          </label>
          {/* Search icon inside left of input */}
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            id={inputId}
            name="q"
            type="search"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={placeholder}
            className={`${heightClass} w-full rounded-[4px] border border-cotton-200 bg-cotton-50 pl-10 ${
              value.trim().length > 0 ? "pr-24" : "pr-11"
            } text-[0.9375rem] text-ink placeholder:text-ink-soft/75`}
          />
          {value.trim().length > 0 && (
            <button
              type="button"
              onClick={() => {
                setValue("");
                submitQuery("");
              }}
              className="absolute right-10 top-1/2 min-h-[32px] -translate-y-1/2 px-2 text-[0.75rem] font-bold text-ink-soft underline underline-offset-4 hover:text-ink"
            >
              Clear
            </button>
          )}
          {/* Microphone voice search button inside right of input */}
          <button
            type="button"
            onClick={handleVoiceSearch}
            aria-label={listening ? "Stop voice search" : "Search by voice"}
            aria-pressed={listening}
            title={listening ? "Stop listening" : "Voice search"}
            className={`absolute right-1.5 top-1/2 flex min-h-[32px] min-w-[32px] -translate-y-1/2 items-center justify-center rounded-[4px] ${
              listening
                ? "bg-madder text-cotton-50"
                : "text-ink-soft hover:bg-cotton-100 hover:text-indigo-vat"
            }`}
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" y1="19" x2="12" y2="23" />
              <line x1="8" y1="23" x2="16" y2="23" />
            </svg>
          </button>
        </div>
        <button
          type="submit"
          className={`inline-flex ${heightClass} shrink-0 items-center justify-center rounded-[4px] bg-indigo-vat px-4 text-[0.875rem] font-bold text-cotton-50 hover:bg-indigo-vat-hover sm:px-5`}
        >
          Search
        </button>
      </form>
      {listening && (
        <p role="status" className="text-[0.8125rem] font-bold text-indigo-vat">
          Listening... speak a product name.
        </p>
      )}
      {voiceMessage && (
        <p role="status" className="text-[0.8125rem] text-ink-soft">
          {voiceMessage}
        </p>
      )}
    </div>
  );
}
