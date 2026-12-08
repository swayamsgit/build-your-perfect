import { useEffect, useState } from 'react';
import type { Dress } from './cast';
import { BOTS, type Seat } from '../shared/engine';
import { DEFAULT, FONTS, PRESETS, cssVarsOf, sanitize, type FontId, type Theme } from '../shared/theme';
import { BackBtn } from './ui';
import { themeGenerate, themeStatus } from './api';

export let CUR: Theme | null = null;
const KEY = 'byp:theme';
const ALL = Object.keys(cssVarsOf(DEFAULT));

export const setCur = (t: Theme | null) => { CUR = t; };
export const loadTheme = (): Theme | null => {
  try {
    const r = localStorage.getItem(KEY);
    return r ? sanitize(JSON.parse(r)) : null;
  } catch { return null; }
};
export const saveTheme = (t: Theme) => { try { localStorage.setItem(KEY, JSON.stringify(t)); } catch { /* ignore */ } };

export const applyTheme = (t: Theme | null) => {
  CUR = t;
  const st = document.documentElement.style;
  ALL.forEach((k) => st.removeProperty(k));
  if (t) Object.entries(cssVarsOf(t)).forEach(([k, v]) => st.setProperty(k, v));
};

export const dressFor = (id: string): Dress | undefined => {
  const l = CUR?.looks;
  if (!l) return undefined;
  const i = id === 'you' ? 0 : ['doris', 'kyle', 'sniper', 'tom'].indexOf(id) + 1;
  return i > 0 || id === 'you' ? l[i] : undefined;
};

export const nameOf = (s: Seat): string => {
  if (CUR && s.kind === 'bot') {
    const i = BOTS.findIndex((b) => b.id === s.id);
    if (i >= 0) return CUR.rivals[i] ?? s.name;
  }
  return s.name;
};

export const ThemeStudio = ({ theme, onChange, onBack }: { theme: Theme; onChange: (t: Theme) => void; onBack?: () => void }) => {
  const [prompt, setPrompt] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [ai, setAi] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => { themeStatus().then((s) => setAi(!!s.ai)).catch(() => undefined); }, []);

  const set = (patch: Partial<Theme>) => onChange(sanitize({ ...theme, ...patch, id: 'mine', name: theme.id === 'mine' ? theme.name : 'My theme' }, theme));
  const gen = async () => {
    const p = prompt.trim();
    if (p.length < 3 || busy) return;
    setBusy(true); setMsg('Designing your theme…');
    try {
      const r = await themeGenerate(p);
      if (r.theme) { onChange(sanitize(r.theme, theme)); setMsg(r.message ?? (r.source === 'ai' || r.source === 'cache' ? 'Done. Your theme is saved.' : 'Used the closest built-in look.')); }
      else setMsg(r.message ?? 'Could not make that one. Try different words.');
    } catch { setMsg('Could not reach the designer. Try a preset below.'); }
    setBusy(false);
  };

  return (
    <div className="th-studio">
      <div className="th-h">{onBack && <BackBtn onClick={onBack} label="Back" />}<b>Custom theme</b><span>{theme.name}</span></div>
      <div className="th-ai">
        <input value={prompt} maxLength={60} placeholder={ai ? 'Describe a look: "batman themed ui"' : 'Describe a look (picks closest preset)'} onChange={(e) => setPrompt(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') void gen(); }} />
        <button disabled={busy || prompt.trim().length < 3} onClick={() => void gen()}>{busy ? '…' : ai ? 'Generate' : 'Go'}</button>
      </div>
      {msg && <div className="th-msg">{msg}</div>}
      <div className="th-presets">
        {PRESETS.map((p) => (
          <button key={p.id} className={theme.id === p.id ? 'on' : ''} style={{ ['--pb' as string]: p.bg, ['--pg' as string]: p.gold, ['--pr' as string]: p.red }} onClick={() => onChange(p)}>
            <i /><span>{p.name}</span>
          </button>
        ))}
      </div>
      <button className="th-more" onClick={() => setOpen(!open)}>{open ? 'Hide' : 'Tweak colors and font'}</button>
      {open && (
        <div className="th-tweak">
          <label>Background<input type="color" value={theme.bg} onChange={(e) => set({ bg: e.target.value })} /></label>
          <label>Accent<input type="color" value={theme.gold} onChange={(e) => set({ gold: e.target.value })} /></label>
          <label>Ring<input type="color" value={theme.red} onChange={(e) => set({ red: e.target.value })} /></label>
          <label>Ropes<input type="color" value={theme.blue} onChange={(e) => set({ blue: e.target.value })} /></label>
          <label className="wide">Font
            <select value={theme.font} onChange={(e) => set({ font: e.target.value as FontId })}>
              {(Object.keys(FONTS) as FontId[]).map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </label>
        </div>
      )}
    </div>
  );
};
