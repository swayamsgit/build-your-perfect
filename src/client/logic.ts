import { BOTS, BUDGET, MAX_PICKS, ROUNDS, botLimit, makeSetup, rng, seatLeft, type Seat, type Setup } from '../shared/engine';
import type { Mode, Item } from '../shared/modes';
import type { Rival } from '../shared/api';

export const TICK = 620;

export type { Item };
export type Phase = 'bidding' | 'sold' | 'done';
export type G = {
  setup: Setup;
  you: Seat;
  rival: Seat;
  round: number;
  phase: Phase;
  price: number;
  youIn: boolean;
  youCap: number;
  rivalLimit: number;
  outcome: { who: 'you' | 'rival' | null; price: number } | null;
  limits: number[];
  dropAt: number | null;
  key: number;
};

export type Act = { t: 'tick' } | { t: 'drop' } | { t: 'next' };

export const mkRival = (rv: Rival): Seat => {
  if (rv.kind === 'ghost')
    return { id: 'ghost', name: rv.name, emoji: rv.emoji, kind: 'ghost', budget: BUDGET, picks: [], ghostLimits: rv.limits ?? [] };
  const bot = BOTS.find((b) => b.id === rv.botId) ?? BOTS[0]!;
  return { id: bot.id, name: bot.name, emoji: bot.emoji, kind: 'bot', budget: BUDGET, picks: [], bot };
};

export const startRound = (g: G, round: number): G => {
  const item = g.setup.items[round]!;
  const roundsLeft = ROUNDS - round;
  const youCap = g.you.picks.length >= MAX_PICKS ? 0 : seatLeft(g.you);
  void roundsLeft;
  const rivalLimit = botLimit(g.rival, item, round, g.setup, 1);
  const next: G = { ...g, round, phase: 'bidding', price: 1, youIn: youCap >= 1, youCap, rivalLimit, outcome: null, dropAt: null, key: g.key + 1 };
  return evaluate(next);
};

/** called each time the clock reaches `price` */
const evaluate = (g: G): G => {
  const p = g.price;
  const youActive = g.youIn && p <= g.youCap;
  const rivalActive = p <= g.rivalLimit;
  if (youActive && rivalActive) return g;
  const r = rng(g.setup.seed * 13 + g.round * 7);
  let who: 'you' | 'rival' | null;
  let price: number;
  if (!youActive && !rivalActive) {
    if (p === 1) {
      who = null;
      price = 0;
    } else {
      who = r() < 0.5 ? 'you' : 'rival';
      price = p - 1;
    }
  } else {
    who = youActive ? 'you' : 'rival';
    price = Math.max(1, p - 1);
  }
  const item = g.setup.items[g.round]!;
  const you = { ...g.you, picks: [...g.you.picks] };
  const rival = { ...g.rival, picks: [...g.rival.picks] };
  if (who === 'you') you.picks.push({ item, paid: price, round: g.round });
  if (who === 'rival') rival.picks.push({ item, paid: price, round: g.round });
  const limits = [...g.limits];
  if (who === 'you') limits[g.round] = Math.max(price, g.youIn ? price : g.dropAt ? g.dropAt - 1 : price);
  else limits[g.round] = g.youCap < 1 ? 0 : g.dropAt !== null ? Math.max(0, g.dropAt - 1) : Math.min(g.youCap, p - 1);
  return { ...g, you, rival, phase: 'sold', outcome: { who, price }, limits };
};

export const reduce = (g: G, a: Act): G => {
  if (a.t === 'tick') {
    if (g.phase !== 'bidding') return g;
    return evaluate({ ...g, price: g.price + 1 });
  }
  if (a.t === 'drop') {
    if (g.phase !== 'bidding' || !g.youIn) return g;
    return evaluate({ ...g, youIn: false, dropAt: g.price });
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
    price: 1,
    youIn: true,
    youCap: BUDGET,
    rivalLimit: 0,
    outcome: null,
    limits: new Array<number>(ROUNDS).fill(0),
    dropAt: null,
    key: 0,
  };
  return startRound(base, 0);
};

