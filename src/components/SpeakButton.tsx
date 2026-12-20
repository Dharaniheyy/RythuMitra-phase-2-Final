import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, Volume2, Square } from 'lucide-react';
import { Language } from '../types';
import { api } from '../api/client';
import {
  SpeechPlaybackState,
  speakWithAiVoice,
  stopSpeaking,
} from '../logic/voiceParser';

interface SpeakButtonProps {
  lang: Language;
  text: string;
  variant?: 'light' | 'dark';
  className?: string;
}

export const SpeakButton: React.FC<SpeakButtonProps> = ({
  lang,
  text,
  variant = 'light',
  className = '',
}) => {
  const [playbackState, setPlaybackState] = useState<SpeechPlaybackState>('idle');
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);
  const stateRef = useRef<SpeechPlaybackState>('idle');
  const prevLangRef = useRef<Language>(lang);
  const prevTextRef = useRef<string>(text);

  useEffect(() => {
    stateRef.current = playbackState;
  }, [playbackState]);

  const startPlayback = useCallback((targetText: string, targetLang: Language) => {
    setFallbackNotice(null);
    void speakWithAiVoice(targetText, targetLang, {
      synthesize: (t, l, signal) => api.synthesizeSpeech(t, l, signal),
      onStateChange: (next) => {
        stateRef.current = next;
        setPlaybackState(next);
      },
      onFallback: (reason) => {
        setFallbackNotice(reason);
      },
    });
  }, []);

  // Automatically switch AI voice language immediately when user switches EN / TE / HI while active
  useEffect(() => {
    const langChanged = prevLangRef.current !== lang;
    const textChanged = prevTextRef.current !== text;
    prevLangRef.current = lang;
    prevTextRef.current = text;

    if (stateRef.current !== 'idle') {
      if (langChanged) {
        startPlayback(text, lang);
      } else if (textChanged) {
        stopSpeaking();
      }
    }
  }, [lang, text, startPlayback]);

  // Clean up active playback if this button unmounts while speaking/loading
  useEffect(() => {
    return () => {
      if (stateRef.current !== 'idle') {
        stopSpeaking();
      }
    };
  }, []);

  const isBusy = playbackState !== 'idle';
  const isLoading = playbackState === 'loading';

  const label =
    lang === 'te'
      ? isLoading
        ? 'లోడ్...'
        : isBusy
        ? 'ఆపండి'
        : 'వినండి'
      : lang === 'hi'
      ? isLoading
        ? 'लोड...'
        : isBusy
        ? 'रोकें'
        : 'सुनें'
      : isLoading
      ? 'Loading...'
      : isBusy
      ? 'Stop'
      : 'Listen';

  const handleToggle = () => {
    if (isBusy) {
      stopSpeaking();
      setPlaybackState('idle');
      return;
    }
    startPlayback(text, lang);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={label}
      title={fallbackNotice ? `Browser voice fallback: ${fallbackNotice}` : undefined}
      className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F3D2A] ${
        variant === 'dark'
          ? 'bg-white/15 hover:bg-white/25 text-white border border-white/25'
          : 'bg-[#E3EFE8] hover:bg-[#D2E6DA] text-[#0F3D2A] border border-[#C6DFD1]'
      } ${className}`}
    >
      {isLoading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
      ) : isBusy ? (
        <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
      ) : (
        <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
      )}
      <span>{label}</span>
    </button>
  );
};

