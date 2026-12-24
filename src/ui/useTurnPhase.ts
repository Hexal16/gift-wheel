import { useEffect, useState } from 'react';
import { spinMs } from '../domain/spin';
import type { Turn } from '../domain/types';

const PAUSE_ON_WINNER_MS = 700;

export type Phase = 'ready' | 'spinning' | 'won';

/** Derived from the saved start time, so a refresh continues at the same moment of the turn. */
export function useTurnPhase(turn: Turn | null): Phase {
  const [finished, setFinished] = useState<number | null>(null);
  const startedAt = turn?.startedAt ?? null;
  const stopsAt = turn ? turn.startedAt + spinMs(turn) : 0;

  useEffect(() => {
    if (startedAt === null) return;
    const remaining = stopsAt + PAUSE_ON_WINNER_MS - Date.now();
    const timer = setTimeout(() => setFinished(startedAt), Math.max(0, remaining));
    return () => clearTimeout(timer);
  }, [startedAt, stopsAt]);

  if (startedAt === null) return 'ready';
  return finished === startedAt ? 'won' : 'spinning';
}
