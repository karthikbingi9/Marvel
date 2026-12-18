import 'dotenv/config';
import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import {
  PRODUCTIONS,
  CHARACTERS,
  TIMELINE_EVENTS,
  MULTIVERSE_NODES,
  ARTIFACTS,
  LOCATIONS_ORGS,
  UPCOMING_PROJECTS,
  MCU_MYSTERIES,
  COMICS_COMPARISONS,
  MCU_NEWS_UPDATES,
} from './src/data/index';
import { generateDatabaseCoverageReport } from './src/utils/mcuLogic';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const DATA_DIR = path.resolve(__dirname, '.data');
const ADMIN_CRED_FILE = path.resolve(DATA_DIR, 'admin.json');
const ADMIN_TOKEN_SECRET = process.env.ADMIN_SESSION_SECRET
  ? Buffer.from(process.env.ADMIN_SESSION_SECRET, 'utf8')
  : crypto.randomBytes(32);

interface StoredAdminCredentials {
  salt: string;
  hash: string;
  createdAt: string;
}

interface RateBucket {
  count: number;
  resetAt: number;
}

const rateBuckets = new Map<string, RateBucket>();
const aiCache = new Map<string, { expiresAt: number; payload: unknown }>();
const streamingCache = new Map<string, { expiresAt: number; payload: unknown }>();

function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const existing = rateBuckets.get(key);
  if (!existing || now > existing.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (existing.count >= maxRequests) {
    return false;
  }
  existing.count += 1;
  return true;
}

function getClientIp(req: express.Request): string {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'local';
}

function createStandardAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('MISSING_GEMINI_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function createDecisionsAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('MISSING_GEMINI_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function handleGeminiError(res: express.Response, err: unknown) {
  const message = err instanceof Error ? err.message : 'Unknown Gemini API error';
  if (message === 'MISSING_GEMINI_API_KEY') {
    return res.status(503).json({
      error: 'GEMINI_API_KEY is not configured on the server.',
      code: 'MISSING_API_KEY',
    });
  }
  const status =
    typeof (err as { status?: number })?.status === 'number'
      ? (err as { status: number }).status
      : 500;
  return res.status(status >= 400 && status < 600 ? status : 500).json({
    error: message,
    code:
      status === 429
        ? 'RESOURCE_EXHAUSTED'
        : status === 403
          ? 'PERMISSION_DENIED'
          : 'GEMINI_ERROR',
  });
}

function extractInteractionText(interaction: {
  steps?: Array<{ type?: string; summary?: unknown; content?: unknown }>;
  output_text?: string;
}) {
  const thoughts: string[] = [];
  let answerText = '';

  for (const step of interaction.steps ?? []) {
    if (step.type === 'thought' && Array.isArray(step.summary)) {
      const t = step.summary
        .filter(
          (c): c is { type: 'text'; text: string } =>
            Boolean(c) &&
            typeof c === 'object' &&
            (c as { type?: unknown }).type === 'text' &&
            typeof (c as { text?: unknown }).text === 'string'
        )
        .map((c) => c.text)
        .join('');
      if (t) thoughts.push(t);
    } else if (step.type === 'model_output' && Array.isArray(step.content)) {
      const out = step.content
        .filter(
          (c): c is { type: 'text'; text: string } =>
            Boolean(c) &&
            typeof c === 'object' &&
            (c as { type?: unknown }).type === 'text' &&
            typeof (c as { text?: unknown }).text === 'string'
        )
        .map((c) => c.text)
        .join('');
      if (out) answerText += out;
    }
  }

  if (!answerText && interaction.output_text) {
    answerText = interaction.output_text;
  }

  return { answerText, thoughtSummary: thoughts.join('\n\n') };
}

async function readStoredAdminCreds(): Promise<StoredAdminCredentials | null> {
  try {
    const raw = await fs.readFile(ADMIN_CRED_FILE, 'utf8');
    const parsed = JSON.parse(raw) as StoredAdminCredentials;
    if (parsed && typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function hashPasscode(passcode: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64);
  return { salt, hash: derived.toString('hex') };
}

function timingSafeMatchString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function issueAdminBearerToken(): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + 4 * 60 * 60 * 1000;
  const payload = Buffer.from(
    JSON.stringify({ role: 'archivist-admin', exp: expiresAt, jti: crypto.randomUUID() }),
    'utf8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', ADMIN_TOKEN_SECRET)
    .update(payload)
    .digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
}

function verifyAdminBearerToken(req: express.Request): boolean {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', ADMIN_TOKEN_SECRET)
    .update(payload)
    .digest('base64url');
  if (!timingSafeMatchString(sig, expectedSig)) return false;

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return (
      decoded.role === 'archivist-admin' &&
      typeof decoded.exp === 'number' &&
      decoded.exp > Date.now()
    );
  } catch {
    return false;
  }
}

function buildLiveCoveragePayload() {
  return generateDatabaseCoverageReport(
    {
      productions: PRODUCTIONS,
      characters: CHARACTERS,
      events: TIMELINE_EVENTS,
      multiverseNodes: MULTIVERSE_NODES,
      artifacts: ARTIFACTS,
      locations: LOCATIONS_ORGS,
      upcoming: UPCOMING_PROJECTS,
    },
    MCU_MYSTERIES,
    COMICS_COMPARISONS
  );
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  // Frame-compatible security headers (omits X-Frame-Options for AI Studio iframe compatibility)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'mcu-nexus-api',
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      tmdbConfigured: Boolean(process.env.TMDB_API_KEY),
    });
  });

  app.get('/api/updates/status', (_req, res) => {
    const report = buildLiveCoveragePayload();
    res.json({
      lastChecked: new Date().toISOString(),
      validationValid: report.validation.valid,
      counts: report.counts,
      latestNewsCount: MCU_NEWS_UPDATES.length,
      researchGapsCount: report.researchGaps.length,
    });
  });

  // Legal streaming provider lookup via TMDB when TMDB_API_KEY is configured
  app.get('/api/streaming', async (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`streaming:${ip}`, 40, 60_000)) {
      return res.status(429).json({ error: 'Rate limit exceeded. Try again shortly.' });
    }

    const title = typeof req.query.title === 'string' ? req.query.title.trim().slice(0, 120) : '';
    const mediaType = req.query.type === 'series' ? 'tv' : 'movie';
    const rawRegion =
      typeof req.query.region === 'string' ? req.query.region.trim().toUpperCase() : 'US';
    const region = /^[A-Z]{2}$/.test(rawRegion) ? rawRegion : 'US';

    if (!title) {
      return res.status(400).json({ error: 'A production title query parameter is required.' });
    }

    const tmdbKey = process.env.TMDB_API_KEY?.trim();
    if (!tmdbKey) {
      return res.json({
        configured: false,
        available: false,
        title,
        region,
        providers: null,
        reason:
          'TMDB_API_KEY is not configured on the server. Streaming availability requires a real TMDB Watch Providers API key and is never fabricated.',
      });
    }

    const cacheKey = `${mediaType}:${region}:${title.toLowerCase()}`;
    const cached = streamingCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return res.json(cached.payload);
    }

    try {
      const searchUrl = new URL(`https://api.themoviedb.org/3/search/${mediaType}`);
      searchUrl.searchParams.set('api_key', tmdbKey);
      searchUrl.searchParams.set('query', title);

      const searchRes = await fetch(searchUrl.toString());
      if (!searchRes.ok) {
        return res.status(502).json({
          configured: true,
          available: false,
          region,
          error: `TMDB search failed with HTTP ${searchRes.status}`,
        });
      }
      const searchJson = (await searchRes.json()) as {
        results?: Array<{ id: number; title?: string; name?: string }>;
      };
      const firstMatch = searchJson.results?.[0];
      if (!firstMatch) {
        return res.json({
          configured: true,
          available: false,
          title,
          region,
          providers: null,
          reason: 'No matching TMDB catalog ID found.',
        });
      }

      const providersUrl = new URL(
        `https://api.themoviedb.org/3/${mediaType}/${firstMatch.id}/watch/providers`
      );
      providersUrl.searchParams.set('api_key', tmdbKey);
      const provRes = await fetch(providersUrl.toString());
      if (!provRes.ok) {
        return res.status(502).json({
          configured: true,
          available: false,
          region,
          error: `TMDB providers lookup failed with HTTP ${provRes.status}`,
        });
      }
      const provJson = (await provRes.json()) as {
        results?: Record<
          string,
          {
            link?: string;
            flatrate?: Array<{ provider_name: string }>;
            rent?: Array<{ provider_name: string }>;
            buy?: Array<{ provider_name: string }>;
          }
        >;
      };
      const regional = provJson.results?.[region] ?? null;
      const payload = {
        configured: true,
        available: Boolean(regional),
        title: firstMatch.title || firstMatch.name || title,
        tmdbId: firstMatch.id,
        region,
        attribution: 'Watch provider availability powered by TMDB / JustWatch.',
        providers: regional
          ? {
              link: regional.link || null,
              stream: (regional.flatrate ?? []).map((p) => p.provider_name),
              rent: (regional.rent ?? []).map((p) => p.provider_name),
              buy: (regional.buy ?? []).map((p) => p.provider_name),
            }
          : null,
      };
      streamingCache.set(cacheKey, { expiresAt: Date.now() + 60 * 60 * 1000, payload });
      return res.json(payload);
    } catch {
      return res.status(502).json({
        configured: true,
        available: false,
        region,
        error: 'Unable to reach TMDB Watch Providers service.',
      });
    }
  });

  // Calibrated query classification & continuity scoring via Gemini Decision 2
  app.post('/api/nexus/decide', async (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`ai-decide:${ip}`, 25, 60_000)) {
      return res.status(429).json({ error: 'Rate limit exceeded. Please wait a minute.' });
    }

    try {
      const { query, contextSummary } = req.body as {
        query?: string;
        contextSummary?: string;
      };

      if (!query || typeof query !== 'string' || !query.trim() || query.length > 600) {
        return res
          .status(400)
          .json({ error: 'A non-empty query string (max 600 chars) is required.' });
      }

      const cacheKey = `decide:${query.trim().toLowerCase()}`;
      const cached = aiCache.get(cacheKey);
      if (cached && cached.expiresAt > Date.now()) {
        return res.json(cached.payload);
      }

      const decisionsAi = createDecisionsAiClient();
      const inputBlocks = [
        { type: 'text' as const, text: `User Query: ${query.trim()}\n` },
        ...(typeof contextSummary === 'string' && contextSummary.trim()
          ? [
              {
                type: 'text' as const,
                text: `Encyclopedia Context: ${contextSummary.slice(0, 1500)}`,
              },
            ]
          : []),
      ];

      const decision = await decisionsAi.decisions.create({
        model: 'gemini-decision-2',
        input: inputBlocks,
        questions: {
          needs_deep_thinking: {
            type: 'noul',
            instructions:
              'Does this Marvel Cinematic Universe query require deep multi-film synthesis, timeline reconciliation, or multiverse causal reasoning?',
            criteria: {
              true_description:
                'Complex timeline comparisons, multi-movie causal chains, multiverse branching rules, watch-plan optimization, or character connection tracing.',
              false_description:
                'Simple single-fact lookup such as a release year, actor name, or basic definition.',
            },
          },
          contains_spoiler_risk: {
            type: 'noul',
            instructions:
              'Does answering this query accurately require revealing major plot twists, character deaths, or post-credit scene reveals?',
            criteria: {
              true_description:
                'Asks about endings, deaths, twists, post-credit scenes, or major plot spoilers.',
              false_description:
                'General premise, cast, release info, watch order, or spoiler-safe background.',
            },
          },
          primary_domain: {
            type: 'choice',
            instructions: 'Which MCU NEXUS encyclopedia domain best matches this query?',
            criteria: {
              artifact: 'Infinity Stones, weapons, armor, relics, or technology.',
              character: 'Heroes, villains, variants, relationships, or powers.',
              multiverse: 'Universes, TVA, Sacred Timeline, incursions, or dimensions.',
              production: 'Specific movies, series, episodes, cast, or post-credit scenes.',
              timeline: 'Chronological order, historical eras, Blip, or cause-and-effect.',
              watch_order: 'Viewing guides, marathon planning, or what to watch before a film.',
              other: 'General MCU trivia or anything outside the categories above.',
            },
          },
          canon_rigor_tier: {
            type: 'score',
            instructions:
              'How strictly does this topic belong to verified official MCU Sacred Timeline / Marvel Studios canon?',
            criteria: [
              'Speculation, rumors, or unconfirmed fan theories',
              'Legacy non-MCU Marvel films or cancelled projects',
              'Adjacent Marvel Television or multiverse-connected variants',
              'Verified official Marvel Studios MCU canon',
            ],
          },
        },
      });

      const payload = {
        model: 'gemini-decision-2',
        answers: decision.answers ?? {},
      };
      aiCache.set(cacheKey, { expiresAt: Date.now() + 10 * 60_000, payload });
      return res.json(payload);
    } catch (err) {
      return handleGeminiError(res, err);
    }
  });

  // NEXUS AI Assistant endpoint using Interactions API + High Thinking Mode (gemini-4-carbon)
  app.post('/api/nexus/ask', async (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`ai-ask:${ip}`, 20, 60_000)) {
      return res.status(429).json({ error: 'Rate limit exceeded. Please wait a minute.' });
    }

    try {
      const {
        question,
        spoilerMode = 'spoiler-free',
        useDeepThinking = true,
        groundingContext = '',
        watchedTitlesSummary = '',
        previousInteractionId,
      } = req.body as {
        question?: string;
        spoilerMode?: 'spoiler-free' | 'watched-only' | 'all-spoilers' | 'full-spoilers';
        useDeepThinking?: boolean;
        groundingContext?: string;
        watchedTitlesSummary?: string;
        previousInteractionId?: string;
      };

      if (!question || typeof question !== 'string' || !question.trim() || question.length > 1500) {
        return res
          .status(400)
          .json({ error: 'A question between 1 and 1500 characters is required.' });
      }

      const effectiveSpoilerPolicy =
        spoilerMode === 'all-spoilers' || spoilerMode === 'full-spoilers'
          ? 'FULL ARCHIVE MODE. You may discuss plot twists, character fates, and post-credit scenes clearly with chronological accuracy.'
          : spoilerMode === 'watched-only'
            ? `WATCHED-ONLY SPOILER MODE. Reveal plot twists only for productions already seen by the user (${
                typeof watchedTitlesSummary === 'string' && watchedTitlesSummary.trim()
                  ? watchedTitlesSummary.slice(0, 600)
                  : 'early Phase 1'
              }). Mask twists and endings for all unwatched or upcoming titles.`
            : 'STRICT SPOILER-FREE MODE. Do not reveal character deaths, surprise cameos, late-act twists, or post-credit scene reveals unless explicitly general premise.';

      const ai = createStandardAiClient();
      const selectedModel = useDeepThinking ? 'gemini-4-carbon' : 'gemini-4-hydrogen';

      const systemInstruction = [
        'You are NEXUS AI, the authoritative Marvel Cinematic Universe historian and archivist for the MCU NEXUS encyclopedia.',
        `Spoiler Policy: ${effectiveSpoilerPolicy}`,
        'Strict Factual Grounding Rules:',
        '1. Ground every answer in verified Marvel Studios releases, official MCU timeline continuity, and the provided MCU NEXUS database context.',
        '2. NEVER fabricate release dates, cast members, plot points, or unconfirmed future projects. Clearly separate Confirmed Official Canon from Reasonable Interpretation and Fan Speculation.',
        '3. Format cleanly with concise headings, bullet points, chronological years when relevant, and a short "Verified Sources & Related Entries" closing section citing MCU NEXUS dossier names.',
        typeof groundingContext === 'string' && groundingContext.trim()
          ? `\nVerified MCU NEXUS Context:\n${groundingContext.slice(0, 4000)}`
          : '',
      ]
        .filter(Boolean)
        .join('\n');

      const highThinkingLevel = String(ThinkingLevel.HIGH).toLowerCase() as 'high';

      const interaction = await ai.interactions.create({
        model: selectedModel,
        input: question.trim(),
        system_instruction: systemInstruction,
        ...(typeof previousInteractionId === 'string' && previousInteractionId.trim()
          ? { previous_interaction_id: previousInteractionId.trim() }
          : {}),
        ...(useDeepThinking
          ? {
              generation_config: {
                thinking_level: highThinkingLevel,
              },
            }
          : {}),
      });

      const { answerText, thoughtSummary } = extractInteractionText(interaction);

      return res.json({
        interactionId: interaction.id,
        model: selectedModel,
        thinkingLevel: useDeepThinking ? ThinkingLevel.HIGH : 'default',
        answer: answerText,
        thoughtSummary,
      });
    } catch (err) {
      return handleGeminiError(res, err);
    }
  });

  // Spoiler-Safe Pre-Movie Recap Generator endpoint
  app.post('/api/nexus/recap', async (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`ai-recap:${ip}`, 15, 60_000)) {
      return res.status(429).json({ error: 'Rate limit exceeded. Please wait a minute.' });
    }

    try {
      const {
        targetTitle,
        recapLength = 'standard',
        detailLevel = 'balanced',
        spoilerMode = 'spoiler-free',
        watchedTitles = [],
        groundingContext = '',
      } = req.body as {
        targetTitle?: string;
        recapLength?: 'short' | 'standard' | 'deep';
        detailLevel?: 'essentials' | 'balanced' | 'lore-heavy';
        spoilerMode?: 'spoiler-free' | 'watched-only' | 'all-spoilers';
        watchedTitles?: string[];
        groundingContext?: string;
      };

      if (!targetTitle || typeof targetTitle !== 'string' || !targetTitle.trim() || targetTitle.length > 120) {
        return res.status(400).json({ error: 'A valid targetTitle is required.' });
      }

      const safeWatched = Array.isArray(watchedTitles)
        ? watchedTitles.filter((t): t is string => typeof t === 'string').slice(0, 60)
        : [];
      const cacheKey = `recap:${targetTitle.toLowerCase()}:${recapLength}:${detailLevel}:${spoilerMode}:${safeWatched.join(',')}`;
      const cached = aiCache.get(cacheKey);
      if (cached && cached.expiresAt > Date.now()) {
        return res.json(cached.payload);
      }

      const ai = createStandardAiClient();
      const useDeep = recapLength === 'deep' || detailLevel === 'lore-heavy';
      const selectedModel = useDeep ? 'gemini-4-carbon' : 'gemini-4-hydrogen';

      const prompt = [
        `Generate a ${recapLength} (${detailLevel}) pre-viewing MCU briefing preparing the viewer for "${targetTitle.trim()}".`,
        `CRITICAL SPOILER GUARD: NEVER reveal plot spoilers, surprises, deaths, or post-credit twists FROM "${targetTitle.trim()}" itself or any sequel released after it.`,
        spoilerMode === 'watched-only' && safeWatched.length > 0
          ? `The viewer has watched: ${safeWatched.join(', ')}. Recap relevant setup strictly from watched/prior canon without spoiling unwatched future titles.`
          : spoilerMode === 'spoiler-free'
            ? 'Keep prerequisite recaps spoiler-light, focusing on character status, world-building context, and thematic setup.'
            : 'Provide thorough prerequisite canon recap leading right up to the start of the target title without spoiling the target title itself.',
        'Structure the recap with:',
        '1. Quick Starting Point (where the MCU stands entering this title)',
        '2. Essential Character & Faction Catch-Up',
        '3. Key Artifacts / Multiverse Concepts Needed',
        '4. Prerequisite Watchlist Notes & Verified Sources',
      ].join('\n');

      const interaction = await ai.interactions.create({
        model: selectedModel,
        input: prompt,
        system_instruction: [
          'You are the MCU NEXUS Spoiler-Safe Briefing Archivist. Never invent canon facts or leak future plot points.',
          typeof groundingContext === 'string' && groundingContext.trim()
            ? `\nVerified Prerequisite Context:\n${groundingContext.slice(0, 4500)}`
            : '',
        ]
          .filter(Boolean)
          .join('\n'),
        ...(useDeep
          ? {
              generation_config: {
                thinking_level: String(ThinkingLevel.HIGH).toLowerCase() as 'high',
              },
            }
          : {}),
      });

      const { answerText, thoughtSummary } = extractInteractionText(interaction);
      const payload = {
        targetTitle: targetTitle.trim(),
        recapLength,
        detailLevel,
        model: selectedModel,
        recap: answerText,
        thoughtSummary,
      };
      aiCache.set(cacheKey, { expiresAt: Date.now() + 10 * 60_000, payload });
      return res.json(payload);
    } catch (err) {
      return handleGeminiError(res, err);
    }
  });

  // Admin status, first-run claim setup, login, audit & export
  app.get('/api/admin/status', async (_req, res) => {
    const envSet = Boolean(process.env.ADMIN_PASSCODE?.trim());
    const stored = await readStoredAdminCreds();
    res.json({
      configured: envSet || Boolean(stored),
      setupRequired: !envSet && !stored,
      envManaged: envSet,
    });
  });

  app.post('/api/admin/setup', async (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`admin-setup:${ip}`, 5, 15 * 60_000)) {
      return res.status(429).json({ error: 'Too many setup attempts. Try again later.' });
    }
    if (process.env.ADMIN_PASSCODE?.trim()) {
      return res.status(409).json({
        error: 'Admin passcode is already managed via server environment configuration.',
      });
    }
    const existing = await readStoredAdminCreds();
    if (existing) {
      return res.status(409).json({ error: 'Admin access has already been claimed on this server.' });
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    if (passcode.length < 8 || passcode.length > 128) {
      return res
        .status(400)
        .json({ error: 'Choose an admin passcode between 8 and 128 characters.' });
    }

    const hashed = hashPasscode(passcode);
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(
      ADMIN_CRED_FILE,
      JSON.stringify(
        {
          salt: hashed.salt,
          hash: hashed.hash,
          createdAt: new Date().toISOString(),
        } satisfies StoredAdminCredentials,
        null,
        2
      ),
      'utf8'
    );

    const session = issueAdminBearerToken();
    return res.json({ ok: true, ...session });
  });

  app.post('/api/admin/login', async (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`admin-login:${ip}`, 10, 15 * 60_000)) {
      return res.status(429).json({ error: 'Too many login attempts. Please wait 15 minutes.' });
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    if (!passcode) {
      return res.status(400).json({ error: 'Passcode is required.' });
    }

    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode) {
      if (!timingSafeMatchString(passcode, envPasscode)) {
        return res.status(401).json({ error: 'Invalid admin passcode.' });
      }
      return res.json({ ok: true, ...issueAdminBearerToken() });
    }

    const stored = await readStoredAdminCreds();
    if (!stored) {
      return res.status(412).json({
        error: 'Admin passcode is not configured yet. Complete first-run setup.',
      });
    }

    const attempt = hashPasscode(passcode, stored.salt);
    if (!timingSafeMatchString(attempt.hash, stored.hash)) {
      return res.status(401).json({ error: 'Invalid admin passcode.' });
    }

    return res.json({ ok: true, ...issueAdminBearerToken() });
  });

  app.get('/api/admin/audit', (req, res) => {
    if (!verifyAdminBearerToken(req)) {
      return res.status(401).json({ error: 'Valid admin Bearer session required.' });
    }
    const report = buildLiveCoveragePayload();
    return res.json(report);
  });

  app.get('/api/admin/export', (req, res) => {
    if (!verifyAdminBearerToken(req)) {
      return res.status(401).json({ error: 'Valid admin Bearer session required.' });
    }
    return res.json({
      exportedAt: new Date().toISOString(),
      coverage: buildLiveCoveragePayload(),
      productions: PRODUCTIONS,
      characters: CHARACTERS,
      events: TIMELINE_EVENTS,
      multiverseNodes: MULTIVERSE_NODES,
      artifacts: ARTIFACTS,
      locations: LOCATIONS_ORGS,
      upcoming: UPCOMING_PROJECTS,
      mysteries: MCU_MYSTERIES,
      comicsComparisons: COMICS_COMPARISONS,
      newsUpdates: MCU_NEWS_UPDATES,
    });
  });

  const httpServer = http.createServer(app);
  const disableHmr = process.env.DISABLE_HMR === 'true';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      plugins: disableHmr
        ? [
            {
              name: 'disable-vite-client-ws-when-hmr-off',
              enforce: 'post',
              transform(code: string, id: string) {
                const cleanId = id.split('?')[0];
                if (
                  cleanId.endsWith('/vite/dist/client/client.mjs') ||
                  cleanId.endsWith('\\vite\\dist\\client\\client.mjs')
                ) {
                  return code.replace(
                    /let wsTransport = createWebSocketModuleRunnerTransport\([\s\S]*?\}\);\s*return \{[\s\S]*?send\(data\) \{[\s\S]*?\}\s*\};/,
                    'return { async connect() {}, async disconnect() {}, send() {} };'
                  );
                }
              },
            },
          ]
        : [],
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`MCU NEXUS server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start MCU NEXUS server:', err);
  process.exit(1);
});
