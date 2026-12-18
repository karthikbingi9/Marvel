import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  Heart,
  Play,
  Sparkles,
  Tv,
  Users,
} from 'lucide-react';
import { ARTIFACTS, LOCATIONS_ORGS, MULTIVERSE_NODES, PRODUCTIONS, UPCOMING_PROJECTS } from '../data/index';
import { useNexus } from '../context/NexusContext';
import { PosterArtwork } from '../components/PosterArtwork';
import { CinematicModeOverlay } from '../components/CinematicModeOverlay';
import { formatRuntime, hexToRgba } from '../utils/mcuLogic';

interface StreamingResponse {
  configured: boolean;
  available: boolean;
  title?: string;
  region: string;
  attribution?: string;
  reason?: string;
  error?: string;
  providers: {
    link: string | null;
    stream: string[];
    rent: string[];
    buy: string[];
  } | null;
}

export function ProductionDetailPage({ slug }: { slug: string }) {
  const {
    navigate,
    setActiveTheme,
    isProductionSpoiled,
    watchedIds,
    toggleWatched,
    watchedEpisodes,
    toggleWatchedEpisode,
    markAllEpisodesWatched,
    watchlistIds,
    toggleWatchlist,
    favoriteIds,
    toggleFavorite,
    recordViewedSlug,
  } = useNexus();

  const production = useMemo(
    () => PRODUCTIONS.find((p) => p.slug === slug),
    [slug]
  );

  const [revealSpoilersLocally, setRevealSpoilersLocally] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [cinematicOpen, setCinematicOpen] = useState(false);
  const [streamRegion, setStreamRegion] = useState('US');
  const [streamingState, setStreamingState] = useState<StreamingResponse | null>(null);
  const [streamingLoading, setStreamingLoading] = useState(false);

  useEffect(() => {
    setRevealSpoilersLocally(false);
    if (production) {
      setActiveTheme(production.theme);
      recordViewedSlug(production.slug);
      document.title = `${production.title} — MCU NEXUS`;
    }
    return () => {
      setActiveTheme(null);
      document.title = 'MCU NEXUS — The Ultimate Marvel Cinematic Universe Encyclopedia';
    };
  }, [production, setActiveTheme, recordViewedSlug]);

  useEffect(() => {
    if (!production) return;
    let cancelled = false;
    setStreamingLoading(true);
    fetch(
      `/api/streaming?title=${encodeURIComponent(production.title)}&type=${production.type === 'series' ? 'series' : 'movie'}&region=${streamRegion}`
    )
      .then((res) => res.json())
      .then((data: StreamingResponse) => {
        if (!cancelled) setStreamingState(data);
      })
      .catch(() => {
        if (!cancelled) {
          setStreamingState({
            configured: false,
            available: false,
            region: streamRegion,
            providers: null,
            error: 'Streaming provider lookup service unreachable.',
          });
        }
      })
      .finally(() => {
        if (!cancelled) setStreamingLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [production, streamRegion]);

  if (!production) {
    return (
      <div className="mx-auto max-w-3xl px-4 pt-32 pb-20 text-center space-y-4">
        <h1 className="font-display font-bold text-3xl text-zinc-950 dark:text-white">
          Production Not Found
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          No encyclopedia dossier matches “{slug}”.
        </p>
        <button
          type="button"
          onClick={() => navigate('/directory')}
          className="px-4 py-2 rounded-xl text-sm font-semibold text-white"
          style={{ backgroundColor: 'var(--accent-primary)' }}
        >
          Return to Directory
        </button>
      </div>
    );
  }

  const spoilersHidden = isProductionSpoiled(production) && !revealSpoilersLocally;
  const isWatched = watchedIds.includes(production.id);
  const isWatchlisted = watchlistIds.includes(production.id);
  const isFavorite = favoriteIds.includes(production.id);
  const loggedEpisodes = watchedEpisodes[production.id] ?? [];

  const resolveLinkTarget = (targetSlug: string) => {
    const p = PRODUCTIONS.find((item) => item.slug === targetSlug);
    if (p) return { title: p.title, route: `/productions/${p.slug}`, color: p.theme.primary };
    const u = UPCOMING_PROJECTS.find((item) => item.slug === targetSlug);
    if (u) return { title: u.title, route: `/upcoming#${u.slug}`, color: u.accentColor };
    return null;
  };

  const handleCopyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      setCopiedUrl(false);
    }
  };

  return (
    <div className="pb-20">
      {/* CINEMATIC HEADER BACKDROP */}
      <section className="relative pt-24 pb-12 overflow-hidden border-b border-zinc-200 dark:border-white/10">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(circle at 78% 20%, ${hexToRgba(production.theme.primary, 0.24)} 0%, transparent 56%), radial-gradient(circle at 20% 80%, ${hexToRgba(production.theme.secondary, 0.14)} 0%, transparent 54%)`,
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1420px] px-4 sm:px-6 space-y-6">
          <button
            type="button"
            onClick={() => navigate('/directory')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Directory</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-3 max-w-[280px]">
              <PosterArtwork production={production} />
            </div>

            <div className="lg:col-span-9 space-y-5">
              <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                {production.phase} · {production.saga} · {production.canonStatus} · {production.universeId}
              </div>

              <h1
                className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl leading-[1.02]"
                style={{ color: production.theme.primary }}
              >
                {production.title}
              </h1>

              <p className="text-base sm:text-lg text-zinc-700 dark:text-zinc-200 max-w-3xl leading-relaxed">
                {production.synopsis}
              </p>

              {/* Key Metadata Strip (Unboxed Editorial Data) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-zinc-200 dark:border-white/10 text-xs">
                <div>
                  <div className="text-zinc-500 uppercase tracking-wider text-[10px]">
                    Release Date
                  </div>
                  <div className="font-mono-data font-semibold text-zinc-950 dark:text-white mt-1">
                    {production.releaseDate}
                  </div>
                </div>
                <div>
                  <div className="text-zinc-500 uppercase tracking-wider text-[10px]">
                    Chronological Slot
                  </div>
                  <div className="font-mono-data font-semibold text-zinc-950 dark:text-white mt-1">
                    {production.chronologicalOrder
                      ? `#${production.chronologicalOrder} (${production.chronologicalPeriod})`
                      : production.chronologicalPeriod}
                  </div>
                </div>
                <div>
                  <div className="text-zinc-500 uppercase tracking-wider text-[10px]">
                    Runtime / Episodes
                  </div>
                  <div className="font-mono-data font-semibold text-zinc-950 dark:text-white mt-1">
                    {formatRuntime(production.runtimeMinutes)}
                    {production.episodeCount ? ` · ${production.episodeCount} eps` : ''}
                  </div>
                </div>
                <div>
                  <div className="text-zinc-500 uppercase tracking-wider text-[10px]">
                    Dynamic Palette
                  </div>
                  <div className="font-semibold text-zinc-950 dark:text-white mt-1 flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: production.theme.primary }}
                    />
                    <span className="truncate">{production.theme.label}</span>
                  </div>
                </div>
              </div>

              {/* Action Bar */}
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => toggleWatched(production.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                    isWatched
                      ? 'bg-emerald-600 text-white'
                      : 'text-white'
                  }`}
                  style={!isWatched ? { backgroundColor: production.theme.primary } : undefined}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{isWatched ? 'Watched' : 'Mark Watched'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleWatchlist(production.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold liquid-glass"
                >
                  <Bookmark
                    className="w-3.5 h-3.5"
                    style={isWatchlisted ? { color: production.theme.primary } : undefined}
                  />
                  <span>{isWatchlisted ? 'In Watchlist' : 'Add to Watchlist'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleFavorite(production.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold liquid-glass"
                >
                  <Heart
                    className="w-3.5 h-3.5"
                    style={isFavorite ? { color: production.theme.primary } : undefined}
                  />
                  <span>{isFavorite ? 'Favorited' : 'Favorite'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRevealSpoilersLocally((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold liquid-glass"
                >
                  {spoilersHidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{spoilersHidden ? 'Reveal Spoilers' : 'Hide Spoilers'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyShareUrl}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold liquid-glass"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiedUrl ? 'Link Copied' : 'Share URL'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCinematicOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold liquid-glass"
                >
                  <Film className="w-3.5 h-3.5" style={{ color: production.theme.primary }} />
                  <span>Cinematic Mode</span>
                </button>

                {production.trailerUrl && (
                  <a
                    href={production.trailerUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold liquid-glass"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Official Trailer</span>
                    <ExternalLink className="w-3 h-3 opacity-60" />
                  </a>
                )}

                <button
                  type="button"
                  onClick={() =>
                    navigate(`/nexus-ai?q=${encodeURIComponent(`Explain the MCU impact and timeline connections of ${production.title}`)}`)
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold liquid-glass"
                >
                  <Sparkles className="w-3.5 h-3.5" style={{ color: production.theme.primary }} />
                  <span>Ask NEXUS AI</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BODY SECTIONS */}
      <div className="mx-auto max-w-[1420px] px-4 sm:px-6 mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Main Encyclopedia Article */}
        <div className="lg:col-span-8 space-y-8">
          {/* Plot & Spoiler Guard */}
          <section className="liquid-glass rounded-3xl p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display font-bold text-xl text-zinc-950 dark:text-white">
                Detailed Plot & Narrative Turning Points
              </h2>
              <span className="text-[11px] font-mono-data text-zinc-500">
                Date Confidence: {production.dateConfidence}
              </span>
            </div>

            {spoilersHidden ? (
              <div className="rounded-2xl border border-zinc-200 dark:border-white/10 p-6 text-center space-y-3 bg-zinc-50 dark:bg-white/[0.03]">
                <p className="text-sm text-zinc-600 dark:text-zinc-300">
                  Spoiler Protection is enabled. Detailed plot synopsis, character deaths, and post-credit reveals are concealed.
                </p>
                <button
                  type="button"
                  onClick={() => setRevealSpoilersLocally(true)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-white"
                  style={{ backgroundColor: production.theme.primary }}
                >
                  Reveal Spoilers for This Dossier
                </button>
              </div>
            ) : (
              <div className="space-y-6 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                <p>{production.detailedPlot}</p>

                {production.keyScenes.length > 0 && (
                  <div>
                    <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-zinc-500 mb-2">
                      Key Scenes
                    </h3>
                    <ul className="list-disc pl-5 space-y-1">
                      {production.keyScenes.map((scene) => (
                        <li key={scene}>{scene}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="rounded-2xl p-4 bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/10">
                    <div className="text-[11px] font-mono-data uppercase text-zinc-500 mb-1.5">
                      Character Introductions
                    </div>
                    <p className="text-xs text-zinc-800 dark:text-zinc-200">
                      {production.characterIntroductions.length > 0
                        ? production.characterIntroductions.join(' · ')
                        : 'None listed'}
                    </p>
                  </div>
                  <div className="rounded-2xl p-4 bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/10">
                    <div className="text-[11px] font-mono-data uppercase text-zinc-500 mb-1.5">
                      Major Character Deaths / Fates
                    </div>
                    <p className="text-xs text-zinc-800 dark:text-zinc-200">
                      {production.characterDeaths.length > 0
                        ? production.characterDeaths.join(' · ')
                        : 'No major deaths recorded'}
                    </p>
                  </div>
                </div>

                {production.postCreditScenes.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-zinc-500">
                      Post-Credit & Mid-Credit Scenes
                    </h3>
                    {production.postCreditScenes.map((pcs) => (
                      <div
                        key={pcs.order}
                        className="rounded-2xl p-4 bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/10"
                      >
                        <div
                          className="text-xs font-mono-data font-semibold"
                          style={{ color: production.theme.primary }}
                        >
                          {pcs.order}
                        </div>
                        <p className="text-sm text-zinc-900 dark:text-white mt-1">
                          {pcs.description}
                        </p>
                        <p className="text-xs text-zinc-500 mt-1">
                          MCU Significance: {pcs.significance}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Seasons & Episodes (for Series) with Local Episode Tracking */}
          {production.seasons && production.seasons.length > 0 && (
            <section className="liquid-glass rounded-3xl p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Tv className="w-4 h-4" style={{ color: production.theme.primary }} />
                  <h2 className="font-display font-bold text-xl text-zinc-950 dark:text-white">
                    Seasons & Episode Tracker
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono-data text-zinc-500">
                    {loggedEpisodes.length} episodes logged
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const allKeys = production.seasons!.flatMap((s) =>
                        Array.from({ length: s.episodeCount }, (_, i) => `S${s.seasonNumber}E${i + 1}`)
                      );
                      markAllEpisodesWatched(production.id, allKeys);
                    }}
                    className="px-3 py-1 rounded-lg text-[11px] font-semibold bg-zinc-100 dark:bg-white/10 hover:bg-zinc-200 dark:hover:bg-white/15 text-zinc-800 dark:text-zinc-200"
                  >
                    Mark All Episodes Watched
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {production.seasons.map((season) => {
                  const epKeys = Array.from(
                    { length: season.episodeCount },
                    (_, i) => `S${season.seasonNumber}E${i + 1}`
                  );
                  return (
                    <div
                      key={season.seasonNumber}
                      className="rounded-2xl p-4 bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/10 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-mono-data text-zinc-500">
                            Season {season.seasonNumber} · {season.year} · {season.episodeCount} Episodes
                          </div>
                          <div className="font-display font-bold text-base text-zinc-950 dark:text-white mt-0.5">
                            {season.title}
                          </div>
                        </div>
                        <span className="text-xs text-zinc-500">
                          Notable: {season.notableEpisodes.join(' · ')}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {epKeys.map((key) => {
                          const watchedEp = loggedEpisodes.includes(key);
                          return (
                            <button
                              key={key}
                              type="button"
                              onClick={() => toggleWatchedEpisode(production.id, key)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono-data font-semibold border transition-colors ${
                                watchedEp
                                  ? 'bg-emerald-600 border-transparent text-white'
                                  : 'border-zinc-200 dark:border-white/15 text-zinc-600 dark:text-zinc-400 hover:bg-black/5 dark:hover:bg-white/10'
                              }`}
                            >
                              {key}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Cast & Characters */}
          <section className="liquid-glass rounded-3xl p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" style={{ color: production.theme.primary }} />
              <h2 className="font-display font-bold text-xl text-zinc-950 dark:text-white">
                Principal Cast & Characters
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {production.cast.map((member) => (
                <div
                  key={`${member.actor}-${member.character}`}
                  className="rounded-2xl p-3.5 bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/10 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-semibold text-zinc-950 dark:text-white">
                      {member.character}
                    </div>
                    <div className="text-xs text-zinc-500">{member.actor}</div>
                  </div>
                  {member.characterSlug && (
                    <button
                      type="button"
                      onClick={() => navigate(`/characters/${member.characterSlug}`)}
                      className="text-xs font-semibold hover:underline shrink-0"
                      style={{ color: production.theme.primary }}
                    >
                      Profile →
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Continuity, Easter Eggs & Impact */}
          <section className="liquid-glass rounded-3xl p-6 sm:p-8 space-y-5">
            <h2 className="font-display font-bold text-xl text-zinc-950 dark:text-white">
              MCU Impact, Easter Eggs & Comic Inspirations
            </h2>
            <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
              {production.mcuImpact}
            </p>
            {production.easterEggs.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
                  Verified Easter Eggs
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-sm text-zinc-700 dark:text-zinc-300">
                  {production.easterEggs.map((egg) => (
                    <li key={egg}>{egg}</li>
                  ))}
                </ul>
              </div>
            )}
            <div className="text-xs text-zinc-500">
              Comic Inspirations:{' '}
              <span className="text-zinc-800 dark:text-zinc-200 font-medium">
                {production.comicInspirations.join(' · ')}
              </span>
            </div>
          </section>
        </div>

        {/* Right Sidebar: Production Facts, Artifacts, Locations, Connections, Sources */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="liquid-glass rounded-3xl p-6 space-y-4">
            <h3 className="font-display font-bold text-base text-zinc-950 dark:text-white">
              Credits, Box Office & Reception
            </h3>
            <dl className="space-y-2.5 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-zinc-500">Director(s)</dt>
                <dd className="text-right font-medium text-zinc-950 dark:text-white">
                  {production.director.join(', ')}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-zinc-500">Writers</dt>
                <dd className="text-right font-medium text-zinc-950 dark:text-white">
                  {production.writers.join(', ')}
                </dd>
              </div>
              {production.budget && (
                <div className="flex justify-between gap-2">
                  <dt className="text-zinc-500">Budget</dt>
                  <dd className="font-mono-data font-medium text-zinc-950 dark:text-white">
                    {production.budget}
                  </dd>
                </div>
              )}
              {production.boxOffice && (
                <div className="flex justify-between gap-2">
                  <dt className="text-zinc-500">Box Office</dt>
                  <dd className="font-mono-data font-medium text-zinc-950 dark:text-white">
                    {production.boxOffice}
                  </dd>
                </div>
              )}
              {production.ratings.map((r) => (
                <div key={r.source} className="flex justify-between gap-2">
                  <dt className="text-zinc-500">{r.source}</dt>
                  <dd className="font-mono-data font-semibold text-zinc-950 dark:text-white">
                    {r.score}
                  </dd>
                </div>
              ))}
              <div className="flex justify-between gap-2">
                <dt className="text-zinc-500">Genres</dt>
                <dd className="text-right text-zinc-800 dark:text-zinc-200">
                  {production.genres.join(' · ')}
                </dd>
              </div>
            </dl>
          </div>

          {/* Connected Productions */}
          {(production.previousConnections.length > 0 ||
            production.nextConnections.length > 0) && (
            <div className="liquid-glass rounded-3xl p-6 space-y-4">
              <h3 className="font-display font-bold text-base text-zinc-950 dark:text-white">
                Storyline Connections
              </h3>
              {production.previousConnections.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-mono-data uppercase text-zinc-500">
                    Builds On
                  </div>
                  {production.previousConnections.map((slugItem) => {
                    const link = resolveLinkTarget(slugItem);
                    if (!link) return null;
                    return (
                      <button
                        key={slugItem}
                        type="button"
                        onClick={() => navigate(link.route)}
                        className="w-full px-3 py-2 rounded-xl text-left text-xs font-medium bg-zinc-100 dark:bg-white/5 hover:bg-zinc-200 dark:hover:bg-white/10 flex items-center justify-between"
                      >
                        <span>{link.title}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-zinc-400" />
                      </button>
                    );
                  })}
                </div>
              )}

              {production.nextConnections.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-mono-data uppercase text-zinc-500">
                    Leads Into
                  </div>
                  {production.nextConnections.map((slugItem) => {
                    const link = resolveLinkTarget(slugItem);
                    if (!link) return null;
                    return (
                      <button
                        key={slugItem}
                        type="button"
                        onClick={() => navigate(link.route)}
                        className="w-full px-3 py-2 rounded-xl text-left text-xs font-medium bg-zinc-100 dark:bg-white/5 hover:bg-zinc-200 dark:hover:bg-white/10 flex items-center justify-between"
                      >
                        <span>{link.title}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-zinc-400" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Featured Artifacts & Locations */}
          {(production.featuredArtifacts.length > 0 ||
            production.featuredLocations.length > 0) && (
            <div className="liquid-glass rounded-3xl p-6 space-y-4">
              <h3 className="font-display font-bold text-base text-zinc-950 dark:text-white">
                Key Artifacts & Locations
              </h3>
              <div className="space-y-2">
                {production.featuredArtifacts.map((artSlug) => {
                  const art = ARTIFACTS.find((a) => a.slug === artSlug);
                  if (!art) return null;
                  return (
                    <button
                      key={art.slug}
                      type="button"
                      onClick={() => navigate(`/artifacts/${art.slug}`)}
                      className="w-full px-3 py-2 rounded-xl text-left text-xs font-medium bg-zinc-100 dark:bg-white/5 hover:bg-zinc-200 dark:hover:bg-white/10 flex items-center justify-between"
                    >
                      <span>{art.name}</span>
                      <span className="text-[10px] font-mono-data text-zinc-500">Artifact</span>
                    </button>
                  );
                })}
                {production.featuredLocations.map((locSlug) => {
                  const loc = LOCATIONS_ORGS.find((l) => l.slug === locSlug);
                  if (loc) {
                    return (
                      <button
                        key={loc.slug}
                        type="button"
                        onClick={() => navigate(`/locations/${loc.slug}`)}
                        className="w-full px-3 py-2 rounded-xl text-left text-xs font-medium bg-zinc-100 dark:bg-white/5 hover:bg-zinc-200 dark:hover:bg-white/10 flex items-center justify-between"
                      >
                        <span>{loc.name}</span>
                        <span className="text-[10px] font-mono-data text-zinc-500">{loc.kind}</span>
                      </button>
                    );
                  }
                  const node = MULTIVERSE_NODES.find((m) => m.slug === locSlug);
                  if (node) {
                    return (
                      <button
                        key={node.slug}
                        type="button"
                        onClick={() => navigate(`/multiverse?node=${node.slug}`)}
                        className="w-full px-3 py-2 rounded-xl text-left text-xs font-medium bg-zinc-100 dark:bg-white/5 hover:bg-zinc-200 dark:hover:bg-white/10 flex items-center justify-between"
                      >
                        <span>{node.name}</span>
                        <span className="text-[10px] font-mono-data text-zinc-500">Multiverse</span>
                      </button>
                    );
                  }
                  return null;
                })}
              </div>
            </div>
          )}

          {/* Legal Streaming Availability */}
          <div className="liquid-glass rounded-3xl p-6 space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="font-display font-bold text-sm text-zinc-950 dark:text-white">
                Where to Watch (Legal)
              </div>
              <select
                aria-label="Streaming region"
                value={streamRegion}
                onChange={(e) => setStreamRegion(e.target.value)}
                className="px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-[11px] font-mono-data text-zinc-950 dark:text-white"
              >
                {['US', 'GB', 'CA', 'IN', 'AU'].map((reg) => (
                  <option key={reg} value={reg}>
                    {reg}
                  </option>
                ))}
              </select>
            </div>

            {streamingLoading ? (
              <p className="text-zinc-500">Checking live watch providers…</p>
            ) : streamingState?.configured && streamingState.available && streamingState.providers ? (
              <div className="space-y-2">
                {streamingState.providers.stream.length > 0 && (
                  <div>
                    <span className="text-zinc-500">Subscription: </span>
                    <span className="font-semibold text-zinc-950 dark:text-white">
                      {streamingState.providers.stream.join(', ')}
                    </span>
                  </div>
                )}
                {streamingState.providers.rent.length > 0 && (
                  <div>
                    <span className="text-zinc-500">Digital Rent: </span>
                    <span className="text-zinc-800 dark:text-zinc-200">
                      {streamingState.providers.rent.join(', ')}
                    </span>
                  </div>
                )}
                {streamingState.providers.buy.length > 0 && (
                  <div>
                    <span className="text-zinc-500">Digital Buy: </span>
                    <span className="text-zinc-800 dark:text-zinc-200">
                      {streamingState.providers.buy.join(', ')}
                    </span>
                  </div>
                )}
                {streamingState.attribution && (
                  <p className="text-[11px] text-zinc-500 pt-1">{streamingState.attribution}</p>
                )}
              </div>
            ) : (
              <p className="text-zinc-500 leading-relaxed">
                {streamingState?.reason ||
                  streamingState?.error ||
                  'Verified watch-provider listings unavailable for this title/region.'}
              </p>
            )}
          </div>

          {/* Sources & Verification */}
          <div className="liquid-glass rounded-3xl p-6 space-y-3 text-xs">
            <div className="font-display font-bold text-sm text-zinc-950 dark:text-white">
              Sources & Verification
            </div>
            <div className="text-zinc-500 font-mono-data">
              Last Verified: {production.lastVerified}
            </div>
            <ul className="space-y-1.5">
              {production.sources.map((src) => (
                <li key={src.name}>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:underline font-medium"
                    style={{ color: production.theme.primary }}
                  >
                    {src.name} ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {cinematicOpen && (
        <CinematicModeOverlay
          production={production}
          onClose={() => setCinematicOpen(false)}
        />
      )}
    </div>
  );
}
