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

export const WASHING_MACHINE: Reveal = {
  kind: 'washing-machine',
  title: 'A Samsung washing machine!',
};

export function newPlayer(name: string, color: PlayerColor, giftCount = 5): Player {
  return { id: newId(), name, color, waiting: newGifts(giftCount) };
}

export function newGame(): Game {
  const mamma = newPlayer('Mamma', 'red', 4);
  mamma.waiting.push(...newGifts(3, 'medium'), newGift('big'));
  return {
    version: 1,
    players: [
      mamma,
      newPlayer('Gerda', 'gold'),
      newPlayer('Brother', 'ice'),
      newPlayer('Player 4', 'green'),
    ],
    opened: [],
    turn: null,
    wheelTurns: 0.875,
    balance: 'same-count',
  };
}
