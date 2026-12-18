import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Film,
  HelpCircle,
  Layers,
  Network,
  RefreshCw,
  Shield,
  Sparkles,
  Tv,
} from 'lucide-react';
import {
  CHARACTERS,
  MCU_FACTS,
  MCU_MYSTERIES,
  MULTIVERSE_NODES,
  PRODUCTIONS,
  TIMELINE_EVENTS,
  UPCOMING_PROJECTS,
} from '../data/index';
import { useNexus } from '../context/NexusContext';
import { PosterArtwork } from '../components/PosterArtwork';
import { CinematicModeOverlay } from '../components/CinematicModeOverlay';
import { formatRuntime, hexToRgba } from '../utils/mcuLogic';
import type { McuPhase, McuSaga } from '../types/mcu';

interface HeroSlide {
  slug: string;
  eyebrow: string;
  headline: string;
  subheadline: string;
  image: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    slug: 'avengers-endgame',
    eyebrow: 'The Infinity Saga Culmination · 2019',
    headline: 'Avengers: Endgame',
    subheadline:
      'Trace the Time Heist across fractured branches, six Infinity Stones, and the Battle of Earth that closed Phase 3.',
    image: '/src/assets/images/hero_infinity_nexus_1797569276595.jpg',
  },
  {
    slug: 'iron-man',
    eyebrow: 'Genesis of Earth-199999 · 2008',
    headline: 'Iron Man',
    subheadline:
      'Where the Marvel Cinematic Universe began—from Mark I in Afghanistan to Nick Fury’s Avengers Initiative.',
    image: '/src/assets/images/hero_stark_workshop_1797569276776.jpg',
  },
  {
    slug: 'black-panther',
    eyebrow: 'Wakanda & Vibranium Legacy · 2018',
    headline: 'Black Panther',
    subheadline:
      'Explore the Golden City, the Heart-Shaped Herb, and the technological heart of Earth-616.',
    image: '/src/assets/images/hero_wakanda_citadel_1797569276228.jpg',
  },
  {
    slug: 'thor-ragnarok',
    eyebrow: 'Fall of Asgard · 2017',
    headline: 'Thor: Ragnarok',
    subheadline:
      'Journey across the Bifrost, Sakaar, and the prophecy that unleashed Surtur and reshaped the Nine Realms.',
    image: '/src/assets/images/hero_asgard_bifrost_1797569274990.jpg',
  },
  {
    slug: 'loki',
    eyebrow: 'Beyond the End of Time · Multiverse Saga',
    headline: 'Loki & The Living Yggdrasil',
    subheadline:
      'Inside the Time Variance Authority, Variant L1130 weaves infinite branching timelines into the Multiverse.',
    image: '/src/assets/images/hero_multiverse_tva_1797569277810.jpg',
  },
];

const PHASES: { phase: McuPhase; label: string; years: string; note: string }[] = [
  { phase: 'Phase 1', label: 'Phase 1', years: '2008–2012', note: 'Avengers Assembled' },
  { phase: 'Phase 2', label: 'Phase 2', years: '2013–2015', note: 'HYDRA, Cosmic & Ultron' },
  { phase: 'Phase 3', label: 'Phase 3', years: '2016–2019', note: 'Civil War to Endgame' },
  { phase: 'Phase 4', label: 'Phase 4', years: '2021–2022', note: 'Post-Blip & Variants' },
  { phase: 'Phase 5', label: 'Phase 5', years: '2023–2025', note: 'Void & New Avengers' },
  { phase: 'Phase 6', label: 'Phase 6', years: '2025–2027', note: 'First Family & Doomsday' },
];

const SAGAS: { saga: McuSaga; span: string; summary: string }[] = [
  {
    saga: 'The Infinity Saga',
    span: 'Phases 1–3 · 23 Films',
    summary:
      'From Tony Stark forging Mark I to the Battle of Earth—chronicling the origin, splintering, and reunion of Earth’s Mightiest Heroes against Thanos.',
  },
  {
    saga: 'The Multiverse Saga',
    span: 'Phases 4–6 · Films, Series & Specials',
    summary:
      'Spanning the TVA, Westview Hex, Spider-Men convergence, Anchor Beings, Earth-828 Fantastic Four, and the looming arrival of Doctor Doom.',
  },
  {
    saga: 'Marvel Television & Adjacent',
    span: 'Street-Level & Disputed Branches',
    summary:
      'Separates newly canonized Defenders Saga entries like Daredevil from disputed or discontinued series like Agents of S.H.I.E.L.D. and Inhumans.',
  },
  {
    saga: 'Legacy Multiverse',
    span: 'Earth-96283 · Earth-120703 · Earth-10005',
    summary:
      'Raimi, Webb, and 20th Century Fox Marvel landmarks directly woven into Earth-199999 via No Way Home and Deadpool & Wolverine.',
  },
];

export function HomePage() {
  const { navigate, setActiveTheme, watchedIds, recentlyViewedSlugs } = useNexus();
  const [slideIdx, setSlideIdx] = useState(0);
  const [selectedSaga, setSelectedSaga] = useState<McuSaga>('The Infinity Saga');
  const [factIdx, setFactIdx] = useState(0);
  const [cinematicOpen, setCinematicOpen] = useState(false);

  const activeSlide = HERO_SLIDES[slideIdx];
  const activeSlideProd = useMemo(
    () => PRODUCTIONS.find((p) => p.slug === activeSlide.slug) ?? PRODUCTIONS[0],
    [activeSlide.slug]
  );

  // Sync dynamic theme on homepage hero slide
  useEffect(() => {
    setActiveTheme(activeSlideProd.theme);
    return () => setActiveTheme(null);
  }, [activeSlideProd, setActiveTheme]);

  // Auto-advance hero gently (paused if reduced-motion)
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 9000);
    return () => window.clearInterval(timer);
  }, []);

  const latestReleases = useMemo(
    () =>
      PRODUCTIONS.filter((p) => p.status === 'Released' && p.releaseYear && p.releaseYear >= 2024)
        .sort((a, b) => b.releaseDate.localeCompare(a.releaseDate))
        .slice(0, 4),
    []
  );

  const featuredProductions = useMemo(
    () =>
      ['iron-man', 'the-avengers', 'avengers-infinity-war', 'avengers-endgame', 'loki', 'the-fantastic-four-first-steps']
        .map((s) => PRODUCTIONS.find((p) => p.slug === s))
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    []
  );

  const continueWatching = useMemo(() => {
    const viewed = recentlyViewedSlugs
      .map((s) => PRODUCTIONS.find((p) => p.slug === s))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
    if (viewed.length > 0) return viewed.slice(0, 4);
    return PRODUCTIONS.slice(0, 4);
  }, [recentlyViewedSlugs]);

  const majorEvents = useMemo(
    () => TIMELINE_EVENTS.filter((e) => e.isMajorEncyclopediaEvent).slice(0, 4),
    []
  );

  const trendingCharacters = useMemo(
    () =>
      ['tony-stark', 'steve-rogers', 'wanda-maximoff', 'loki', 'thanos', 'reed-richards']
        .map((s) => CHARACTERS.find((c) => c.slug === s))
        .filter((c): c is NonNullable<typeof c> => Boolean(c)),
    []
  );

  const watchedMinutes = useMemo(() => {
    const set = new Set(watchedIds);
    return PRODUCTIONS.filter((p) => set.has(p.id)).reduce(
      (acc, p) => acc + (p.runtimeMinutes ?? 0),
      0
    );
  }, [watchedIds]);

  const activeSagaData = SAGAS.find((s) => s.saga === selectedSaga) ?? SAGAS[0];
  const activeSagaTitles = useMemo(
    () => PRODUCTIONS.filter((p) => p.saga === selectedSaga).slice(0, 4),
    [selectedSaga]
  );

  const currentFact = MCU_FACTS[factIdx % MCU_FACTS.length];

  return (
    <div className="pb-10">
      {/* FULL-SCREEN ROTATING HERO BANNER */}
      <section className="relative min-h-[640px] h-[88vh] max-h-[860px] w-full overflow-hidden bg-black">
        <img
          src={activeSlide.image}
          alt={activeSlide.headline}
          className="absolute inset-0 w-full h-full object-cover opacity-75 transition-opacity duration-700"
        />
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(circle at 75% 28%, ${hexToRgba(activeSlideProd.theme.primary, 0.32)}, transparent 55%), linear-gradient(to top, #000000 6%, rgba(0,0,0,0.68) 48%, rgba(0,0,0,0.38) 100%)`,
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1420px] h-full px-4 sm:px-6 pt-24 pb-12 flex flex-col justify-end">
          <div className="max-w-4xl space-y-5">
            <div
              className="text-xs font-mono-data uppercase tracking-[0.22em]"
              style={{ color: activeSlideProd.theme.secondary }}
            >
              {activeSlide.eyebrow}
            </div>

            <h1 className="font-display font-bold text-4xl sm:text-6xl lg:text-7xl text-white leading-[0.98] tracking-tight">
              {activeSlide.headline}
            </h1>

            <p className="text-base sm:text-lg text-zinc-200 max-w-2xl leading-relaxed">
              {activeSlide.subheadline}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => navigate(`/productions/${activeSlideProd.slug}`)}
                className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl text-sm font-semibold text-white transition-transform hover:scale-[1.02]"
                style={{ backgroundColor: activeSlideProd.theme.primary }}
              >
                <span>Open Production Dossier</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => navigate('/timeline')}
                className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl text-sm font-semibold text-white bg-black/50 backdrop-blur-md border border-white/25 hover:bg-black/70 transition-colors"
              >
                <Compass className="w-4 h-4" />
                <span>Explore Timeline</span>
              </button>

              <button
                type="button"
                onClick={() => setCinematicOpen(true)}
                className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl text-sm font-semibold text-white bg-black/50 backdrop-blur-md border border-white/25 hover:bg-black/70 transition-colors"
              >
                <Film className="w-4 h-4" style={{ color: activeSlideProd.theme.secondary }} />
                <span>Cinematic Mode</span>
              </button>

              <button
                type="button"
                onClick={() => navigate('/nexus-ai')}
                className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl text-sm font-semibold text-zinc-100 bg-black/35 backdrop-blur-md border border-white/20 hover:border-white/45 hover:text-white transition-colors"
              >
                <Sparkles className="w-4 h-4" style={{ color: activeSlideProd.theme.secondary }} />
                <span>Ask NEXUS AI</span>
              </button>
            </div>
          </div>

          {/* Slide Switcher Strip */}
          <div className="mt-8 pt-5 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {HERO_SLIDES.map((s, idx) => (
                <button
                  key={s.slug}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors ${
                    idx === slideIdx
                      ? 'bg-white text-black font-semibold'
                      : 'text-zinc-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {s.headline}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous hero feature"
                onClick={() =>
                  setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
                }
                className="w-9 h-9 rounded-xl liquid-glass flex items-center justify-center text-white hover:bg-white/15"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next hero feature"
                onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
                className="w-9 h-9 rounded-xl liquid-glass flex items-center justify-center text-white hover:bg-white/15"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1420px] px-4 sm:px-6 space-y-20 mt-14">
        {/* ARCHIVE METRICS & PERSONAL PROGRESS */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 liquid-glass rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-4 pb-5 border-b border-zinc-200 dark:border-white/10">
              <div>
                <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500">
                  Encyclopedia Coverage
                </div>
                <h2 className="font-display font-bold text-2xl text-zinc-950 dark:text-white mt-1">
                  Complete Marvel Cinematic Universe Index
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/directory')}
                className="text-xs font-semibold flex items-center gap-1 hover:underline shrink-0"
                style={{ color: 'var(--accent-primary)' }}
              >
                <span>Open Directory</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6">
              <div>
                <div className="font-display font-bold text-3xl sm:text-4xl font-mono-data text-zinc-950 dark:text-white">
                  {PRODUCTIONS.length}
                </div>
                <div className="text-xs text-zinc-500 mt-1">Films, Series & Specials</div>
              </div>
              <div>
                <div className="font-display font-bold text-3xl sm:text-4xl font-mono-data text-zinc-950 dark:text-white">
                  {CHARACTERS.length}
                </div>
                <div className="text-xs text-zinc-500 mt-1">Character Dossiers</div>
              </div>
              <div>
                <div className="font-display font-bold text-3xl sm:text-4xl font-mono-data text-zinc-950 dark:text-white">
                  {TIMELINE_EVENTS.length}
                </div>
                <div className="text-xs text-zinc-500 mt-1">Historical Events</div>
              </div>
              <div>
                <div className="font-display font-bold text-3xl sm:text-4xl font-mono-data text-zinc-950 dark:text-white">
                  {MULTIVERSE_NODES.length}
                </div>
                <div className="text-xs text-zinc-500 mt-1">Multiverse Realities</div>
              </div>
            </div>
          </div>

          {/* Personalized Watch Progress */}
          <div className="lg:col-span-4 liquid-glass rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500">
                Your MCU Progress
              </div>
              <div className="flex items-baseline justify-between mt-2">
                <div className="font-display font-bold text-3xl font-mono-data text-zinc-950 dark:text-white">
                  {Math.round((watchedIds.length / PRODUCTIONS.length) * 100)}%
                </div>
                <div className="text-xs font-mono-data text-zinc-500">
                  {watchedIds.length} / {PRODUCTIONS.length} watched
                </div>
              </div>
              <div className="mt-3 h-2 w-full rounded-full bg-zinc-200 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.max(4, Math.round((watchedIds.length / PRODUCTIONS.length) * 100))}%`,
                    backgroundColor: 'var(--accent-primary)',
                  }}
                />
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-3">
                Logged runtime: <span className="font-mono-data font-semibold">{formatRuntime(watchedMinutes)}</span>
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate('/watch-guide')}
              className="mt-5 w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-2 transition-opacity hover:opacity-90"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Launch Watch Order Planner</span>
            </button>
          </div>
        </section>

        {/* FEATURED MCU PRODUCTIONS */}
        <section>
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500">
                Signature Chapters
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-zinc-950 dark:text-white mt-1">
                Featured MCU Productions
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/directory')}
              className="text-sm font-semibold flex items-center gap-1.5 hover:underline"
              style={{ color: 'var(--accent-primary)' }}
            >
              <span>Browse All {PRODUCTIONS.length}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {featuredProductions.map((prod) => (
              <button
                key={prod.id}
                type="button"
                onClick={() => navigate(`/productions/${prod.slug}`)}
                className="group text-left focus:outline-none"
              >
                <PosterArtwork production={prod} />
              </button>
            ))}
          </div>
        </section>

        {/* LATEST RELEASES & UPCOMING PREVIEW */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-end justify-between">
              <div>
                <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500">
                  2024–2025 Releases
                </div>
                <h2 className="font-display font-bold text-2xl text-zinc-950 dark:text-white mt-1">
                  Latest Releases
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/directory?sort=release-desc')}
                className="text-xs font-semibold hover:underline"
                style={{ color: 'var(--accent-primary)' }}
              >
                View Newest First
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {latestReleases.map((prod) => (
                <button
                  key={prod.id}
                  type="button"
                  onClick={() => navigate(`/productions/${prod.slug}`)}
                  className="group text-left"
                >
                  <PosterArtwork production={prod} compact />
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="flex items-end justify-between">
              <div>
                <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500">
                  Confirmed Slate
                </div>
                <h2 className="font-display font-bold text-2xl text-zinc-950 dark:text-white mt-1">
                  Upcoming MCU Releases
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/upcoming')}
                className="text-xs font-semibold hover:underline"
                style={{ color: 'var(--accent-primary)' }}
              >
                Tracker & Rumor Guard
              </button>
            </div>

            <div className="space-y-3">
              {UPCOMING_PROJECTS.slice(0, 4).map((proj) => (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => navigate('/upcoming')}
                  className="w-full liquid-glass liquid-glass-interactive rounded-2xl p-4 text-left flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-mono-data uppercase tracking-wider text-zinc-500">
                      {proj.format} · {proj.phase}
                    </div>
                    <div className="font-display font-bold text-base text-zinc-950 dark:text-white truncate">
                      {proj.title}
                    </div>
                    <div className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                      {proj.releaseDate}
                    </div>
                  </div>
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: proj.accentColor }}
                  />
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ALL MCU PHASES & INTERACTIVE SAGA OVERVIEW */}
        <section className="space-y-8">
          <div>
            <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500">
              Chronological & Release Architecture
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-zinc-950 dark:text-white mt-1">
              All MCU Phases & Interactive Saga Overview
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {PHASES.map((item) => {
              const count = PRODUCTIONS.filter((p) => p.phase === item.phase).length;
              return (
                <button
                  key={item.phase}
                  type="button"
                  onClick={() =>
                    navigate(`/directory?phase=${encodeURIComponent(item.phase)}`)
                  }
                  className="liquid-glass liquid-glass-interactive rounded-2xl p-4 text-left"
                >
                  <div className="text-[11px] font-mono-data text-zinc-500">{item.years}</div>
                  <div className="font-display font-bold text-lg text-zinc-950 dark:text-white mt-1">
                    {item.label}
                  </div>
                  <div className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">{item.note}</div>
                  <div className="text-[11px] font-mono-data mt-3" style={{ color: 'var(--accent-primary)' }}>
                    {count} titles →
                  </div>
                </button>
              );
            })}
          </div>

          {/* Interactive Saga Switcher */}
          <div className="liquid-glass rounded-3xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2 pb-6 border-b border-zinc-200 dark:border-white/10">
              {SAGAS.map((s) => (
                <button
                  key={s.saga}
                  type="button"
                  onClick={() => setSelectedSaga(s.saga)}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                    selectedSaga === s.saga
                      ? 'text-white'
                      : 'text-zinc-600 dark:text-zinc-300 hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                  style={
                    selectedSaga === s.saga
                      ? { backgroundColor: 'var(--accent-primary)' }
                      : undefined
                  }
                >
                  {s.saga}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6 items-center">
              <div className="lg:col-span-5 space-y-3">
                <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500">
                  {activeSagaData.span}
                </div>
                <h3 className="font-display font-bold text-2xl text-zinc-950 dark:text-white">
                  {activeSagaData.saga}
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {activeSagaData.summary}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/directory?saga=${encodeURIComponent(activeSagaData.saga)}`)
                  }
                  className="inline-flex items-center gap-2 text-xs font-semibold pt-2 hover:underline"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  <span>Filter Directory by {activeSagaData.saga}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
                {activeSagaTitles.map((prod) => (
                  <button
                    key={prod.id}
                    type="button"
                    onClick={() => navigate(`/productions/${prod.slug}`)}
                    className="group text-left"
                  >
                    <PosterArtwork production={prod} compact />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CONTINUE WATCHING & RECENTLY EXPLORED */}
        <section>
          <div className="flex items-end justify-between mb-6">
            <div>
              <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500">
                Resume Archive
              </div>
              <h2 className="font-display font-bold text-2xl text-zinc-950 dark:text-white mt-1">
                Continue Exploring
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {continueWatching.map((prod) => (
              <button
                key={prod.id}
                type="button"
                onClick={() => navigate(`/productions/${prod.slug}`)}
                className="liquid-glass liquid-glass-interactive rounded-2xl p-4 text-left flex items-center gap-4"
              >
                <span
                  className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-white"
                  style={{ backgroundColor: prod.theme.primary }}
                >
                  {prod.type === 'series' ? <Tv className="w-5 h-5" /> : <Film className="w-5 h-5" />}
                </span>
                <div className="min-w-0">
                  <div className="font-display font-bold text-sm text-zinc-950 dark:text-white truncate">
                    {prod.title}
                  </div>
                  <div className="text-xs text-zinc-500 font-mono-data mt-0.5">
                    {prod.phase} · {formatRuntime(prod.runtimeMinutes)}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* HISTORICAL EVENTS & TRENDING CHARACTERS */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-end justify-between">
              <div>
                <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500">
                  Turning Points
                </div>
                <h2 className="font-display font-bold text-2xl text-zinc-950 dark:text-white mt-1">
                  Important Historical Events
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/events')}
                className="text-xs font-semibold hover:underline"
                style={{ color: 'var(--accent-primary)' }}
              >
                Cause & Effect Graph
              </button>
            </div>
            <div className="space-y-3">
              {majorEvents.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => navigate(`/events/${ev.slug}`)}
                  className="w-full liquid-glass liquid-glass-interactive rounded-2xl p-4 text-left"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono-data text-zinc-500">
                    <span>{ev.inUniverseDate}</span>
                    <span>{ev.era}</span>
                  </div>
                  <div className="font-display font-bold text-base text-zinc-950 dark:text-white mt-1">
                    {ev.title}
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 line-clamp-2">
                    {ev.summary}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-end justify-between">
              <div>
                <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500">
                  Heroes, Villains & Variants
                </div>
                <h2 className="font-display font-bold text-2xl text-zinc-950 dark:text-white mt-1">
                  Featured & Trending Characters
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/characters')}
                className="text-xs font-semibold hover:underline"
                style={{ color: 'var(--accent-primary)' }}
              >
                All {CHARACTERS.length} Profiles
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {trendingCharacters.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => navigate(`/characters/${ch.slug}`)}
                  className="liquid-glass liquid-glass-interactive rounded-2xl p-4 text-left flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono-data text-zinc-500">
                        {ch.category} · {ch.universeId}
                      </span>
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: ch.accentColor }}
                      />
                    </div>
                    <div className="font-display font-bold text-lg text-zinc-950 dark:text-white mt-1">
                      {ch.name}
                    </div>
                    <div className="text-xs text-zinc-500 mt-0.5">
                      {ch.aliases[0] ?? ch.actor}
                    </div>
                  </div>
                  <div className="text-[11px] font-mono-data text-zinc-500 mt-3">
                    {ch.appearances.length} MCU appearances · {ch.status}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* MULTIVERSE EXPLORER TEASER & RANDOM MCU FACT */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 relative rounded-3xl overflow-hidden min-h-[280px] border border-zinc-200 dark:border-white/10 bg-black flex items-end p-6 sm:p-8">
            <img
              src="/src/assets/images/hero_multiverse_tva_1797569277810.jpg"
              alt="Explore the MCU Multiverse"
              className="absolute inset-0 w-full h-full object-cover opacity-55"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
            <div className="relative z-10 space-y-3 max-w-xl">
              <div className="text-xs font-mono-data uppercase tracking-widest text-emerald-400">
                Interactive 3D Spatial Graph
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
                Explore the Multiverse
              </h2>
              <p className="text-sm text-zinc-300">
                Navigate Earth-199999, the TVA, Yggdrasil branches, Earth-828, Earth-838, the Void,
                and the Quantum Realm inside an interactive 3D WebGL spatial explorer.
              </p>
              <button
                type="button"
                onClick={() => navigate('/multiverse')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 transition-colors"
              >
                <Layers className="w-4 h-4" />
                <span>Launch 3D Multiverse Map</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 liquid-glass rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono-data uppercase tracking-widest text-zinc-500">
                  Random MCU Fact · {currentFact.category}
                </span>
                <Shield className="w-4 h-4 text-zinc-400" />
              </div>
              <h3 className="font-display font-bold text-xl text-zinc-950 dark:text-white">
                {currentFact.title}
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                {currentFact.fact}
              </p>
            </div>

            <div className="flex items-center justify-between gap-3 pt-6 mt-6 border-t border-zinc-200 dark:border-white/10">
              <button
                type="button"
                onClick={() => navigate(`/productions/${currentFact.productionSlug}`)}
                className="text-xs font-semibold hover:underline"
                style={{ color: 'var(--accent-primary)' }}
              >
                Open Related Entry →
              </button>
              <button
                type="button"
                onClick={() => setFactIdx((prev) => (prev + 1) % MCU_FACTS.length)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-zinc-100 dark:bg-white/10 hover:bg-zinc-200 dark:hover:bg-white/15 text-zinc-800 dark:text-zinc-100"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Next Fact</span>
              </button>
            </div>
          </div>
        </section>

        {/* NEXUS GRAPH, MYSTERIES, POST-CREDITS & COMICS ARCHIVE */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => navigate('/explorer')}
            className="liquid-glass liquid-glass-interactive rounded-3xl p-6 text-left flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <Network className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
              <div className="font-display font-bold text-xl text-zinc-950 dark:text-white">
                Nexus Explorer (2D Graph)
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Explore interactive character, artifact, reality, and production links with a shortest-path connection finder.
              </p>
            </div>
            <div className="text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
              Launch Graph Explorer →
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/mysteries')}
            className="liquid-glass liquid-glass-interactive rounded-3xl p-6 text-left flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <HelpCircle className="w-5 h-5 text-amber-500" />
              <div className="font-display font-bold text-xl text-zinc-950 dark:text-white">
                MCU Mysteries Dossier
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Inspect {MCU_MYSTERIES.length} unresolved storylines—from the Ten Rings beacon to Earth-828’s arrival.
              </p>
            </div>
            <div className="text-xs font-semibold text-amber-500">
              Open Mysteries Archive →
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/post-credits')}
            className="liquid-glass liquid-glass-interactive rounded-3xl p-6 text-left flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <Film className="w-5 h-5 text-sky-500" />
              <div className="font-display font-bold text-xl text-zinc-950 dark:text-white">
                Post-Credit Scene Library
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Spoiler-guarded catalog of every mid-credit and post-credit stinger with canon significance notes.
              </p>
            </div>
            <div className="text-xs font-semibold text-sky-500">
              Browse Stinger Index →
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/comics-vs-mcu')}
            className="liquid-glass liquid-glass-interactive rounded-3xl p-6 text-left flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <Sparkles className="w-5 h-5 text-purple-500" />
              <div className="font-display font-bold text-xl text-zinc-950 dark:text-white">
                Comics vs. MCU Archive
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Compare Earth-199999 adaptations directly against landmark Marvel Comics runs and citations.
              </p>
            </div>
            <div className="text-xs font-semibold text-purple-500">
              Compare Adaptations →
            </div>
          </button>
        </section>
      </div>

      {cinematicOpen && (
        <CinematicModeOverlay
          production={activeSlideProd}
          onClose={() => setCinematicOpen(false)}
        />
      )}
    </div>
  );
}
