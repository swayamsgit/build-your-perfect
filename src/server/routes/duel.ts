import { Hono } from 'hono';
import { redis, reddit } from '@devvit/web/server';
import { MODES } from '../../shared/modes';
import { dailyModeFor, todayKey } from '../../shared/engine';
import { doBid, doFold, doQuit, newMatch, normalize, startMatch, viewOf, type Match } from '../../shared/duel';

export const duel = new Hono();

const key = (code: string) => `duel:${code}`;
const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ';
const mkCode = () => Array.from({ length: 4 }, () => ALPHA[Math.floor(Math.random() * ALPHA.length)]).join('');
const TTL = () => new Date(Date.now() + 2 * 3600 * 1000);

const load = async (code: string): Promise<Match | null> => {
  const raw = await redis.get(key(code.toUpperCase()));
  return raw ? (JSON.parse(raw) as Match) : null;
};
const save = async (m: Match) => {
  await redis.set(key(m.code), JSON.stringify(m), { expiration: TTL() });
};

const who = async (cid: unknown): Promise<{ cid: string; name: string }> => {
  const name = (await reddit.getCurrentUsername().catch(() => null)) ?? 'guest';
  return { cid: String(cid ?? '').slice(0, 40) || 'anon', name: name === 'guest' ? 'Guest' + Math.floor(Math.random() * 90 + 10) : 'u/' + name };
};

const seatOf = (m: Match, cid: string): 0 | 1 | null => (m.p[0]?.cid === cid ? 0 : m.p[1]?.cid === cid ? 1 : null);

const respond = async (m: Match, cid: string, c: { json: (o: unknown, s?: number) => Response }) => {
  const now = Date.now();
  const me = seatOf(m, cid);
  if (me === null) return c.json({ ok: false, message: 'not in this match' }, 403);
  let dirty = false;
  const seat = m.p[me]!;
  if (now - seat.seen > 2500) { seat.seen = now; dirty = true; }
  if (normalize(m, now)) dirty = true;
  if (dirty) await save(m);
  return c.json({ ok: true, view: viewOf(m, me, now), now });
};

const pickMode = (modeId: unknown): string => {
  const id = String(modeId ?? '');
  if (MODES.some((x) => x.id === id)) return id;
  return dailyModeFor(todayKey()).id;
};

duel.post('/create', async (c) => {
  const b = await c.req.json<{ cid: string; modeId?: string }>();
  const me = await who(b.cid);
  let m: Match | null = null;
  for (let k = 0; k < 6; k++) {
    const code = mkCode();
    if (!(await load(code))) {
      m = newMatch(code, pickMode(b.modeId), 'friend', me, Date.now());
      break;
    }
  }
  if (!m) return c.json({ ok: false, message: 'try again' }, 500);
  await save(m);
  return respond(m, me.cid, c);
});

duel.post('/join', async (c) => {
  const b = await c.req.json<{ cid: string; code: string }>();
  const me = await who(b.cid);
  const m = await load(String(b.code ?? '').trim());
  if (!m) return c.json({ ok: false, message: 'No room with that code. Check it and try again.' }, 200);
  if (seatOf(m, me.cid) !== null) return respond(m, me.cid, c);
  if (m.p[1]) return c.json({ ok: false, message: 'That room is already full.' }, 200);
  m.p[1] = { ...me, seen: Date.now() };
  startMatch(m, Date.now());
  await save(m);
  return respond(m, me.cid, c);
});

duel.post('/queue', async (c) => {
  const b = await c.req.json<{ cid: string }>();
  const me = await who(b.cid);
  const waiting = await redis.get('duel:queue');
  if (waiting) {
    const w = await load(waiting);
    const fresh = w && w.status === 'waiting' && !w.p[1] && Date.now() - (w.p[0]?.seen ?? 0) < 8000 && w.p[0]?.cid !== me.cid;
    if (fresh && w) {
      await redis.del('duel:queue');
      w.p[1] = { ...me, seen: Date.now() };
      startMatch(w, Date.now());
      await save(w);
      return respond(w, me.cid, c);
    }
    if (w && w.p[0]?.cid === me.cid && w.status === 'waiting') return respond(w, me.cid, c);
  }
  const code = mkCode();
  const m = newMatch(code, dailyModeFor(todayKey()).id, 'random', me, Date.now());
  m.modeId = (MODES[Math.floor(Math.random() * MODES.length)] ?? MODES[0]!).id;
  await save(m);
  await redis.set('duel:queue', code, { expiration: new Date(Date.now() + 60000) });
  return respond(m, me.cid, c);
});

duel.get('/state', async (c) => {
  const code = c.req.query('code') ?? '';
  const cid = c.req.query('cid') ?? '';
  const m = await load(code);
  if (!m) return c.json({ ok: false, message: 'gone' }, 200);
  return respond(m, cid, c);
});

duel.post('/act', async (c) => {
  const b = await c.req.json<{ cid: string; code: string; t: 'bid' | 'fold'; amt?: number }>();
  const m = await load(String(b.code ?? ''));
  if (!m) return c.json({ ok: false, message: 'gone' }, 200);
  const me = seatOf(m, String(b.cid ?? ''));
  if (me === null) return c.json({ ok: false, message: 'not in this match' }, 403);
  const now = Date.now();
  normalize(m, now);
  if (b.t === 'bid') doBid(m, me, Number(b.amt), now);
  else if (b.t === 'fold') doFold(m, me, now);
  m.p[me]!.seen = now;
  await save(m);
  return respond(m, String(b.cid), c);
});

duel.post('/cancel', async (c) => {
  const b = await c.req.json<{ cid: string; code: string }>();
  const m = await load(String(b.code ?? ''));
  if (m && m.status === 'waiting' && m.p[0]?.cid === b.cid) {
    await redis.del(key(m.code));
    const q = await redis.get('duel:queue');
    if (q === m.code) await redis.del('duel:queue');
  }
  return c.json({ ok: true });
});

duel.post('/leave', async (c) => {
  const b = await c.req.json<{ cid: string; code: string }>();
  const m = await load(String(b.code ?? ''));
  if (m) {
    const me = seatOf(m, String(b.cid ?? ''));
    if (me !== null && m.status === 'live') { doQuit(m, me); await save(m); }
    else if (me !== null && m.status === 'waiting' && me === 0) { await redis.del(key(m.code)); }
  }
  return c.json({ ok: true });
});
