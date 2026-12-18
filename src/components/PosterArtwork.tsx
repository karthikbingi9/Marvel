import React from 'react';
import type { Production } from '../types/mcu';
import { hexToRgba } from '../utils/mcuLogic';

interface PosterArtworkProps {
  production: Production;
  aspectClass?: string;
  compact?: boolean;
}

export function PosterArtwork({
  production,
  aspectClass = 'aspect-[2/3]',
  compact = false,
}: PosterArtworkProps) {
  const { primary, secondary } = production.theme;
  const heroImg = production.posterArtwork.heroImage;

  return (
    <div
      className={`relative w-full ${aspectClass} overflow-hidden rounded-2xl bg-zinc-950 border border-white/10 select-none`}
    >
      {heroImg ? (
        <img
          src={heroImg}
          alt={`${production.title} cinematic artwork`}
          className="absolute inset-0 w-full h-full object-cover opacity-80 transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(circle at 22% 18%, ${hexToRgba(primary, 0.55)} 0%, transparent 56%), radial-gradient(circle at 82% 84%, ${hexToRgba(secondary, 0.42)} 0%, transparent 58%), linear-gradient(160deg, #09090b 0%, #000000 100%)`,
          }}
        />
      )}

      {/* Architectural Geometry Motif */}
      <svg
        aria-hidden="true"
        viewBox="0 0 200 300"
        className="absolute inset-0 w-full h-full opacity-35 pointer-events-none"
        preserveAspectRatio="xMidYMid slice"
      >
        <circle cx="100" cy="118" r="58" fill="none" stroke={secondary} strokeWidth="0.8" />
        <circle
          cx="100"
          cy="118"
          r="84"
          fill="none"
          stroke={primary}
          strokeWidth="0.6"
          strokeDasharray="4 4"
        />
        {production.posterArtwork.style === 'mystic' && (
          <polygon
            points="100,48 160,152 40,152"
            fill="none"
            stroke={secondary}
            strokeWidth="0.8"
          />
        )}
        {production.posterArtwork.style === 'tactical' && (
          <line x1="20" y1="20" x2="180" y2="280" stroke={primary} strokeWidth="0.6" />
        )}
        {production.posterArtwork.style === 'cosmic' && (
          <ellipse
            cx="100"
            cy="118"
            rx="92"
            ry="30"
            transform="rotate(-24 100 118)"
            fill="none"
            stroke={secondary}
            strokeWidth="0.7"
          />
        )}
      </svg>

      {/* Scrim for guaranteed legibility */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/15 to-black/95" />

      {/* Top Metadata Strip */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-[10px] font-mono-data uppercase tracking-widest text-white/80">
        <span>{production.phase}</span>
        <span>{production.releaseYear ?? 'TBA'}</span>
      </div>

      {/* Bottom Title Block */}
      <div className="absolute bottom-0 left-0 right-0 p-3.5 sm:p-4">
        <div
          className="text-[10px] font-mono-data uppercase tracking-[0.2em] mb-1"
          style={{ color: secondary }}
        >
          {production.posterArtwork.emblem}
        </div>
        <h3
          className={`font-display font-bold text-white leading-tight ${
            compact ? 'text-sm' : 'text-base sm:text-lg'
          }`}
        >
          {production.title}
        </h3>
        {!compact && (
          <p className="mt-1 text-[11px] text-zinc-300 line-clamp-2">
            {production.posterArtwork.tagline}
          </p>
        )}
      </div>
    </div>
  );
}
