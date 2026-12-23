import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { newGame } from '../domain/presets';
import { loadGame, saveGame } from './gameStorage';

const items = new Map<string, string>();
let capacity = Infinity;

beforeEach(() => {
  items.clear();
  capacity = Infinity;
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (items.size >= capacity && !items.has(key)) throw new Error('QuotaExceededError');
      items.set(key, value);
    },
  });
});
afterEach(() => vi.unstubAllGlobals());

const first = newGame(['Anna']);
const second = newGame(['Anna', 'Jānis']);

it('loads the latest game', () => {
  saveGame(first);
  saveGame(second);
  expect(loadGame()).toEqual(second);
});

it('falls back to the previous save when the latest is damaged', () => {
  saveGame(first);
  saveGame(second);
  items.set('gift-wheel/game', '{"version":1,"pla');
  expect(loadGame()).toEqual(first);
});

it('reports the game as saved when only the backup does not fit', () => {
  capacity = 1;
  saveGame(first);
  expect(saveGame(second)).toBe(true);
  expect(loadGame()).toEqual(second);
});

it('reports when the game itself could not be saved', () => {
  capacity = 0;
  expect(saveGame(first)).toBe(false);
});
