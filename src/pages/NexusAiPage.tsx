import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  BrainCircuit,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  ARTIFACTS,
  CHARACTERS,
  LOCATIONS_ORGS,
  MULTIVERSE_NODES,
  PRODUCTIONS,
  TIMELINE_EVENTS,
  UPCOMING_PROJECTS,
} from '../data/index';
import { useNexus } from '../context/NexusContext';
import { buildGroundingContext, searchEncyclopedia } from '../utils/mcuLogic';

interface DecisionEntry {
  answer: string | number | boolean;
  confidence?: number;
  probabilities?: Record<string, number>;
}

interface NexusTurn {
  id: string;
  question: string;
  answer: string;
  thoughtSummary?: string;
  model: string;
  thinkingLevel: string;
  decisions?: Record<string, DecisionEntry>;
  relatedRoutes: { title: string; route: string; category: string }[];
}

const EXAMPLE_PROMPTS = [
  'What order should I watch the MCU in for the first time?',
  'Explain what happens between Infinity War and Endgame.',
  'How are WandaVision, Loki, and Spider-Man: No Way Home connected?',
  'What is the difference between Earth-616, Earth-199999, and Earth-838?',
  'Summarize Tony Stark’s entire character arc.',
  'Where does Shang-Chi fit into the MCU timeline?',
  'Which movies feature the Time Stone?',
  'What movies do I need to watch before Thunderbolts* and Avengers: Doomsday?',
];

export function NexusAiPage() {
  const {
    route,
    navigate,
    spoilerMode: globalSpoilerMode,
    setSpoilerMode: setGlobalSpoilerMode,
    watchedIds,
  } = useNexus();
  const [activeTab, setActiveTab] = useState<'qa' | 'recap'>('qa');
  const [question, setQuestion] = useState('');
  const [useDeepThinking, setUseDeepThinking] = useState(true);
  const [runDecisionAnalyzer, setRunDecisionAnalyzer] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [turns, setTurns] = useState<NexusTurn[]>([]);
  const [expandedThoughts, setExpandedThoughts] = useState<Record<string, boolean>>({});
  const [lastInteractionId, setLastInteractionId] = useState<string | undefined>(undefined);

  // Recap Generator state
  const [recapTargetSlug, setRecapTargetSlug] = useState<string>(
    UPCOMING_PROJECTS[0]?.slug || 'avengers-endgame'
  );
  const [recapLength, setRecapLength] = useState<'short' | 'standard' | 'deep'>('standard');
  const [detailLevel, setDetailLevel] = useState<'essentials' | 'balanced' | 'lore-heavy'>('balanced');
  const [recapLoading, setRecapLoading] = useState(false);
  const [recapResult, setRecapResult] = useState<{
    targetTitle: string;
    model: string;
    recap: string;
    thoughtSummary?: string;
  } | null>(null);

  const dataset = useMemo(
    () => ({
      productions: PRODUCTIONS,
      characters: CHARACTERS,
      events: TIMELINE_EVENTS,
      multiverseNodes: MULTIVERSE_NODES,
      artifacts: ARTIFACTS,
      locations: LOCATIONS_ORGS,
      upcoming: UPCOMING_PROJECTS,
    }),
    []
  );

  useEffect(() => {
    const idx = route.indexOf('?');
    if (idx >= 0) {
      const params = new URLSearchParams(route.slice(idx));
      const q = params.get('q');
      if (q) setQuestion(q);
    }
  }, [route]);

  const submitQuestion = async (rawPrompt?: string) => {
    const q = (rawPrompt ?? question).trim();
    if (!q || loading) return;

    setLoading(true);
    setErrorMsg(null);

    try {
      const groundingContext = buildGroundingContext(q, dataset);
      const relatedRoutes = searchEncyclopedia(q, dataset)
        .slice(0, 4)
        .map((item) => ({
          title: item.title,
          route: item.route,
          category: item.category,
        }));

      let decisions: Record<string, DecisionEntry> | undefined;
      let effectiveThinking = useDeepThinking;

      if (runDecisionAnalyzer) {
        const decRes = await fetch('/api/nexus/decide', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: q,
            contextSummary: groundingContext.slice(0, 1200),
          }),
        });
        if (!decRes.ok) {
          const errPayload = await decRes.json().catch(() => ({}));
          throw new Error(
            errPayload.error || `Decisions API returned HTTP ${decRes.status}`
          );
        }
        const decData = (await decRes.json()) as {
          answers?: Record<string, DecisionEntry>;
        };
        decisions = decData.answers;
        if (
          decisions?.needs_deep_thinking &&
          decisions.needs_deep_thinking.answer === true
        ) {
          effectiveThinking = true;
        }
      }

      const watchedTitlesSummary = PRODUCTIONS.filter((p) => watchedIds.includes(p.id))
        .map((p) => p.title)
        .slice(0, 30)
        .join(', ');

      const askRes = await fetch('/api/nexus/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          spoilerMode: globalSpoilerMode,
          useDeepThinking: effectiveThinking,
          groundingContext,
          watchedTitlesSummary,
          previousInteractionId: lastInteractionId,
        }),
      });

      if (!askRes.ok) {
        const errPayload = await askRes.json().catch(() => ({}));
        throw new Error(errPayload.error || `NEXUS AI returned HTTP ${askRes.status}`);
      }

      const askData = (await askRes.json()) as {
        interactionId?: string;
        model: string;
        thinkingLevel: string;
        answer: string;
        thoughtSummary?: string;
      };

      if (askData.interactionId) {
        setLastInteractionId(askData.interactionId);
      }

      const newTurn: NexusTurn = {
        id: `turn-${Date.now()}`,
        question: q,
        answer: askData.answer,
        thoughtSummary: askData.thoughtSummary,
        model: askData.model,
        thinkingLevel: askData.thinkingLevel,
        decisions,
        relatedRoutes,
      };

      setTurns((prev) => [newTurn, ...prev]);
      if (!rawPrompt) setQuestion('');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to reach NEXUS AI right now. Verify GEMINI_API_KEY configuration.'
      );
    } finally {
      setLoading(false);
    }
  };

  const generateRecap = async () => {
    if (recapLoading) return;
    setRecapLoading(true);
    setErrorMsg(null);
    try {
      const targetProd = PRODUCTIONS.find((p) => p.slug === recapTargetSlug);
      const targetUpcoming = UPCOMING_PROJECTS.find((u) => u.slug === recapTargetSlug);
      const targetTitle = targetProd?.title || targetUpcoming?.title || recapTargetSlug;
      const groundingContext = buildGroundingContext(targetTitle, dataset);
      const watchedTitles = PRODUCTIONS.filter((p) => watchedIds.includes(p.id)).map((p) => p.title);

      const res = await fetch('/api/nexus/recap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetTitle,
          recapLength,
          detailLevel,
          spoilerMode: globalSpoilerMode,
          watchedTitles,
          groundingContext,
        }),
      });
      if (!res.ok) {
        const errPayload = await res.json().catch(() => ({}));
        throw new Error(errPayload.error || `Recap API returned HTTP ${res.status}`);
      }
      const data = await res.json();
      setRecapResult(data);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to generate pre-movie recap right now. Verify GEMINI_API_KEY configuration.'
      );
    } finally {
      setRecapLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1420px] px-4 sm:px-6 pt-24 pb-20 space-y-8">
      <div className="border-b border-zinc-200 dark:border-white/10 pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500">
            Grounded MCU Archivist · Deep Thinking & Calibrated Continuity Scoring
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-5xl text-zinc-950 dark:text-white mt-1">
            NEXUS AI Assistant
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 max-w-2xl">
            Ask complex timeline, multiverse, character, or watch-order questions grounded directly
            in verified MCU NEXUS records—with adjustable spoiler protection and high-thinking
            reasoning synthesis.
          </p>
        </div>

        {/* Mode Controls */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="liquid-glass rounded-xl p-1 flex items-center gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('qa')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                activeTab === 'qa' ? 'text-white' : 'text-zinc-600 dark:text-zinc-300'
              }`}
              style={activeTab === 'qa' ? { backgroundColor: 'var(--accent-primary)' } : undefined}
            >
              Encyclopedia Q&A
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('recap')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                activeTab === 'recap' ? 'text-white' : 'text-zinc-600 dark:text-zinc-300'
              }`}
              style={activeTab === 'recap' ? { backgroundColor: 'var(--accent-primary)' } : undefined}
            >
              Pre-Movie Recap
            </button>
          </div>

          <select
            aria-label="Spoiler policy selector"
            value={globalSpoilerMode}
            onChange={(e) => setGlobalSpoilerMode(e.target.value as typeof globalSpoilerMode)}
            className="px-3 py-2 rounded-xl text-xs font-semibold liquid-glass bg-zinc-100 dark:bg-zinc-900 text-zinc-950 dark:text-white"
          >
            <option value="spoiler-free">Spoiler-Free Mode</option>
            <option value="watched-only">Watched-Only Spoilers</option>
            <option value="all-spoilers">Show All Spoilers</option>
          </select>

          <button
            type="button"
            onClick={() => setUseDeepThinking((v) => !v)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-colors ${
              useDeepThinking
                ? 'text-white border-transparent'
                : 'liquid-glass text-zinc-700 dark:text-zinc-300'
            }`}
            style={useDeepThinking ? { backgroundColor: 'var(--accent-primary)' } : undefined}
          >
            <BrainCircuit className="w-3.5 h-3.5" />
            <span>High Thinking: {useDeepThinking ? 'On' : 'Fast'}</span>
          </button>

          <button
            type="button"
            onClick={() => setRunDecisionAnalyzer((v) => !v)}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold liquid-glass flex items-center gap-1.5"
          >
            <ShieldCheck className="w-3.5 h-3.5" style={{ color: 'var(--accent-secondary)' }} />
            <span>Canon Scoring: {runDecisionAnalyzer ? 'On' : 'Off'}</span>
          </button>
        </div>
      </div>

      {activeTab === 'recap' ? (
        <section className="liquid-glass rounded-3xl p-6 sm:p-8 space-y-5">
          <div>
            <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Spoiler-Safe Pre-Viewing Briefing</span>
            </div>
            <h2 className="font-display font-bold text-2xl text-zinc-950 dark:text-white mt-1">
              Pre-Movie & Series Recap Generator
            </h2>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
              Generates a spoiler-guarded catch-up briefing summarizing prerequisite plot threads, characters, and artifacts leading right into your target watch without spoiling the target itself.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <select
              aria-label="Target MCU title for recap"
              value={recapTargetSlug}
              onChange={(e) => setRecapTargetSlug(e.target.value)}
              className="md:col-span-2 px-3 py-2.5 rounded-xl text-xs bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-zinc-950 dark:text-white"
            >
              <optgroup label="Upcoming Slate">
                {UPCOMING_PROJECTS.map((u) => (
                  <option key={u.slug} value={u.slug}>
                    {u.title} ({u.releaseDate})
                  </option>
                ))}
              </optgroup>
              <optgroup label="Released Productions">
                {PRODUCTIONS.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.title} ({p.phase})
                  </option>
                ))}
              </optgroup>
            </select>

            <select
              aria-label="Recap length"
              value={recapLength}
              onChange={(e) => setRecapLength(e.target.value as typeof recapLength)}
              className="px-3 py-2.5 rounded-xl text-xs bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-zinc-950 dark:text-white"
            >
              <option value="short">Length: Quick 2-Min Catch-Up</option>
              <option value="standard">Length: Standard Briefing</option>
              <option value="deep">Length: Deep Archival Study</option>
            </select>

            <select
              aria-label="Recap detail level"
              value={detailLevel}
              onChange={(e) => setDetailLevel(e.target.value as typeof detailLevel)}
              className="px-3 py-2.5 rounded-xl text-xs bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-zinc-950 dark:text-white"
            >
              <option value="essentials">Detail: Essentials Only</option>
              <option value="balanced">Detail: Balanced Context</option>
              <option value="lore-heavy">Detail: Lore & Artifacts Heavy</option>
            </select>
          </div>

          <button
            type="button"
            disabled={recapLoading}
            onClick={generateRecap}
            className="px-5 py-3 rounded-2xl text-xs font-semibold text-white inline-flex items-center gap-2 disabled:opacity-50"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            {globalSpoilerMode === 'all-spoilers' ? (
              <Eye className="w-4 h-4" />
            ) : (
              <EyeOff className="w-4 h-4" />
            )}
            <span>{recapLoading ? 'Synthesizing Briefing…' : 'Generate Spoiler-Safe Recap'}</span>
          </button>

          {recapResult && (
            <div className="rounded-2xl p-6 bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/10 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono-data text-zinc-500">
                <span>Briefing for: {recapResult.targetTitle}</span>
                <span>{recapResult.model}</span>
              </div>
              <div className="text-sm sm:text-base text-zinc-800 dark:text-zinc-200 whitespace-pre-wrap leading-relaxed">
                {recapResult.recap}
              </div>
            </div>
          )}
        </section>
      ) : (
        /* Prompt Composer */
        <section className="liquid-glass rounded-3xl p-5 sm:p-7 space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitQuestion();
            }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask any MCU question—timelines, character arcs, multiverse rules, or watch order..."
              className="flex-1 px-4 py-3.5 rounded-2xl text-sm bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 text-zinc-950 dark:text-white placeholder:text-zinc-500"
            />
            <button
              type="submit"
              disabled={loading || !question.trim()}
              className="px-6 py-3.5 rounded-2xl text-sm font-semibold text-white inline-flex items-center justify-center gap-2 disabled:opacity-50 shrink-0"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              <Send className="w-4 h-4" />
              <span>{loading ? 'Synthesizing...' : 'Ask NEXUS AI'}</span>
            </button>
          </form>

          {/* Suggested Queries */}
          <div className="space-y-2">
            <div className="text-[11px] font-mono-data uppercase tracking-wider text-zinc-500">
              Example Queries
            </div>
            <div className="flex flex-wrap gap-2">
              {EXAMPLE_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => {
                    setQuestion(prompt);
                    submitQuestion(prompt);
                  }}
                  className="px-3 py-1.5 rounded-xl text-xs bg-zinc-100 dark:bg-white/5 hover:bg-zinc-200 dark:hover:bg-white/10 text-zinc-700 dark:text-zinc-300 text-left transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Real Error Alert */}
      {errorMsg && (
        <div
          role="alert"
          className="rounded-2xl p-4 bg-red-500/10 border border-red-500/35 text-sm text-red-700 dark:text-red-300 flex items-start gap-3"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold">NEXUS AI Request Failed</div>
            <p className="text-xs mt-0.5">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Conversation Responses */}
      <div className="space-y-6">
        {turns.map((turn) => {
          const thoughtOpen = Boolean(expandedThoughts[turn.id]);
          return (
            <article key={turn.id} className="liquid-glass rounded-3xl p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-zinc-200 dark:border-white/10">
                <h2 className="font-display font-bold text-xl text-zinc-950 dark:text-white">
                  {turn.question}
                </h2>
                <div className="text-[11px] font-mono-data text-zinc-500">
                  {turn.model} · Thinking: {turn.thinkingLevel}
                </div>
              </div>

              {/* Calibrated Decisions API Breakdown */}
              {turn.decisions && Object.keys(turn.decisions).length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {Object.entries(turn.decisions).map(([key, val]) => (
                    <div
                      key={key}
                      className="rounded-2xl p-3 bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/10"
                    >
                      <div className="text-[10px] font-mono-data uppercase text-zinc-500">
                        {key.replace(/_/g, ' ')}
                      </div>
                      <div className="text-sm font-semibold text-zinc-950 dark:text-white mt-0.5">
                        {String(val.answer)}
                      </div>
                      {typeof val.confidence === 'number' && (
                        <div className="text-[11px] font-mono-data text-zinc-500 mt-0.5">
                          Confidence: {Math.round(val.confidence * 100)}%
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* High Thinking Summary Accordion */}
              {turn.thoughtSummary && (
                <div className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/[0.03] overflow-hidden">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedThoughts((prev) => ({
                        ...prev,
                        [turn.id]: !prev[turn.id],
                      }))
                    }
                    className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                  >
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
                      <span>High-Thinking Synthesis Trace</span>
                    </span>
                    {thoughtOpen ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>
                  {thoughtOpen && (
                    <div className="px-4 pb-4 pt-1 text-xs text-zinc-600 dark:text-zinc-400 whitespace-pre-wrap leading-relaxed border-t border-zinc-200 dark:border-white/10">
                      {turn.thoughtSummary}
                    </div>
                  )}
                </div>
              )}

              {/* Grounded Answer */}
              <div className="text-sm sm:text-base text-zinc-800 dark:text-zinc-200 whitespace-pre-wrap leading-relaxed">
                {turn.answer}
              </div>

              {/* Related Encyclopedia Links */}
              {turn.relatedRoutes.length > 0 && (
                <div className="pt-4 border-t border-zinc-200 dark:border-white/10 flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-mono-data uppercase text-zinc-500 mr-1">
                    Verified Archive References:
                  </span>
                  {turn.relatedRoutes.map((refItem) => (
                    <button
                      key={`${refItem.category}-${refItem.route}`}
                      type="button"
                      onClick={() => navigate(refItem.route)}
                      className="px-3 py-1 rounded-xl text-xs font-medium bg-zinc-100 dark:bg-white/10 hover:bg-zinc-200 dark:hover:bg-white/15 text-zinc-900 dark:text-white"
                    >
                      {refItem.title} ({refItem.category})
                    </button>
                  ))}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
