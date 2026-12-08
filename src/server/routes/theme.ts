import { Hono } from 'hono';
import { redis, reddit, settings } from '@devvit/web/server';
import { DEFAULT, nearestPreset, sanitize } from '../../shared/theme';

export const theme = new Hono();

const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.5-flash'];
const DAILY = 10;
const BLOCK = /(nazi|hitler|swastika|porn|nsfw|sex|nude|rape|kill yourself|slur|n[i1]gg|fag)/i;

const SYS = `You design a visual theme for a mobile auction game called Build Your Perfect. The player gives a short theme idea (a movie, a vibe, a place). Reply with ONE JSON object only.
Rules: NEVER use real franchise, movie, game, cartoon or celebrity character names or trademarks anywhere (no Joker, Batman, Plankton, Mario and so on). Invent original characters and an original title that are only inspired by the vibe of the idea. Dark moody background (bg must be a very dark hex), bright accent colors. Keep text short and playful, never offensive, no real people's full names, no slurs.
Fields: name (max 22 chars), bg, gold (main accent), red (second accent), blue (third accent), cream (light text), font (one of: anton, bangers, pixel, cinzel, marker), cta (max 22 chars, button text for entering the auction), tagline (max 40 chars), ref (name of the auctioneer, max 16 chars), rivals (array of exactly 4 short character names, max 16 chars each, fitting the theme), gavelBid (3 short auctioneer lines asking for a bid, use {p} for price), soldYou (3 lines when the player wins a lot), soldRival (3 lines when the rival wins a lot), rivalBid (3 taunts when the rival raises), rivalDrop (3 lines when the rival gives up), rivalWin (3 lines when the rival wins), looks (array of exactly 5 outfits: the player first, then the 4 rivals in the same order as rivals; each {hat, face, body, cl, hr, sk}: hat one of none,cowl,pirate,crown,helmet,wizard,cowboy,chef,tophat,hood,viking,headband,bunny,robot,beret,cap; face one of none,mask,eyepatch,shades,beard,moustache,monocle,goggles,scar,fangs; body one of none,cape,armor,tux,scarf,vest,collar,robe; cl = clothing hex colour, hr = hair hex colour, sk = skin hex colour, realistic or fantasy such as green or grey). Pick outfits that visually fit the theme: a dark vigilante idea gets cowl plus cape in dark colours, pirates get pirate hat plus eyepatch or beard, space or tech gets robot or helmet plus goggles, royalty gets crown plus cape or robe. Give each of the five a different silhouette. Lines max 38 chars.`;

const hash = (s: string) => {
  let h = 5381;
  for (const c of s) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0;
  return h.toString(36);
};


const BANNED = /\b(batman|robin|joker|riddler|penguin|catwoman|bane|alfred|gotham|superman|spider-?man|mario|luigi|bowser|pikachu|spongebob|patrick|squidward|plankton|krabs|sandy|mickey|minnie|donald|goofy|elsa|anna|barbie|ken|harry|potter|hermione|voldemort|dumbledore|darth|vader|yoda|luke|skywalker|jedi|sith|thanos|hulk|thor|loki|iron ?man|shrek|simpsons?|homer|bart|naruto|goku|sonic|zelda|link|ganon|pokemon|disney|marvel|dc|jack sparrow|mortal kombat|minecraft|creeper|steve|fortnite|batcave|bat-cave|bikini bottom|bat|dark knight|gordon|bruce wayne|wayne|mr\.? krabs|gary|bubble bass|larry)\b/i;
const FILL_NAMES = ['Mr Vex', 'Dame Ember', 'Old Crow', 'Lady Static', 'Big Moth', 'Captain Dusk'];
const GENERIC = ['Do I hear {p}?', 'Going once at {p}!', 'Who will top {p}?'];
const clean = (t: import('../../shared/theme').Theme, prompt: string): import('../../shared/theme').Theme => {
  const words = prompt.toLowerCase().split(/\s+/).filter((w) => w.length >= 4 && !/^(themed|theme|style|with|from|that|this|game|ui)$/.test(w));
  const bad = (x: string) => BANNED.test(x) || words.some((w) => x.toLowerCase().includes(w));
  const nm = (x: string, i: number) => (bad(x) ? FILL_NAMES[i % FILL_NAMES.length]! : x);
  const ln = (a: string[]) => { const o = a.map((x) => (bad(x) ? '' : x)).filter(Boolean); return o.length ? o : GENERIC; };
  return {
    ...t,
    name: bad(t.name) ? 'Custom Night' : t.name,
    tagline: bad(t.tagline) ? 'Your look. Your rules.' : t.tagline,
    cta: bad(t.cta) ? 'Enter the ring' : t.cta,
    ref: nm(t.ref, 4),
    rivals: t.rivals.map((x, i) => nm(x, i)) as typeof t.rivals,
    gavelBid: ln(t.gavelBid), soldYou: ln(t.soldYou), soldRival: ln(t.soldRival),
    rivalBid: ln(t.rivalBid), rivalDrop: ln(t.rivalDrop), rivalWin: ln(t.rivalWin),
  };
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

  const ck = `theme:c2:${hash(prompt.toLowerCase())}`;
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
        signal: AbortSignal.timeout(12000),
        headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYS }] },
          contents: [{ role: 'user', parts: [{ text: `Theme idea: ${prompt}` }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.9, maxOutputTokens: 6000 },
          safetySettings: ['HARM_CATEGORY_HARASSMENT', 'HARM_CATEGORY_HATE_SPEECH', 'HARM_CATEGORY_SEXUALLY_EXPLICIT', 'HARM_CATEGORY_DANGEROUS_CONTENT'].map((category) => ({ category, threshold: 'BLOCK_LOW_AND_ABOVE' })),
        }),
      });
      if (!r.ok) continue;
      const j = (await r.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
      const txt = j.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!txt) continue;
      const t = clean(sanitize({ ...(JSON.parse(txt) as object), id: 'ai' }, DEFAULT), prompt);
      await redis.set(ck, JSON.stringify(t), { expiration: new Date(Date.now() + 7 * 86400 * 1000) });
      return c.json({ ok: true, theme: t, source: 'ai' });
    } catch { /* try next */ }
  }
  await redis.incrBy(rk, -1).catch(() => undefined);
  return c.json({ ok: true, theme: nearestPreset(prompt), source: 'preset', message: 'The designer is busy. Used the closest built-in look.' });
});
