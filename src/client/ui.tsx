import type { CSSProperties } from 'react';
import { useEffect, useState } from 'react';
import type { Mode } from '../shared/modes';
import type { SubmitResponse, InitResponse } from '../shared/api';

export const cssVars = (m: Mode): CSSProperties => ({ ['--c' as string]: m.color, ['--cink' as string]: m.ink, ['--mi' as string]: m.ink, ['--m' as string]: m.color });

export const Count = ({ to, ms = 700 }: { to: number; ms?: number }) => {
  const [v, setV] = useState(0);
  useEffect(() => {
    const t0 = performance.now();
    let raf = 0;
    const f = (t: number) => {
      const k = Math.min(1, (t - t0) / ms);
      setV(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [to, ms]);
  return <>{v}</>;
};

export type Meta = { daily: boolean; res?: SubmitResponse | null; init?: InitResponse | null };


export const PurseChip = ({ left, name }: { left: number; name: string }) => {
  const [on, setOn] = useState(() => { try { return localStorage.getItem('byp:purse') !== 'off'; } catch { return true; } });
  useEffect(() => { document.documentElement.dataset.purse = on ? 'on' : 'off'; }, [on]);
  const flip = () => { const n = !on; setOn(n); try { localStorage.setItem('byp:purse', n ? 'on' : 'off'); } catch { /* ignore */ } };
  return (
    <button className={`purse-chip ${on ? 'on' : ''}`} onClick={flip}>
      <span>{on ? '👁' : '🙈'} {name.length > 14 ? name.slice(0, 13) + '…' : name}'s purse</span>
      <b>{on ? `$${left}` : 'tap to peek'}</b>
    </button>
  );
};

export const BackBtn = ({ onClick, label = 'Back', fixed }: { onClick: () => void; label?: string; fixed?: boolean }) => (
  <button className={`byp-back ${fixed ? 'fx' : ''}`} onClick={onClick} aria-label={label}><span>‹</span>{label}</button>
);

export const LeaveConfirm = ({ onStay, onLeave, versus }: { onStay: () => void; onLeave: () => void; versus?: boolean | undefined }) => (
  <div className="byp-conf" role="dialog" aria-modal="true">
    <div className="box">
      <b>Leave this match?</b>
      <p>{versus ? 'Your opponent gets the win and is told you left.' : 'Your progress on this draft is lost.'}</p>
      <div className="r"><button className="stay" onClick={onStay}>Keep playing</button><button className="out" onClick={onLeave}>Leave</button></div>
    </div>
  </div>
);
