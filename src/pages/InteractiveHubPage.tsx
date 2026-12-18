import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Award,
  Bookmark,
  Heart,
  ListChecks,
  Plus,
  RotateCcw,
  Swords,
} from 'lucide-react';
import { CHARACTERS, PRODUCTIONS, TRIVIA_QUESTIONS } from '../data/index';
import { useNexus } from '../context/NexusContext';

type HubTab = 'trivia' | 'compare' | 'rankings' | 'watchlists';

export function InteractiveHubPage() {
  const {
    navigate,
    watchedIds,
    favoriteIds,
    toggleFavorite,
    customRankings,
    setCustomRankings,
    customWatchlists,
    addCustomWatchlist,
    toggleProductionInCustomWatchlist,
  } = useNexus();

  const [tab, setTab] = useState<HubTab>('trivia');

  // Trivia State
  const [difficulty, setDifficulty] = useState<'All' | 'Initiate' | 'Avenger' | 'Watcher'>('All');
  const [qIdx, setQIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  const triviaPool = useMemo(
    () =>
      TRIVIA_QUESTIONS.filter(
        (q) => difficulty === 'All' || q.difficulty === difficulty
      ),
    [difficulty]
  );
  const currentQuestion = triviaPool[qIdx % Math.max(1, triviaPool.length)];

  // Character Compare State
  const [charASlug, setCharASlug] = useState('tony-stark');
  const [charBSlug, setCharBSlug] = useState('thanos');
  const charA = CHARACTERS.find((c) => c.slug === charASlug) ?? CHARACTERS[0];
  const charB = CHARACTERS.find((c) => c.slug === charBSlug) ?? CHARACTERS[1];

  // Rankings & Watchlist State
  const [newListName, setNewListName] = useState('');
  const [selectedCustomListId, setSelectedCustomListId] = useState(
    customWatchlists[0]?.id ?? ''
  );

  const rankedProductions = useMemo(() => {
    const map = new Map(PRODUCTIONS.map((p) => [p.id, p]));
    return customRankings
      .map((id) => map.get(id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
  }, [customRankings]);

  const moveRank = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= customRankings.length) return;
    const copy = [...customRankings];
    const [removed] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, removed);
    setCustomRankings(copy);
  };

  const handleAnswer = (idx: number) => {
    if (selectedAnswer !== null || !currentQuestion) return;
    setSelectedAnswer(idx);
    if (idx === currentQuestion.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNextQuestion = () => {
    setSelectedAnswer(null);
    setQIdx((i) => i + 1);
  };

  return (
    <div className="mx-auto max-w-[1420px] px-4 sm:px-6 pt-24 pb-20 space-y-8">
      <div className="border-b border-zinc-200 dark:border-white/10 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500">
            Trivia · Power Comparison · Personal Rankings · Watchlists
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-5xl text-zinc-950 dark:text-white mt-1">
            Interactive MCU Hub
          </h1>
        </div>

        <div className="liquid-glass rounded-2xl p-1 flex flex-wrap gap-1">
          {[
            { id: 'trivia' as const, label: 'Trivia Quiz', icon: Award },
            { id: 'compare' as const, label: 'Character Compare', icon: Swords },
            { id: 'rankings' as const, label: 'Movie Rankings', icon: ListChecks },
            { id: 'watchlists' as const, label: 'Lists & Favorites', icon: Bookmark },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                  tab === item.id
                    ? 'text-white'
                    : 'text-zinc-600 dark:text-zinc-300'
                }`}
                style={tab === item.id ? { backgroundColor: 'var(--accent-primary)' } : undefined}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TRIVIA QUIZ */}
      {tab === 'trivia' && currentQuestion && (
        <section className="liquid-glass rounded-3xl p-6 sm:p-10 max-w-3xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              {(['All', 'Initiate', 'Avenger', 'Watcher'] as const).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => {
                    setDifficulty(tier);
                    setQIdx(0);
                    setSelectedAnswer(null);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                    difficulty === tier
                      ? 'text-white'
                      : 'bg-zinc-100 dark:bg-white/5 text-zinc-600 dark:text-zinc-300'
                  }`}
                  style={difficulty === tier ? { backgroundColor: 'var(--accent-primary)' } : undefined}
                >
                  {tier}
                </button>
              ))}
            </div>
            <div className="text-xs font-mono-data text-zinc-500">
              Score: <strong className="text-zinc-950 dark:text-white">{score}</strong> · Q
              {(qIdx % triviaPool.length) + 1}/{triviaPool.length}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-mono-data uppercase tracking-widest text-zinc-500">
              Tier: {currentQuestion.difficulty}
            </div>
            <h2 className="font-display font-bold text-2xl text-zinc-950 dark:text-white mt-1">
              {currentQuestion.question}
            </h2>
          </div>

          <div className="space-y-2.5">
            {currentQuestion.options.map((opt, idx) => {
              const isPicked = selectedAnswer === idx;
              const isCorrect = idx === currentQuestion.correctIndex;
              let btnClass =
                'bg-zinc-100 dark:bg-white/5 hover:bg-zinc-200 dark:hover:bg-white/10 border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white';
              if (selectedAnswer !== null) {
                if (isCorrect) {
                  btnClass =
                    'bg-emerald-600/20 border-emerald-500 text-emerald-700 dark:text-emerald-300 font-semibold';
                } else if (isPicked) {
                  btnClass =
                    'bg-red-600/20 border-red-500 text-red-700 dark:text-red-300';
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={selectedAnswer !== null}
                  onClick={() => handleAnswer(idx)}
                  className={`w-full text-left px-4 py-3.5 rounded-2xl text-sm border transition-colors ${btnClass}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {selectedAnswer !== null && (
            <div className="rounded-2xl p-4 bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/10 space-y-3">
              <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                {currentQuestion.explanation}
              </p>
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/productions/${currentQuestion.relatedProductionSlug}`)
                  }
                  className="text-xs font-semibold hover:underline"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  Open Source Film/Series →
                </button>
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-white"
                  style={{ backgroundColor: 'var(--accent-primary)' }}
                >
                  Next Question
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* SIDE-BY-SIDE CHARACTER & POWER COMPARISON */}
      {tab === 'compare' && (
        <section className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <select
              aria-label="Select First Character"
              value={charASlug}
              onChange={(e) => setCharASlug(e.target.value)}
              className="px-4 py-3 rounded-2xl text-sm bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-zinc-950 dark:text-white font-semibold"
            >
              {CHARACTERS.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name} ({c.category})
                </option>
              ))}
            </select>
            <select
              aria-label="Select Second Character"
              value={charBSlug}
              onChange={(e) => setCharBSlug(e.target.value)}
              className="px-4 py-3 rounded-2xl text-sm bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-zinc-950 dark:text-white font-semibold"
            >
              {CHARACTERS.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name} ({c.category})
                </option>
              ))}
            </select>
          </div>

          <div className="liquid-glass rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b border-zinc-200 dark:border-white/10">
              {[charA, charB].map((ch) => (
                <div key={ch.id} className="space-y-1.5">
                  <div className="text-xs font-mono-data text-zinc-500">
                    {ch.category} · {ch.universeId} · {ch.status}
                  </div>
                  <h2
                    className="font-display font-bold text-2xl"
                    style={{ color: ch.accentColor }}
                  >
                    {ch.name}
                  </h2>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    Equipment: {ch.equipment.join(' · ')}
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate(`/characters/${ch.slug}`)}
                    className="text-xs font-semibold hover:underline"
                    style={{ color: ch.accentColor }}
                  >
                    Full Profile →
                  </button>
                </div>
              ))}
            </div>

            <div className="space-y-4">
              {(
                ['intelligence', 'strength', 'speed', 'durability', 'energy', 'combat'] as const
              ).map((stat) => {
                const valA = charA.powerStats[stat];
                const valB = charB.powerStats[stat];
                return (
                  <div key={stat} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-mono-data">
                      <span className="font-semibold text-zinc-950 dark:text-white">
                        {charA.name.split(' ')[0]}: {valA}
                      </span>
                      <span className="uppercase tracking-wider text-zinc-500">{stat}</span>
                      <span className="font-semibold text-zinc-950 dark:text-white">
                        {charB.name.split(' ')[0]}: {valB}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="h-2 rounded-full bg-zinc-200 dark:bg-white/10 flex justify-end overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${valA}%`, backgroundColor: charA.accentColor }}
                        />
                      </div>
                      <div className="h-2 rounded-full bg-zinc-200 dark:bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${valB}%`, backgroundColor: charB.accentColor }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* MOVIE RANKINGS */}
      {tab === 'rankings' && (
        <section className="liquid-glass rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display font-bold text-2xl text-zinc-950 dark:text-white">
                Your Personal MCU Film Rankings
              </h2>
              <p className="text-xs text-zinc-500 mt-1">
                Move titles up or down to organize your custom ranking (persisted locally).
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setCustomRankings(
                  PRODUCTIONS.filter((p) => p.type === 'movie')
                    .slice(0, 12)
                    .map((p) => p.id)
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-zinc-300 dark:border-white/15"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Order</span>
            </button>
          </div>

          <div className="space-y-2">
            {rankedProductions.map((prod, idx) => (
              <div
                key={prod.id}
                className="rounded-2xl p-3.5 bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/10 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span
                    className="w-8 h-8 rounded-xl flex items-center justify-center font-mono-data font-bold text-xs text-white shrink-0"
                    style={{ backgroundColor: prod.theme.primary }}
                  >
                    #{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => navigate(`/productions/${prod.slug}`)}
                      className="font-display font-bold text-sm text-zinc-950 dark:text-white hover:underline truncate block"
                    >
                      {prod.title}
                    </button>
                    <div className="text-[11px] font-mono-data text-zinc-500">
                      {prod.phase} · {prod.releaseYear}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    aria-label={`Move ${prod.title} up`}
                    disabled={idx === 0}
                    onClick={() => moveRank(idx, -1)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center bg-zinc-200/70 dark:bg-white/10 disabled:opacity-30"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${prod.title} down`}
                    disabled={idx === rankedProductions.length - 1}
                    onClick={() => moveRank(idx, 1)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center bg-zinc-200/70 dark:bg-white/10 disabled:opacity-30"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FAVORITES & CUSTOM WATCHLISTS */}
      {tab === 'watchlists' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 liquid-glass rounded-3xl p-6 space-y-4">
            <h2 className="font-display font-bold text-xl text-zinc-950 dark:text-white flex items-center gap-2">
              <Heart className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
              <span>Your Favorites & Completion</span>
            </h2>
            <div className="text-xs font-mono-data text-zinc-500">
              Watched: {watchedIds.length} / {PRODUCTIONS.length} (
              {Math.round((watchedIds.length / PRODUCTIONS.length) * 100)}%)
            </div>
            <div className="space-y-2">
              {favoriteIds.length === 0 ? (
                <p className="text-xs text-zinc-500">
                  No favorites yet. Mark any movie or series as a Favorite from its dossier page.
                </p>
              ) : (
                favoriteIds.map((id) => {
                  const p = PRODUCTIONS.find((item) => item.id === id);
                  if (!p) return null;
                  return (
                    <div
                      key={id}
                      className="rounded-xl p-3 bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/10 flex items-center justify-between"
                    >
                      <button
                        type="button"
                        onClick={() => navigate(`/productions/${p.slug}`)}
                        className="text-xs font-semibold text-zinc-950 dark:text-white hover:underline"
                      >
                        {p.title}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(id)}
                        className="text-[11px] text-zinc-500 hover:text-red-500"
                      >
                        Remove
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="lg:col-span-7 liquid-glass rounded-3xl p-6 space-y-5">
            <h2 className="font-display font-bold text-xl text-zinc-950 dark:text-white">
              Custom Watchlists
            </h2>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (newListName.trim()) {
                  addCustomWatchlist(newListName);
                  setNewListName('');
                }
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                placeholder="New watchlist name (e.g., Cosmic Rewatch)..."
                className="flex-1 px-3 py-2 rounded-xl text-xs bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 text-zinc-950 dark:text-white"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white inline-flex items-center gap-1.5"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create List</span>
              </button>
            </form>

            <div className="flex flex-wrap gap-2">
              {customWatchlists.map((list) => (
                <button
                  key={list.id}
                  type="button"
                  onClick={() => setSelectedCustomListId(list.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                    selectedCustomListId === list.id
                      ? 'text-white'
                      : 'bg-zinc-100 dark:bg-white/5 text-zinc-700 dark:text-zinc-300'
                  }`}
                  style={
                    selectedCustomListId === list.id
                      ? { backgroundColor: 'var(--accent-primary)' }
                      : undefined
                  }
                >
                  {list.name} ({list.productionIds.length})
                </button>
              ))}
            </div>

            {(() => {
              const activeList =
                customWatchlists.find((l) => l.id === selectedCustomListId) ??
                customWatchlists[0];
              if (!activeList) return null;
              return (
                <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                  {PRODUCTIONS.slice(0, 20).map((p) => {
                    const included = activeList.productionIds.includes(p.id);
                    return (
                      <div
                        key={p.id}
                        className="rounded-xl p-2.5 bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/10 flex items-center justify-between text-xs"
                      >
                        <span className="font-medium text-zinc-900 dark:text-white">
                          {p.title}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            toggleProductionInCustomWatchlist(activeList.id, p.id)
                          }
                          className={`px-2.5 py-1 rounded-lg font-semibold ${
                            included
                              ? 'bg-emerald-600 text-white'
                              : 'bg-zinc-200 dark:bg-white/10 text-zinc-700 dark:text-zinc-300'
                          }`}
                        >
                          {included ? 'Added' : '+ Add'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        </section>
      )}
    </div>
  );
}
