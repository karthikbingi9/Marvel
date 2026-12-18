import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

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
    code: status === 429 ? 'RESOURCE_EXHAUSTED' : status === 403 ? 'PERMISSION_DENIED' : 'GEMINI_ERROR',
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'mcu-nexus-api',
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  // Calibrated query classification & continuity scoring via Gemini Decision 2
  app.post('/api/nexus/decide', async (req, res) => {
    try {
      const { query, contextSummary } = req.body as {
        query?: string;
        contextSummary?: string;
      };

      if (!query || typeof query !== 'string' || !query.trim()) {
        return res.status(400).json({ error: 'A non-empty query string is required.' });
      }

      const decisionsAi = createDecisionsAiClient();
      const inputBlocks = [
        { type: 'text' as const, text: `User Query: ${query.trim()}\n` },
        ...(contextSummary
          ? [{ type: 'text' as const, text: `Encyclopedia Context: ${contextSummary}` }]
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

      return res.json({
        model: 'gemini-decision-2',
        answers: decision.answers ?? {},
      });
    } catch (err) {
      return handleGeminiError(res, err);
    }
  });

  // NEXUS AI Assistant endpoint using Interactions API + High Thinking Mode (gemini-4-carbon)
  app.post('/api/nexus/ask', async (req, res) => {
    try {
      const {
        question,
        spoilerMode = 'spoiler-free',
        useDeepThinking = true,
        groundingContext = '',
        previousInteractionId,
      } = req.body as {
        question?: string;
        spoilerMode?: 'spoiler-free' | 'full-spoilers';
        useDeepThinking?: boolean;
        groundingContext?: string;
        previousInteractionId?: string;
      };

      if (!question || typeof question !== 'string' || !question.trim()) {
        return res.status(400).json({ error: 'A question is required.' });
      }

      const ai = createStandardAiClient();
      const selectedModel = useDeepThinking ? 'gemini-4-carbon' : 'gemini-4-hydrogen';

      const systemInstruction = [
        'You are NEXUS AI, the authoritative Marvel Cinematic Universe historian and archivist for the MCU NEXUS encyclopedia.',
        `Spoiler Policy: ${
          spoilerMode === 'spoiler-free'
            ? 'STRICT SPOILER-FREE MODE. Do not reveal character deaths, surprise cameos, late-act twists, or post-credit scene reveals unless explicitly general premise.'
            : 'FULL ARCHIVE MODE. You may discuss plot twists, character fates, and post-credit scenes clearly with chronological accuracy.'
        }`,
        'Strict Factual Grounding Rules:',
        '1. Ground every answer in verified Marvel Studios releases, official MCU timeline continuity, and the provided MCU NEXUS database context.',
        '2. NEVER fabricate release dates, cast members, plot points, or unconfirmed future projects. Clearly separate confirmed official canon from disputed continuity, multiverse variants, or rumors.',
        '3. Format cleanly with concise headings, bullet points, chronological years when relevant, and a short "Verified Sources & Related Entries" closing section.',
        groundingContext ? `\nVerified MCU NEXUS Context:\n${groundingContext}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      // Use ThinkingLevel.HIGH on gemini-4-carbon without setting maxOutputTokens / max_output_tokens
      const highThinkingLevel = String(ThinkingLevel.HIGH).toLowerCase() as 'high';

      const interaction = await ai.interactions.create({
        model: selectedModel,
        input: question.trim(),
        system_instruction: systemInstruction,
        ...(previousInteractionId ? { previous_interaction_id: previousInteractionId } : {}),
        ...(useDeepThinking
          ? {
              generation_config: {
                thinking_level: highThinkingLevel,
              },
            }
          : {}),
      });

      const thoughts: string[] = [];
      let answerText = '';

      for (const step of interaction.steps ?? []) {
        if (step.type === 'thought' && Array.isArray(step.summary)) {
          const t = step.summary
            .filter((c): c is { type: 'text'; text: string } => c.type === 'text' && typeof c.text === 'string')
            .map((c) => c.text)
            .join('');
          if (t) thoughts.push(t);
        } else if (step.type === 'model_output' && Array.isArray(step.content)) {
          const out = step.content
            .filter((c): c is { type: 'text'; text: string } => c.type === 'text' && typeof c.text === 'string')
            .map((c) => c.text)
            .join('');
          if (out) answerText += out;
        }
      }

      if (!answerText && interaction.output_text) {
        answerText = interaction.output_text;
      }

      return res.json({
        interactionId: interaction.id,
        model: selectedModel,
        thinkingLevel: useDeepThinking ? ThinkingLevel.HIGH : 'default',
        answer: answerText,
        thoughtSummary: thoughts.join('\n\n'),
      });
    } catch (err) {
      return handleGeminiError(res, err);
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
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

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MCU NEXUS server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start MCU NEXUS server:', err);
  process.exit(1);
});
