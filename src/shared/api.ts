export type Rival = {
  kind: 'bot' | 'ghost';
  name: string;
  emoji: string;
  botId?: string;
  limits?: number[];
  score?: number;
};

export type RunSummary = {
  score: number;
  spent: number;
  picks: { id: string; paid: number; round: number }[];
  rivalName: string;
  rivalScore: number;
  won: boolean;
};

export type InitResponse = {
  username: string;
  date: string;
  modeId: string;
  seed: number;
  rival: Rival;
  played: RunSummary | null;
  streak: number;
  players: number;
  rank: number | null;
  top: { name: string; score: number }[];
};

export type SubmitRequest = {
  picks: { id: string; paid: number; round: number }[];
  limits: number[];
  rivalName: string;
  rivalScore: number;
};

export type SubmitResponse = {
  ok: boolean;
  streak: number;
  players: number;
  rank: number;
  score: number;
  top: { name: string; score: number }[];
  message?: string;
};

export type CommentRequest = { text: string };
export type CommentResponse = { ok: boolean; message?: string };
