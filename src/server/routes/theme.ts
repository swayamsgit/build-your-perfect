import { Hono } from 'hono';
import { redis, reddit, settings } from '@devvit/web/server';
import { DEFAULT, nearestPreset, sanitize } from '../../shared/theme';

export const theme = new Hono();

const MODELS = ['gemini-2.5-flash-lite', 'gemini-2.0-flash'];
const DAILY = 6;
const BLOCK = /(nazi|hitler|swastika|porn|nsfw|sex|nude|rape|kill yourself|slur|n[i1]gg|fag)/i;

const SYS = `You design a visual theme for a mobile auction game called Build Your Perfect. The player gives a short theme idea (a movie, a vibe, a place). Reply with ONE JSON object only.
Rules: dark moody background (bg must be a very dark hex), bright accent colors. Keep text short and playful, never offensive, no real people's full names, no slurs.
Fields: name (max 22 chars), bg, gold (main accent), red (second accent), blue (third accent), cream (light text), font (one of: anton, bangers, pixel, cinzel, marker), cta (max 22 chars, button text for entering the auction), tagline (max 40 chars), ref (name of the auctioneer, max 16 chars), rivals (array of exactly 4 short character names, max 16 chars each, fitting the theme), gavelBid (3 short auctioneer lines asking for a bid, use {p} for price), soldYou (3 lines when the player wins a lot), soldRival (3 lines when the rival wins a lot), rivalBid (3 taunts when the rival raises), rivalDrop (3 lines when the rival gives up), rivalWin (3 lines when the rival wins). Lines max 38 chars.`;

const hash = (s: string) => {
  let h = 5381;
  for (const c of s) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0;
  return h.toString(36);
};

const apiKey = async (): Promise<string | undefined> => {
  try { return (await settings.get<string>('GEMINI_KEY')) || undefined; } catch { return undefined; }
};

theme.get('/status', async (c) => c.json({ ai: !!(await apiKey()) }));

theme.post('/generate', async (c) => {
  const body = (await c.req.json().catch(() => ({}))) as { prompt?: unknown };
  const prompt = String(body.prompt ?? '').replace(/[^\p{L}\p{N} ,.'&!?-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
  if (prompt.length < 3) return c.json({ ok: false, message: 'Type a few words first.' });
  if (BLOCK.test(prompt)) return c.json({ ok: false, message: 'Pick something a bit friendlier.' });

  const ck = `theme:c:${hash(prompt.toLowerCase())}`;
  const cached = await redis.get(ck).catch(() => undefined);
  if (cached) return c.json({ ok: true, theme: JSON.parse(cached), source: 'cache' });

  const key = await apiKey();
  if (!key) return c.json({ ok: true, theme: nearestPreset(prompt), source: 'preset', message: 'Used the closest built-in look.' });

  const user = (await reddit.getCurrentUsername().catch(() => null)) ?? 'anon';
  const rk = `theme:r:${user}:${new Date().toISOString().slice(0, 10)}`;
  const n = await redis.incrBy(rk, 1);
  if (n === 1) await redis.expire(rk, 86400);
  if (n > DAILY) return c.json({ ok: true, theme: nearestPreset(prompt), source: 'preset', message: 'Out of AI themes for today. Used the closest built-in look.' });

  for (const model of MODELS) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYS }] },
          contents: [{ role: 'user', parts: [{ text: `Theme idea: ${prompt}` }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.9, maxOutputTokens: 1500 },
          safetySettings: ['HARM_CATEGORY_HARASSMENT', 'HARM_CATEGORY_HATE_SPEECH', 'HARM_CATEGORY_SEXUALLY_EXPLICIT', 'HARM_CATEGORY_DANGEROUS_CONTENT'].map((category) => ({ category, threshold: 'BLOCK_LOW_AND_ABOVE' })),
        }),
      });
      if (!r.ok) continue;
      const j = (await r.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
      const txt = j.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!txt) continue;
      const t = sanitize({ ...(JSON.parse(txt) as object), id: 'ai' }, DEFAULT);
      await redis.set(ck, JSON.stringify(t), { expiration: new Date(Date.now() + 7 * 86400 * 1000) });
      return c.json({ ok: true, theme: t, source: 'ai' });
    } catch { /* try next */ }
  }
  return c.json({ ok: true, theme: nearestPreset(prompt), source: 'preset', message: 'The designer is busy. Used the closest built-in look.' });
});
