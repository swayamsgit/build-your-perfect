import './index.css';
import './fight.css';

document.documentElement.dataset.theme = 'fight';

import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { requestExpandedMode } from '@devvit/web/client';
import { dailyModeFor, todayKey } from '../shared/engine';
import type { InitResponse } from '../shared/api';
import { getInit } from './api';
import { Logo, StaticFace, faceFor } from './fight';
import { mkRival } from './logic';

const Splash = () => {
  const [init, setInit] = useState<InitResponse | null>(null);
  useEffect(() => { getInit().then(setInit).catch(() => undefined); }, []);
  const date = init?.date ?? todayKey();
  const m = dailyModeFor(date);
  const rid = init ? faceFor(mkRival(init.rival)) : 'kyle';
  return (
    <div className="f-splash">
      <Logo />
      <div className="f-sp-tag">a tiktok trend turned game</div>
      <div className="f-sp-row">
        <StaticFace id="you" mood="smug" cls="sp-b" />
        <div className="f-sp-mid"><div className="vs">VS</div><div className="md">{m.emoji}</div></div>
        <StaticFace id={rid} mood="shout" cls="sp-b" />
      </div>
      <div className="f-sp-line"><b>{m.name}</b> · $20, 5 items{init ? <> · {init.players} played{init.streak ? ` · 🔥${init.streak}` : ''}</> : null}</div>
      <button className="f-cta big" onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}>
        {init?.played ? 'See your result' : 'Play'}
      </button>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(<StrictMode><Splash /></StrictMode>);
