import type { CommentResponse, InitResponse, SubmitRequest, SubmitResponse } from '../shared/api';

const j = async <T,>(r: Response): Promise<T> => (await r.json()) as T;

export const getInit = async (): Promise<InitResponse> => j(await fetch('/api/init'));
export const postSubmit = async (b: SubmitRequest): Promise<SubmitResponse> =>
  j(await fetch('/api/submit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }));
export const postComment = async (text: string): Promise<CommentResponse> =>
  j(await fetch('/api/comment', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text }) }));

import type { DView } from '../shared/duel';
export type DuelRes = { ok: boolean; message?: string; view?: DView; now?: number };
const post = async (path: string, body: unknown): Promise<DuelRes> =>
  j(await fetch('/api/duel/' + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }));
export const duelCreate = (cid: string, modeId?: string) => post('create', { cid, modeId });
export const duelJoin = (cid: string, code: string) => post('join', { cid, code });
export const duelQueue = (cid: string) => post('queue', { cid });
export const duelAct = (cid: string, code: string, t: 'bid' | 'fold', amt?: number) => post('act', { cid, code, t, amt });
export const duelCancel = (cid: string, code: string) => post('cancel', { cid, code });
export const duelState = async (cid: string, code: string): Promise<DuelRes> =>
  j(await fetch(`/api/duel/state?cid=${encodeURIComponent(cid)}&code=${encodeURIComponent(code)}`));

export type ThemeRes = { ok: boolean; theme?: unknown; source?: 'ai' | 'cache' | 'preset'; message?: string; left?: number };
export const themeGenerate = async (prompt: string): Promise<ThemeRes> =>
  j(await fetch('/api/theme/generate', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prompt }) }));
export const themeStatus = async (): Promise<{ ai: boolean }> => j(await fetch('/api/theme/status'));
export const duelLeave = (cid: string, code: string) => post('leave', { cid, code });
