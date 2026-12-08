import { useCallback, useEffect, useRef, useState } from 'react';
import { MODES } from '../shared/modes';
import { BUDGET, makeSetup, type Seat } from '../shared/engine';
import { modeById, type DView } from '../shared/duel';
import { duelAct, duelCancel, duelLeave, duelCreate, duelJoin, duelQueue, duelState, type DuelRes } from './api';
import type { Act, G, Side } from './logic';
import { FightPlay } from './fight';
import { PlainPlay } from './plain';
import type { UiMode } from './plain';

const cidOf = (): string => {
  try {
    let c = localStorage.getItem('byp:cid');
    if (!c) { c = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('byp:cid', c); }
    return c;
  } catch { return 'c' + Math.random().toString(36).slice(2); }
};

export const buildG = (v: DView): G => {
  const setup = makeSetup(modeById(v.modeId), v.seed, false, '');
  const me = v.me;
  const op = me === 0 ? 1 : 0;
  const side = (i: 0 | 1): Side => (i === me ? 'you' : 'rival');
  const seat = (i: 0 | 1, you: boolean): Seat => ({
    id: you ? 'you' : 'human',
    name: v.names[i],
    emoji: you ? '🥊' : '👤',
    kind: you ? 'you' : 'ghost',
    budget: BUDGET,
    picks: v.picks[i]!.map((p) => ({ item: setup.items[p.round]!, paid: p.paid, round: p.round })),
    ghostLimits: [],
  });
  return {
    setup,
    you: seat(me, true),
    rival: seat(op, false),
    round: v.round,
    phase: v.status === 'done' ? 'done' : v.phase,
    price: v.price,
    holder: v.holder === null ? null : side(v.holder),
    turn: side(v.turn),
    opener: side(v.opener),
    passes: 0,
    youCap: v.youCap,
    youLast: v.last[me],
    rivalLimit: 0,
    lastRaise: v.holder === op ? v.lastRaise : 0,
    outcome: v.outcome ? { who: v.outcome.who === null ? null : side(v.outcome.who), price: v.outcome.price } : null,
    limits: [],
    key: v.round + 1,
  };
};

type Stage = 'menu' | 'join' | 'wait' | 'play';

export const Versus = ({ ui, onHome, onBot, onFinish }: { ui: UiMode; onHome: () => void; onBot: (modeId: string) => void; onFinish: (g: G) => void }) => {
  const cid = useRef(cidOf()).current;
  const [stage, setStage] = useState<Stage>('menu');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [code, setCode] = useState('');
  const [typed, setTyped] = useState('');
  const [modeId, setModeId] = useState('');
  const [view, setView] = useState<DView | null>(null);
  const [kind, setKind] = useState<'friend' | 'random'>('friend');
  const [g, setG] = useState<G | null>(null);
  const [tick, setTick] = useState(0);
  const recv = useRef(0);
  const vRef = useRef(-1);
  const waitStart = useRef(0);
  const doneRef = useRef(false);

  const absorb = useCallback((r: DuelRes) => {
    if (!r.ok || !r.view) return false;
    const v = r.view;
    recv.current = Date.now();
    setView(v);
    if (v.status === 'waiting') return true;
    if (vRef.current !== v.v || v.status === 'done') {
      vRef.current = v.v;
      setG(buildG(v));
    }
    setStage('play');
    return true;
  }, []);

  const go = async (fn: () => Promise<DuelRes>, k: 'friend' | 'random') => {
    if (busy) return;
    setBusy(true); setMsg('');
    try {
      const r = await fn();
      if (!r.ok || !r.view) { setMsg(r.message ?? 'Could not connect. Try again.'); return; }
      setKind(k);
      setCode(r.view.code);
      waitStart.current = Date.now();
      absorb(r);
      if (r.view.status === 'waiting') setStage('wait');
    } catch { setMsg('Could not connect. Try again.'); } finally { setBusy(false); }
  };

  // poll while waiting or playing
  useEffect(() => {
    if (stage !== 'wait' && stage !== 'play') return;
    let dead = false;
    const id = setInterval(async () => {
      try {
        const r = await duelState(cid, code);
        if (dead) return;
        if (!r.ok) { if (stage === 'wait') { setMsg('That room closed.'); setStage('menu'); } return; }
        absorb(r);
      } catch { /* retry next tick */ }
    }, 900);
    return () => { dead = true; clearInterval(id); };
  }, [stage, code, cid, absorb]);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 250);
    return () => clearInterval(id);
  }, []);

  // random-match fallback to a bot
  useEffect(() => {
    if (stage !== 'wait' || kind !== 'random') return;
    const id = setTimeout(() => {
      void duelCancel(cid, code).catch(() => undefined);
      onBot(view?.modeId ?? modeId);
    }, 20000);
    return () => clearTimeout(id);
  }, [stage, kind, code, cid, onBot, view, modeId]);

  const act = useCallback((a: Act) => {
    if (a.t === 'bid') void duelAct(cid, code, 'bid', a.amt).then(absorb).catch(() => undefined);
    else if (a.t === 'fold') void duelAct(cid, code, 'fold').then(absorb).catch(() => undefined);
  }, [cid, code, absorb]);

  const share = async () => {
    const text = `Join my Build Your Perfect match! Open r/BuildYourPerfect, tap Versus, then Join with code: ${code}`;
    try { await navigator.clipboard.writeText(text); setMsg('Copied. Paste it to your friend.'); } catch { setMsg(text); }
  };

  const leave = () => {
    if (stage === 'wait') void duelCancel(cid, code).catch(() => undefined);
    onHome();
  };

  if (stage === 'play' && view && g) {
    void tick;
    const since = Date.now() - recv.current;
    const startsIn = Math.max(0, view.startsIn - since);
    const left = Math.max(0, Math.ceil((view.turnLeft - since) / 1000));
    const Play = ui !== 'plain' ? FightPlay : PlainPlay;
    return (
      <div style={{ position: 'relative', height: '100%' }}>
        <Play
          start={g}
          label=""
          versus
          remote={{ dispatch: act, left, away: view.oppAway }}
          onExit={() => { void duelLeave(cid, code).catch(() => undefined); onHome(); }}
          onDone={(fin) => { if (doneRef.current) return; doneRef.current = true; if (view.quit !== null) setTimeout(() => onFinish(fin), 2400); else onFinish(fin); }}
        />
        {view.quit !== null && view.quit !== view.me && (
          <div className="vs-over"><small>OPPONENT LEFT</small><b>You win the match</b></div>
        )}
        {view.status === 'live' && startsIn > 0 && view.round === 0 && (
          <div className="vs-over">
            <small>MATCH FOUND</small>
            <b>{view.names[view.me]} vs {view.names[view.me === 0 ? 1 : 0]}</b>
            <i>{Math.ceil(startsIn / 1000)}</i>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="vs-wrap">
      <button className="vs-back" onClick={leave}>← Back</button>
      <h2>Versus</h2>
      <p className="vs-sub">Real human, same lots, live bidding war.</p>
      {stage === 'menu' && (
        <>
          <label className="vs-sel">
            <span>Mode for a friend match</span>
            <select value={modeId} onChange={(e) => setModeId(e.target.value)}>
              <option value="">Tonight&apos;s mode</option>
              {MODES.map((m) => <option key={m.id} value={m.id}>{m.emoji} {m.name}</option>)}
            </select>
          </label>
          <button className="vs-btn gold" disabled={busy} onClick={() => go(() => duelCreate(cid, modeId || undefined), 'friend')}>Play a friend<small>Get a room code to share</small></button>
          <button className="vs-btn" disabled={busy} onClick={() => setStage('join')}>Join with code<small>Your friend sent you a code</small></button>
          <button className="vs-btn" disabled={busy} onClick={() => go(() => duelQueue(cid), 'random')}>Find a random human<small>Falls back to a bot after 20 seconds</small></button>
        </>
      )}
      {stage === 'join' && (
        <>
          <input className="vs-code" value={typed} maxLength={4} autoFocus placeholder="CODE" onChange={(e) => setTyped(e.target.value.toUpperCase().replace(/[^A-Z]/g, ''))} />
          <button className="vs-btn gold" disabled={busy || typed.length < 4} onClick={() => go(() => duelJoin(cid, typed), 'friend')}>Join match</button>
          <button className="vs-btn" onClick={() => { setStage('menu'); setMsg(''); }}>Cancel</button>
        </>
      )}
      {stage === 'wait' && (
        <>
          {kind === 'friend' ? (
            <>
              <div className="vs-code big">{code}</div>
              <p className="vs-sub">Waiting for your friend. They tap Versus, then Join with code.</p>
              <button className="vs-btn gold" onClick={share}>Copy invite</button>
            </>
          ) : (
            <>
              <div className="vs-spin" />
              <p className="vs-sub">Looking for a human… {Math.max(0, 20 - Math.floor((Date.now() - waitStart.current) / 1000))}s, then you get a bot.</p>
            </>
          )}
          <button className="vs-btn" onClick={leave}>Cancel</button>
        </>
      )}
      {msg && <div className="vs-msg">{msg}</div>}
    </div>
  );
};
