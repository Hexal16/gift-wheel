import { newGift, newGifts, newId } from './gifts';
import type { Game, Player, PlayerColor, Reveal } from './types';

export const COLOR_ORDER: PlayerColor[] = [
  'red',
  'gold',
  'ice',
  'green',
  'pink',
  'plum',
  'orange',
  'snow',
];

/** Turns the first slice up to the pointer. */
export const STARTING_TURNS = 0.875;

export const WASHING_MACHINE: Reveal = {
  kind: 'washing-machine',
  title: 'A Samsung washing machine!',
};

export function newPlayer(name: string, color: PlayerColor, giftCount = 5): Player {
  return { id: newId(), name, color, waiting: newGifts(giftCount) };
}

/** The first player starts with the example from the family: 8 gifts, 3 medium and 1 big. */
export function newGame(names: string[]): Game {
  const players = names.map((name, i) => newPlayer(name, COLOR_ORDER[i], i === 0 ? 4 : 5));
  players[0].waiting.push(...newGifts(3, 'medium'), newGift('big'));
  return {
    version: 1,
    players,
    opened: [],
    turn: null,
    wheelTurns: STARTING_TURNS,
    balance: 'same-count',
  };
}
