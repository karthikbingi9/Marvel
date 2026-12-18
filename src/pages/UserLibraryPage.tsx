import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  Monitor,
  Moon,
  RotateCcw,
  Shield,
  Sparkles,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { PRODUCTIONS } from '../data/index';
import { useNexus, type SpoilerMode, type ThemePreference } from '../context/NexusContext';

export function UserLibraryPage() {
  const {
    navigate,
    themePreference,
    setThemePreference,
    lowPerfMode,
    setLowPerfMode,
    cinematicEffectsEnabled,
    setCinematicEffectsEnabled,
    spoilerMode,
    setSpoilerMode,
    viewingBoundarySlug,
    setViewingBoundarySlug,
    watchedIds,
    watchedEpisodes,
    watchlistIds,
    favoriteIds,
    weeklyHoursGoal,
    setWeeklyHoursGoal,
    lastActivityRoute,
    storageBackend,
    exportLibraryJson,
    importLibraryJson,
    clearUserLibrary,
    toggleWatchedEpisode,
  } = useNexus();

  const [importText, setImportText] = useState('');
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const seriesWithEpisodes = useMemo(
    () => PRODUCTIONS.filter((p) => p.type === 'series' && (p.seasons?.length ?? 0) > 0),
    []
  );
  const [selectedSeriesId, setSelectedSeriesId] = useState<string>(
    seriesWithEpisodes[0]?.id ?? ''
  );

  const selectedSeries = useMemo(
    () => seriesWithEpisodes.find((s) => s.id === selectedSeriesId) ?? seriesWithEpisodes[0],
    [seriesWithEpisodes, selectedSeriesId]
  );

  const chronologicalReleased = useMemo(
    () =>
      PRODUCTIONS.filter((p) => p.status === 'Released').sort(
        (a, b) => (a.chronologicalOrder ?? 999) - (b.chronologicalOrder ?? 999)
      ),
    []
  );

  const totalEpisodesTracked = useMemo(
    () => Object.values(watchedEpisodes).reduce((acc, list) => acc + list.length, 0),
    [watchedEpisodes]
  );

  const handleDownloadBackup = () => {
    const json = exportLibraryJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mcu-nexus-library-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback({ kind: 'ok', text: 'Library backup downloaded as JSON.' });
  };

  const handleImportSubmit = (raw: string) => {
    const res = importLibraryJson(raw);
    if (res.ok === true) {
      setFeedback({ kind: 'ok', text: 'Library backup imported and saved to IndexedDB.' });
      setImportText('');
    } else {
      setFeedback({ kind: 'err', text: res.error });
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    handleImportSubmit(text);
    e.target.value = '';
  };

  const handleClearConfirm = async () => {
    await clearUserLibrary();
    setConfirmClear(false);
    setFeedback({ kind: 'ok', text: 'All local profile progress and preferences cleared.' });
  };

  return (
    <div className="mx-auto max-w-[1360px] px-4 sm:px-6 pt-24 pb-20 space-y-8">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 font-mono-data text-xs uppercase tracking-widest text-zinc-500">
            <Database className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
            <span>Local-First Storage: {storageBackend} · Zero Mandatory Account</span>
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-5xl text-zinc-950 dark:text-white">
            Your Nexus Library & Preferences
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-2xl">
            Manage watch progress, Disney+ episode checklists, 3-mode spoiler boundaries, device
            performance settings, and portable JSON backups stored privately in your browser.
          </p>
        </div>

        {lastActivityRoute && lastActivityRoute !== '/library' && (
          <button
            type="button"
            onClick={() => navigate(lastActivityRoute)}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-white shrink-0 flex items-center gap-2"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Resume Last Route ({lastActivityRoute})</span>
          </button>
        )}
      </header>

      {/* Summary Stats */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="liquid-glass rounded-2xl p-4">
          <div className="font-mono-data text-[11px] uppercase text-zinc-500">Watched Titles</div>
          <div className="font-display font-bold text-3xl mt-1 tabular-nums">{watchedIds.length}</div>
        </div>
        <div className="liquid-glass rounded-2xl p-4">
          <div className="font-mono-data text-[11px] uppercase text-zinc-500">Episodes Tracked</div>
          <div className="font-display font-bold text-3xl mt-1 tabular-nums">{totalEpisodesTracked}</div>
        </div>
        <div className="liquid-glass rounded-2xl p-4">
          <div className="font-mono-data text-[11px] uppercase text-zinc-500">Watchlist Queue</div>
          <div className="font-display font-bold text-3xl mt-1 tabular-nums">{watchlistIds.length}</div>
        </div>
        <div className="liquid-glass rounded-2xl p-4">
          <div className="font-mono-data text-[11px] uppercase text-zinc-500">Favorites</div>
          <div className="font-display font-bold text-3xl mt-1 tabular-nums">{favoriteIds.length}</div>
        </div>
      </section>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* 3-Mode Spoiler Protection Engine */}
        <section className="liquid-glass rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
            <h2 className="font-display font-bold text-xl">Intelligent Spoiler Protection</h2>
          </div>

          <div className="grid sm:grid-cols-3 gap-2">
            {(
              [
                {
                  id: 'spoiler-free',
                  label: 'Spoiler-Free',
                  desc: 'Masks late-act plots, twists & post-credits',
                },
                {
                  id: 'watched-only',
                  label: 'Watched Only',
                  desc: 'Reveals titles watched or up to boundary',
                },
                {
                  id: 'all-spoilers',
                  label: 'Show All Spoilers',
                  desc: 'Full encyclopedia visibility unlocked',
                },
              ] as { id: SpoilerMode; label: string; desc: string }[]
            ).map((opt) => {
              const active = spoilerMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSpoilerMode(opt.id)}
                  className={`p-3 rounded-xl text-left border transition-colors ${
                    active
                      ? 'text-white border-transparent'
                      : 'border-zinc-300/60 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                  style={active ? { backgroundColor: 'var(--accent-primary)' } : undefined}
                >
                  <div className="text-xs font-bold">{opt.label}</div>
                  <div className={`text-[11px] mt-1 ${active ? 'text-white/85' : 'text-zinc-500'}`}>
                    {opt.desc}
                  </div>
                </button>
              );
            })}
          </div>

          {spoilerMode === 'watched-only' && (
            <div className="space-y-1.5 pt-2">
              <label
                htmlFor="viewing-boundary-select"
                className="block font-mono-data text-[11px] uppercase tracking-wider text-zinc-500"
              >
                Optional Viewing Boundary (Everything up to & including this title is unmasked)
              </label>
              <select
                id="viewing-boundary-select"
                value={viewingBoundarySlug ?? ''}
                onChange={(e) => setViewingBoundarySlug(e.target.value || null)}
                className="w-full px-3 py-2 rounded-xl text-sm bg-white dark:bg-zinc-950 border border-zinc-300/60 dark:border-white/10"
              >
                <option value="">Use Watched Checkmarks Only</option>
                {chronologicalReleased.map((p) => (
                  <option key={p.id} value={p.slug}>
                    #{p.chronologicalOrder ?? '—'} · {p.title} ({p.releaseYear ?? 'TBD'})
                  </option>
                ))}
              </select>
            </div>
          )}
        </section>

        {/* Appearance, Performance & Viewing Goal */}
        <section className="liquid-glass rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" style={{ color: 'var(--accent-secondary)' }} />
            <h2 className="font-display font-bold text-xl">Display & Device Performance</h2>
          </div>

          <div className="space-y-2">
            <div className="font-mono-data text-[11px] uppercase text-zinc-500">
              Color Theme Preference
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'system', label: 'System', icon: Monitor },
                  { id: 'dark', label: 'Dark (#000)', icon: Moon },
                  { id: 'light', label: 'Light (#FFF)', icon: Sun },
                ] as { id: ThemePreference; label: string; icon: React.ComponentType<{ className?: string }> }[]
              ).map(({ id, label, icon: Icon }) => {
                const active = themePreference === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setThemePreference(id)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border ${
                      active
                        ? 'bg-zinc-900 text-white dark:bg-white dark:text-black border-transparent'
                        : 'border-zinc-300/60 dark:border-white/10'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 pt-1">
            <label className="flex items-center justify-between p-3 rounded-xl bg-black/5 dark:bg-white/5 cursor-pointer">
              <div>
                <div className="text-xs font-semibold">Low-Performance Mode</div>
                <div className="text-[11px] text-zinc-500">Disables GPU blur & motion</div>
              </div>
              <input
                type="checkbox"
                checked={lowPerfMode}
                onChange={(e) => setLowPerfMode(e.target.checked)}
                className="w-4 h-4 accent-[var(--accent-primary)]"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-black/5 dark:bg-white/5 cursor-pointer">
              <div>
                <div className="text-xs font-semibold">Cinematic Highlights</div>
                <div className="text-[11px] text-zinc-500">Cursor specular glass glow</div>
              </div>
              <input
                type="checkbox"
                checked={cinematicEffectsEnabled}
                onChange={(e) => setCinematicEffectsEnabled(e.target.checked)}
                className="w-4 h-4 accent-[var(--accent-primary)]"
              />
            </label>
          </div>

          <div className="space-y-1.5 pt-1">
            <div className="flex justify-between text-xs font-mono-data">
              <span className="text-zinc-500">Weekly Viewing Goal</span>
              <span className="font-semibold">{weeklyHoursGoal} hrs / week</span>
            </div>
            <input
              type="range"
              min={1}
              max={25}
              value={weeklyHoursGoal}
              aria-label="Weekly Viewing Goal Hours"
              onChange={(e) => setWeeklyHoursGoal(Number(e.target.value))}
              className="w-full accent-[var(--accent-primary)]"
            />
          </div>
        </section>
      </div>

      {/* Individual TV Episode Tracker */}
      {selectedSeries && (
        <section className="liquid-glass rounded-2xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-xl">Series Episode Progress Tracker</h2>
              <p className="text-xs text-zinc-500">
                Track individual episodes across Marvel Studios Disney+ and Television seasons.
              </p>
            </div>
            <select
              aria-label="Select series for episode tracking"
              value={selectedSeries.id}
              onChange={(e) => setSelectedSeriesId(e.target.value)}
              className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-zinc-950 border border-zinc-300/60 dark:border-white/10"
            >
              {seriesWithEpisodes.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {(selectedSeries.seasons ?? []).map((season) => {
              const epCount = Math.max(season.episodeCount, season.notableEpisodes.length);
              const trackedForSeries = watchedEpisodes[selectedSeries.id] ?? [];
              return (
                <div
                  key={`${selectedSeries.id}-s${season.seasonNumber}`}
                  className="p-4 rounded-xl bg-black/5 dark:bg-white/5 space-y-3"
                >
                  <div className="flex items-center justify-between text-xs font-mono-data">
                    <span className="font-semibold text-zinc-900 dark:text-white">
                      {season.title} ({season.year})
                    </span>
                    <span className="text-zinc-500">{epCount} Episodes</span>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {Array.from({ length: epCount }, (_, idx) => {
                      const epKey = `S${season.seasonNumber}E${idx + 1}`;
                      const checked = trackedForSeries.includes(epKey);
                      const label = season.notableEpisodes[idx]
                        ? `${epKey} · ${season.notableEpisodes[idx]}`
                        : `${epKey} · Episode ${idx + 1}`;
                      return (
                        <button
                          key={epKey}
                          type="button"
                          onClick={() => toggleWatchedEpisode(selectedSeries.id, epKey)}
                          className={`px-3 py-1.5 rounded-lg text-left text-xs flex items-center justify-between border transition-colors ${
                            checked
                              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                              : 'border-zinc-300/50 dark:border-white/10 text-zinc-700 dark:text-zinc-300'
                          }`}
                        >
                          <span className="truncate">{label}</span>
                          {checked && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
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

      {/* Local Backup Export / Import / Clear */}
      <section className="liquid-glass rounded-2xl p-6 space-y-4">
        <h2 className="font-display font-bold text-xl">Data Portability & Privacy Controls</h2>
        <p className="text-xs text-zinc-600 dark:text-zinc-400">
          Your entire watch history, episode progress, rankings, and custom lists reside locally in
          IndexedDB. Export a portable JSON snapshot at any time or erase all local records.
        </p>

        {feedback && (
          <div
            role="status"
            className={`px-4 py-2.5 rounded-xl text-xs font-medium border ${
              feedback.kind === 'ok'
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                : 'border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-white flex items-center gap-2"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Library JSON</span>
          </button>

          <label className="px-4 py-2 rounded-xl text-xs font-semibold border border-zinc-300/70 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer flex items-center gap-2">
            <Upload className="w-3.5 h-3.5" />
            <span>Import Backup File</span>
            <input
              type="file"
              accept="application/json"
              onChange={(e) => void handleFileUpload(e)}
              className="hidden"
            />
          </label>

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="px-4 py-2 rounded-xl text-xs font-semibold border border-red-500/40 text-red-500 hover:bg-red-500/10 flex items-center gap-2"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete All Local Data</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void handleClearConfirm()}
                className="px-3 py-2 rounded-xl text-xs font-semibold bg-red-600 text-white"
              >
                Confirm Erase
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="px-3 py-2 rounded-xl text-xs border border-zinc-300/60 dark:border-white/15"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        <div className="space-y-2 pt-2">
          <label
            htmlFor="paste-backup-json"
            className="block font-mono-data text-[11px] uppercase text-zinc-500"
          >
            Or Paste JSON Backup Directly
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <textarea
              id="paste-backup-json"
              rows={2}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder='{"watchedIds":["prod-iron-man"], ...}'
              className="flex-1 p-2.5 rounded-xl text-xs font-mono-data bg-black/5 dark:bg-white/5 border border-zinc-300/60 dark:border-white/10"
            />
            <button
              type="button"
              disabled={!importText.trim()}
              onClick={() => handleImportSubmit(importText)}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-zinc-900 text-white dark:bg-white dark:text-black disabled:opacity-40 shrink-0"
            >
              Restore JSON
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
