import type { Game, Player } from '../domain/types';

type SavedGame = Game & { beginning?: Player[] };

const GAME_KEY = 'gift-wheel/game';
const BACKUP_KEY = 'gift-wheel/backup';

/** Returns false when the browser refused to save, for example because storage is full. */
export function saveGame(game: Game): boolean {
  const previous = readText(GAME_KEY);
  const text = JSON.stringify(game);
  const saved = write(GAME_KEY, text) || (remove(BACKUP_KEY) && write(GAME_KEY, text));
  if (saved && previous) write(BACKUP_KEY, previous);
  return saved;
}

export const loadGame = () => read(GAME_KEY) ?? read(BACKUP_KEY);

export function onSavedElsewhere(listener: (game: Game) => void) {
  const handle = (event: StorageEvent) => {
    const game = event.key === GAME_KEY ? parse(event.newValue) : null;
    if (game) listener(game);
  };
  window.addEventListener('storage', handle);
  return () => window.removeEventListener('storage', handle);
}

const read = (key: string) => parse(readText(key));

function readText(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function remove(key: string) {
  try {
    localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

/** Older versions noted the start at the first spin, even when that spin was not counted. */
function upgrade({ beginning, ...game }: SavedGame): Game {
  return beginning && game.opened.length > 0 ? { ...game, start: beginning } : game;
}

function parse(json: string | null): Game | null {
  if (!json) return null;
  try {
    const game = JSON.parse(json) as SavedGame;
    const isGame = game.version === 1 && Array.isArray(game.players) && Array.isArray(game.opened);
    return isGame ? upgrade(game) : null;
  } catch {
    return null;
  }
}
