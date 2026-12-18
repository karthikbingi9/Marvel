import React, { useEffect, useMemo } from 'react';
import { ArrowLeft, ArrowRight, GitCommitHorizontal } from 'lucide-react';
import { CHARACTERS, PRODUCTIONS, TIMELINE_EVENTS } from '../data/index';
import { useNexus } from '../context/NexusContext';

export function EventsPage({ selectedSlug }: { selectedSlug?: string }) {
  const { navigate, setActiveTheme } = useNexus();

  const activeEvent = useMemo(() => {
    if (!selectedSlug) return TIMELINE_EVENTS.find((e) => e.isMajorEncyclopediaEvent) ?? TIMELINE_EVENTS[0];
    return TIMELINE_EVENTS.find((e) => e.slug === selectedSlug) ?? TIMELINE_EVENTS[0];
  }, [selectedSlug]);

  useEffect(() => {
    if (selectedSlug && activeEvent) {
      setActiveTheme({
        primary: activeEvent.accentColor,
        secondary: '#E2E8F0',
        surfaceGlow: 'rgba(148, 163, 184, 0.2)',
        label: activeEvent.title,
      });
    }
    return () => setActiveTheme(null);
  }, [selectedSlug, activeEvent, setActiveTheme]);

  const causedByEvents = useMemo(
    () =>
      activeEvent.causedByEventSlugs
        .map((s) => TIMELINE_EVENTS.find((e) => e.slug === s))
        .filter((e): e is NonNullable<typeof e> => Boolean(e)),
    [activeEvent]
  );

  const leadsToEvents = useMemo(
    () =>
      activeEvent.leadsToEventSlugs
        .map((s) => TIMELINE_EVENTS.find((e) => e.slug === s))
        .filter((e): e is NonNullable<typeof e> => Boolean(e)),
    [activeEvent]
  );

  return (
    <div className="mx-auto max-w-[1420px] px-4 sm:px-6 pt-24 pb-20 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-zinc-200 dark:border-white/10 pb-6">
        <div>
          <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500">
            Causal Continuity Encyclopedia · {TIMELINE_EVENTS.length} Events
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-5xl text-zinc-950 dark:text-white mt-1">
            Important Historical Events
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 max-w-2xl">
            Every pivotal turning point across Earth-199999 and the Multiverse, mapped with direct
            cause-and-effect links, character consequences, and future ripple effects.
          </p>
        </div>

        {selectedSlug && (
          <button
            type="button"
            onClick={() => navigate('/events')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Historical Events</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Event Selector List */}
        <aside className="lg:col-span-4 space-y-2.5 max-h-[75vh] overflow-y-auto pr-1">
          {TIMELINE_EVENTS.map((ev) => {
            const isCurrent = ev.slug === activeEvent.slug;
            return (
              <button
                key={ev.id}
                type="button"
                onClick={() => navigate(`/events/${ev.slug}`)}
                className={`w-full text-left rounded-2xl p-4 transition-all border ${
                  isCurrent
                    ? 'liquid-glass border-zinc-900 dark:border-white/40'
                    : 'bg-zinc-50/70 dark:bg-white/[0.03] border-zinc-200/80 dark:border-white/10 hover:bg-zinc-100 dark:hover:bg-white/[0.07]'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono-data text-zinc-500">
                  <span>{ev.inUniverseDate}</span>
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: ev.accentColor }}
                  />
                </div>
                <div className="font-display font-bold text-sm text-zinc-950 dark:text-white mt-1">
                  {ev.title}
                </div>
                <div className="text-[11px] text-zinc-500 mt-0.5">{ev.era}</div>
              </button>
            );
          })}
        </aside>

        {/* Right Cause & Effect Detail Canvas */}
        <main className="lg:col-span-8 space-y-6">
          {/* Interactive Causal Chain Visualizer */}
          <section className="liquid-glass rounded-3xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-mono-data uppercase tracking-widest text-zinc-500">
                <GitCommitHorizontal className="w-4 h-4" style={{ color: activeEvent.accentColor }} />
                <span>Interactive Cause-and-Effect Chain</span>
              </div>
              <span className="text-xs font-mono-data text-zinc-500">
                {activeEvent.dateConfidence} · {activeEvent.branch}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              {/* Caused By */}
              <div className="space-y-2">
                <div className="text-[10px] font-mono-data uppercase tracking-wider text-zinc-500">
                  Triggered By
                </div>
                {causedByEvents.length > 0 ? (
                  causedByEvents.map((ce) => (
                    <button
                      key={ce.slug}
                      type="button"
                      onClick={() => navigate(`/events/${ce.slug}`)}
                      className="w-full p-3 rounded-xl text-left text-xs bg-zinc-100 dark:bg-white/5 hover:bg-zinc-200 dark:hover:bg-white/10 border border-zinc-200 dark:border-white/10"
                    >
                      <div className="font-mono-data text-[10px] text-zinc-500">
                        {ce.inUniverseDate}
                      </div>
                      <div className="font-semibold text-zinc-950 dark:text-white mt-0.5">
                        {ce.title}
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="p-3 rounded-xl text-xs text-zinc-500 border border-dashed border-zinc-300 dark:border-white/15">
                    Origin / Primeval Event
                  </div>
                )}
              </div>

              {/* Focal Event */}
              <div
                className="rounded-2xl p-4 border-2 text-center space-y-1.5"
                style={{
                  borderColor: activeEvent.accentColor,
                  backgroundColor: 'var(--bg-elevated)',
                }}
              >
                <div
                  className="text-[10px] font-mono-data uppercase tracking-widest font-semibold"
                  style={{ color: activeEvent.accentColor }}
                >
                  Selected Event
                </div>
                <div className="font-display font-bold text-base text-zinc-950 dark:text-white">
                  {activeEvent.title}
                </div>
                <div className="text-[11px] font-mono-data text-zinc-500">
                  {activeEvent.inUniverseDate}
                </div>
              </div>

              {/* Leads To */}
              <div className="space-y-2">
                <div className="text-[10px] font-mono-data uppercase tracking-wider text-zinc-500">
                  Directly Leads To
                </div>
                {leadsToEvents.length > 0 ? (
                  leadsToEvents.map((le) => (
                    <button
                      key={le.slug}
                      type="button"
                      onClick={() => navigate(`/events/${le.slug}`)}
                      className="w-full p-3 rounded-xl text-left text-xs bg-zinc-100 dark:bg-white/5 hover:bg-zinc-200 dark:hover:bg-white/10 border border-zinc-200 dark:border-white/10 flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="font-mono-data text-[10px] text-zinc-500">
                          {le.inUniverseDate}
                        </div>
                        <div className="font-semibold text-zinc-950 dark:text-white mt-0.5">
                          {le.title}
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                    </button>
                  ))
                ) : (
                  <div className="p-3 rounded-xl text-xs text-zinc-500 border border-dashed border-zinc-300 dark:border-white/15">
                    Current Saga Frontier (Phase 6)
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Full Event Dossier */}
          <section className="liquid-glass rounded-3xl p-6 sm:p-8 space-y-6">
            <div>
              <div className="text-xs font-mono-data text-zinc-500">
                {activeEvent.inUniverseDate} · {activeEvent.locationName} · {activeEvent.universeId}
              </div>
              <h2
                className="font-display font-bold text-2xl sm:text-3xl mt-1"
                style={{ color: activeEvent.accentColor }}
              >
                {activeEvent.title}
              </h2>
            </div>

            <div className="space-y-4 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1">
                  Background
                </h3>
                <p>{activeEvent.background}</p>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1">
                  Summary of Events
                </h3>
                <p>{activeEvent.summary}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl p-4 bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/10">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
                  Consequences
                </h4>
                <ul className="list-disc pl-4 space-y-1 text-xs text-zinc-700 dark:text-zinc-300">
                  {activeEvent.consequences.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl p-4 bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/10">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
                  Character Outcomes & Future Impact
                </h4>
                <ul className="list-disc pl-4 space-y-1 text-xs text-zinc-700 dark:text-zinc-300">
                  {activeEvent.characterOutcomes.map((o) => (
                    <li key={o}>{o}</li>
                  ))}
                </ul>
                <p className="text-xs text-zinc-500 mt-3">{activeEvent.impactOnFuture}</p>
              </div>
            </div>

            {/* Participating Characters */}
            {activeEvent.participatingCharacters.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
                  Participating Characters
                </h4>
                <div className="flex flex-wrap gap-2">
                  {activeEvent.participatingCharacters.map((cSlug) => {
                    const ch = CHARACTERS.find((c) => c.slug === cSlug);
                    if (!ch) return null;
                    return (
                      <button
                        key={cSlug}
                        type="button"
                        onClick={() => navigate(`/characters/${ch.slug}`)}
                        className="px-3 py-1.5 rounded-xl text-xs font-medium bg-zinc-100 dark:bg-white/10 hover:bg-zinc-200 dark:hover:bg-white/15 text-zinc-900 dark:text-white"
                      >
                        {ch.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Associated Productions */}
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
                Depicted In
              </h4>
              <div className="flex flex-wrap gap-2">
                {activeEvent.associatedProductions.map((pSlug) => {
                  const prod = PRODUCTIONS.find((p) => p.slug === pSlug);
                  if (!prod) return null;
                  return (
                    <button
                      key={pSlug}
                      type="button"
                      onClick={() => navigate(`/productions/${prod.slug}`)}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold text-white"
                      style={{ backgroundColor: prod.theme.primary }}
                    >
                      {prod.title} →
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
