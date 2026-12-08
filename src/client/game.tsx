import './index.css';
import './fight.css';
import { StrictMode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MODES, type Mode } from '../shared/modes';
import { BOTS, ROUNDS, botLimit, dailyModeFor, hashStr, seatScore, todayKey, type Seat } from '../shared/engine';
import type { InitResponse, Rival, SubmitResponse } from '../shared/api';
import { getInit, postSubmit } from './api';
import { initGame, type G } from './logic';
import type { Meta } from './ui';
import { PlainHome, PlainPlay, PlainResults, type UiMode } from './plain';
import { Versus } from './versus';
import { setCur, applyTheme, loadTheme, saveTheme } from './themes';
import { PRESETS, type Theme } from '../shared/theme';
import { FightHome, FightPlay, FightResults } from './fight';

type View =
  | { v: 'home' }
  | { v: 'play'; g: G; daily: boolean; n: number }
  | { v: 'vs' }
  | { v: 'res'; g: G; meta: Meta; vs?: boolean };

const App = () => {
  const [init, setInit] = useState<InitResponse | null>(null);
  const [view, setView] = useState<View>({ v: 'home' });
  const initRef = useRef<InitResponse | null>(null);
  const [ui, setUi] = useState<UiMode>(() => { try { const u = localStorage.getItem('byp:ui'); return u === 'plain' || u === 'custom' ? u : 'fight'; } catch { return 'fight'; } });
  const setUiP = (u: UiMode) => { setUi(u); try { localStorage.setItem('byp:ui', u); } catch { /* ignore */ } };
  const [theme, setTheme] = useState<Theme>(() => loadTheme() ?? PRESETS[0]!);
  setCur(ui === 'custom' ? theme : null);
  useEffect(() => { document.documentElement.dataset.theme = ui === 'plain' ? 'c' : 'fight'; applyTheme(ui === 'custom' ? theme : null); }, [ui, theme]);
  const onTheme = (t: Theme) => { saveTheme(t); setTheme(t); };

  useEffect(() => {
    getInit().then((i) => { setInit(i); initRef.current = i; }).catch(() => undefined);
  }, []);

  const botFor = (seed: number): Rival => {
    const b = BOTS[seed % BOTS.length]!;
    return { kind: 'bot', name: b.name, emoji: b.emoji, botId: b.id };
  };

  const playDaily = useCallback(() => {
    const i = initRef.current;
    const date = i?.date ?? todayKey();
    const mode = dailyModeFor(date);
    const rival = i?.rival ?? botFor(hashStr('rival:' + date));
    const seed = hashStr('seed:' + date + mode.id);
    const g0 = initGame(mode, seed, true, date, rival);
    if (i?.played) {
      // rebuild finished state from the stored run
      const played = i.played;
      const g = { ...g0, you: { ...g0.you, picks: played.picks.map((p) => ({ item: g0.setup.items[p.round]!, paid: p.paid, round: p.round })) } };
      const rs: Seat = { ...g0.rival, picks: [] };
      let r = rs;
      for (let k = 0; k < ROUNDS; k++) {
        const it = g0.setup.items[k]!;
        const you = g.you.picks.find((p) => p.round === k);
        const lim = botLimit(r, it, k, g0.setup, 1);
        if (!you && lim >= 1) r = { ...r, picks: [...r.picks, { item: it, paid: 1, round: k }] };
      }
      const fin: G = { ...g, rival: r, phase: 'done' };
      setView({ v: 'res', g: fin, meta: { daily: true, res: { ok: true, streak: i.streak, players: i.players, rank: i.rank ?? 1, score: played.score, top: i.top }, init: i } });
      return;
    }
    setView({ v: 'play', g: g0, daily: true, n: Date.now() });
  }, []);

  const playPractice = useCallback((m: Mode) => {
    const seed = (Math.random() * 1e9) >>> 0;
    const rival = botFor(seed);
    setView({ v: 'play', g: initGame(m, seed, false, todayKey(), rival), daily: false, n: Date.now() });
  }, []);

  const onDone = useCallback(
    async (g: G, daily: boolean) => {
      let res: SubmitResponse | null = null;
      if (daily) {
        const body = {
          picks: g.you.picks.map((p) => ({ id: p.item.id, paid: p.paid, round: p.round })),
          limits: g.limits,
          rivalName: g.rival.name,
          rivalScore: seatScore(g.rival),
        };
        for (let k = 0; k < 2 && !res; k++) {
          const r = await postSubmit(body).catch(() => null);
          if (r && r.ok) res = r;
          else if (k === 0) await new Promise((x) => setTimeout(x, 600));
        }
        const fresh = await getInit().catch(() => null);
        if (fresh) {
          setInit(fresh);
          initRef.current = fresh;
          if (!res && fresh.played)
            res = { ok: true, streak: fresh.streak, players: fresh.players, rank: fresh.rank ?? 1, score: fresh.played.score, top: fresh.top };
        }
      }
      setView({ v: 'res', g, meta: { daily, res, init: initRef.current } });
    },
    []
  );

  const modeOf = useMemo(() => (view.v === 'home' || view.v === 'vs' ? null : view.g.setup.mode), [view]);
  useEffect(() => {
    const c = modeOf?.color ?? dailyModeFor(init?.date ?? todayKey()).color;
    document.documentElement.style.setProperty('--c', c);
  }, [modeOf, init]);

  if (view.v === 'vs') return <Versus ui={ui} onHome={() => setView({ v: 'home' })} onBot={(id) => playPractice(MODES.find((m) => m.id === id) ?? dailyModeFor(todayKey()))} onFinish={(fin) => setView({ v: 'res', g: fin, meta: { daily: false, res: null, init: initRef.current }, vs: true })} />;
  if (view.v === 'home') return (ui !== 'plain' ? <FightHome init={init} onDaily={playDaily} onPractice={playPractice} onVersus={() => setView({ v: 'vs' })} ui={ui} setUi={setUiP} theme={theme} onTheme={onTheme} /> : <PlainHome init={init} onDaily={playDaily} onPractice={playPractice} onVersus={() => setView({ v: 'vs' })} ui={ui} setUi={setUiP} />);
  const Play = ui !== 'plain' ? FightPlay : PlainPlay;
  const Results = ui !== 'plain' ? FightResults : PlainResults;
  if (view.v === 'play')
    return (
      <Play
        key={view.n}
        start={view.g}
        label={view.daily ? 'Daily draft · counts for the board' : 'Practice · no score saved'}
        onDone={(g) => void onDone(g, view.daily)}
        onExit={() => setView({ v: 'home' })}
      />
    );
  return (
    <Results
      g={view.g}
      meta={view.meta}
      onHome={() => setView({ v: 'home' })}
      onAgain={() => (view.vs ? setView({ v: 'vs' }) : view.meta.daily ? setView({ v: 'home' }) : playPractice(view.g.setup.mode))}
    />
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
