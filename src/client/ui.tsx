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

