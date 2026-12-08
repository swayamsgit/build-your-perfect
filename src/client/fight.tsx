import { BuildScene } from './scene';
import { Pic } from './pic';
import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { MODES, tierOf, type Item, type Mode } from '../shared/modes';
import { BOTS, BUDGET, MAX_PICKS, ROUNDS, dailyModeFor, emojiLine, grade, hashStr, seatLeft, seatScore, seatSpent, todayKey, type Seat } from '../shared/engine';
import type { InitResponse } from '../shared/api';
import { postComment } from './api';
import type { UiMode } from './plain';
import { CUR, dressFor, nameOf, ThemeStudio } from './themes';
import type { Theme } from '../shared/theme';
import { reduce, TICK, type G, type Remote } from './logic';
import { BackBtn, Count, LeaveConfirm, type Meta, PurseChip } from './ui';
import { bust, CAST, glove, type CastId, type Mood } from './cast';
import { sfx } from './sfx';

/* ---------------------------------------------------------------- bits */

const RIVALS: CastId[] = ['doris', 'kyle', 'sniper', 'tom'];
export const faceFor = (s: Seat): CastId => (s.kind === 'bot' ? (s.id as CastId) : RIVALS[hashStr(s.name) % 4]!);
const short = (n: string, k = 12) => (n.length > k ? n.slice(0, k - 1) + '…' : n);

const Toggle = ({ ui, setUi }: { ui: UiMode; setUi: (u: UiMode) => void }) => (
  <div className="uitoggle">
    <button className={ui === 'fight' ? 'on' : ''} onClick={() => setUi('fight')}>Fight Night</button>
    <button className={ui === 'plain' ? 'on' : ''} onClick={() => setUi('plain')}>Plain</button>
    <button className={ui === 'custom' ? 'on' : ''} onClick={() => setUi('custom')}>Custom</button>
  </div>
);
const useTicker = (ms = 110) => {
  const [t, setT] = useState(0);
  useEffect(() => {
    const t0 = performance.now();
    const i = setInterval(() => setT((performance.now() - t0) / 1000), ms);
    return () => clearInterval(i);
  }, [ms]);
  return t;
};

export const Face = ({ id, mood = 'idle', look, cls = '' }: { id: CastId; mood?: Mood; look?: { x: number; y: number }; cls?: string }) => {
  const t = useTicker();
  return <div className={`bust ${cls}`} dangerouslySetInnerHTML={{ __html: bust(id, mood, t, look, dressFor(id)) }} />;
};

export const StaticFace = ({ id, mood = 'idle', cls = '' }: { id: CastId; mood?: Mood; cls?: string }) => (
  <div className={`bust ${cls}`} dangerouslySetInnerHTML={{ __html: bust(id, mood, 0.4, undefined, dressFor(id)) }} />
);

const Glove = ({ color, cls }: { color: string; cls: string }) => <div className={`glove ${cls}`} dangerouslySetInnerHTML={{ __html: glove(color) }} />;

export const Logo = ({ small = false }: { small?: boolean }) => (
  <svg className={`f-logo ${small ? 'sm' : ''}`} viewBox="40 0 560 366" role="img" aria-label="Build Your Perfect">
    <g transform="translate(40 14) scale(.86)">
      <g stroke="#111" strokeWidth="7" strokeLinejoin="round">
        <path d="M320 18 L408 40 L408 150 Q408 212 320 252 Q232 212 232 150 L232 40 Z" fill="#ffd23f" />
        <path d="M320 34 L394 52 L394 150 Q394 200 320 236 Q246 200 246 150 L246 52 Z" fill="#d1261b" strokeWidth="4" />
        <path d="M320 34 L394 52 L394 150 Q394 200 320 236 Z" fill="#2d6cdf" strokeWidth="4" />
        <path d="M320 34V236" strokeWidth="4" fill="none" />
      </g>
      <g transform="translate(320 126) rotate(40)" stroke="#111" strokeWidth="5" strokeLinejoin="round">
        <rect x="-9" y="-62" width="18" height="130" rx="6" fill="#f6e8c3" />
        <rect x="-36" y="-78" width="72" height="38" rx="10" fill="#fff" />
        <rect x="-36" y="-78" width="14" height="38" fill="#ddd" stroke="none" />
      </g>
      <path d="M320 0l9 18l20 3l-14 14l3 20l-18 -10l-18 10l3 -20l-14 -14l20 -3z" transform="translate(0 6)" fill="#ffd23f" stroke="#111" strokeWidth="4" />
    </g>
    <g fontFamily="Anton" textAnchor="middle">
      <text x="320" y="258" fontSize="26" letterSpacing="14" fill="#ff6a5e">BUILD YOUR</text>
      <text x="324" y="344" fontSize="76" letterSpacing="6" fill="#111" stroke="#111" strokeWidth="10" strokeLinejoin="round">PERFECT</text>
      <text x="320" y="340" fontSize="76" letterSpacing="6" fill="#f6e8c3" stroke="#111" strokeWidth="6" paintOrder="stroke">PERFECT</text>
    </g>
  </svg>
);


const Sound = () => {
  const [m, setM] = useState(sfx.isMuted());
  return (
    <button className="f-snd" aria-label={m ? 'Sound off' : 'Sound on'} onClick={() => { sfx.setMuted(!m); setM(!m); if (m) sfx.tap(); }}>{m ? '🔇' : '🔊'}</button>
  );
};

/* ---------------------------------------------------------------- lines */

const LINES = {
  gavel: {
    bid: ['{p}! My mother bids faster.', '{p}! The moustache approves.', '{p}! Do I hear {q}? Bueller?', '{p}! Somebody get a fan!', '{p}! Going once. Kidding.'],
    soldYou: ['SOLD! To the one sweating less.', 'SOLD! Pay the nice champion.', 'SOLD! Textbook.'],
    soldRival: ['SOLD! Better luck in the next life.', 'SOLD! Pour one out.', 'SOLD! That one stung.'],
    none: ['Nobody wants it? Ouch.'],
  },
  kyle: { bid: ["LET'S GOOO", 'BRO. BRO. BRO.', "I'M BUILT DIFFERENT", 'money is just a number!'], drop: ['my wallet said no...', 'I wanted it anyway. Mostly.'], win: ['EZ. Next.', 'too easy. no notes.'] },
  doris: { bid: ['I had one in 1987.', 'At this price? Gertrude, no.', 'Back in my day: free.'], drop: ['Hmph. Robbery.', 'My knees say no.'], win: ["Sweetie, that's how it's done.", 'Bless your heart.'] },
  sniper: { bid: ['...', 'waiting.', 'I bid when you blink.'], drop: ['noted.', '...fine.'], win: ['.', 'as planned.'] },
  tom: { bid: ['Is that good? Seems good.', 'Asking my wife. Hold on.', 'I counted. Twice.'], drop: ["I'll ask my wife. Out.", 'That is a lot of coins.'], win: ['Oh. I won? Cool.', 'Saved receipt.'] },
  you: { win: ['Mine!', 'Read it and weep.', 'Add it to the shelf.'], lose: ['Tough break.', 'Next lot, then.', 'I wanted that!'], broke: ["I'm tapped out.", 'Wallet is empty. Oof.'] },
} as const;
const pick = <T,>(a: readonly T[], n: number): T => a[Math.abs(Math.floor(n)) % a.length]!;
const fill = (s: string, p: number) => s.replace('{p}', String(p)).replace('{q}', String(p + 1));

/* ---------------------------------------------------------------- shelf */

const Shelf = ({ seat, label, mini, justRound, mode }: { seat: Seat; label: string; mini?: boolean; justRound?: number | undefined; mode?: Mode }) => mode && mode.id === 'desk' && !mini ? (
  <div className="f-shelf scn">
    <div className="f-shelf-h"><span>{label}</span><b>${seatLeft(seat)} left</b></div>
    <BuildScene seat={seat} mode={mode} base={250} step={0} crop />
  </div>
) : mode && mode.id === 'desk' && mini ? (
  <div className="f-rl"><span>{label}</span><b>{seat.picks.map((p) => p.item.emoji).join(' ') || '…'}</b><i>${seatLeft(seat)} left</i></div>
) : (
  <div className={`f-shelf ${mini ? 'mini' : ''}`}>
    <div className="f-shelf-h"><span>{label}</span><b className={mini ? "rv" : ""}>${seatLeft(seat)} left</b></div>
    <div className="f-slots">
      {Array.from({ length: MAX_PICKS }, (_, i) => {
        const p = seat.picks[i];
        return (
          <div key={i} className={`f-slot ${p ? 'full' : ''} ${p && p.round === justRound ? 'new' : ''}`}>
            {p ? (<><span className="e"><Pic item={p.item} /></span><i>${p.paid}</i></>) : <span className="ph">{i + 1}</span>}
          </div>
        );
      })}
    </div>
    <div className="f-board" />
  </div>
);

/* ---------------------------------------------------------------- arena */

const Arena = () => (
  <svg className="f-arena" viewBox="0 0 390 520" aria-hidden="true">
    <rect width="390" height="520" style={{ fill: 'var(--a-bg, #14102b)' }} />
    <polygon points="165,0 225,0 340,400 50,400" fill="#fff6c8" opacity=".1" />
    <g style={{ fill: 'var(--a-c1, #2c2358)' }}>{[30, 82, 140, 205, 262, 322, 372].map((x, i) => <circle key={i} className="cr" style={{ animationDelay: `${i * 0.17}s` }} cx={x} cy={166 + (i % 2) * 6} r="21" />)}<rect y="178" width="390" height="40" /></g>
    <g style={{ fill: 'var(--a-c2, #3b2f76)' }}>{[8, 60, 112, 172, 232, 292, 346].map((x, i) => <circle key={i} className="cr" style={{ animationDelay: `${i * 0.23}s` }} cx={x} cy={206 + (i % 2) * 5} r="24" />)}<rect y="218" width="390" height="60" /></g>
    <g style={{ fill: 'var(--a-c3, #52409e)' }} opacity=".8"><path d="M44 184l4 -10l4 10z M300 190l4 -10l4 10z M158 182l4 -10l4 10z" /></g>
    <rect y="396" width="390" height="124" style={{ fill: 'var(--a-mat, #c9302c)' }} />
    <polygon points="0,396 390,396 390,424 0,424" style={{ fill: 'var(--a-mat2, #8e1f1c)' }} />
    <g stroke="#f6e8c3" strokeWidth="4" opacity=".9"><path d="M0 468H390" /></g>
    <rect x="22" y="262" width="14" height="138" fill="#222" stroke="#111" strokeWidth="3" />
    <rect x="354" y="262" width="14" height="138" fill="#222" stroke="#111" strokeWidth="3" />
    <g fill="none" strokeWidth="8"><path d="M29 286H361" style={{ stroke: 'var(--a-r1, #1d4ed8)' }} /><path d="M29 326H361" style={{ stroke: 'var(--a-r2, #f6e8c3)' }} /><path d="M29 366H361" style={{ stroke: 'var(--a-r3, #d1261b)' }} /></g>
    <g fill="none" stroke="#111" strokeWidth="2.5" opacity=".4"><path d="M29 282H361M29 322H361M29 362H361" /></g>
  </svg>
);

/* ---------------------------------------------------------------- play */

export const FightPlay = ({ start, onDone, label, remote, onExit, versus }: { start: G; onDone: (g: G) => void; label: string; remote?: Remote; onExit?: () => void; versus?: boolean }) => {
  const [lg, ldispatch] = useReducer(reduce, start);
  const g = remote ? start : lg;
  const dispatch = remote ? remote.dispatch : ldispatch;
  const [sub, setSub] = useState(0);
  const [conf, setConf] = useState(false);
  const [shake, setShake] = useState(0);
  const doneRef = useRef(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [sc, setSc] = useState(1);
  const item = g.setup.items[g.round] as Item;
  const rid = faceFor(g.rival);
  const rname = nameOf(g.rival);
  const first = g.round < 2;

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const f = () => setSc(Math.max(0.5, Math.min(window.innerWidth >= 900 ? 2 : 1.25, el.clientWidth / 390, el.clientHeight / 520)));
    f();
    const ro = new ResizeObserver(f);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const [amt, setAmt] = useState(1);
  useEffect(() => {
    if (remote || g.phase !== 'bidding' || g.turn !== 'rival') return;
    const id = setTimeout(() => dispatch({ t: 'rival' }), g.holder === null ? 1100 : TICK);
    return () => clearTimeout(id);
  }, [g.phase, g.turn, g.price, g.key]);

  useEffect(() => {
    setAmt(Math.min(g.youCap, g.price + 1));
  }, [g.price, g.key, g.youCap]);

  useEffect(() => {
    if (g.phase === 'bidding' && g.price > 0) sfx.punch(g.price);
  }, [g.phase, g.price]);

  useEffect(() => {
    if (g.phase !== 'sold') { setSub(0); return; }
    setShake((s) => s + 1);
    sfx.bell();
    const w = g.outcome?.who;
    const a = setTimeout(() => { setSub(1); if (w === 'you') sfx.win(); else if (w === 'rival') sfx.lose(); }, 520);
    const b = setTimeout(() => setSub(2), 1500);
    const c = remote ? undefined : setTimeout(() => dispatch({ t: 'next' }), 2350);
    return () => { clearTimeout(a); clearTimeout(b); if (c) clearTimeout(c); };
  }, [g.phase, g.round, g.outcome]);

  useEffect(() => {
    if (g.phase === 'done' && !doneRef.current) { doneRef.current = true; onDone(g); }
  }, [g, onDone]);

  const p = g.price;
  const myTurn = g.phase === 'bidding' && g.turn === 'you';
  const canRaise = myTurn && g.youCap > g.price;
  const open = g.holder === null;
  const sold = g.phase === 'sold';
  const w = g.outcome?.who ?? null;
  const tier = tierOf(item.score);
  const goodItem = tier === 'S' || tier === 'A';

  let ym: Mood = 'idle';
  let rm: Mood = 'smug';
  if (!sold) {
    ym = p >= 5 ? 'strain' : p >= 3 ? 'shout' : 'idle';
    rm = p >= 5 ? 'strain' : p >= 3 ? 'shout' : 'smug';
  } else if (w === 'you') {
    ym = sub >= 1 && goodItem ? 'love' : 'smug';
    rm = sub >= 1 ? 'ko' : 'ouch';
  } else if (w === 'rival') {
    rm = sub >= 1 && goodItem ? 'love' : 'smug';
    ym = sub >= 1 ? 'ko' : 'ouch';
  } else { ym = 'think'; rm = 'think'; }

  const seed = g.round * 7 + p * 3 + hashStr(rname);
  const rl = CUR ? { bid: CUR.rivalBid, drop: CUR.rivalDrop, win: CUR.rivalWin } : LINES[rid as 'kyle'];
  let gavelSay: string;
  if (sold) gavelSay = w === 'you' ? pick(CUR?.soldYou ?? LINES.gavel.soldYou, seed) : w === 'rival' ? pick(CUR?.soldRival ?? LINES.gavel.soldRival, seed) : LINES.gavel.none[0];
  else if (open) gavelSay = g.turn === 'you' ? `Lot ${g.round + 1}: ${item.name}! Who opens?` : `Lot ${g.round + 1}: ${item.name}!`;
  else gavelSay = fill(pick(CUR?.gavelBid ?? LINES.gavel.bid, seed), p);
  let rivSay: string;
  if (sold) rivSay = w === 'you' ? pick(rl.drop, seed) : w === 'rival' ? pick(rl.win, seed) : '...';
  else rivSay = open ? (g.turn === 'rival' ? '...' : rid === 'sniper' ? '...' : 'Bring it.') : g.holder === 'you' && g.turn === 'rival' ? '...' : pick(rl.bid, seed + (p >> 1));
  const youSay = sold ? (w === 'you' ? pick(LINES.you.win, seed) : w === 'rival' ? pick(LINES.you.lose, seed) : '') : '';

  const side = g.holder === 'you' ? 'you' : 'riv';
  const fxw = g.holder === 'rival' && g.lastRaise >= 2 ? 'SMASH!' : ['POW!', 'BAM!', 'WHAP!', 'THWACK!', 'KAPOW!'][p % 5]!;
  const loserSide = w === 'you' ? 'riv' : w === 'rival' ? 'you' : null;
  const strain = !sold ? Math.max(0, Math.min(1, (p - 1) / 5)) : 0;
  const shown = sold && w ? g.outcome!.price : p;
  const thinking = g.phase === 'bidding' && g.turn === 'rival';
  const revealWho = w === 'you' ? 'you' : 'riv';

  const foot = sold
    ? w === 'you' ? `${rname.toUpperCase()} THREW IN THE TOWEL · YOU TAKE IT FOR $${g.outcome!.price}`
      : w === 'rival' ? `YOU THREW IN THE TOWEL · ${rname.toUpperCase()} TAKES IT FOR $${g.outcome!.price}` : 'NO TAKERS'
    : first && open ? 'OPEN AT ANY PRICE · OUT-RAISE THEM OR THROW IN THE TOWEL · TOP BID WINS AND PAYS IT' : `TIER ${tier} · REAL SCORE STAYS HIDDEN TILL THE FINAL BELL`;

  return (
    <div className="f-app">
      <div className="f-top">
        {onExit && <BackBtn onClick={() => setConf(true)} label="Exit" />}
        <div className="f-title"><small>Lot {g.round + 1} of {ROUNDS}</small><b>{g.setup.mode.name}</b></div>
        <div className="f-pips">{Array.from({ length: ROUNDS }, (_, i) => <i key={i} className={i < g.round ? 'on' : i === g.round ? 'cur' : ''} />)}</div>
        <Sound />
      </div>
      <div className="f-stagewrap" ref={wrapRef}>
        <div className="f-stagebox" style={{ width: 390 * sc, height: 520 * sc }}>
          <div key={shake} className={`f-stage ${shake > 0 ? 'shake' : ''}`} style={{ transform: `scale(${sc})` }}>
            <Arena />
            <div className="f-belt">
              <div className="f-belt-i" key={g.round}><Pic item={item} /></div>
              <div className="f-belt-n">{item.name}</div>
              <div className={`f-tier t${tier}`}>{tier}</div>
            </div>
            <div className="f-bub l" key={'g' + g.round + '-' + (sold ? 's' : p)}>{gavelSay}</div>
            <div className="f-bub r" key={'r' + g.round + '-' + (sold ? 's' : p >> 1)}>{rivSay}</div>
            {youSay && sub >= 1 && <div className="f-bub y" key={'y' + g.round}>{youSay}</div>}

            <div className="f-ref"><Face id="gavel" mood={sold ? 'smug' : p >= 2 ? 'shout' : 'idle'} look={{ x: 0, y: 0.4 }} /></div>
            <div className="f-placard" key={'pl' + p + sold}>${shown}</div>

            <div className={`f-fighter you ${!sold ? `bob s${Math.round(strain * 4)}` : ''} ${!sold && p > 0 && side === 'you' ? 'jab' : ''} ${loserSide === 'you' ? 'down' : ''} ${w === 'you' ? 'cheer' : ''}`} key={'fy' + (sold ? 's' : p)} style={{ ['--bc' as string]: CAST.you.cl }}>
              <Face id="you" mood={ym} look={{ x: 0.7, y: 0 }} />
            </div>
            <div className={`f-fighter riv ${!sold ? `bob s${Math.round(strain * 4)}` : ''} ${!sold && p > 0 && side === 'riv' ? 'jab' : ''} ${loserSide === 'riv' ? 'down' : ''} ${w === 'rival' ? 'cheer' : ''}`} key={'fr' + (sold ? 's' : p)} style={{ ['--bc' as string]: CAST[rid].cl }}>
              <Face id={rid} mood={rm} look={{ x: -0.7, y: 0 }} />
            </div>
            <Glove color={dressFor('you')?.cl ?? CAST.you.glove} cls={`gy1 ${!sold && p > 0 && side === 'you' ? 'jabg' : ''} ${loserSide === 'you' ? 'dn' : ''}`} />
            <Glove color={dressFor('you')?.cl ?? CAST.you.glove} cls={`gy2 ${!sold && p > 0 && side === 'you' ? 'jabg2' : ''} ${loserSide === 'you' ? 'dn' : ''}`} />
            <Glove color={dressFor(rid)?.cl ?? CAST[rid].glove} cls={`gr1 ${!sold && p > 0 && side === 'riv' ? 'jabg' : ''} ${loserSide === 'riv' ? 'dn' : ''}`} />
            <Glove color={dressFor(rid)?.cl ?? CAST[rid].glove} cls={`gr2 ${!sold && p > 0 && side === 'riv' ? 'jabg2' : ''} ${loserSide === 'riv' ? 'dn' : ''}`} />

            {!sold && p > 0 && <div className={`f-fx ${side}`} key={'fx' + p}>{fxw}</div>}
            {sold && <div className="f-fx bell" key={'bell' + g.round}>DING DING!</div>}
            {sold && loserSide && <div className={`f-towel ${loserSide}`} key={'tw' + g.round}>🏳️</div>}
            {sold && w && (
              <div className={`f-reveal ${revealWho}`} key={'rv' + g.round}>
                <div className="rays" />
                <div className="card">
                  <div className={`f-tier t${tier}`}>{tier}</div>
                  <div className="em"><Pic item={item} /></div>
                  <div className="nm">{item.name}</div>
                  <div className="pd">{w === 'you' ? 'YOURS' : short(rname.toUpperCase(), 10) + "'S"} · ${g.outcome!.price}</div>
                </div>
              </div>
            )}
            {sold && w === 'you' && sub >= 1 && (
              <div className="f-confetti" key={'cf' + g.round}>
                {Array.from({ length: 22 }, (_, i) => <i key={i} style={{ left: `${(i * 47) % 100}%`, background: ['#ffd23f', '#d1261b', '#f6e8c3', '#2d6cdf'][i % 4], animationDelay: `${(i % 7) * 0.08}s`, animationDuration: `${1.8 + (i % 5) * 0.25}s` }} />)}
              </div>
            )}
            <div className="f-foot">{foot}</div>
          </div>
        </div>
      </div>
      <Shelf seat={g.you} mode={g.setup.mode} label="Your shelf" justRound={sold && w === 'you' ? g.round : undefined} />
      <Shelf seat={g.rival} mode={g.setup.mode} label={short(rname, 14)} mini justRound={sold && w === 'rival' ? g.round : undefined} />
      <PurseChip left={seatLeft(g.rival)} name={rname} />
      <div className={`f-bidbar ${myTurn ? 'my' : ''}`}>
        {myTurn && g.youCap >= 1 && canRaise ? (
          <>
            <div className="row">
              <button className="step" onClick={() => setAmt((a) => Math.max(g.price + 1, a - 1))} aria-label="Lower bid">−</button>
              <div className="amt">${amt}</div>
              <button className="step" onClick={() => setAmt((a) => Math.min(g.youCap, a + 1))} aria-label="Raise bid">+</button>
              <button className="go" onClick={() => { sfx.tap(); dispatch({ t: 'bid', amt }); }}>{open ? 'OPEN' : amt === g.price + 1 ? 'RAISE $1' : 'RAISE TO $' + amt}</button>
            </div>
            <div className="row chips">
              {[1, 2, 3, 5].filter((k) => g.price + k <= g.youCap).map((k) => <button key={k} className={amt === g.price + k ? 'on' : ''} onClick={() => setAmt(g.price + k)}>+${k}</button>)}
              <button className={amt === g.youCap ? 'on' : ''} onClick={() => setAmt(g.youCap)}>ALL IN ${g.youCap}</button>
              <button className="towel" onClick={() => { sfx.tap(); dispatch({ t: 'fold' }); }}>{open ? 'PASS' : '🏳️ GIVE UP'}</button>
            </div>
          </>
        ) : myTurn ? (
          <div className="row"><div className="msg">{g.youCap < 1 ? (seatLeft(g.you) < 1 ? "You're broke." : 'Hand full.') : 'Out of budget for a raise.'}</div><button className="towel big" onClick={() => { sfx.tap(); dispatch({ t: 'fold' }); }}>{open ? 'PASS' : '🏳️ GIVE UP'}</button></div>
        ) : (
          <div className="row"><div className="msg">{sold ? '…' : thinking ? `${short(rname, 14)} is thinking…` : '…'}</div></div>
        )}
        <small>{remote ? (remote.away ? 'Opponent looks away… their turns auto-fold' : myTurn ? `Your move · ${remote.left}s` : sold ? 'Next lot coming…' : `Their move · ${remote.left}s`) : label}</small>
      </div>
      {conf && onExit && <LeaveConfirm versus={versus} onStay={() => setConf(false)} onLeave={onExit} />}
    </div>
  );
};

/* ---------------------------------------------------------------- results */

const Display = ({ seat, title, win, delay }: { seat: Seat; title: string; win: boolean; delay: number }) => (
  <div className={`f-disp ${win ? 'win' : ''}`}>
    <div className="f-disp-h"><span>{title}</span><b><Count to={seatScore(seat)} ms={1100} /></b></div>
    <div className="f-disp-items">
      {Array.from({ length: MAX_PICKS }, (_, i) => {
        const p = seat.picks[i];
        return p ? (
          <div key={i} className="it" style={{ animationDelay: `${delay + i * 170}ms` }}>
            <span className="e"><Pic item={p.item} /></span>
            <span className="n">{p.item.name}</span>
            <span className="v"><i>${p.paid}</i><b>{p.item.score}</b></span>
          </div>
        ) : (
          <div key={i} className="it empty" style={{ animationDelay: `${delay + i * 170}ms` }}><span className="e">·</span><span className="n">empty</span></div>
        );
      })}
    </div>
    <div className="f-board" />
  </div>
);

export const FightResults = ({ g, meta, onHome, onAgain }: { g: G; meta: Meta; onHome: () => void; onAgain: () => void }) => {
  const me = seatScore(g.you);
  const them = seatScore(g.rival);
  const won = me > them;
  const tie = me === them;
  const gr = grade(me);
  const rid = faceFor(g.rival);
  const [toast, setToast] = useState('');
  const flash = (s: string) => { setToast(s); setTimeout(() => setToast(''), 2200); };
  useEffect(() => { if (won) sfx.win(); else if (!tie) sfx.lose(); }, [won, tie]);
  const share = `Build Your Perfect ${g.setup.mode.name.toUpperCase()}${meta.daily ? ' · ' + g.setup.date : ''}\n${emojiLine(g.you.picks)}  ${me} (${gr.label})\n${won ? 'Beat' : tie ? 'Tied' : 'Lost to'} ${g.rival.name} ${me}-${them} · spent $${seatSpent(g.you)} of $${BUDGET}`;
  const post = async () => {
    const r = await postComment(share).catch(() => ({ ok: false }));
    if (r.ok) flash('Posted to the thread');
    else { try { await navigator.clipboard.writeText(share); flash('Copied. Paste it in the comments'); } catch { flash('Could not post'); } }
  };
  const top = meta.res?.top ?? meta.init?.top ?? [];
  const yourMood: Mood = won ? 'love' : tie ? 'think' : 'ko';
  const theirMood: Mood = won ? 'ko' : tie ? 'think' : 'smug';
  return (
    <div className="f-app f-resapp">
      <BackBtn fixed onClick={onHome} label="Back" />
      {won && <div className="f-confetti">{Array.from({ length: 36 }, (_, i) => <i key={i} style={{ left: `${(i * 29) % 100}%`, background: ['#ffd23f', '#d1261b', '#f6e8c3', '#2d6cdf'][i % 4], animationDelay: `${(i % 9) * 0.12}s`, animationDuration: `${2 + (i % 5) * 0.3}s` }} />)}</div>}
      <div className="f-res"><div className="rl">
        <div className="f-podium">
          <div className={`pod ${won ? 'w' : ''}`}><StaticFace id="you" mood={yourMood} /><b>YOU</b></div>
          <div className="mid">
            <div className={`f-verdict ${won ? 'w' : tie ? 't' : 'l'}`}>{won ? 'KNOCKOUT!' : tie ? 'DRAW!' : 'OUTBID!'}</div>
            <div className="f-sc"><Count to={me} /><span>–</span><Count to={them} /></div>
          </div>
          <div className={`pod ${!won && !tie ? 'w' : ''}`}><StaticFace id={rid} mood={theirMood} /><b>{short(nameOf(g.rival).toUpperCase(), 11)}</b></div>
        </div>
        <div className="f-grade"><b>{gr.label}</b> · {gr.line}</div>
        </div><div className="rm">
        <div className="f-scene-wrap"><BuildScene seat={g.you} mode={g.setup.mode} base={400} step={300} /><span className="tag">YOUR BUILD</span></div>
        <div className="f-scene-wrap"><BuildScene seat={g.rival} mode={g.setup.mode} base={700} step={300} /><span className="tag">{short(nameOf(g.rival).toUpperCase(), 14)}'S BUILD</span></div>
        </div><div className="rr">
        <div className="f-displays">
          <Display seat={g.you} title="Your build" win={won} delay={300} />
          <Display seat={g.rival} title={short(nameOf(g.rival), 14)} win={!won && !tie} delay={500} />
        </div>
        <div className="f-stats">
          <div><b>${seatSpent(g.you)}</b><span>spent</span></div>
          {meta.daily && meta.res ? (
            <>
              <div><b>#{meta.res.rank}<small>/{meta.res.players}</small></b><span>today</span></div>
              <div><b>🔥{meta.res.streak}</b><span>day streak</span></div>
            </>
          ) : (
            <>
              <div><b>{g.you.picks.length}/{MAX_PICKS}</b><span>items</span></div>
              <div><b>{g.setup.mode.emoji}</b><span>practice</span></div>
            </>
          )}
        </div>
        {meta.daily && top.length > 0 && (
          <div className="f-board-t">
            <h4>Today's top builds</h4>
            {top.slice(0, 5).map((r, i) => (
              <div key={i} className="r"><i>{i + 1}</i><span>{short(r.name, 18)}</span><b>{r.score}</b></div>
            ))}
          </div>
        )}
        <button className="f-cta" onClick={post}>Post my build to the thread</button>
        <div className="f-two">
          <button className="f-alt" onClick={onAgain}>{meta.daily ? 'Practice' : 'Rematch'}</button>
          <button className="f-alt" onClick={onHome}>All modes</button>
        </div>
      </div></div>
      {toast && <div className="f-toast">{toast}</div>}
    </div>
  );
};

/* ---------------------------------------------------------------- home */

export const FightHome = ({ init, onDaily, onPractice, onVersus, ui, setUi, theme, onTheme }: { theme?: Theme | null; onTheme?: (t: Theme) => void; init: InitResponse | null; onDaily: () => void; onPractice: (m: Mode) => void; onVersus: () => void; ui: UiMode; setUi: (u: UiMode) => void }) => {
  const date = init?.date ?? todayKey();
  const mode = dailyModeFor(date);
  const rv = init?.rival;
  const rid: CastId = rv ? (rv.kind === 'bot' ? ((rv.botId ?? 'kyle') as CastId) : RIVALS[hashStr(rv.name) % 4]!) : 'kyle';
  return (
    <div className="f-app">
      <div className="f-home">
        <div className="f-bar"><Toggle ui={ui} setUi={setUi} /><Sound /></div>
        {ui === 'custom' && theme && onTheme && <ThemeStudio theme={theme} onChange={onTheme} onBack={() => setUi('fight')} />}
        <div className="hcols"><div className="hl">
        <Logo />
        {ui === 'custom' && CUR && <div className="th-tag">{CUR.tagline}</div>}
        <div className="f-bill">
          <div className="ribbon">TONIGHT'S MAIN EVENT</div>
          <div className="vsrow">
            <div className="side"><StaticFace id="you" mood="smug" /><b>YOU</b></div>
            <div className="mid"><div className="vs">VS</div><div className="md">{mode.emoji}</div></div>
            <div className="side"><StaticFace id={rid} mood="shout" /><b>{short((rv ? (rv.kind === 'bot' && CUR ? CUR.rivals[BOTS.findIndex((b) => b.id === rv.botId)] ?? rv.name : rv.name) : 'Hype Kyle').toUpperCase(), 11)}</b></div>
          </div>
          <div className="evt"><b>{mode.name}</b><span>{mode.tagline}</span></div>
          <div className="chips">
            <span>{date}</span>
            {init && <span><b>{init.players}</b> played</span>}
            {init && init.streak > 0 && <span>🔥 <b>{init.streak}</b> day streak</span>}
            {init && init.rank && <span>you: <b>#{init.rank}</b></span>}
          </div>
        </div>
        <button className="f-cta big" onClick={() => { sfx.unlock(); sfx.bell(); onDaily(); }}>{init?.played ? "See tonight's result" : CUR?.cta ?? 'Enter the ring'}</button>
        <button className="f-cta" onClick={() => { sfx.unlock(); onVersus(); }}>Versus · friend or human</button>
        <div className="f-rules"><div><b>$20</b>to spend</div><div><b>10</b>lots</div><div><b>5</b>max in hand</div></div>
        </div><div className="hr">
        <div className="f-cast">
          <h4>The opponents</h4>
          <div className="row">
            {RIVALS.map((r) => (
              <div key={r} className="c"><StaticFace id={r} mood={r === 'sniper' ? 'idle' : 'smug'} /><b>{CUR ? (CUR.rivals[BOTS.findIndex((b) => b.id === r)] ?? CAST[r].name).split(' ').pop() : CAST[r].name.split(' ').pop()}</b></div>
            ))}
          </div>
        </div>
        {init && init.top.length > 0 && (
          <div className="f-board-t">
            <h4>Top builds today</h4>
            {init.top.slice(0, 5).map((r, i) => (<div key={i} className="r"><i>{i + 1}</i><span>{short(r.name, 18)}</span><b>{r.score}</b></div>))}
          </div>
        )}
        <div className="f-sec"><span>Practice vs bots</span><span>{MODES.length} modes</span></div>
        <div className="f-modes">
          {MODES.map((m) => (
            <button key={m.id} className="f-mode" style={{ ['--m' as string]: m.color, ['--mi' as string]: m.ink }} onClick={() => { sfx.unlock(); sfx.tap(); onPractice(m); }}>
              <span className="e">{m.emoji}</span><span className="n">{m.name}</span>
            </button>
          ))}
        </div>
        </div></div>
        <div className="f-end" />
      </div>
    </div>
  );
};
