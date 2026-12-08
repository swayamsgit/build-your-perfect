export type Mood = 'idle' | 'smug' | 'shout' | 'strain' | 'ouch' | 'ko' | 'love' | 'think';
export type Dress = { hat: string; face: string; body: string; cl: string; hr: string; sk: string };
export type CastId = 'you' | 'doris' | 'kyle' | 'sniper' | 'tom' | 'gavel';

export const CAST: Record<CastId, { name: string; sk: string; sk2: string; hr: string; cl: string; cl2: string; glove: string }> = {
  you: { name: 'You', sk: '#e9b58b', sk2: '#cf946b', hr: '#2a1c14', cl: '#f0b429', cl2: '#c98f12', glove: '#d1261b' },
  doris: { name: 'Gran Doris', sk: '#efc2a0', sk2: '#d9a27d', hr: '#d6d6e2', cl: '#b98ad8', cl2: '#8e5eb2', glove: '#ff6fa5' },
  kyle: { name: 'Hype Kyle', sk: '#c98d5f', sk2: '#a96f45', hr: '#1e1a18', cl: '#2d6cdf', cl2: '#1d4aa8', glove: '#1d4ed8' },
  sniper: { name: 'The Sniper', sk: '#d9ad86', sk2: '#bb8c66', hr: '#23282d', cl: '#2f5a63', cl2: '#1e3d44', glove: '#111111' },
  tom: { name: 'Tightwad Tom', sk: '#f2cfa9', sk2: '#dcae86', hr: '#7a4a2a', cl: '#c9962b', cl2: '#9a6f17', glove: '#8a5a2b' },
  gavel: { name: 'Mr. Gavel', sk: '#f0c9a0', sk2: '#d8a87e', hr: '#2b2623', cl: '#f4f0e6', cl2: '#c9c3b4', glove: '#fff' },
};

const O = '#1a1414';
const sw = (w = 3) => `stroke="${O}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;


const shade = (h: string, k: number): string => {
  const n = [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * k))));
  return '#' + n.map((v) => v.toString(16).padStart(2, '0')).join('');
};

/** archetype parts, all drawn on the 100x132 bust box */
function dressParts(d: Dress, ey: number, m: Mood) {
  const dk = shade(d.cl, 0.62), lt = shade(d.cl, 1.25), hk = shade(d.hr, 0.7);
  const hair = `<path d="M20 54C16 24 32 12 50 12C68 12 84 24 80 54C76 38 66 28 50 28C34 28 24 38 20 54Z" fill="${d.hr}" ${sw()}/>`;
  let back = '', bodyX = '', under = '', over = '', hat = '', hairOn = true;
  switch (d.body) {
    case 'cape': back = `<path d="M-6 132C-8 98 12 84 30 82H70C88 84 108 98 106 132Z" fill="${dk}" ${sw()}/>`; bodyX = `<path d="M30 100L40 84L50 100ZM70 100L60 84L50 100Z" fill="${d.cl}" ${sw(2.5)}/><path d="M28 98l22 12l22 -12" fill="none" stroke="#e8c14a" stroke-width="3"/>`; break;
    case 'armor': bodyX = `<ellipse cx="16" cy="106" rx="15" ry="10" fill="#aab3bf" ${sw()}/><ellipse cx="84" cy="106" rx="15" ry="10" fill="#aab3bf" ${sw()}/><path d="M30 104Q50 116 70 104L66 126H34Z" fill="#c9d1db" ${sw(2.5)}/><path d="M50 108v18" stroke="${O}" stroke-width="2"/>`; break;
    case 'tux': bodyX = `<path d="M36 100L50 128L64 100Z" fill="#fff" ${sw(2.5)}/><path d="M43 103l7 5l7 -5l-3 8h-8z" fill="#d1261b" ${sw(2)}/>`; break;
    case 'scarf': bodyX = `<path d="M28 96Q50 112 72 96L74 108Q50 124 26 108Z" fill="${lt}" ${sw()}/><path d="M60 108l10 22l-10 2l-4 -22Z" fill="${lt}" ${sw(2.5)}/><path d="M34 102l30 6M32 108l32 6" stroke="${dk}" stroke-width="2.2" fill="none"/>`; break;
    case 'vest': bodyX = `<path d="M30 100L50 130L70 100L82 132H18Z" fill="${dk}" ${sw(2.5)}/><circle cx="50" cy="116" r="2" fill="#f0b429"/><circle cx="50" cy="125" r="2" fill="#f0b429"/>`; break;
    case 'collar': bodyX = `<path d="M28 98L44 90L50 106L40 112Z" fill="${lt}" ${sw(2.5)}/><path d="M72 98L56 90L50 106L60 112Z" fill="${lt}" ${sw(2.5)}/>`; break;
    case 'robe': bodyX = `<path d="M34 98L50 132L66 98L76 132H24Z" fill="${lt}" ${sw(2.5)}/><path d="M50 108v24" stroke="${dk}" stroke-width="3"/>`; break;
  }
  switch (d.face) {
    case 'mask': under = `<path d="M21 44H79C80 60 68 64 58 59Q50 54 42 59C32 64 20 60 21 44Z" fill="${shade(d.cl, 0.4)}" ${sw(2.5)}/>`; break;
    case 'beard': under = `<path d="M24 62C26 84 38 96 50 96C62 96 74 84 76 62C70 70 62 70 50 70C38 70 30 70 24 62Z" fill="${hk}" ${sw()}/>`; break;
    case 'moustache': over = `<path d="M50 70C44 64 34 64 31 70C34 76 44 72 50 72C56 72 66 76 69 70C66 64 56 64 50 70Z" fill="${hk}" ${sw(2.5)}/>`; break;
    case 'eyepatch': over = `<path d="M24 36L76 62" stroke="${O}" stroke-width="3"/><ellipse cx="64" cy="${ey}" rx="10" ry="9" fill="#15151a" ${sw(2.5)}/>`; break;
    case 'shades': over = `<path d="M22 ${ey - 8}H78V${ey + 4}Q78 ${ey + 12} 66 ${ey + 12}Q56 ${ey + 12} 54 ${ey + 2}H46Q44 ${ey + 12} 34 ${ey + 12}Q22 ${ey + 12} 22 ${ey + 4}Z" fill="#101418" ${sw(2.6)}/><path d="M28 ${ey - 4}l10 0M58 ${ey - 4}l10 0" stroke="#7fe0ff" stroke-width="2.4" opacity=".8"/>`; break;
    case 'goggles': over = `<path d="M16 ${ey - 2}H84" stroke="${shade(d.cl, 0.5)}" stroke-width="6"/><circle cx="36" cy="${ey}" r="12" fill="#9fe6ff" fill-opacity=".45" ${sw(3)}/><circle cx="64" cy="${ey}" r="12" fill="#9fe6ff" fill-opacity=".45" ${sw(3)}/><path d="M28 ${ey - 5}q4 -4 9 -4" stroke="#fff" stroke-width="2.4" fill="none" opacity=".7"/>`; break;
    case 'monocle': over = `<circle cx="64" cy="${ey}" r="11" fill="#ffffff44" stroke="#c9a14a" stroke-width="3"/><path d="M72 ${ey + 9}Q78 ${ey + 22} 70 ${ey + 40}" fill="none" stroke="#c9a14a" stroke-width="1.8"/>`; break;
    case 'scar': over = `<path d="M62 36L72 70" stroke="#a33" stroke-width="3" stroke-linecap="round"/><path d="M60 46l6 2M62 56l6 2M65 64l6 2" stroke="#a33" stroke-width="2"/>`; break;
    case 'fangs': over = m === 'shout' || m === 'strain' || m === 'ouch' ? '' : `<path d="M42 72l3 7l3 -7M52 72l3 7l3 -7" fill="#fff" ${sw(1.8)}/>`; break;
  }
  switch (d.hat) {
    case 'cowl': hairOn = false; hat = `<path d="M19 58C14 24 30 12 50 12C70 12 86 24 81 58C77 46 68 40 50 40C32 40 23 46 19 58Z" fill="${dk}" ${sw()}/><path d="M24 30L26 -6L42 14ZM76 30L74 -6L58 14Z" fill="${dk}" ${sw()}/><path d="M26 20l1 -18l9 11M74 20l-1 -18l-9 11" fill="${lt}" opacity=".35"/>`; break;
    case 'pirate': hat = `<path d="M6 32C18 8 40 2 50 2C60 2 82 8 94 32C72 22 28 22 6 32Z" fill="${shade(d.cl, 0.45)}" ${sw()}/><path d="M18 26C34 20 66 20 82 26" fill="none" stroke="${lt}" stroke-width="2.4"/><circle cx="50" cy="14" r="5" fill="#f4f0e6" ${sw(1.8)}/><path d="M46 19h8M47.5 17.5v2M52.5 17.5v2" stroke="${O}" stroke-width="1.6"/>`; break;
    case 'crown': hat = `<path d="M24 26L26 2L38 14L50 -4L62 14L74 2L76 26Z" fill="#f0c230" ${sw()}/><circle cx="50" cy="12" r="3" fill="#d1261b" ${sw(1.5)}/><circle cx="32" cy="18" r="2.4" fill="#2d6cdf"/><circle cx="68" cy="18" r="2.4" fill="#2d6cdf"/>`; break;
    case 'helmet': hairOn = false; hat = `<path d="M18 52C14 22 30 6 50 6C70 6 86 22 82 52L82 40C66 34 34 34 18 40Z" fill="#aab3bf" ${sw()}/><path d="M50 6V34" stroke="${O}" stroke-width="3"/><path d="M36 10C42 8 50 8 56 9" stroke="#fff" stroke-width="3" opacity=".5" fill="none"/><path d="M50 -6L56 8H44Z" fill="${d.cl}" ${sw(2.2)}/>`; break;
    case 'wizard': hat = `<path d="M10 30C28 24 72 24 90 30C80 34 20 34 10 30Z" fill="${dk}" ${sw()}/><path d="M22 30L58 -26Q60 4 80 30Z" fill="${d.cl}" ${sw()}/><path d="M22 30Q50 24 80 30" fill="none" stroke="#f0c230" stroke-width="3"/><path d="M52 6l1.4 3l3.2 .4l-2.4 2.2l.7 3.2l-2.9 -1.7l-2.9 1.7l.7 -3.2l-2.4 -2.2l3.2 -.4z" fill="#f0c230"/>`; break;
    case 'cowboy': hat = `<path d="M0 30C14 38 34 34 50 32C66 34 86 38 100 30C94 20 78 22 74 20C72 8 62 4 50 4C38 4 28 8 26 20C22 22 6 20 0 30Z" fill="${d.cl}" ${sw()}/><path d="M27 22C40 28 60 28 73 22" fill="none" stroke="${dk}" stroke-width="4"/>`; break;
    case 'chef': hat = `<path d="M26 28C14 24 14 6 28 6C30 -6 48 -8 52 2C60 -6 76 -2 74 8C88 8 88 26 74 28Z" fill="#fff" ${sw()}/><rect x="28" y="24" width="44" height="8" fill="#f0eee8" ${sw(2.4)}/>`; break;
    case 'tophat': hat = `<ellipse cx="50" cy="26" rx="34" ry="7" fill="${shade(d.cl, 0.55)}" ${sw()}/><path d="M28 26L30 -12H70L72 26Z" fill="${shade(d.cl, 0.55)}" ${sw()}/><path d="M29 18H71" stroke="#d1261b" stroke-width="5"/><path d="M36 -6l0 18" stroke="#fff" stroke-width="2" opacity=".25"/>`; break;
    case 'hood': hairOn = false; hat = `<path d="M17 62C10 28 28 8 50 8C72 8 90 28 83 62C80 48 70 40 50 40C30 40 20 48 17 62Z" fill="${d.cl}" ${sw()}/><path d="M24 52C28 42 38 38 50 38C62 38 72 42 76 52" fill="none" stroke="${dk}" stroke-width="2.4"/>`; break;
    case 'viking': hairOn = false; hat = `<path d="M18 46C14 22 30 8 50 8C70 8 86 22 82 46L82 38C66 32 34 32 18 38Z" fill="#9aa3ae" ${sw()}/><path d="M18 36Q4 34 6 14Q14 24 22 24Z" fill="#f4f0e6" ${sw(2.4)}/><path d="M82 36Q96 34 94 14Q86 24 78 24Z" fill="#f4f0e6" ${sw(2.4)}/><path d="M18 36H82" stroke="${dk}" stroke-width="4"/>`; break;
    case 'headband': hat = `<path d="M20 38C36 30 64 30 80 38L80 46C64 40 36 40 20 46Z" fill="${d.cl}" ${sw(2.6)}/><path d="M80 40q14 -2 16 8M80 44q10 4 12 16" fill="none" stroke="${d.cl}" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="40" r="3" fill="#f0c230"/>`; break;
    case 'bunny': hat = `<path d="M30 28C22 4 28 -10 36 -8C44 -6 42 14 42 26Z" fill="${d.cl}" ${sw()}/><path d="M70 28C78 4 72 -10 64 -8C56 -6 58 14 58 26Z" fill="${d.cl}" ${sw()}/><path d="M32 22C28 8 31 0 35 0M68 22C72 8 69 0 65 0" stroke="#ffd1e8" stroke-width="3" fill="none"/>`; break;
    case 'robot': hairOn = false; hat = `<path d="M20 48C16 24 32 12 50 12C68 12 84 24 80 48L80 38H20Z" fill="#9aa8b8" ${sw()}/><path d="M50 12V-2" stroke="${O}" stroke-width="3"/><circle cx="50" cy="-5" r="5" fill="#ff4b4b" ${sw(2)}/><path d="M28 24h12M60 24h12" stroke="#fff" stroke-width="3" opacity=".5"/><rect x="14" y="48" width="8" height="16" rx="3" fill="#7f8da0" ${sw(2.4)}/><rect x="78" y="48" width="8" height="16" rx="3" fill="#7f8da0" ${sw(2.4)}/>`; break;
    case 'beret': hat = `<path d="M18 34C16 14 40 8 58 10C78 12 86 22 82 34C66 28 34 28 18 34Z" fill="${d.cl}" ${sw()}/><path d="M56 10l6 -8" stroke="${O}" stroke-width="3.2" stroke-linecap="round"/>`; break;
    case 'cap': hat = `<path d="M18 40C18 16 34 8 52 8C70 8 84 18 82 40Z" fill="${d.cl}" ${sw()}/><path d="M78 36H100L92 44H72Z" fill="${dk}" ${sw()}/><circle cx="50" cy="9" r="3.4" fill="${lt}" ${sw(2)}/>`; break;
  }
  return { back, bodyX, under, over, hat: (hairOn ? hair : '') + hat };
}

/** bust, viewBox 0 0 100 132 */
export function bust(id: CastId, m: Mood = 'idle', t = 0, look: { x: number; y: number } = { x: 0, y: 0 }, dress?: Dress): string {
  const dressed = !!dress && id !== 'gavel';
  const c = dressed ? { ...CAST[id], sk: dress!.sk, sk2: shade(dress!.sk, 0.82), hr: dress!.hr, cl: dress!.cl, cl2: shade(dress!.cl, 0.72), glove: dress!.cl } : CAST[id];
  const dp = dressed ? dressParts(dress!, 52, m) : null;
  const blink = m === 'idle' && (t * 0.8 + id.length * 0.37) % 3.2 < 0.13;
  const lx = look.x * 2.4, ly = look.y * 1.6;
  const ex = [36, 64], ey = 52;

  // shoulders + cloth
  let body = `<path d="M6 132C6 110 24 99 50 99C76 99 94 110 94 132Z" fill="${c.cl}" ${sw()}/><path d="M50 99C76 99 94 110 94 132H66C66 116 60 105 50 99Z" fill="${c.cl2}" opacity=".55"/>`;
  if (!dressed && id === 'you') body += `<path d="M30 100C34 112 40 120 50 122C60 120 66 112 70 100" fill="${c.sk}" ${sw(2.5)}/><path d="M24 112l-6 20M76 112l6 20" ${sw(2.5)}/>`;
  if (!dressed && id === 'kyle') body += `<path d="M32 101C36 118 42 124 50 126C58 124 64 118 68 101" fill="${c.sk}" ${sw(2.5)}/><path d="M36 106c4 14 24 14 28 0" fill="none" stroke="#f0b429" stroke-width="3"/><circle cx="50" cy="122" r="4" fill="#f0b429" ${sw(2)}/>`;
  if (!dressed && id === 'doris') body += `<path d="M34 100C38 110 44 114 50 114C56 114 62 110 66 100" fill="${c.sk}" ${sw(2.5)}/><g fill="#fff" ${sw(1.5)}><circle cx="36" cy="106" r="3"/><circle cx="41" cy="111" r="3"/><circle cx="48" cy="114" r="3"/><circle cx="55" cy="113" r="3"/><circle cx="61" cy="109" r="3"/></g><path d="M50 99V132" ${sw(2)}/>`;
  if (!dressed && id === 'sniper') body = `<path d="M6 96C0 40 22 4 50 4C78 4 100 40 94 96L82 112H18Z" fill="${c.hr}" ${sw()}/>` + body + `<path d="M26 104C26 128 74 128 74 104" fill="#1b2a30" ${sw()}/><path d="M42 112v14M58 112v14" ${sw(2)}/>`;
  if (!dressed && id === 'tom') body += `<path d="M38 99L50 128L62 99" fill="${c.sk}" ${sw(2.5)}/><path d="M34 100L50 130L66 100L66 132H34Z" fill="#7a4a2a" ${sw(2.5)}/><circle cx="50" cy="116" r="2" fill="#f0b429"/><circle cx="50" cy="124" r="2" fill="#f0b429"/>`;
  if (id === 'gavel') body += `<path d="M6 132C6 110 24 99 50 99C76 99 94 110 94 132Z" fill="${c.cl}" ${sw()}/><g stroke="#1a1414" stroke-width="3"><path d="M20 107v25M32 102v30M44 99v33M56 99v33M68 102v30M80 107v25" opacity=".85"/></g><path d="M40 97l10 8l10-8l-4 10l-6-3l-6 3z" fill="#d1261b" ${sw(2.5)}/>`;

  const neck = `<path d="M40 80v22c4 5 16 5 20 0V80z" fill="${c.sk2}" ${sw()}/>`;
  const ears = `<circle cx="19.5" cy="56" r="7" fill="${c.sk}" ${sw()}/><circle cx="80.5" cy="56" r="7" fill="${c.sk}" ${sw()}/><path d="M18 54q3 3 0 6M82 54q-3 3 0 6" fill="none" stroke="${c.sk2}" stroke-width="2"/>`;
  const head = `<path d="M50 14C28 14 20 32 21 52C22 70 31 88 50 91C69 88 78 70 79 52C80 32 72 14 50 14Z" fill="${c.sk}" ${sw()}/><path d="M79 52C78 70 69 88 50 91C58 80 64 64 62 40C62 28 58 20 52 14C72 14 80 32 79 52Z" fill="${c.sk2}" opacity=".45"/>`;
  const nose = `<path d="M50 56q-4 8 -1 10q3 1 6 -1" fill="none" stroke="${c.sk2}" stroke-width="2.6" stroke-linecap="round"/>`;
  const cheeks = m === 'love' || m === 'smug' || m === 'shout' ? `<ellipse cx="29" cy="68" rx="6" ry="3.5" fill="#ff7b7b" opacity=".35"/><ellipse cx="71" cy="68" rx="6" ry="3.5" fill="#ff7b7b" opacity=".35"/>` : '';

  const eye = (cx: number, big = 0) => `<ellipse cx="${cx}" cy="${ey}" rx="${6.4 + big}" ry="${6.8 + big}" fill="#fff" ${sw(2.6)}/><circle cx="${cx + lx}" cy="${ey + ly}" r="3.6" fill="#2a1a10"/><circle cx="${cx + lx + 1.3}" cy="${ey + ly - 1.4}" r="1.2" fill="#fff"/>`;
  const brow = (x1: number, y1: number, x2: number, y2: number) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c.hr}" stroke-width="4.6" stroke-linecap="round"/>`;
  let eyes = '', brows = '', mouth = '';
  if (m === 'idle' || m === 'think') {
    eyes = blink ? `<path d="M30 ${ey}q6 4 12 0M58 ${ey}q6 4 12 0" fill="none" ${sw(2.8)}/>` : eye(ex[0]!) + eye(ex[1]!, m === 'think' ? 1.6 : 0);
    brows = m === 'think' ? brow(29, 40, 43, 38) + brow(57, 33, 71, 37) : brow(29, 41, 43, 40) + brow(57, 40, 71, 41);
    mouth = m === 'think' ? `<path d="M41 74q9 -3 18 1" fill="none" ${sw()}/>` : `<path d="M41 72q9 5 18 0" fill="none" ${sw()}/>`;
  }
  if (m === 'smug') {
    eyes = `<path d="M29 ${ey + 2}q7 -9 14 0" fill="none" ${sw(3)}/><path d="M57 ${ey + 2}q7 -9 14 0" fill="none" ${sw(3)}/>`;
    brows = brow(29, 40, 43, 42) + brow(57, 36, 71, 34);
    mouth = `<path d="M37 70q14 14 28 -6" fill="#fff" ${sw()}/><path d="M64 64l5 -3" ${sw(2)} fill="none"/>`;
  }
  if (m === 'shout') {
    eyes = eye(ex[0]!, 1.2) + eye(ex[1]!, 1.2);
    brows = brow(28, 38, 44, 46) + brow(72, 38, 56, 46);
    mouth = `<path d="M36 66Q50 60 64 66Q66 90 50 90Q34 90 36 66Z" fill="#7a1c1c" ${sw()}/><path d="M38 66Q50 62 62 66L61 71Q50 68 39 71Z" fill="#fff"/><path d="M42 82Q50 74 58 82Q50 90 42 82Z" fill="#e0707a"/>`;
  }
  if (m === 'strain') {
    eyes = `<path d="M30 ${ey - 4}l13 6l-13 6M70 ${ey - 4}l-13 6l13 6" fill="none" ${sw(3.2)}/>`;
    brows = brow(27, 38, 44, 46) + brow(73, 38, 56, 46);
    mouth = `<rect x="35" y="66" width="30" height="15" rx="5" fill="#fff" ${sw()}/><path d="M43 66v15M50 66v15M57 66v15M35 73.5h30" ${sw(1.8)} fill="none"/>`;
  }
  if (m === 'ouch') {
    eyes = eye(ex[0]!, 1) + eye(ex[1]!, 1) + `<path d="M33 62q-3 12 -1 24M67 62q3 12 1 24" stroke="#4aa8ff" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    brows = brow(28, 44, 43, 38) + brow(72, 44, 57, 38);
    mouth = `<path d="M38 80q12 -14 24 0q-12 -5 -24 0Z" fill="#7a1c1c" ${sw()}/>`;
  }
  if (m === 'ko') {
    eyes = `<path d="M31 ${ey - 5}l11 11m0-11l-11 11M58 ${ey - 5}l11 11m0-11l-11 11" fill="none" ${sw(3.2)}/>`;
    brows = brow(28, 42, 43, 40) + brow(72, 42, 57, 40);
    mouth = `<path d="M38 74q12 -8 24 0" fill="#7a1c1c" ${sw()}/><path d="M50 75q1 11 8 9q3 -6 -2 -9z" fill="#e0707a" ${sw(2)}/>`;
  }
  if (m === 'love') {
    const h = (cx: number) => `<path d="M${cx} ${ey + 8}C${cx - 14} ${ey - 2} ${cx - 8} ${ey - 13} ${cx} ${ey - 5}C${cx + 8} ${ey - 13} ${cx + 14} ${ey - 2} ${cx} ${ey + 8}Z" fill="#e5283d" ${sw(2.4)}/><circle cx="${cx - 3}" cy="${ey - 4}" r="1.4" fill="#fff"/>`;
    eyes = h(ex[0]!) + h(ex[1]!);
    brows = brow(29, 36, 43, 36) + brow(57, 36, 71, 36);
    mouth = `<path d="M37 68Q50 92 63 68Z" fill="#7a1c1c" ${sw()}/><path d="M39 68Q50 72 61 68L59 72Q50 76 41 72Z" fill="#fff"/>`;
  }

  // per-character top layers
  let top = '';
  if (!dressed && id === 'you') top = `<path d="M21 46C20 24 34 10 50 10C66 10 80 24 79 46C74 32 64 26 50 26C36 26 26 32 21 46Z" fill="${c.hr}" ${sw()}/><path d="M20 38C36 32 64 32 80 38L80 46C64 40 36 40 20 46Z" fill="#fff" ${sw(2.6)}/><path d="M50 36l1.6 3.4l3.6 .4l-2.7 2.5l.8 3.6l-3.3 -1.9l-3.3 1.9l.8 -3.6l-2.7 -2.5l3.6 -.4z" fill="#d1261b"/>`;
  if (!dressed && id === 'doris') top = `<circle cx="50" cy="8" r="12" fill="${c.hr}" ${sw()}/><path d="M50 2c-3 4 -3 10 0 14" fill="none" stroke="#fff" stroke-width="1.6" opacity=".7"/><path d="M20 52C16 24 32 14 50 14C68 14 84 24 80 52C76 36 66 28 50 28C34 28 24 36 20 52Z" fill="${c.hr}" ${sw()}/><g fill="#ffffff55" stroke="#c9a14a" stroke-width="3"><circle cx="36" cy="${ey}" r="10.5"/><circle cx="64" cy="${ey}" r="10.5"/></g><path d="M46.5 ${ey}h7" stroke="#c9a14a" stroke-width="3" fill="none"/><path d="M28 ${46 + ((t * 30) % 12)}l5 -5" stroke="#fff" stroke-width="3" opacity="${(t * 0.7) % 1 < 0.2 ? 1 : 0}"/><path d="M42 80q8 4 16 0" fill="none" stroke="${c.sk2}" stroke-width="1.8" opacity=".6"/>`;
  if (!dressed && id === 'kyle') top = `<path d="M18 40C18 16 34 8 52 8C70 8 84 18 82 40Z" fill="#d62f2f" ${sw()}/><path d="M60 14C70 16 78 24 80 36" fill="none" stroke="#fff" stroke-width="2" opacity=".35"/><path d="M78 36H98L90 44H72Z" fill="#a31f1f" ${sw()}/><circle cx="50" cy="9" r="3.4" fill="#fff" ${sw(2)}/><path d="M47 18l-6 10h9l-6 11" fill="none" stroke="#ffd400" stroke-width="3.6"/>`;
  if (!dressed && id === 'sniper') {
    const down = m === 'ouch' || m === 'ko' ? 7 : 0;
    top = `<path d="M20 54C20 26 34 14 50 14C66 14 80 26 80 54C74 38 64 30 50 30C36 30 26 38 20 54Z" fill="${c.hr}" ${sw()}/><path d="M14 60C12 30 28 8 50 8C72 8 88 30 86 60" fill="none" ${sw()}/><g transform="translate(0 ${down})"><path d="M22 44H78C78 58 66 62 56 58Q50 54 44 58C34 62 22 58 22 44Z" fill="#101418" ${sw(2.6)}/><path d="M27 47l10 0M62 47l10 0" stroke="#7fe0ff" stroke-width="2.6" opacity="${(t * 1.1) % 2 < 0.3 ? 1 : 0.35}"/></g>`;
  }
  if (!dressed && id === 'tom') top = `<path d="M24 36C28 22 40 20 50 22C60 20 72 22 76 36C70 28 60 26 50 28C40 26 30 28 24 36Z" fill="${c.hr}" ${sw(2)}/><path d="M24 33C34 21 66 21 76 33" fill="none" stroke="#5a3418" stroke-width="2"/><g fill="none" stroke="#6b4a1c" stroke-width="3"><circle cx="36" cy="${ey}" r="9.5"/><circle cx="64" cy="${ey}" r="9.5"/><path d="M45.5 ${ey}h9"/></g><path d="M30 71Q50 62 70 71Q62 84 50 80Q38 84 30 71Z" fill="${c.hr}" ${sw(2.4)}/>`;
  if (id === 'gavel') {
    const lift = m === 'shout' ? -4 : 0;
    top = `<g transform="translate(0 ${lift})"><ellipse cx="50" cy="26" rx="38" ry="7" fill="#1d1a1a" ${sw()}/><path d="M26 26C24 4 76 4 74 26Z" fill="#2b2626" ${sw()}/><path d="M26 22H74" stroke="#d1261b" stroke-width="4"/><path d="M36 10C42 6 52 6 58 8" stroke="#fff" stroke-width="2" opacity=".35" fill="none"/></g><path d="M50 71C42 66 30 64 26 70C24 76 32 80 38 76C42 74 46 74 50 76C54 74 58 74 62 76C68 80 76 76 74 70C70 64 58 66 50 71Z" fill="${c.hr}" ${sw(2.4)} transform="translate(0 ${Math.sin(t * 7) * 0.8})"/><path d="M26 70q-8 -2 -6 -9M74 70q8 -2 6 -9" fill="none" ${sw(2.4)}/>`;
  }
  const sweat = m === 'strain' || m === 'shout' ? `<path d="M${84 + Math.sin(t * 10) * 2} ${24 + ((t * 60) % 26)}q7 10 0 15q-7 -5 0 -15z" fill="#8fd3ff" ${sw(2)}/>` : '';
  const hoodUnder = id === 'sniper' ? '' : '';
  void hoodUnder;
  if (dp) { top = dp.hat; }
  return `<svg viewBox="0 0 100 132" class="bust" overflow="visible">${dp ? dp.back : ''}${body}${dp ? dp.bodyX : ''}${neck}${ears}${head}${nose}${cheeks}${dp ? dp.under : ''}${eyes}${brows}${mouth}${dp ? dp.over : ''}${top}${sweat}</svg>`;
}

export const glove = (color: string) =>
  `<svg viewBox="0 0 60 60" class="gl"><path d="M10 34C6 18 16 6 32 6C48 6 56 16 54 32C53 44 46 52 34 52H24C16 52 12 44 10 34Z" fill="${color}" ${sw(3.2)}/><path d="M18 14C24 10 34 10 40 12" stroke="#fff" stroke-width="3.4" opacity=".4" fill="none" stroke-linecap="round"/><path d="M8 30C2 30 2 42 10 42" fill="${color}" ${sw(3)}/><rect x="14" y="50" width="26" height="9" rx="3" fill="#f6f1e1" ${sw(2.6)}/></svg>`;
