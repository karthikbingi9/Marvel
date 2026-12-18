import React, { useEffect } from 'react';
import { ExternalLink, Film, Sparkles, X } from 'lucide-react';
import { useNexus } from '../context/NexusContext';
import type { Production } from '../types/mcu';
import { PosterArtwork } from './PosterArtwork';
import { hexToRgba } from '../utils/mcuLogic';

interface CinematicModeOverlayProps {
  production: Production;
  onClose: () => void;
}

export function CinematicModeOverlay({ production, onClose }: CinematicModeOverlayProps) {
  const {
    cinematicEffectsEnabled,
    setCinematicEffectsEnabled,
    isProductionSpoiled,
    navigate,
  } = useNexus();

  const isSpoiled = isProductionSpoiled(production);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const chapters = [
    {
      label: 'Chapter I · Entry & Canon Placement',
      title: `${production.title} (${production.releaseYear ?? 'Upcoming'})`,
      body: production.synopsis,
      masked: false,
    },
    {
      label: 'Chapter II · Narrative & Visual Architecture',
      title: `${production.phase} · ${production.saga}`,
      body: isSpoiled
        ? 'Spoiler protection is active for this title. Switch to Show All Spoilers or mark this production watched to unlock full narrative chapters.'
        : production.detailedPlot,
      masked: isSpoiled,
    },
    {
      label: 'Chapter III · Defining Turning Points',
      title: 'Key Sequences & MCU Continuity Impact',
      body: isSpoiled
        ? `${production.mcuImpact} (Detailed key scenes masked under your active spoiler setting.)`
        : `${production.keyScenes.join(' • ')} — ${production.mcuImpact}`,
      masked: isSpoiled,
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Cinematic Mode: ${production.title}`}
      className="fixed inset-0 z-[70] bg-black text-white overflow-y-auto"
    >
      {/* Full-bleed fixed ambient artwork background */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background: cinematicEffectsEnabled
            ? `radial-gradient(circle at 75% 22%, ${hexToRgba(production.theme.primary, 0.34)}, transparent 58%), radial-gradient(circle at 20% 80%, ${hexToRgba(production.theme.secondary, 0.18)}, transparent 55%)`
            : '#000000',
        }}
      />

      {/* Minimal Floating Top Controls */}
      <div className="sticky top-0 z-20 flex items-center justify-between gap-3 px-5 sm:px-10 py-4 bg-black/65 backdrop-blur-md border-b border-white/10">
        <div className="flex items-center gap-2.5 min-w-0">
          <Film className="w-4 h-4 shrink-0" style={{ color: production.theme.primary }} />
          <span className="font-mono-data text-xs uppercase tracking-widest text-zinc-400 truncate">
            Cinematic Presentation · {production.universeId}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setCinematicEffectsEnabled(!cinematicEffectsEnabled)}
            className="px-3 py-1.5 rounded-lg text-xs font-medium border border-white/15 bg-white/5 hover:bg-white/10 text-zinc-200 flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" style={{ color: production.theme.secondary }} />
            <span>{cinematicEffectsEnabled ? 'Effects On' : 'Effects Off'}</span>
          </button>

          {production.trailerUrl && (
            <a
              href={production.trailerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white flex items-center gap-1.5"
              style={{ backgroundColor: production.theme.primary }}
            >
              <span>Official Trailer</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Exit Cinematic Mode"
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-black hover:bg-zinc-200 flex items-center gap-1.5"
          >
            <X className="w-3.5 h-3.5" />
            <span>Exit</span>
          </button>
        </div>
      </div>

      {/* Scroll-driven Chapter Presentation */}
      <div className="relative z-10 mx-auto max-w-5xl px-5 sm:px-8 py-12 space-y-16">
        <section className="grid md:grid-cols-[260px_1fr] gap-8 items-center">
          <div className="max-w-[260px] mx-auto w-full rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
            <PosterArtwork production={production} />
          </div>
          <div className="space-y-4">
            <p
              className="font-mono-data text-xs uppercase tracking-[0.2em]"
              style={{ color: production.theme.secondary }}
            >
              {production.canonStatus} · {production.chronologicalPeriod}
            </p>
            <h1 className="font-display font-bold text-4xl sm:text-5xl tracking-tight text-white">
              {production.title}
            </h1>
            <p className="text-base sm:text-lg text-zinc-300 leading-relaxed">
              {production.posterArtwork.tagline}
            </p>
            <div className="flex flex-wrap gap-3 pt-2 text-xs text-zinc-400 font-mono-data">
              <span>Release: {production.releaseDate}</span>
              <span>·</span>
              <span>Directed by {production.director.join(', ')}</span>
              {production.boxOffice && (
                <>
                  <span>·</span>
                  <span>Box Office: {production.boxOffice}</span>
                </>
              )}
            </div>
          </div>
        </section>

        <div className="space-y-8">
          {chapters.map((ch) => (
            <article
              key={ch.label}
              className="rounded-2xl p-6 sm:p-8 border border-white/12 bg-zinc-950/75 backdrop-blur-xl space-y-3"
              style={{
                borderColor: hexToRgba(production.theme.primary, 0.28),
              }}
            >
              <div
                className="font-mono-data text-[11px] uppercase tracking-widest"
                style={{ color: production.theme.secondary }}
              >
                {ch.label}
              </div>
              <h2 className="font-display font-bold text-2xl text-white">{ch.title}</h2>
              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">{ch.body}</p>
            </article>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
          <button
            type="button"
            onClick={() => {
              onClose();
              navigate(`/productions/${production.slug}`);
            }}
            className="text-xs font-mono-data text-zinc-400 hover:text-white underline"
          >
            Open Full Encyclopedia Dossier
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-white"
            style={{ backgroundColor: production.theme.primary }}
          >
            Return to Standard View
          </button>
        </div>
      </div>
    </div>
  );
}
