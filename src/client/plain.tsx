import { useEffect, useReducer, useRef, useState } from 'react';
import { tierOf, MODES, type Item, type Mode } from '../shared/modes';
import { BUDGET, MAX_PICKS, ROUNDS, dailyModeFor, emojiLine, grade, seatLeft, seatScore, seatSpent, todayKey, type Seat } from '../shared/engine';
import type { InitResponse } from '../shared/api';
import { postComment } from './api';
import { reduce, TICK, type G, type Remote } from './logic';
import { BackBtn, LeaveConfirm, cssVars, Count, PurseChip, type Meta } from './ui';

export type UiMode = 'fight' | 'plain' | 'custom';
const Slots = ({ seat, label, me }: { seat: Seat; label: string; me?: boolean }) => (
  <div className={`row ${me ? 'me' : 'rival'}`}>
    <label>{label}</label>
    {Array.from({ length: MAX_PICKS }, (_, i) => {
      const p = seat.picks[i];
      return (
        <div key={i} className={`slot ${p ? 'full' : ''}`}>
          {p ? p.item.emoji : ''}
          {p ? <small>${p.paid}</small> : null}
        </div>
      );
    })}
  </div>
);

export const PlainPlay = ({ start, onDone, label, remote, onExit, versus }: { start: G; onDone: (g: G) => void; label: string; remote?: Remote; onExit?: () => void; versus?: boolean }) => {
  const [lg, ldispatch] = useReducer(reduce, start);
  const g = remote ? start : lg;
  const dispatch = remote ? remote.dispatch : ldispatch;
  const [hit, setHit] = useState<'you' | 'rival' | null>(null);
  const [conf, setConf] = useState(false);
  const doneRef = useRef(false);
  const item = g.setup.items[g.round] as Item;

  useEffect(() => {
    if (remote || g.phase !== 'bidding') return;
    if (g.turn !== 'rival') return;
    const id = setTimeout(() => dispatch({ t: 'rival' }), g.holder === null ? 1000 : TICK);
    return () => clearTimeout(id);
  }, [g.phase, g.turn, g.price, g.key]);

  const [amt, setAmt] = useState(1);
  useEffect(() => { setAmt(Math.min(g.youCap, g.price + 1)); }, [g.price, g.key, g.youCap]);

  useEffect(() => {
    if (g.phase !== 'sold') return;
    if (g.outcome?.who) {
      setHit(g.outcome.who);
      setTimeout(() => setHit(null), 600);
    }
    if (remote) return;
    const id = setTimeout(() => dispatch({ t: 'next' }), 1700);
    return () => clearTimeout(id);
  }, [g.phase, g.round, g.outcome]);

  useEffect(() => {
    if (g.phase === 'done' && !doneRef.current) {
      doneRef.current = true;
      onDone(g);
    }
  }, [g, onDone]);

  const full = g.you.picks.length >= MAX_PICKS;
  const broke = seatLeft(g.you) < 1;
  const myTurn = g.phase === 'bidding' && g.turn === 'you';
  const canRaise = myTurn && g.youCap > g.price;
  const open = g.holder === null;
  const rot = ((g.round * 37) % 5) - 2;
  const first = g.round < 2;
  const pct = Math.min(100, (g.price / 20) * 100);

  return (
    <div className="app" style={cssVars(g.setup.mode)}>
      <div className="gtop">
        {onExit && <BackBtn onClick={() => setConf(true)} label="Exit" />}
        <div className="gtitle">
          <small>Build your perfect</small>
          <em>{g.setup.mode.name}</em>
        </div>
        <div className="pips">
          {Array.from({ length: ROUNDS }, (_, i) => (
            <i key={i} className={i < g.round ? 'on' : i === g.round ? 'cur' : ''} />
          ))}
        </div>
      </div>
      <div className="wallets">
        <div className="wallet me">
          <span>You</span>
          <b className={hit === 'you' ? 'hit' : ''}>${seatLeft(g.you)}</b>
        </div>
        <div className="wallet">
          <span>{g.rival.name.length > 12 ? g.rival.name.slice(0, 11) + '…' : g.rival.name}</span>
          <b className={hit === 'rival' ? 'hit' : ''}>${seatLeft(g.rival)}</b>
        </div>
      </div>

      <div className="stage">
        <div className="card" key={g.round} style={{ ['--rot' as string]: `${rot}deg` }}>
          <div className={`tier ${tierOf(item.score)}`}>{tierOf(item.score)}</div>
          <div key={g.price} className={`price ${g.phase === 'bidding' ? 'pop' : ''}`}>${g.phase === 'sold' && g.outcome?.who ? g.outcome.price : g.price}</div>
          <div className="emo">{item.emoji}</div>
          <div className="nm">{item.name}</div>
          <div className="clock"><i style={{ width: `${g.phase === 'bidding' ? pct : 100}%` }} /></div>
          <div className="seats">
            <span><i className={`dot ${g.holder === 'you' ? '' : 'out'}`} /> {g.holder === 'you' ? 'you lead' : 'you'}</span>
            <span>{g.rival.emoji} {g.holder === 'rival' ? 'leads' : g.turn === 'rival' && g.phase === 'bidding' ? 'thinking…' : ''} <i className={`dot ${g.holder === 'rival' ? '' : 'out'}`} /></span>
          </div>
          {g.phase === 'sold' && (
            <div className="stamp">
              {g.outcome?.who === 'you' ? (
                <b className="w"><small>YOU PAID ${g.outcome.price}</small>Yours</b>
              ) : g.outcome?.who === 'rival' ? (
                <b className="l"><small>{g.rival.name.toUpperCase()} PAID ${g.outcome.price}</small>Gone</b>
              ) : (
                <b className="n">Unsold</b>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="hint">
        {g.phase === 'bidding'
          ? first
            ? 'Open at any price. Raise, or give up when it gets too rich. Whoever quits first loses the lot, the top bidder pays their own bid.'
            : `Tier ${tierOf(item.score)} item. Real score stays hidden until the end.`
          : ' '}
      </div>

      <div className="builds">
        <Slots seat={g.rival} label={g.rival.emoji + ' ' + (g.rival.name.split(' ').pop() ?? '')} />
        <Slots seat={g.you} label="You" me />
      </div>
      <PurseChip left={seatLeft(g.rival)} name={g.rival.name} />
      <div className="pbid">
        {canRaise ? (
          <>
            <div className="prow">
              <button onClick={() => setAmt((a) => Math.max(g.price + 1, a - 1))}>−</button>
              <b>${amt}</b>
              <button onClick={() => setAmt((a) => Math.min(g.youCap, a + 1))}>+</button>
              <button className="go" onClick={() => dispatch({ t: 'bid', amt })}>{open ? 'Open' : 'Raise to $' + amt}</button>
            </div>
            <div className="prow">
              {[1, 3, 5].filter((k) => g.price + k <= g.youCap).map((k) => <button key={k} onClick={() => setAmt(g.price + k)}>+${k}</button>)}
              <button onClick={() => setAmt(g.youCap)}>All in</button>
              <button className="quit" onClick={() => dispatch({ t: 'fold' })}>{open ? 'Pass' : 'Give up'}</button>
            </div>
          </>
        ) : myTurn ? (
          <div className="prow"><button className="quit" onClick={() => dispatch({ t: 'fold' })}>{open ? 'Pass' : 'Give up'}</button></div>
        ) : (
          <div className="prow"><span className="wait">{g.phase === 'sold' ? '…' : full ? 'Hand full' : broke ? 'Broke' : g.rival.name.split(' ').pop() + ' is thinking…'}</span></div>
        )}
        <small>{remote ? (remote.away ? 'Opponent looks away… their turns auto-fold' : g.turn === 'you' && g.phase === 'bidding' ? `Your move · ${remote.left}s` : g.phase === 'sold' ? 'Next lot coming…' : `Their move · ${remote.left}s`) : label}</small>
      </div>
      {conf && onExit && <LeaveConfirm versus={versus} onStay={() => setConf(false)} onLeave={onExit} />}
    </div>
  );
};

const Col = ({ title, seat, win }: { title: string; seat: Seat; win: boolean }) => (
  <div className={`col ${win ? 'win' : ''}`}>
    <h4><span>{title}</span><b><Count to={seatScore(seat)} /></b></h4>
    {Array.from({ length: MAX_PICKS }, (_, i) => {
      const p = seat.picks[i];
      return p ? (
        <div key={i} className="li" style={{ animationDelay: `${i * 140 + 200}ms` }}>
          <span className="e">{p.item.emoji}</span>
          <span className="t">{p.item.name}</span>
          <span className="p">${p.paid}</span>
          <span className="s">{p.item.score}</span>
        </div>
      ) : (
        <div key={i} className="li empty" style={{ animationDelay: `${i * 140 + 200}ms` }}>
          <span className="e">▫️</span>
          <span className="t">empty slot</span>
          <span className="s">0</span>
        </div>
      );
    })}
  </div>
);

export const PlainResults = ({ g, meta, onHome, onAgain }: { g: G; meta: Meta; onHome: () => void; onAgain: () => void }) => {
  const me = seatScore(g.you);
  const them = seatScore(g.rival);
  const won = me > them;
  const tie = me === them;
  const gr = grade(me);
  const [toast, setToast] = useState('');
  const flash = (s: string) => { setToast(s); setTimeout(() => setToast(''), 2200); };
  const share = `Build Your Perfect ${g.setup.mode.name.toUpperCase()}${meta.daily ? ' · ' + g.setup.date : ''}\n${emojiLine(g.you.picks)}  ${me} (${gr.label})\n${won ? 'Beat' : tie ? 'Tied' : 'Lost to'} ${g.rival.name} ${me}-${them} · spent $${seatSpent(g.you)} of $${BUDGET}`;

  const post = async () => {
    const r = await postComment(share).catch(() => ({ ok: false }));
    if (r.ok) flash('Posted to the thread');
    else {
      try { await navigator.clipboard.writeText(share); flash('Copied. Paste it in the comments'); } catch { flash('Could not post'); }
    }
  };
  return (
    <div className="app" style={cssVars(g.setup.mode)}>
      <BackBtn fixed onClick={onHome} label="Back" />
      <div className="res"><div className="rl">
        <div className="verdict">
          <div className={`big ${won ? 'w' : tie ? 't' : 'l'}`}>{won ? 'You win' : tie ? 'Dead heat' : 'Outbid'}</div>
          <div className="sc"><Count to={me} /><span>vs</span><Count to={them} /></div>
          <div className="sub">{gr.label} · {gr.line}</div>
        </div>
        </div><div className="rr">
        <div className="duel">
          <Col title="You" seat={g.you} win={won} />
          <Col title={g.rival.name.length > 11 ? g.rival.name.slice(0, 10) + '…' : g.rival.name} seat={g.rival} win={!won && !tie} />
        </div>
        </div><div className="rl2">
        <div className="stats">
          <div className="stat"><b>${seatSpent(g.you)}</b><span>spent</span></div>
          {meta.daily && meta.res ? (
            <>
              <div className="stat"><b>#{meta.res.rank}<small style={{ fontSize: 13 }}>/{meta.res.players}</small></b><span>today</span></div>
              <div className="stat"><b>🔥{meta.res.streak}</b><span>day streak</span></div>
            </>
          ) : (
            <>
              <div className="stat"><b>{g.you.picks.length}/{MAX_PICKS}</b><span>items</span></div>
              <div className="stat"><b>{g.setup.mode.emoji}</b><span>practice</span></div>
            </>
          )}
        </div>
        <button className="cta" onClick={post}>Post my build to the thread</button>
        <button className="cta alt" onClick={onAgain}>Rematch</button>
        <button className="cta alt" onClick={onHome}>All modes</button>
        </div>
      </div>
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
};

export const PlainHome = ({ init, onDaily, onPractice, onVersus, ui, setUi }: { init: InitResponse | null; onDaily: () => void; onPractice: (m: Mode) => void; onVersus: () => void; ui: UiMode; setUi: (u: UiMode) => void }) => {
  const date = init?.date ?? todayKey();
  const mode = dailyModeFor(date);
  const rv = init?.rival;
  return (
    <div className="app" style={cssVars(mode)}>
      <div className="home">
        <div className="uitoggle"><button className={ui === 'fight' ? 'on' : ''} onClick={() => setUi('fight')}>Fight Night</button><button className={ui === 'plain' ? 'on' : ''} onClick={() => setUi('plain')}>Plain</button><button className={ui === 'custom' ? 'on' : ''} onClick={() => setUi('custom')}>Custom</button></div>
        <div className="hcols"><div className="hl">
        <div className="logo"><span className="b">Build your</span><span className="p">Perfect</span></div>
        <div className="meta">
          <span className="chip">{date}</span>
          {init && <span className="chip"><b>{init.players}</b> played today</span>}
          {init && init.streak > 0 && <span className="chip">🔥 <b>{init.streak}</b> day streak</span>}
          {init && init.rank && <span className="chip">you: <b>#{init.rank}</b></span>}
        </div>
        <div className="today">
          <div className="lab">Today’s draft</div>
          <div className="nm">{mode.name}</div>
          <div className="tg">{mode.tagline}</div>
          <div className="em">{mode.emoji}</div>
          <div className="vs">VS <i>{rv ? `${rv.emoji} ${rv.name}` : '…'}</i>{rv?.kind === 'ghost' ? 'a real redditor' : 'bot'}</div>
        </div>
        <button className="cta" onClick={onDaily}>{init?.played ? 'See today’s result' : 'Play today’s draft'}</button>
        <button className="cta alt" onClick={onVersus}>Versus: friend or human</button>
        <div className="rules">
          <div><b>$20</b>to spend</div>
          <div><b>10</b>items drop</div>
          <div><b>5</b>max in hand</div>
        </div>
        </div><div className="hr">
        <div className="sec"><span>Practice vs bots</span><span>{MODES.length} modes</span></div>
        <div className="modes">
          {MODES.map((m) => (
            <button key={m.id} className="mode" style={cssVars(m)} onClick={() => onPractice(m)}>
              <span className="e">{m.emoji}</span>
              <span className="n">{m.name}</span>
            </button>
          ))}
        </div>
        </div></div>
      </div>
    </div>
  );
};

