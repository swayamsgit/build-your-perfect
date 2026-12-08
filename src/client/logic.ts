import { BOTS, BUDGET, MAX_PICKS, ROUNDS, botLimit, makeSetup, rng, seatLeft, type Seat, type Setup } from '../shared/engine';
import type { Mode, Item } from '../shared/modes';
import type { Rival } from '../shared/api';

export const TICK = 900;

export type { Item, Seat };
export type Phase = 'bidding' | 'sold' | 'done';
export type Side = 'you' | 'rival';
export type G = {
  setup: Setup;
  you: Seat;
  rival: Seat;
  round: number;
  phase: Phase;
  /** current high bid (0 = no bid yet) */
  price: number;
  holder: Side | null;
  turn: Side;
  opener: Side;
  passes: number;
  youCap: number;
  youLast: number;
  rivalLimit: number;
  /** size of the rival's last raise, for the banter */
  lastRaise: number;
  outcome: { who: Side | null; price: number } | null;
  limits: number[];
  key: number;
};

export type Act = { t: 'bid'; amt: number } | { t: 'fold' } | { t: 'rival' } | { t: 'next' };

export const mkRival = (rv: Rival): Seat => {
  if (rv.kind === 'ghost')
    return { id: 'ghost', name: rv.name, emoji: rv.emoji, kind: 'ghost', budget: BUDGET, picks: [], ghostLimits: rv.limits ?? [] };
  const bot = BOTS.find((b) => b.id === rv.botId) ?? BOTS[0]!;
  return { id: bot.id, name: bot.name, emoji: bot.emoji, kind: 'bot', budget: BUDGET, picks: [], bot };
};

export const startRound = (g: G, round: number): G => {
  const item = g.setup.items[round]!;
  const youCap = g.you.picks.length >= MAX_PICKS ? 0 : seatLeft(g.you);
  const rivalLimit = botLimit(g.rival, item, round, g.setup, 1);
  const r = rng(g.setup.seed * 5 + round * 3 + 11);
  let opener: Side = r() < 0.5 ? 'you' : 'rival';
  if (youCap < 1) opener = 'rival';
  if (rivalLimit < 1 && youCap >= 1) opener = 'you';
  const next: G = { ...g, round, phase: 'bidding', price: 0, holder: null, turn: opener, opener, passes: 0, youCap, youLast: 0, rivalLimit, lastRaise: 0, outcome: null, key: g.key + 1 };
  if (youCap < 1 && rivalLimit < 1) return finish(next, null, 0);
  return next;
};

const finish = (g: G, who: Side | null, price: number): G => {
  const item = g.setup.items[g.round]!;
  const you = { ...g.you, picks: [...g.you.picks] };
  const rival = { ...g.rival, picks: [...g.rival.picks] };
  if (who === 'you') you.picks.push({ item, paid: price, round: g.round });
  if (who === 'rival') rival.picks.push({ item, paid: price, round: g.round });
  const limits = [...g.limits];
  limits[g.round] = g.youLast;
  return { ...g, you, rival, phase: 'sold', outcome: { who, price }, limits };
};

/** how far the rival raises: $1 normally, $2-3 when it really wants the lot */
const rivalRaise = (g: G): number => {
  const item = g.setup.items[g.round]!;
  const r = rng(g.setup.seed * 29 + g.round * 53 + g.price * 7)();
  const room = g.rivalLimit - g.price;
  if (room < 2) return 1;
  if (item.score >= 80 && room >= 3) return r < 0.5 ? 3 : 2;
  if (item.score >= 62 && r < 0.45) return 2;
  return r < 0.12 ? 2 : 1;
};

const rivalOpen = (g: G): number => {
  const item = g.setup.items[g.round]!;
  const r = rng(g.setup.seed * 37 + g.round * 17)();
  const want = g.rivalLimit >= 12 ? 3 : g.rivalLimit >= 6 ? 2 : 1;
  const hard = item.score >= 80 ? 1 + Math.floor(r * 3) : 0;
  return Math.max(1, Math.min(g.rivalLimit, want + hard));
};

export const reduce = (g: G, a: Act): G => {
  if (a.t === 'bid') {
    if (g.phase !== 'bidding' || g.turn !== 'you') return g;
    const amt = Math.floor(a.amt);
    if (amt <= g.price || amt > g.youCap) return g;
    return { ...g, price: amt, holder: 'you', youLast: amt, turn: 'rival', passes: 0 };
  }
  if (a.t === 'fold') {
    if (g.phase !== 'bidding' || g.turn !== 'you') return g;
    if (g.holder === 'rival') return finish(g, 'rival', g.price);
    // nothing on the table yet: the rival gets a shot at opening, else nobody takes it
    if (g.opener === 'you' && g.rivalLimit >= 1 && g.passes === 0) return { ...g, turn: 'rival', passes: 1 };
    return finish(g, null, 0);
  }
  if (a.t === 'rival') {
    if (g.phase !== 'bidding' || g.turn !== 'rival') return g;
    if (g.holder === null) {
      if (g.rivalLimit < 1) {
        if (g.youCap < 1 || g.passes > 0) return finish(g, null, 0);
        return { ...g, turn: 'you', passes: g.passes + 1 };
      }
      const o = rivalOpen(g);
      return { ...g, price: o, holder: 'rival', turn: 'you', lastRaise: o };
    }
    if (g.price >= g.rivalLimit) return finish(g, 'you', g.price);
    const inc = rivalRaise(g);
    const nb = Math.min(g.rivalLimit, g.price + inc);
    return { ...g, price: nb, holder: 'rival', turn: 'you', lastRaise: nb - g.price };
  }
  if (a.t === 'next') {
    if (g.phase !== 'sold') return g;
    if (g.round + 1 >= ROUNDS) return { ...g, phase: 'done' };
    return startRound(g, g.round + 1);
  }
  return g;
};

export const initGame = (mode: Mode, seed: number, daily: boolean, date: string, rival: Rival): G => {
  const setup = makeSetup(mode, seed, daily, date);
  const base: G = {
    setup,
    you: { id: 'you', name: 'You', emoji: '🫵', kind: 'you', budget: BUDGET, picks: [] },
    rival: mkRival(rival),
    round: 0,
    phase: 'bidding',
    price: 0,
    holder: null,
    turn: 'you',
    opener: 'you',
    passes: 0,
    youCap: BUDGET,
    youLast: 0,
    rivalLimit: 0,
    lastRaise: 0,
    outcome: null,
    limits: new Array<number>(ROUNDS).fill(0),
    key: 0,
  };
  return startRound(base, 0);
};


export type Remote = { dispatch: (a: Act) => void; left: number; away: boolean };
