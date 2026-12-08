import { MODES, type Item, type Mode } from './modes';

export const BUDGET = 20;
export const MAX_PICKS = 5;
export const ROUNDS = 10;

export const hashStr = (s: string): number => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

export const rng = (seed: number): (() => number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export type BotDef = { id: string; name: string; emoji: string; aggr: number; bio: string; sniper?: boolean };

export const BOTS: BotDef[] = [
  { id: 'doris', name: 'Gran Doris', emoji: '👵', aggr: 0.9, bio: 'Haggles like it is 1974.' },
  { id: 'kyle', name: 'Hype Kyle', emoji: '🧢', aggr: 1.25, bio: 'Bids first, thinks never.' },
  { id: 'sniper', name: 'The Sniper', emoji: '🎯', aggr: 1.0, bio: 'Only fights for the best stuff.', sniper: true },
  { id: 'tom', name: 'Tightwad Tom', emoji: '🪙', aggr: 0.8, bio: 'Still has his first dollar.' },
];

export type Seat = {
  id: string;
  name: string;
  emoji: string;
  kind: 'you' | 'bot' | 'ghost';
  budget: number;
  picks: { item: Item; paid: number; round: number }[];
  // ghost only: pre-recorded limit per round
  ghostLimits?: number[];
  bot?: BotDef;
};

export type Setup = {
  mode: Mode;
  seed: number;
  daily: boolean;
  date: string;
  items: Item[];
};

export const todayKey = (d = new Date()): string => d.toISOString().slice(0, 10);

export const dailyModeFor = (date: string): Mode => {
  const idx = hashStr('byp:' + date) % MODES.length;
  return MODES[idx] as Mode;
};

export const makeSetup = (mode: Mode, seed: number, daily: boolean, date: string): Setup => {
  const r = rng(seed);
  const pool = [...mode.items];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [pool[i], pool[j]] = [pool[j] as Item, pool[i] as Item];
  }
  return { mode, seed, daily, date, items: pool.slice(0, ROUNDS) };
};

export const reserveFor = (picks: number, roundsLeft: number): number =>
  Math.max(0, Math.min(MAX_PICKS - picks - 1, roundsLeft - 1));

export const seatSpent = (s: Seat): number => s.picks.reduce((a, p) => a + p.paid, 0);
export const seatLeft = (s: Seat): number => s.budget - seatSpent(s);

export const capFor = (s: Seat, roundsLeft: number): number => {
  if (s.picks.length >= MAX_PICKS) return 0;
  return Math.max(0, seatLeft(s) - reserveFor(s.picks.length, roundsLeft));
};

/** The most a bot (or replayed ghost) will pay for this item in this round. */
export const botLimit = (s: Seat, item: Item, round: number, setup: Setup, seatIdx: number): number => {
  const roundsLeft = ROUNDS - round;
  const cap = capFor(s, roundsLeft);
  if (cap <= 0) return 0;
  if (s.kind === 'ghost') {
    const g = s.ghostLimits?.[round] ?? 0;
    return Math.min(g, cap);
  }
  const r = rng(setup.seed * 31 + round * 131 + seatIdx * 977);
  const bot = s.bot as BotDef;
  const v = item.score / 100;
  let base = Math.pow(v, 1.7) * 19 * bot.aggr;
  if (bot.sniper) base *= item.score >= 78 ? 1.45 : 0.35;
  const noise = 0.72 + r() * 0.56;
  // bots that are behind on slots want to spend
  const hunger = 1 + Math.max(0, (round - 3) * 0.04) * (MAX_PICKS - s.picks.length);
  return Math.min(cap, Math.max(0, Math.round(base * noise * hunger)));
};

export type AuctionResult = {
  winner: number | null; // seat index
  price: number;
  drops: { seat: number; at: number }[];
};

/** Full resolution when the player's own drop price is known (player limit = drop-1). */
export const resolveAuction = (limits: number[], setup: Setup, round: number): AuctionResult => {
  const r = rng(setup.seed * 17 + round * 71);
  const max = Math.max(...limits);
  const drops = limits
    .map((l, seat) => ({ seat, at: l + 1 }))
    .sort((a, b) => a.at - b.at);
  if (max < 1) return { winner: null, price: 0, drops };
  const top = limits.map((l, i) => (l === max ? i : -1)).filter((i) => i >= 0);
  const winner = top[Math.floor(r() * top.length)] as number;
  const rest = limits.filter((_, i) => i !== winner);
  const second = rest.length ? Math.max(...rest) : 0;
  const price = Math.min(max, Math.max(1, second));
  return { winner, price, drops };
};

export const seatScore = (s: Seat): number => s.picks.reduce((a, p) => a + p.item.score, 0);

export const grade = (total: number): { label: string; line: string } => {
  if (total >= 420) return { label: 'PERFECT', line: 'Frame this. Nobody builds better.' };
  if (total >= 370) return { label: 'ELITE', line: 'Genuinely hard to argue with.' };
  if (total >= 310) return { label: 'SOLID', line: 'A life well built.' };
  if (total >= 240) return { label: 'MID', line: 'It works. Mostly.' };
  return { label: 'CHAOS', line: 'Bold choices. Questionable ones.' };
};

export const emojiLine = (picks: { item: Item }[]): string =>
  picks.map((p) => p.item.emoji).join('') + '⬜'.repeat(MAX_PICKS - picks.length);

export type RunRecord = {
  user: string;
  date: string;
  modeId: string;
  picks: { id: string; paid: number; round: number }[];
  limits: number[];
  score: number;
  spent: number;
};
