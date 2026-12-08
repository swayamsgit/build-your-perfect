import type { CSSProperties, ReactNode } from 'react';
import type { Seat } from './logic';
import type { Mode } from '../shared/modes';

/* A hand-drawn scene that fills up as the player wins things. */

const has = (seat: Seat, name: string) => seat.picks.find((p) => p.item.name === name);
const pop = (seat: Seat, name: string, base: number, step: number) => {
  const i = seat.picks.findIndex((p) => p.item.name === name);
  if (i < 0) return null;
  return { className: 'sc-in', style: { animationDelay: `${base + i * step}ms` } as CSSProperties };
};

export const DeskScene = ({ seat, base = 0, step = 120, crop }: { seat: Seat; base?: number; step?: number; crop?: boolean }) => {
  const g = (name: string, children: ReactNode) => {
    const a = pop(seat, name, base, step);
    return a ? <g {...a}>{children}</g> : null;
  };
  const standing = !!has(seat, 'Standing desk');
  const up = standing ? -16 : 0;
  return (
    <svg className="sc" viewBox={crop ? '0 64 300 126' : '0 0 300 200'} role="img" aria-label="Your battlestation">
      <rect width="300" height="200" fill="#1b2a2a" />
      <rect y="0" width="300" height="150" fill="#22403a" />
      <g fill="#2b5249"><rect x="0" y="0" width="300" height="3" /><rect x="0" y="146" width="300" height="4" fill="#173029" /></g>
      <rect y="150" width="300" height="50" fill="#3a2f2a" />
      <g stroke="#2e2521" strokeWidth="1.5"><path d="M0 164H300M0 180H300M60 150V200M140 150V200M220 150V200" /></g>
      {/* window */}
      <g><rect x="130" y="12" width="46" height="40" rx="3" fill="#0e1c33" stroke="#0b1511" strokeWidth="3" /><path d="M153 12V52M130 32H176" stroke="#0b1511" strokeWidth="2" /><circle cx="162" cy="24" r="5" fill="#f6e8c3" /></g>
      {g('Fibre internet', (
        <g><rect x="226" y="52" width="52" height="4" fill="#0b1511" /><rect x="236" y="42" width="32" height="10" rx="2" fill="#f4f1ea" stroke="#111" strokeWidth="1.5" /><circle cx="242" cy="47" r="1.6" className="blink" fill="#3ddc84" /><circle cx="248" cy="47" r="1.6" className="blink b2" fill="#3ddc84" /><path d="M252 36a8 8 0 0 1 12 0M249 31a13 13 0 0 1 18 0" stroke="#7de3ff" strokeWidth="2" fill="none" strokeLinecap="round" className="wifi" /></g>
      ))}
      {g('Noise-cancelling headphones', (
        <g transform="translate(40 58)"><path d="M0 -8v6" stroke="#111" strokeWidth="2" /><path d="M-11 12v-8a11 11 0 0 1 22 0v8" fill="none" stroke="#e8e8e8" strokeWidth="3.5" /><rect x="-15" y="9" width="9" height="15" rx="4" fill="#d1261b" stroke="#111" strokeWidth="1.5" /><rect x="6" y="9" width="9" height="15" rx="4" fill="#d1261b" stroke="#111" strokeWidth="1.5" /></g>
      ))}
      {g('Light-up RGB strip', (
        <g><defs><linearGradient id="rgb" x1="0" x2="1"><stop offset="0" stopColor="#ff2e63" /><stop offset=".33" stopColor="#ffd23f" /><stop offset=".66" stopColor="#2de2e6" /><stop offset="1" stopColor="#a23cff" /></linearGradient></defs><rect x="62" y="150" width="224" height="30" fill="url(#rgb)" opacity=".16" className="rgbglow" /><rect x="64" y="141" width="220" height="3" rx="1.5" fill="url(#rgb)" className="rgbstrip" /></g>
      ))}
      {/* chair */}
      {g('Ergonomic chair', (
        <g><path d="M14 176h42M35 168v10" stroke="#111" strokeWidth="3" /><circle cx="16" cy="180" r="3" fill="#111" /><circle cx="54" cy="180" r="3" fill="#111" /><rect x="14" y="150" width="44" height="12" rx="5" fill="#1d1f2b" stroke="#111" strokeWidth="2" /><path d="M20 150C16 118 18 100 28 92c8-4 16 0 18 10 3 14 4 30 4 48z" fill="#2a2d3f" stroke="#111" strokeWidth="2" /><rect x="22" y="104" width="22" height="10" rx="3" fill="#06d6a0" opacity=".85" /></g>
      ))}
      {/* desk */}
      <g style={{ transform: `translateY(${up}px)`, transition: 'transform .8s cubic-bezier(.3,1.5,.4,1)' }}>
        <rect x="58" y="128" width="228" height="7" rx="2" fill="#b9854f" stroke="#111" strokeWidth="2" />
        <rect x="62" y="135" width="220" height="3" fill="#7a5530" />
        {!standing && <g stroke="#111" strokeWidth="2"><rect x="66" y="138" width="7" height="42" fill="#2c2c34" /><rect x="271" y="138" width="7" height="42" fill="#2c2c34" /></g>}
        {standing && <g stroke="#111" strokeWidth="2"><rect x="66" y="138" width="7" height="58" fill="#2c2c34" /><rect x="271" y="138" width="7" height="58" fill="#2c2c34" /><rect x="120" y="138" width="100" height="5" fill="#2c2c34" /><rect x="236" y="144" width="26" height="9" rx="2" fill="#111" /><path d="M244 150l4-4 4 4" fill="none" stroke="#3ddc84" strokeWidth="1.6" /></g>}
        {!seat.picks.length && <g transform="rotate(-6 100 118)"><rect x="90" y="108" width="26" height="22" fill="#ffd23f" stroke="#111" strokeWidth="1.5" /><path d="M95 118h16M95 123h10" stroke="#111" strokeWidth="1.5" /></g>}
        {g('Ultrawide monitor', (
          <g><path d="M148 128l-4 -8h12l-4 8z" fill="#222" /><rect x="132" y="126" width="36" height="3" rx="1" fill="#222" /><rect x="90" y="74" width="120" height="46" rx="4" fill="#0b0f14" stroke="#111" strokeWidth="3" /><rect x="94" y="78" width="112" height="38" rx="2" fill="#12385c" /><path d="M94 116l30-24 22 14 24-20 36 30z" fill="#1f6aa5" opacity=".7" /><circle cx="190" cy="90" r="6" fill="#ffd23f" opacity=".9" /><rect x="94" y="78" width="112" height="38" rx="2" fill="url(#sheen)" opacity=".18" /></g>
        ))}
        {g('Cooling pad', (<g><rect x="108" y="124" width="84" height="4" rx="1.5" fill="#2f8cff" stroke="#111" strokeWidth="1.5" /><path d="M118 126h64" stroke="#bfe0ff" strokeWidth="1" strokeDasharray="3 3" /></g>))}
        {g('Mechanical keyboard', (
          <g><rect x="116" y="119" width="68" height="8" rx="2" fill="#2a2d3a" stroke="#111" strokeWidth="1.5" />{Array.from({ length: 14 }, (_, i) => <rect key={i} x={118 + i * 4.6} y={121} width="3.4" height="2.2" fill={i % 5 === 0 ? '#ff5d8f' : '#e9e6dc'} />)}{Array.from({ length: 12 }, (_, i) => <rect key={i} x={120 + i * 4.8} y={124.3} width="3.4" height="2.2" fill="#e9e6dc" />)}</g>
        ))}
        {g('Precision mouse', (<g><ellipse cx="198" cy="124" rx="5.5" ry="3.6" fill="#e9e6dc" stroke="#111" strokeWidth="1.5" /><path d="M198 120.5v3" stroke="#111" strokeWidth="1" /></g>))}
        {g('Warm desk lamp', (
          <g><path d="M70 126l-10 -22" stroke="#111" strokeWidth="3" /><path d="M60 104l14-8" stroke="#111" strokeWidth="3" /><path d="M66 92l16 6l-4 8l-14-6z" fill="#ffb347" stroke="#111" strokeWidth="1.5" /><rect x="64" y="124" width="16" height="4" rx="1" fill="#111" /><polygon points="68,102 88,102 112,128 62,128" fill="#ffd27a" opacity=".22" className="lampglow" /></g>
        ))}
        {g('Old floppy drive', (<g><rect x="212" y="115" width="26" height="12" rx="1.5" fill="#cfc7ad" stroke="#111" strokeWidth="1.5" /><rect x="216" y="120" width="14" height="2" fill="#333" /><rect x="224" y="108" width="12" height="12" fill="#2b2b2b" stroke="#111" strokeWidth="1" transform="rotate(-8 230 114)" /></g>))}
        {g('Cup warmer', (<g><rect x="244" y="124" width="14" height="4" rx="1" fill="#555" stroke="#111" strokeWidth="1" /><rect x="246" y="115" width="10" height="10" rx="1.5" fill="#f4f1ea" stroke="#111" strokeWidth="1.5" /><path d="M256 118h3a2.6 2.6 0 0 1 0 5h-3" fill="none" stroke="#111" strokeWidth="1.5" /><path d="M249 112q-3 -4 0 -7M253 112q-3 -4 0 -7" fill="none" stroke="#fff" strokeWidth="1.2" opacity=".7" className="steam" /></g>))}
        {g('Desk plant', (<g><path d="M266 128h14l-2 -12h-10z" fill="#c25a3a" stroke="#111" strokeWidth="1.5" /><path d="M273 116c-10 -8 -12 -16 -8 -22 6 2 10 10 8 22zM273 116c6 -8 14 -10 18 -8 -2 8 -10 10 -18 8zM273 116c-2 -12 2 -20 8 -22 2 8 -2 16 -8 22z" fill="#3ddc84" stroke="#111" strokeWidth="1.2" className="sway" /></g>))}
      </g>
      {g('Surge protector', (
        <g><path d="M96 138C96 160 120 164 128 170M260 138C262 160 190 164 172 170" stroke="#111" strokeWidth="2" fill="none" /><rect x="120" y="168" width="60" height="10" rx="3" fill="#f4f1ea" stroke="#111" strokeWidth="2" /><g fill="#111">{[0, 1, 2, 3].map((i) => <rect key={i} x={128 + i * 12} y="171" width="6" height="4" />)}</g><circle cx="174" cy="173" r="1.6" fill="#d1261b" /></g>
      ))}
      <defs><linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" /><stop offset=".4" stopColor="#fff" stopOpacity="0" /></linearGradient></defs>
    </svg>
  );
};

/* Everything else: items laid out on a themed backdrop */
type Kind = 'table' | 'outdoor' | 'dark' | 'stage' | 'room';
const KIND: Record<string, Kind> = {
  meal: 'table', dessert: 'table', pizza: 'table', morning: 'table',
  trip: 'outdoor', island: 'outdoor', weekend: 'outdoor', pet: 'outdoor',
  bunker: 'dark', lair: 'dark', crew: 'dark',
  band: 'stage', power: 'stage', party: 'stage', startup: 'stage',
};

const Backdrop = ({ kind, color }: { kind: Kind; color: string }) => {
  if (kind === 'table') {
    return (
      <g>
        <rect width="300" height="200" fill={color} />
        <rect width="300" height="200" fill="#000" opacity=".25" />
        <g fill="#fff" opacity=".16">{Array.from({ length: 10 }, (_, i) => <rect key={i} x={i * 32 - 8} y="0" width="16" height="200" />)}</g>
        <g fill="#fff" opacity=".12">{Array.from({ length: 7 }, (_, i) => <rect key={i} x="0" y={i * 32 - 4} width="300" height="14" />)}</g>
        <ellipse cx="150" cy="154" rx="138" ry="40" fill="#000" opacity=".3" />
        <ellipse cx="150" cy="146" rx="138" ry="40" fill="#f4f1ea" stroke="#111" strokeWidth="3" />
        <ellipse cx="150" cy="146" rx="112" ry="30" fill="#e5dfcf" stroke="#111" strokeWidth="1.5" />
      </g>
    );
  }
  if (kind === 'outdoor') {
    return (
      <g>
        <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3aa0e8" /><stop offset="1" stopColor="#ffd7a1" /></linearGradient></defs>
        <rect width="300" height="200" fill="url(#sky)" />
        <circle cx="236" cy="48" r="22" fill="#fff2b3" stroke="#111" strokeWidth="2.5" />
        <g fill="#fff" opacity=".9"><ellipse cx="60" cy="40" rx="30" ry="9" /><ellipse cx="82" cy="34" rx="20" ry="9" /><ellipse cx="170" cy="62" rx="26" ry="7" /></g>
        <path d="M0 126q60 -22 130 -4t170 -8v90H0z" fill={color} stroke="#111" strokeWidth="3" />
        <path d="M0 160q80 -14 150 0t150 -6v46H0z" fill="#e9c98a" stroke="#111" strokeWidth="3" />
      </g>
    );
  }
  if (kind === 'dark') {
    return (
      <g>
        <rect width="300" height="200" fill="#2a2d31" />
        <g stroke="#1d1f22" strokeWidth="2">{[0, 40, 80, 120].map((y) => <path key={y} d={`M0 ${y}H300`} />)}{[30, 90, 150, 210, 270].map((x) => <path key={x} d={`M${x} 0V150`} />)}</g>
        <path d="M150 0V20" stroke="#111" strokeWidth="3" /><path d="M126 36l12 -16h24l12 16z" fill="#ffb347" stroke="#111" strokeWidth="2" />
        <polygon points="130,36 170,36 230,170 70,170" fill="#ffd27a" opacity=".12" className="lampglow" />
        <rect y="150" width="300" height="50" fill="#3a3d42" />
        <g>{Array.from({ length: 12 }, (_, i) => <polygon key={i} points={`${i * 28 - 10},196 ${i * 28 + 8},196 ${i * 28 + 20},178 ${i * 28 + 2},178`} fill={i % 2 ? '#111' : color} opacity=".85" />)}</g>
        <rect y="150" width="300" height="3" fill="#111" />
      </g>
    );
  }
  if (kind === 'stage') {
    return (
      <g>
        <rect width="300" height="200" fill="#16102a" />
        <g fill={color} opacity=".95"><path d="M0 0h58q-8 70 -10 150H0z" /><path d="M300 0h-58q8 70 10 150h48z" /></g>
        <g stroke="#000" opacity=".25" strokeWidth="3">{[14, 28, 42].map((x) => <path key={x} d={`M${x} 0V150`} />)}{[258, 272, 286].map((x) => <path key={x} d={`M${x} 0V150`} />)}</g>
        <polygon points="130,0 170,0 250,150 50,150" fill="#fff6c8" opacity=".14" className="lampglow" />
        <rect y="146" width="300" height="54" fill="#6b4a2b" stroke="#111" strokeWidth="3" />
        <g stroke="#4d3320" strokeWidth="2">{[0, 50, 100, 150, 200, 250].map((x) => <path key={x} d={`M${x} 146L${x - 14} 200`} />)}</g>
        <g fill="#ffd23f">{[40, 90, 150, 210, 260].map((x) => <circle key={x} cx={x} cy="10" r="4" className="blink" />)}</g>
      </g>
    );
  }
  return (
    <g>
      <rect width="300" height="200" fill={color} />
      <rect width="300" height="200" fill="#000" opacity=".3" />
      <g fill="#fff" opacity=".07">{Array.from({ length: 9 }, (_, i) => <circle key={i} cx={20 + i * 34} cy={24 + (i % 3) * 14} r={30 + (i % 4) * 6} />)}</g>
      <rect x="196" y="22" width="64" height="46" rx="3" fill="#0e1c33" stroke="#111" strokeWidth="3" /><path d="M228 22V68M196 45H260" stroke="#111" strokeWidth="2" />
      <rect y="150" width="300" height="50" fill="#8a5a33" stroke="#111" strokeWidth="3" />
      <g stroke="#6a4325" strokeWidth="2">{[160, 176, 192].map((y) => <path key={y} d={`M0 ${y}H300`} />)}</g>
      <ellipse cx="150" cy="172" rx="120" ry="14" fill="#d1261b" opacity=".85" stroke="#111" strokeWidth="2" />
    </g>
  );
};

export const SpreadScene = ({ seat, mode, base = 0, step = 120 }: { seat: Seat; mode: Mode; base?: number; step?: number }) => {
  const n = seat.picks.length;
  const kind = KIND[mode.id] ?? 'room';
  const pos = kind === 'table'
    ? [[56, 112], [150, 96], [244, 112], [104, 140], [196, 140]]
    : [[48, 104], [150, 90], [252, 104], [98, 144], [202, 144]];
  return (
    <svg className="sc" viewBox="0 0 300 200" role="img" aria-label="Your build">
      <Backdrop kind={kind} color={mode.color} />
      {!n && <text x="150" y="160" textAnchor="middle" fontFamily="Bangers, Impact, sans-serif" fontSize="20" fill="#111" opacity=".4">NOTHING YET</text>}
      {seat.picks.map((p, i) => {
        const [x = 150, y = 120] = pos[i] ?? [150, 120];
        return (
          <g key={p.item.id} className="sc-in" style={{ animationDelay: `${base + i * step}ms`, transformOrigin: `${x}px ${y}px` }}>
            <ellipse cx={x} cy={y + 22} rx="22" ry="5" fill="#000" opacity=".3" />
            <text x={x} y={y + 16} textAnchor="middle" fontSize="46">{p.item.emoji}</text>
            <circle cx={x} cy={y - 2} r="27" fill="#fff" opacity=".13" /><rect x={x - 38} y={y + 26} width="76" height="12" rx="3" fill="#111" />
            <text x={x} y={y + 35.5} textAnchor="middle" fontFamily="ui-monospace, monospace" fontWeight="700" fontSize="8" fill="#ffd23f">{p.item.name.length > 17 ? p.item.name.slice(0, 16) + '…' : p.item.name}</text>
          </g>
        );
      })}
    </svg>
  );
};

export const BuildScene = ({ seat, mode, base, step, crop }: { seat: Seat; mode: Mode; base?: number; step?: number; crop?: boolean }) =>
  mode.id === 'desk' ? <DeskScene seat={seat} crop={!!crop} {...(base !== undefined ? { base } : {})} {...(step !== undefined ? { step } : {})} /> : <SpreadScene seat={seat} mode={mode} {...(base !== undefined ? { base } : {})} {...(step !== undefined ? { step } : {})} />;
