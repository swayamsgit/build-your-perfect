import { MODES, type Mode } from './modes';
import { BUDGET, MAX_PICKS, ROUNDS, makeSetup, rng, type Setup } from './engine';

export const TURN_MS = 20000;
export const SOLD_MS = 3300;
export const START_MS = 3500;
export const IDLE_MS = 40000;

export type DSeat = { cid: string; name: string; seen: number };
export type DPick = { round: number; paid: number };
export type Match = {
  code: string;
  modeId: string;
  seed: number;
  kind: 'friend' | 'random';
  created: number;
  status: 'waiting' | 'live' | 'done';
  p: (DSeat | null)[];
  picks: DPick[][];
  round: number;
  phase: 'bidding' | 'sold';
  price: number;
  holder: 0 | 1 | null;
  turn: 0 | 1;
  opener: 0 | 1;
  passes: number;
  lastRaise: number;
  last: [number, number];
  outcome: { who: 0 | 1 | null; price: number } | null;
  deadline: number;
  soldAt: number;
  quit?: 0 | 1;
  v: number;
};

export const modeById = (id: string): Mode => MODES.find((m) => m.id === id) ?? (MODES[0] as Mode);
export const setupOf = (m: Match): Setup => makeSetup(modeById(m.modeId), m.seed, false, '');

export const spent = (m: Match, i: 0 | 1): number => m.picks[i]!.reduce((a, p) => a + p.paid, 0);
export const capOf = (m: Match, i: 0 | 1): number => (m.picks[i]!.length >= MAX_PICKS ? 0 : BUDGET - spent(m, i));

export const newMatch = (code: string, modeId: string, kind: 'friend' | 'random', host: { cid: string; name: string }, now: number): Match => ({
  code,
  modeId,
  seed: (Math.random() * 1e9) >>> 0,
  kind,
  created: now,
  status: 'waiting',
  p: [{ ...host, seen: now }, null],
  picks: [[], []],
  round: 0,
  phase: 'bidding',
  price: 0,
  holder: null,
  turn: 0,
  opener: 0,
  passes: 0,
  lastRaise: 0,
  last: [0, 0],
  outcome: null,
  deadline: 0,
  soldAt: 0,
  v: 0,
});

const other = (i: 0 | 1): 0 | 1 => (i === 0 ? 1 : 0);

const sell = (m: Match, who: 0 | 1 | null, price: number, now: number): void => {
  if (who !== null) m.picks[who]!.push({ round: m.round, paid: price });
  m.outcome = { who, price };
  m.phase = 'sold';
  m.soldAt = now;
  m.deadline = 0;
  m.v++;
};

export const beginRound = (m: Match, round: number, at: number): void => {
  m.round = round;
  m.phase = 'bidding';
  m.price = 0;
  m.holder = null;
  m.passes = 0;
  m.lastRaise = 0;
  m.last = [0, 0];
  m.outcome = null;
  const r = rng(m.seed * 5 + round * 3 + 11)();
  let op: 0 | 1 = r < 0.5 ? 0 : 1;
  const c0 = capOf(m, 0);
  const c1 = capOf(m, 1);
  if (c0 < 1 && c1 >= 1) op = 1;
  if (c1 < 1 && c0 >= 1) op = 0;
  m.opener = op;
  m.turn = op;
  m.deadline = at + TURN_MS;
  m.v++;
  if (c0 < 1 && c1 < 1) sell(m, null, 0, at);
};

export const startMatch = (m: Match, now: number): void => {
  m.status = 'live';
  beginRound(m, 0, now + START_MS);
};

export const doBid = (m: Match, i: 0 | 1, amt: number, now: number): boolean => {
  if (m.status !== 'live' || m.phase !== 'bidding' || m.turn !== i || now < m.deadline - TURN_MS) return false;
  const a = Math.floor(amt);
  if (!Number.isFinite(a) || a <= m.price || a > capOf(m, i)) return false;
  m.lastRaise = a - m.price;
  m.price = a;
  m.holder = i;
  m.last[i] = a;
  m.passes = 0;
  m.v++;
  const o = other(i);
  if (capOf(m, o) <= a) sell(m, i, a, now);
  else {
    m.turn = o;
    m.deadline = now + TURN_MS;
  }
  return true;
};

export const doFold = (m: Match, i: 0 | 1, now: number): boolean => {
  if (m.status !== 'live' || m.phase !== 'bidding' || m.turn !== i) return false;
  const o = other(i);
  if (m.holder === o) sell(m, o, m.price, now);
  else if (m.holder === null && m.passes === 0 && capOf(m, o) >= 1) {
    m.passes = 1;
    m.turn = o;
    m.deadline = now + TURN_MS;
    m.v++;
  } else sell(m, null, 0, now);
  return true;
};

/** Lazy clock: turn timeouts, sold -> next lot, finish. Deterministic so concurrent pollers agree. */
export const normalize = (m: Match, now: number): boolean => {
  if (m.status !== 'live') return false;
  const v0 = m.v;
  for (let k = 0; k < 40; k++) {
    if (m.phase === 'sold') {
      if (now < m.soldAt + SOLD_MS) break;
      if (m.round + 1 >= ROUNDS) {
        m.status = 'done';
        m.v++;
        break;
      }
      beginRound(m, m.round + 1, m.soldAt + SOLD_MS);
      continue;
    }
    const t = m.turn;
    const gone = now - (m.p[t]?.seen ?? 0) > IDLE_MS;
    const late = now >= m.deadline;
    if (m.deadline - TURN_MS > now) break;
    if (late) {
      doFold(m, t, Math.max(m.deadline, m.deadline));
      continue;
    }
    if (gone && now - (m.p[other(t)]?.seen ?? 0) <= IDLE_MS) {
      doFold(m, t, now);
      continue;
    }
    break;
  }
  return m.v !== v0;
};

export type DView = {
  code: string;
  kind: 'friend' | 'random';
  status: Match['status'];
  me: 0 | 1;
  modeId: string;
  seed: number;
  names: [string, string];
  picks: DPick[][];
  round: number;
  phase: Match['phase'];
  price: number;
  holder: 0 | 1 | null;
  turn: 0 | 1;
  opener: 0 | 1;
  lastRaise: number;
  last: [number, number];
  outcome: Match['outcome'];
  youCap: number;
  startsIn: number;
  turnLeft: number;
  oppAway: boolean;
  quit: 0 | 1 | null;
  v: number;
};

export const viewOf = (m: Match, me: 0 | 1, now: number): DView => ({
  code: m.code,
  kind: m.kind,
  status: m.status,
  me,
  modeId: m.modeId,
  seed: m.seed,
  names: [m.p[0]?.name ?? '…', m.p[1]?.name ?? '…'],
  picks: m.quit === undefined ? m.picks : m.picks.map((a, i) => (i === m.quit ? [] : a)),
  round: m.round,
  phase: m.phase,
  price: m.price,
  holder: m.holder,
  turn: m.turn,
  opener: m.opener,
  lastRaise: m.lastRaise,
  last: m.last,
  outcome: m.outcome,
  youCap: capOf(m, me),
  startsIn: Math.max(0, m.deadline - TURN_MS - now),
  turnLeft: m.phase === 'bidding' ? Math.max(0, m.deadline - now) : 0,
  oppAway: now - (m.p[other(me)]?.seen ?? 0) > 15000,
  quit: m.quit ?? null,
  v: m.v,
});

export const doQuit = (m: Match, i: 0 | 1): boolean => {
  if (m.status !== 'live') return false;
  m.quit = i;
  m.status = 'done';
  m.v++;
  return true;
};
