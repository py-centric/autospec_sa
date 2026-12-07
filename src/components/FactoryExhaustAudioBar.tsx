import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Play, Square, Volume2 } from 'lucide-react';
import { VehicleListing } from '../types/vehicle';
import {
  buildFactoryExhaustAudioProfile,
  ExhaustListeningPerspective,
  generateExhaustNotePcmSamples,
  sampleExhaustTimelineAtProgress,
} from '../utils/exhaustAudioAndTrackDayLocator';

interface FactoryExhaustAudioBarProps {
  vehicle: VehicleListing;
}

const WAVEFORM_BAR_COUNT = 28;

export function FactoryExhaustAudioBar({ vehicle }: FactoryExhaustAudioBarProps) {
  const profile = useMemo(
    () => buildFactoryExhaustAudioProfile(vehicle),
    [vehicle]
  );

  const [perspective, setPerspective] =
    useState<ExhaustListeningPerspective>('cabin-default');
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress01, setProgress01] = useState(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const timerRef = useRef<number | null>(null);
  const playbackStartMsRef = useRef<number>(0);

  const stopPlayback = useCallback((resetProgress = true) => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.onended = null;
        sourceNodeRef.current.stop();
        sourceNodeRef.current.disconnect();
      } catch {
        // Ignore already-stopped AudioBufferSourceNode
      }
      sourceNodeRef.current = null;
    }
    setIsPlaying(false);
    if (resetProgress) {
      setProgress01(0);
    }
  }, []);

  const startPlayback = useCallback(
    (activePerspective: ExhaustListeningPerspective) => {
      stopPlayback(false);

      // Start deterministic wall-clock timeline so visual RPM/dBA sweep works
      // reliably even when browser audio output is muted or headless
      playbackStartMsRef.current = performance.now();
      setProgress01(0.02);
      setIsPlaying(true);

      const durationMs = profile.durationSec * 1000;
      timerRef.current = window.setInterval(() => {
        const elapsed = performance.now() - playbackStartMsRef.current;
        const nextProgress = Math.min(1, elapsed / durationMs);
        setProgress01(nextProgress);
        if (nextProgress >= 1) {
          stopPlayback(true);
        }
      }, 50);

      try {
        const AudioContextCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioContextCtor) {
          return;
        }

        if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
          audioCtxRef.current = new AudioContextCtor();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          void ctx.resume().catch(() => undefined);
        }

        const sampleRate = ctx.sampleRate || 22050;
        const pcmSamples = generateExhaustNotePcmSamples(
          profile,
          sampleRate,
          activePerspective
        );
        const audioBuffer = ctx.createBuffer(1, pcmSamples.length, sampleRate);
        audioBuffer.getChannelData(0).set(pcmSamples);

        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;

        const gain = ctx.createGain();
        gain.gain.value = 0.82;

        source.connect(gain);
        gain.connect(ctx.destination);
        sourceNodeRef.current = source;
        source.start(0);
      } catch {
        // Web Audio unavailable or blocked; deterministic timeline timer continues cleanly
      }
    },
    [profile, stopPlayback]
  );

  // Stop any running audio snippet whenever the inspected vehicle changes or unmounts
  useEffect(() => {
    setPerspective('cabin-default');
    stopPlayback(true);
  }, [vehicle.id, stopPlayback]);

  useEffect(() => {
    return () => {
      stopPlayback(true);
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close().catch(() => undefined);
        audioCtxRef.current = null;
      }
    };
  }, [stopPlayback]);

  const handleTogglePlayback = () => {
    if (isPlaying) {
      stopPlayback(true);
    } else {
      startPlayback(perspective);
    }
  };

  const handleSelectPerspective = (next: ExhaustListeningPerspective) => {
    setPerspective(next);
    if (isPlaying) {
      startPlayback(next);
    }
  };

  const liveSample = useMemo(
    () =>
      sampleExhaustTimelineAtProgress(
        profile,
        isPlaying ? progress01 : 0.18
      ),
    [profile, isPlaying, progress01]
  );

  // Precompute deterministic static acoustic envelope bars for crisp visual feedback
  const envelopeBars = useMemo(() => {
    return Array.from({ length: WAVEFORM_BAR_COUNT }, (_, idx) => {
      const samplePos = (idx + 0.5) / WAVEFORM_BAR_COUNT;
      const point = sampleExhaustTimelineAtProgress(profile, samplePos);
      const normHeight = Math.max(
        0.18,
        Math.min(
          1,
          0.2 +
            ((point.dba - profile.idleDba) /
              Math.max(6, profile.peakDba - profile.idleDba)) *
              0.8
        )
      );
      return { idx, samplePos, heightPct: Math.round(normHeight * 100) };
    });
  }, [profile]);

  const authenticityToneClass =
    profile.authenticityCategory === 'synthesised-cabin-audio'
      ? 'text-amber-700 dark:text-amber-400'
      : profile.authenticityCategory === 'electric-no-exhaust'
      ? 'text-sky-700 dark:text-sky-400'
      : 'text-emerald-700 dark:text-emerald-400';

  return (
    <section
      data-testid="factory-exhaust-audio-bar"
      aria-label="Factory Exhaust Note Audio & Sound Authenticity"
      className="no-print border border-slate-200 dark:border-slate-800 rounded-lg p-5 bg-white dark:bg-slate-900 space-y-4"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
            <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300 shrink-0" />
              Factory Exhaust Note Snippet
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span
              data-testid="exhaust-authenticity-indicator"
              className={`font-semibold ${authenticityToneClass}`}
            >
              {profile.authenticityHeadline}
            </span>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {profile.soundSystemDisclosure}
          </p>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="font-mono tabular-nums">
              {profile.engineAcousticSignature}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Idle {profile.idleDba} dBA / WOT Peak {profile.peakDba} dBA
            </span>
            <span aria-hidden="true">·</span>
            <span>Control: {profile.disableOrModeNote}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {profile.isSynthesisedInCabin && (
            <div
              role="group"
              aria-label="Exhaust listening perspective"
              className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800"
            >
              <button
                type="button"
                data-testid="exhaust-perspective-cabin"
                onClick={() => handleSelectPerspective('cabin-default')}
                aria-pressed={perspective === 'cabin-default'}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  perspective === 'cabin-default'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Cabin (Synthesised Mix)
              </button>
              <button
                type="button"
                data-testid="exhaust-perspective-tailpipe"
                onClick={() => handleSelectPerspective('external-tailpipe')}
                aria-pressed={perspective === 'external-tailpipe'}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  perspective === 'external-tailpipe'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Pure External Tailpipe
              </button>
            </div>
          )}

          <button
            type="button"
            data-testid="play-exhaust-note-btn"
            onClick={handleTogglePlayback}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isPlaying
                ? 'bg-rose-600 hover:bg-rose-700 text-white'
                : 'bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900'
            }`}
          >
            {isPlaying ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current shrink-0" />
                Stop Exhaust Snippet
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                {profile.isElectric
                  ? 'Play EV Drive & AVAS Note'
                  : 'Play Factory Exhaust Note'}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Live Acoustic Sweep Telemetry Bar */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center gap-3">
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${WAVEFORM_BAR_COUNT * 10} 28`}
          preserveAspectRatio="none"
          className="flex-1 w-full h-7"
        >
          {envelopeBars.map((bar) => {
            const isReached = isPlaying && progress01 >= bar.samplePos;
            const barH = Math.max(4, Math.round((bar.heightPct / 100) * 26));
            const barY = 28 - barH;
            const fillClass = isReached
              ? profile.authenticityCategory === 'synthesised-cabin-audio' &&
                perspective === 'cabin-default'
                ? 'fill-amber-600 dark:fill-amber-400'
                : 'fill-emerald-600 dark:fill-emerald-400'
              : 'fill-slate-200 dark:fill-slate-800';
            return (
              <rect
                key={bar.idx}
                x={bar.idx * 10 + 1}
                y={barY}
                width={7}
                height={barH}
                rx={1.5}
                className={`transition-opacity duration-150 ${fillClass}`}
              />
            );
          })}
        </svg>

        <div
          data-testid="exhaust-live-telemetry"
          className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-600 dark:text-slate-300 shrink-0"
        >
          <span className="font-medium text-slate-800 dark:text-slate-200">
            {isPlaying ? liveSample.phaseLabel : 'Ready · 4.2s Cold-Start & WOT Sweep'}
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
            ·
          </span>
          <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
            {isPlaying
              ? `${liveSample.rpm.toLocaleString()} ${profile.isElectric ? 'Motor RPM' : 'RPM'}`
              : `${profile.idleRpm.toLocaleString()}-${profile.peakRevRpm.toLocaleString()} ${
                  profile.isElectric ? 'Motor RPM' : 'RPM'
                }`}
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
            ·
          </span>
          <span className="font-mono tabular-nums">
            {isPlaying ? `${liveSample.dba.toFixed(1)} dBA` : `${profile.peakDba} dBA Peak`}
          </span>
          {profile.isSynthesisedInCabin && (
            <>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                ·
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {perspective === 'cabin-default'
                  ? 'Speaker Augmentation On'
                  : 'Speaker Augmentation Bypassed'}
              </span>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
