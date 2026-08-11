import { useMemo } from 'react';
import type { Phase } from '../lib/StateManager';

interface OrbProps {
  phase: Phase;
  level: number;
  accent: { from: string; to: string };
  animated: boolean;
  particles: boolean;
  onTap: () => void;
  label: string;
}

/**
 * The centrepiece. Breathing is CSS-driven; only the audio-reactive scale and
 * glow are inline, so a loud room does not trigger React re-renders per frame.
 */
export function Orb({ phase, level, accent, animated, particles, onTap, label }: OrbProps) {
  const isThinking = phase === 'thinking' || phase === 'connecting';
  const isSpeaking = phase === 'speaking';
  const isListening = phase === 'listening';
  const isOff = phase === 'disconnected';

  const scale = 1 + Math.min(level, 1) * (isSpeaking ? 0.13 : 0.08);
  const glow = isOff ? 0.1 : 0.35 + Math.min(level, 1) * 0.65;

  const dots = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        angle: (i / 14) * Math.PI * 2,
        radius: 46 + (i % 4) * 7,
        size: 2 + (i % 3),
        delay: (i * 0.42).toFixed(2),
        duration: (6 + (i % 5)).toFixed(1),
      })),
    [],
  );

  return (
    <button
      type="button"
      onClick={onTap}
      aria-label={label}
      className="relative flex h-64 w-64 items-center justify-center rounded-full outline-none transition-transform duration-200 active:scale-95 focus-visible:ring-2 focus-visible:ring-white/40"
    >
      {particles &&
        !isOff &&
        dots.map((dot, i) => (
          <span
            key={i}
            className={animated ? 'absolute rounded-full animate-drift' : 'absolute rounded-full'}
            style={{
              width: dot.size,
              height: dot.size,
              background: i % 2 === 0 ? accent.from : accent.to,
              opacity: 0.5,
              transform: `translate(${Math.cos(dot.angle) * dot.radius * 2}%, ${Math.sin(dot.angle) * dot.radius * 2}%)`,
              animationDelay: `${dot.delay}s`,
              animationDuration: `${dot.duration}s`,
              boxShadow: `0 0 8px ${accent.from}`,
            }}
          />
        ))}

      <span
        className="absolute inset-0 rounded-full blur-3xl transition-opacity duration-500"
        style={{
          background: `radial-gradient(circle, ${accent.from} 0%, transparent 68%)`,
          opacity: glow * 0.55,
        }}
      />

      {isListening && (
        <span
          className="absolute inset-3 rounded-full border"
          style={{ borderColor: accent.to, opacity: 0.25 + Math.min(level, 1) * 0.5 }}
        />
      )}

      {isThinking && (
        <span
          className={`absolute inset-1 rounded-full border-2 border-transparent ${animated ? 'animate-spin-slow' : ''}`}
          style={{ borderTopColor: accent.to, borderRightColor: accent.from, opacity: 0.75 }}
        />
      )}

      <span
        className={`relative flex h-44 w-44 items-center justify-center rounded-full ${animated && !isOff ? 'animate-drift' : ''}`}
        style={{
          transform: `scale(${scale})`,
          transition: 'transform 90ms linear',
          background: `radial-gradient(circle at 32% 28%, ${accent.from}, ${accent.to} 62%, #10091f 100%)`,
          boxShadow: `0 0 ${28 + glow * 52}px ${glow * 0.85}rem ${accent.from}55, inset 0 0 60px rgba(255,255,255,0.16)`,
          filter: isOff ? 'saturate(0.25) brightness(0.55)' : 'none',
        }}
      >
        <span
          className="absolute inset-0 rounded-full opacity-70 mix-blend-screen"
          style={{ background: 'radial-gradient(circle at 68% 74%, rgba(255,255,255,0.28), transparent 55%)' }}
        />
        <span className="relative text-sm font-medium tracking-[0.32em] text-white/85 uppercase">
          {isOff ? 'off' : phase === 'idle' ? 'lyraa' : phase}
        </span>
      </span>
    </button>
  );
}
