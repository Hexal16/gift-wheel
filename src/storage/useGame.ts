import { useCallback, useEffect, useRef, useState } from 'react';
import { type Action, reduce } from '../domain/game';
import { newGame } from '../domain/presets';
import type { Game } from '../domain/types';
import { loadGame, onSavedElsewhere, saveGame } from './gameStorage';

export type Dispatch = (action: Action) => void;

/** The game, saved before every change reaches the screen. */
export function useGame(defaultNames: string[]) {
  const [game, setGame] = useState<Game>(() => loadGame() ?? newGame(defaultNames));
  const [saved, setSaved] = useState(true);
  const latest = useRef(game);

  const show = useCallback((next: Game) => {
    latest.current = next;
    setGame(next);
  }, []);

  const dispatch: Dispatch = useCallback(
    (action) => {
      const next = reduce(latest.current, action);
      if (next === latest.current) return;
      setSaved(saveGame(next));
      show(next);
    },
    [show],
  );

  useEffect(() => onSavedElsewhere(show), [show]);

  return { game, saved, dispatch };
}
