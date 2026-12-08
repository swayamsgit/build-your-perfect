import { Hono } from 'hono';
import { context, redis, reddit } from '@devvit/web/server';
import { MODES } from '../../shared/modes';
import {
  BOTS,
  BUDGET,
  MAX_PICKS,
  ROUNDS,
  dailyModeFor,
  hashStr,
  makeSetup,
  todayKey,
} from '../../shared/engine';
import type {
  CommentRequest,
  CommentResponse,
  InitResponse,
  Rival,
  RunSummary,
  SubmitRequest,
  SubmitResponse,
} from '../../shared/api';

export const api = new Hono();

const runKey = (date: string, user: string) => `run:${date}:${user}`;
const lbKey = (date: string) => `lb:${date}`;
const recentKey = (date: string) => `recent:${date}`;
const streakKey = (user: string) => `streak:${user}`;

const prevDay = (date: string): string => {
  const d = new Date(date + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
};

const getTop = async (date: string) => {
  const rows = await redis.zRange(lbKey(date), 0, 4, { by: 'rank', reverse: true });
  return rows.map((r) => ({ name: r.member, score: r.score }));
};

const pickRival = async (date: string, user: string): Promise<Rival> => {
  try {
    const recent = await redis.zRange(recentKey(date), 0, 14, { by: 'rank', reverse: true });
    for (const r of recent) {
      if (r.member === user) continue;
      const raw = await redis.get(runKey(date, r.member));
      if (!raw) continue;
      const run = JSON.parse(raw) as { limits: number[]; score: number };
      return { kind: 'ghost', name: `u/${r.member}`, emoji: '👤', limits: run.limits, score: run.score };
    }
  } catch (e) {
    console.error('rival lookup failed', e);
  }
  const bot = BOTS[hashStr('rival:' + date) % BOTS.length] ?? BOTS[0]!;
  return { kind: 'bot', name: bot.name, emoji: bot.emoji, botId: bot.id };
};

api.get('/init', async (c) => {
  const date = todayKey();
  const mode = dailyModeFor(date);
  const user = (await reddit.getCurrentUsername()) ?? 'anonymous';
  const [rawRun, rival, top, players, rankRaw, streakRaw] = await Promise.all([
    redis.get(runKey(date, user)),
    pickRival(date, user),
    getTop(date),
    redis.zCard(lbKey(date)),
    redis.zRank(lbKey(date), user),
    redis.get(streakKey(user)),
  ]);
  let played: RunSummary | null = null;
  if (rawRun) {
    const r = JSON.parse(rawRun) as RunSummary;
    played = r;
  }
  let streak = 0;
  if (streakRaw) {
    const s = JSON.parse(streakRaw) as { last: string; n: number };
    streak = s.last === date || s.last === prevDay(date) ? s.n : 0;
  }
  const rank = rankRaw === undefined ? null : players - rankRaw;
  const res: InitResponse = {
    username: user,
    date,
    modeId: mode.id,
    seed: hashStr('seed:' + date + mode.id),
    rival,
    played,
    streak,
    players,
    rank,
    top,
  };
  return c.json(res);
});

api.post('/submit', async (c) => {
  const date = todayKey();
  const mode = dailyModeFor(date);
  const user = (await reddit.getCurrentUsername()) ?? 'anonymous';
  const body = await c.req.json<SubmitRequest>();
  const bad = (message: string) => c.json<SubmitResponse>({ ok: false, streak: 0, players: 0, rank: 0, score: 0, top: [], message }, 400);

  if (await redis.get(runKey(date, user))) return bad('already played today');
  const setup = makeSetup(mode, hashStr('seed:' + date + mode.id), true, date);
  if (!Array.isArray(body.picks) || body.picks.length > MAX_PICKS) return bad('too many picks');
  let spent = 0;
  let score = 0;
  const seen = new Set<number>();
  for (const p of body.picks) {
    const item = setup.items[p.round];
    if (!item || item.id !== p.id || seen.has(p.round)) return bad('invalid pick');
    if (!Number.isInteger(p.paid) || p.paid < 1) return bad('invalid price');
    seen.add(p.round);
    spent += p.paid;
    score += item.score;
  }
  if (spent > BUDGET) return bad('over budget');
  const limits = (Array.isArray(body.limits) ? body.limits : [])
    .slice(0, ROUNDS)
    .map((n) => (Number.isFinite(n) ? Math.max(0, Math.min(BUDGET, Math.floor(n))) : 0));
  while (limits.length < ROUNDS) limits.push(0);

  const rivalScore = Math.max(0, Math.min(600, Math.floor(Number(body.rivalScore) || 0)));
  const summary: RunSummary & { limits: number[] } = {
    score,
    spent,
    picks: body.picks,
    rivalName: String(body.rivalName ?? '').slice(0, 40),
    rivalScore,
    won: score > rivalScore,
    limits,
  };
  await redis.set(runKey(date, user), JSON.stringify(summary), { expiration: new Date(Date.now() + 3 * 86400000) });
  await redis.zAdd(lbKey(date), { member: user, score });
  await redis.zAdd(recentKey(date), { member: user, score: Date.now() });

  const streakRaw = await redis.get(streakKey(user));
  let n = 1;
  if (streakRaw) {
    const s = JSON.parse(streakRaw) as { last: string; n: number };
    if (s.last === prevDay(date)) n = s.n + 1;
    else if (s.last === date) n = s.n;
  }
  await redis.set(streakKey(user), JSON.stringify({ last: date, n }));

  const [players, rankRaw, top] = await Promise.all([
    redis.zCard(lbKey(date)),
    redis.zRank(lbKey(date), user),
    getTop(date),
  ]);
  const rank = players - (rankRaw ?? 0);
  return c.json<SubmitResponse>({ ok: true, streak: n, players, rank, score, top });
});

api.post('/comment', async (c) => {
  const { postId } = context;
  const body = await c.req.json<CommentRequest>();
  if (!postId) return c.json<CommentResponse>({ ok: false, message: 'no post' }, 400);
  const text = String(body.text ?? '').slice(0, 900);
  if (!text) return c.json<CommentResponse>({ ok: false, message: 'empty' }, 400);
  try {
    await reddit.submitComment({ id: postId, text, runAs: 'USER' });
    return c.json<CommentResponse>({ ok: true });
  } catch (e) {
    console.error('comment failed', e);
    return c.json<CommentResponse>({ ok: false, message: 'could not post' }, 200);
  }
});

export const modeCount = MODES.length;
