import type { CommentResponse, InitResponse, SubmitRequest, SubmitResponse } from '../shared/api';

const j = async <T,>(r: Response): Promise<T> => (await r.json()) as T;

export const getInit = async (): Promise<InitResponse> => j(await fetch('/api/init'));
export const postSubmit = async (b: SubmitRequest): Promise<SubmitResponse> =>
  j(await fetch('/api/submit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }));
export const postComment = async (text: string): Promise<CommentResponse> =>
  j(await fetch('/api/comment', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text }) }));
