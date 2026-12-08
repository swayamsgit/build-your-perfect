export type FontId = 'anton' | 'bangers' | 'pixel' | 'cinzel' | 'marker';
export const FONTS: Record<FontId, string> = {
  anton: "'Anton', 'Impact', sans-serif",
  bangers: "'Bangers', 'Impact', sans-serif",
  pixel: "'Press Start 2P', monospace",
  cinzel: "'Cinzel', 'Times New Roman', serif",
  marker: "'Permanent Marker', 'Impact', cursive",
};

export type Theme = {
  id: string;
  name: string;
  bg: string;
  gold: string;
  red: string;
  blue: string;
  cream: string;
  font: FontId;
  cta: string;
  tagline: string;
  ref: string;
  /** display names for the four bot rivals: Doris, Kyle, Sniper, Tom */
  rivals: [string, string, string, string];
  gavelBid: string[];
  soldYou: string[];
  soldRival: string[];
  rivalBid: string[];
  rivalDrop: string[];
  rivalWin: string[];
};

/* ---------- color math ---------- */
const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
export const parseHex = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const toHex = (r: number, g: number, b: number) => '#' + [r, g, b].map((v) => clamp(v).toString(16).padStart(2, '0')).join('');
export const mix = (a: string, b: string, t: number): string => {
  const x = parseHex(a), y = parseHex(b);
  return toHex(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t);
};
export const lum = (h: string): number => {
  const f = (v: number) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
  const [r, g, b] = parseHex(h);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
export const contrast = (a: string, b: string): number => {
  const la = lum(a), lb = lum(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};

/* ---------- sanitising (applies to presets, AI output and user input alike) ---------- */
const HEX = /^#[0-9a-fA-F]{6}$/;
const color = (v: unknown, d: string): string => (typeof v === 'string' && HEX.test(v.trim()) ? v.trim().toLowerCase() : d);
const text = (v: unknown, d: string, max: number): string => {
  if (typeof v !== 'string') return d;
  const s = v.replace(/[^A-Za-z0-9 .,'!?&:\-{}]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
  return s.length >= 2 ? s : d;
};
const list = (v: unknown, d: string[], max: number, n: number): string[] => {
  if (!Array.isArray(v)) return d;
  const out = v.map((x) => text(x, '', max)).filter((x) => x.length >= 2).slice(0, n);
  return out.length ? out : d;
};

export const DEFAULT: Theme = {
  id: 'default', name: 'Fight Night', bg: '#14102b', gold: '#ffd23f', red: '#d1261b', blue: '#2d6cdf', cream: '#f6e8c3', font: 'anton',
  cta: 'Enter the ring', tagline: 'a tiktok trend turned game', ref: 'Mr. Gavel',
  rivals: ['Gran Doris', 'Hype Kyle', 'The Sniper', 'Tightwad Tom'],
  gavelBid: ['{p}! My mother bids faster.', '{p}! Do I hear {q}?', '{p}! Somebody get a fan!'],
  soldYou: ['SOLD! Pay the nice champion.', 'SOLD! Textbook.'], soldRival: ['SOLD! That one stung.', 'SOLD! Pour one out.'],
  rivalBid: ['LET\'S GO', 'Bring it.', 'Is that all?'], rivalDrop: ['Fine. Take it.', 'Out.'], rivalWin: ['Mine.', 'Too easy.'],
};

export const sanitize = (raw: unknown, base: Theme = DEFAULT): Theme => {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  let bg = color(r.bg, base.bg);
  if (lum(bg) > 0.2) bg = mix(bg, '#000000', 0.72);
  let cream = color(r.cream, base.cream);
  if (contrast(cream, bg) < 7) cream = lum(bg) < 0.5 ? '#f6e8c3' : '#111111';
  let gold = color(r.gold, base.gold);
  for (let i = 0; i < 6 && lum(gold) < 0.3; i++) gold = mix(gold, '#ffffff', 0.25);
  let red = color(r.red, base.red);
  for (let i = 0; i < 6 && lum(red) > 0.2; i++) red = mix(red, '#000000', 0.25);
  let blue = color(r.blue, base.blue);
  for (let i = 0; i < 6 && lum(blue) > 0.3; i++) blue = mix(blue, '#000000', 0.25);
  const font = (typeof r.font === 'string' && r.font in FONTS ? r.font : base.font) as FontId;
  const rivalsRaw = Array.isArray(r.rivals) ? r.rivals : [];
  const rivals = base.rivals.map((d, i) => text(rivalsRaw[i], d, 18)) as Theme['rivals'];
  return {
    id: text(r.id, base.id, 24).replace(/ /g, '-').toLowerCase(),
    name: text(r.name, base.name, 24),
    bg, gold, red, blue, cream, font,
    cta: text(r.cta, base.cta, 22),
    tagline: text(r.tagline, base.tagline, 44),
    ref: text(r.ref, base.ref, 18),
    rivals,
    gavelBid: list(r.gavelBid, base.gavelBid, 46, 5),
    soldYou: list(r.soldYou, base.soldYou, 40, 4),
    soldRival: list(r.soldRival, base.soldRival, 40, 4),
    rivalBid: list(r.rivalBid, base.rivalBid, 28, 5),
    rivalDrop: list(r.rivalDrop, base.rivalDrop, 28, 4),
    rivalWin: list(r.rivalWin, base.rivalWin, 28, 4),
  };
};

export const cssVarsOf = (t: Theme): Record<string, string> => {
  const L = (a: number) => mix(t.bg, '#ffffff', a);
  return {
    '--bg': t.bg, '--panel0': L(0.05), '--panel': L(0.09), '--panel1': L(0.13), '--panel2': L(0.16), '--panel3': L(0.22), '--line': L(0.32),
    '--cream': t.cream, '--gold': t.gold, '--red': t.red, '--blue': t.blue,
    '--mute': mix(t.cream, t.bg, 0.35), '--mute2': mix(t.cream, t.bg, 0.5), '--mute3': mix(t.cream, t.bg, 0.2),
    '--disp': FONTS[t.font],
    '--a-bg': t.bg, '--a-c1': L(0.07), '--a-c2': L(0.13), '--a-c3': L(0.24),
    '--a-mat': mix(t.red, '#000000', 0.1), '--a-mat2': mix(t.red, '#000000', 0.45),
    '--a-r1': t.blue, '--a-r2': t.cream, '--a-r3': t.red,
  };
};

const P = (o: Partial<Theme> & Pick<Theme, 'id' | 'name' | 'bg' | 'gold' | 'red' | 'blue' | 'font' | 'cta' | 'tagline' | 'ref' | 'rivals'>): Theme => sanitize({ ...o }, DEFAULT);

export const PRESETS: Theme[] = [
  P({ id: 'gotham', name: 'Gotham Night', bg: '#0a0c12', gold: '#f5c518', red: '#8f1a26', blue: '#2c4a6e', cream: '#d7dbe3', font: 'bangers', cta: 'Enter the Batcave', tagline: 'justice has a budget of twenty dollars', ref: 'Alfred',
    rivals: ['Madame Mystery', 'Riddle Kyle', 'The Shadow', 'Penny Pincher'],
    gavelBid: ['{p}. The city needs more.', '{p}. Do I hear {q}, Gotham?', '{p}. Alfred is judging you.'], soldYou: ['SOLD. Justice is served.', 'SOLD. To the hero.'], soldRival: ['SOLD. The night wins.', 'SOLD. Not tonight.'],
    rivalBid: ['I am vengeance.', 'Riddle me this.', '...'], rivalDrop: ['This city is mine anyway.', 'Retreat.'], rivalWin: ['Too slow.', 'Justice denied.'] }),
  P({ id: 'barbie', name: 'Dream House', bg: '#2a0f26', gold: '#ff9fd8', red: '#c2185b', blue: '#7b4fd1', cream: '#ffe9f6', font: 'marker', cta: 'Come on, let us go shopping', tagline: 'everything is pink and nothing is refundable', ref: 'Ken',
    rivals: ['Auntie Glam', 'Kenough Kyle', 'Sparkle Sniper', 'Penny Pink'],
    gavelBid: ['{p}! Fabulous.', '{p}! Do I hear {q}, darling?', '{p}! Pink looks expensive.'], soldYou: ['SOLD! Iconic.', 'SOLD! Obviously.'], soldRival: ['SOLD! Ouch, babe.', 'SOLD! Not your day.'],
    rivalBid: ['Hi Barbie!', 'Slay.', 'Obsessed.'], rivalDrop: ['I am so over it.', 'Fine, take it.'], rivalWin: ['Kenough.', 'Obviously mine.'] }),
  P({ id: 'pirate', name: 'High Seas', bg: '#0f1a1c', gold: '#e9b44c', red: '#7a2a1a', blue: '#1f6f78', cream: '#f0e2bf', font: 'cinzel', cta: 'Hoist the sails', tagline: 'twenty doubloons and a dream', ref: 'Quartermaster',
    rivals: ['Old Salty Doris', 'Captain Kyle', 'The Corsair', 'Tightwad Tom'],
    gavelBid: ['{p} doubloons! Arr.', '{p}! Do I hear {q}, ye scallywags?', '{p}! The tide is rising.'], soldYou: ['SOLD! To the captain.', 'SOLD! Yo ho ho.'], soldRival: ['SOLD! Walk the plank.', 'SOLD! The sea takes it.'],
    rivalBid: ['Arr!', 'Shiver me timbers.', 'More rum!'], rivalDrop: ['Ye win this one.', 'Davy Jones take it.'], rivalWin: ['Mine, matey.', 'Plunder secured.'] }),
  P({ id: 'cyber', name: 'Neon City', bg: '#080616', gold: '#00f0ff', red: '#b0126b', blue: '#5a2dd6', cream: '#e6f4ff', font: 'pixel', cta: 'Jack in', tagline: 'twenty credits. zero mercy.', ref: 'The Broker',
    rivals: ['Grandma.exe', 'Hype.bot', 'Sniper_9', 'Tight.wad'],
    gavelBid: ['{p} credits.', '{p}. Do I hear {q}?', '{p}. Latency is a lie.'], soldYou: ['SOLD. Transfer complete.', 'SOLD. Nice hack.'], soldRival: ['SOLD. Access denied.', 'SOLD. Outbid.'],
    rivalBid: ['01001', 'bidding.', 'overclocked.'], rivalDrop: ['connection lost.', 'folding.'], rivalWin: ['winning.', 'owned.'] }),
  P({ id: 'arcade', name: 'Retro Arcade', bg: '#0e1230', gold: '#ffe14d', red: '#d9302f', blue: '#1fa2ff', cream: '#fff7d6', font: 'pixel', cta: 'Insert coin', tagline: 'high score or no score', ref: 'Player Two',
    rivals: ['Grandma Pac', 'Hype Kyle', 'Sniper Sam', 'Tightwad Tom'],
    gavelBid: ['{p} points!', '{p}! Do I hear {q}?', '{p}! Combo!'], soldYou: ['SOLD! Level up.', 'SOLD! Nice.'], soldRival: ['SOLD! Game over.', 'SOLD! Try again.'],
    rivalBid: ['Ready!', 'Player two!', 'Insert coin.'], rivalDrop: ['Continue? No.', 'Out of lives.'], rivalWin: ['Fatality.', 'High score.'] }),
  P({ id: 'forest', name: 'Enchanted Woods', bg: '#0c1a12', gold: '#c8e66a', red: '#7d2f2a', blue: '#2f6b4f', cream: '#eaf3da', font: 'cinzel', cta: 'Enter the grove', tagline: 'twenty acorns and a bad feeling', ref: 'The Old Oak',
    rivals: ['Moss Mother', 'Fern Kyle', 'The Owl', 'Acorn Tom'],
    gavelBid: ['{p} acorns.', '{p}. Do I hear {q}, little fox?', '{p}. The woods are listening.'], soldYou: ['SOLD. The forest approves.', 'SOLD. Well foraged.'], soldRival: ['SOLD. The owl keeps it.', 'SOLD. The moss wins.'],
    rivalBid: ['Hoo.', 'The roots remember.', 'Nope.'], rivalDrop: ['Take it, wanderer.', 'The leaves fall.'], rivalWin: ['Mine.', 'Rooted.'] }),
  P({ id: 'gold', name: 'Black and Gold', bg: '#0d0b08', gold: '#d4af37', red: '#6b1d1d', blue: '#3b3b3b', cream: '#f3ead2', font: 'cinzel', cta: 'Take your seat', tagline: 'old money. new budget.', ref: 'The Auctioneer',
    rivals: ['Duchess Doris', 'Chad Kyle', 'The Collector', 'Tightwad Tom'],
    gavelBid: ['{p}. Quite.', '{p}. Do I hear {q}?', '{p}. Discretion, please.'], soldYou: ['SOLD. Impeccable taste.', 'SOLD. Naturally.'], soldRival: ['SOLD. How unfortunate.', 'SOLD. Better luck.'],
    rivalBid: ['Hmm.', 'Preposterous.', 'Raise it.'], rivalDrop: ['Too vulgar.', 'I withdraw.'], rivalWin: ['Mine.', 'Of course.'] }),
  P({ id: 'ocean', name: 'Deep Blue', bg: '#04121f', gold: '#5ee1d6', red: '#0f6a8a', blue: '#1b4fa8', cream: '#e0f6ff', font: 'bangers', cta: 'Dive in', tagline: 'twenty bubbles to your name', ref: 'Captain Coral',
    rivals: ['Granny Squid', 'Hype Kyle', 'The Shark', 'Tightwad Crab'],
    gavelBid: ['{p}! Making waves.', '{p}! Do I hear {q}?', '{p}! The water is deep.'], soldYou: ['SOLD! Smooth sailing.', 'SOLD! Splash.'], soldRival: ['SOLD! Sunk.', 'SOLD! Swept away.'],
    rivalBid: ['Glub.', 'Bite.', 'Surf is up.'], rivalDrop: ['Swimming away.', 'Too deep for me.'], rivalWin: ['Mine.', 'Caught.'] }),
];

export const presetById = (id: string): Theme | undefined => PRESETS.find((p) => p.id === id);

/** closest preset for a free-text prompt, used when AI generation is unavailable */
export const nearestPreset = (prompt: string): Theme => {
  const p = prompt.toLowerCase();
  const k: [RegExp, string][] = [
    [/bat|gotham|dark knight|hero|noir|night/, 'gotham'], [/barbie|pink|doll|princess|glam/, 'barbie'], [/pirate|sea|ship|ocean|sail|treasure/, p.match(/ocean|sea|deep|fish|water/) ? 'ocean' : 'pirate'],
    [/cyber|neon|robot|future|tron|matrix/, 'cyber'], [/arcade|retro|pixel|game|mario|8.?bit/, 'arcade'], [/forest|wood|nature|elf|fairy|green/, 'forest'], [/gold|luxury|rich|royal|classy|fancy/, 'gold'],
  ];
  for (const [re, id] of k) if (re.test(p)) return presetById(id) ?? PRESETS[0]!;
  return PRESETS[Math.abs([...p].reduce((a, c) => a + c.charCodeAt(0), 0)) % PRESETS.length]!;
};
