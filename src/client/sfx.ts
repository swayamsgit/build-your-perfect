let ctx: AudioContext | null = null;
let muted = false;
try { muted = localStorage.getItem('byp:mute') === '1'; } catch { /* ignore */ }

const ac = (): AudioContext | null => {
  if (!ctx) {
    const C = (window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext });
    const K = C.AudioContext ?? C.webkitAudioContext;
    if (K) ctx = new K();
  }
  if (ctx && ctx.state === 'suspended') void ctx.resume();
  return ctx;
};

const tone = (f: number, d: number, type: OscillatorType, vol: number, to?: number, delay = 0) => {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + d + 0.02);
};

const noise = (d: number, vol: number, delay = 0) => {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const n = Math.floor(c.sampleRate * d);
  const buf = c.createBuffer(1, n, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = c.createBufferSource();
  const g = c.createGain();
  g.gain.value = vol;
  s.buffer = buf;
  s.connect(g).connect(c.destination);
  s.start(c.currentTime + delay);
};

export const sfx = {
  isMuted: () => muted,
  setMuted: (m: boolean) => { muted = m; try { localStorage.setItem('byp:mute', m ? '1' : '0'); } catch { /* ignore */ } },
  unlock: () => { ac(); },
  punch: (p: number) => { try { navigator.vibrate?.(8); } catch { /* ignore */ } noise(0.09, 0.22); tone(120 + p * 8, 0.1, 'square', 0.08, 60); },
  bell: () => { try { navigator.vibrate?.(30); } catch { /* ignore */ } tone(988, 0.9, 'sine', 0.12); tone(1480, 0.9, 'sine', 0.07, undefined, 0.02); tone(988, 0.9, 'sine', 0.1, undefined, 0.32); },
  win: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.1, undefined, i * 0.09)); },
  lose: () => { tone(330, 0.25, 'sawtooth', 0.07, 220); tone(247, 0.4, 'sawtooth', 0.07, 150, 0.22); },
  tap: () => tone(660, 0.05, 'square', 0.05),
};
