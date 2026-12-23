import type { Game } from '../domain/types';

const GAME_KEY = 'gift-wheel/game';
const BACKUP_KEY = 'gift-wheel/backup';
const REPLACED_KEY = 'gift-wheel/replaced';

/** Returns false when the browser refused to save, for example because storage is full. */
export function saveGame(game: Game): boolean {
  try {
    const previous = localStorage.getItem(GAME_KEY);
    localStorage.setItem(GAME_KEY, JSON.stringify(game));
    if (previous) localStorage.setItem(BACKUP_KEY, previous);
    return true;
  } catch {
    return false;
  }
}

export const loadGame = () => read(GAME_KEY) ?? read(BACKUP_KEY);

/** Keeps the game that "Start over" replaces, so it can be brought back. */
export function keepReplacedGame(game: Game) {
  try {
    localStorage.setItem(REPLACED_KEY, JSON.stringify(game));
  } catch {
    return;
  }
}

export const loadReplacedGame = () => read(REPLACED_KEY);

export function onSavedElsewhere(listener: (game: Game) => void) {
  const handle = (event: StorageEvent) => {
    const game = event.key === GAME_KEY ? parse(event.newValue) : null;
    if (game) listener(game);
  };
  window.addEventListener('storage', handle);
  return () => window.removeEventListener('storage', handle);
}

function read(key: string): Game | null {
  try {
    return parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function parse(json: string | null): Game | null {
  if (!json) return null;
  try {
    const game = JSON.parse(json) as Game;
    return game.version === 1 && Array.isArray(game.players) && Array.isArray(game.opened)
      ? game
      : null;
  } catch {
    return null;
  }
}
