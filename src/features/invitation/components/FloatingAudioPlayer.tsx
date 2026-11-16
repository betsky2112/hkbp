'use client';

import React, { useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Pause, Play, VolumeX } from 'lucide-react';
import { CarolSynthPlayer } from '@/lib/audio-synth';

export interface AudioPlayerHandle {
  startPlayback: () => Promise<void>;
  stopPlayback: () => void;
}

export interface FloatingAudioPlayerProps {
  audioSrc?: string;
  audioTitle: string;
  visible: boolean;
}

/**
 * Floating audio controller (z-40) with 44x44px minimum touch target,
 * equalizer animation, and Web Audio carol fallback.
 */
export const FloatingAudioPlayer = React.forwardRef<
  AudioPlayerHandle,
  FloatingAudioPlayerProps
>(function FloatingAudioPlayer({ audioSrc, audioTitle, visible }, ref) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [usingSynth, setUsingSynth] = useState(false);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const synthRef = useRef<CarolSynthPlayer | null>(null);

  useEffect(() => {
    const synth = new CarolSynthPlayer();
    synthRef.current = synth;

    return () => {
      if (audioElRef.current) {
        audioElRef.current.pause();
        audioElRef.current = null;
      }
      synth.dispose();
      synthRef.current = null;
    };
  }, []);

  const startPlayback = useCallback(async (): Promise<void> => {
    if (audioSrc && typeof window !== 'undefined') {
      try {
        if (!audioElRef.current) {
          const el = new Audio(audioSrc);
          el.loop = true;
          el.volume = 0.55;
          audioElRef.current = el;
        }
        await audioElRef.current.play();
        setUsingSynth(false);
        setIsPlaying(true);
        return;
      } catch {
        audioElRef.current = null;
      }
    }

    const started = synthRef.current?.start() ?? false;
    setUsingSynth(started);
    setIsPlaying(started);
  }, [audioSrc]);

  const stopPlayback = useCallback((): void => {
    if (audioElRef.current) {
      audioElRef.current.pause();
    }
    synthRef.current?.stop();
    setIsPlaying(false);
  }, []);

  const togglePlayback = useCallback((): void => {
    if (isPlaying) {
      stopPlayback();
    } else {
      void startPlayback();
    }
  }, [isPlaying, startPlayback, stopPlayback]);

  useImperativeHandle(
    ref,
    () => ({
      startPlayback,
      stopPlayback,
    }),
    [startPlayback, stopPlayback],
  );

  if (!visible) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-40">
      <button
        type="button"
        onClick={togglePlayback}
        aria-label={isPlaying ? 'Jeda musik latar Natal' : 'Putar musik latar Natal'}
        title={`${audioTitle}${usingSynth ? ' (Instrumen Synth)' : ''}`}
        className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center gap-2.5 rounded-full border border-amber-300/60 bg-slate-950/90 px-3.5 py-2 text-xs font-semibold text-amber-100 shadow-xl backdrop-blur-md transition-colors duration-200 hover:border-amber-300 hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
      >
        <span
          className={`flex h-7 w-7 items-center justify-center rounded-full ${
            isPlaying
              ? 'bg-amber-400 text-slate-950'
              : 'bg-white/10 text-amber-200'
          }`}
        >
          {isPlaying ? (
            <Pause className="h-3.5 w-3.5" />
          ) : (
            <Play className="h-3.5 w-3.5 translate-x-0.5" />
          )}
        </span>

        <span className="hidden max-w-[165px] truncate sm:inline">
          {isPlaying ? audioTitle : 'Putar Musik Natal'}
        </span>

        {isPlaying ? (
          <span className="flex h-3.5 items-end gap-0.5" aria-hidden="true">
            <span className="animate-audio-bar-1 h-full w-0.5 origin-bottom rounded-full bg-amber-300" />
            <span className="animate-audio-bar-2 h-full w-0.5 origin-bottom rounded-full bg-amber-200" />
            <span className="animate-audio-bar-3 h-full w-0.5 origin-bottom rounded-full bg-amber-400" />
          </span>
        ) : (
          <VolumeX className="h-4 w-4 text-slate-300 sm:hidden" />
        )}
      </button>
    </div>
  );
});

export default FloatingAudioPlayer;
