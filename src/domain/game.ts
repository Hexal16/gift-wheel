import { effectiveSize, pickGift, withReveal, withSizeCount, withTotal } from './gifts';
import { sliceAt, wheelSlices } from './odds';
import { COLOR_ORDER, newPlayer, STARTING_TURNS } from './presets';
import { landingTurns, withinTurn } from './spin';
import type {
  Balance,
  Game,
  Gift,
  GiftSize,
  OpenedGift,
  Player,
  PlayerColor,
  Reveal,
} from './types';

export const MAX_PLAYERS = 8;

export type Action =
  | { type: 'spin'; wheelChance: number; giftChance: number; now: number; flick?: number }
  | { type: 'turn-wheel'; turns: number }
  | { type: 'unwrap' }
  | { type: 'choose-gift'; giftId: string }
  | { type: 'finish-turn'; now: number }
  | { type: 'cancel-turn' }
  | { type: 'put-back'; giftId: string }
  | { type: 'add-player'; name: string }
  | { type: 'remove-player'; playerId: string }
  | { type: 'edit-player'; playerId: string; name?: string; color?: PlayerColor }
  | { type: 'set-total'; playerId: string; total: number }
  | { type: 'set-size-count'; playerId: string; size: GiftSize; count: number }
  | { type: 'add-reveal'; playerId: string; reveal: Reveal; size: GiftSize }
  | { type: 'remove-reveal'; playerId: string; giftId: string }
  | { type: 'set-reveal-photo'; playerId: string; giftId: string; photo: string }
  | { type: 'set-balance'; balance: Balance }
  | { type: 'new-game' }
  | { type: 'save-start' }
  | { type: 'reset' };

export function reduce(game: Game, action: Action): Game {
  switch (action.type) {
    case 'spin':
      return spin(game, action);
    case 'turn-wheel':
      return game.turn ? game : { ...game, wheelTurns: withinTurn(action.turns) };
    case 'unwrap':
      return game.turn ? { ...game, turn: { ...game.turn, unwrapped: true } } : game;
    case 'choose-gift':
      return game.turn ? { ...game, turn: { ...game.turn, giftId: action.giftId } } : game;
    case 'finish-turn':
      return finishTurn(game, action.now);
    case 'cancel-turn':
      return { ...game, turn: null };
    case 'put-back':
      return putBack(game, action.giftId);
    case 'add-player':
      return addPlayer(game, action.name);
    case 'remove-player':
      return {
        ...game,
        players: game.players.filter((player) => player.id !== action.playerId),
        opened: game.opened.filter((entry) => entry.playerId !== action.playerId),
      };
    case 'edit-player':
      return updatePlayer(game, action.playerId, (player) => ({
        ...player,
        name: action.name ?? player.name,
        color: action.color ?? player.color,
      }));
    case 'set-total':
      return updateGifts(game, action.playerId, (gifts) => withTotal(gifts, action.total));
    case 'set-size-count':
      return updateGifts(game, action.playerId, (gifts) =>
        withSizeCount(gifts, action.size, action.count),
      );
    case 'add-reveal':
      return updateGifts(game, action.playerId, (gifts) =>
        withReveal(gifts, action.reveal, action.size),
      );
    case 'remove-reveal':
      return updateGifts(game, action.playerId, (gifts) =>
        gifts.map((gift) => (gift.id === action.giftId ? { ...gift, reveal: null } : gift)),
      );
    case 'set-reveal-photo':
      return updateGifts(game, action.playerId, (gifts) =>
        gifts.map((gift) =>
          gift.id === action.giftId && gift.reveal
            ? { ...gift, reveal: { ...gift.reveal, photo: action.photo } }
            : gift,
        ),
      );
    case 'set-balance':
      return { ...game, balance: action.balance };
    case 'new-game':
      return { ...backToStart(game), start: undefined };
    case 'save-start':
      return { ...game, start: game.players };
    case 'reset':
      return canReset(game) ? backToStart(game) : game;
  }
}

/** The player and gift of the current turn, or null when the wheel is free. */
export function currentTurn(game: Game) {
  const player = game.players.find((candidate) => candidate.id === game.turn?.playerId);
  const gift = player?.waiting.find((candidate) => candidate.id === game.turn?.giftId);
  return game.turn && player && gift ? { ...game.turn, player, gift } : null;
}

export const canReset = (game: Game) => game.start !== undefined || game.opened.length > 0;

function backToStart(game: Game): Game {
  const start = game.start ?? withAllGiftsClosed(game);
  return { ...game, players: start, start, opened: [], turn: null, wheelTurns: STARTING_TURNS };
}

function spin(game: Game, action: Extract<Action, { type: 'spin' }>): Game {
  const slices = wheelSlices(game);
  if (currentTurn(game) || slices.length === 0) return game;

  const slice = sliceAt(slices, action.wheelChance);
  const player = game.players.find((candidate) => candidate.id === slice.playerId)!;
  const toTurns = landingTurns(game.wheelTurns, action.wheelChance, slice, action.flick);
  return {
    ...game,
    wheelTurns: withinTurn(toTurns),
    turn: {
      playerId: player.id,
      giftId: pickGift(player, action.giftChance).id,
      startedAt: action.now,
      fromTurns: game.wheelTurns,
      toTurns,
      flick: action.flick,
      unwrapped: false,
    },
  };
}

function finishTurn(game: Game, now: number): Game {
  const turn = currentTurn(game);
  if (!turn) return { ...game, turn: null };

  const { player, gift } = turn;
  const entry = { gift, playerId: player.id, size: effectiveSize(player, gift), openedAt: now };
  const afterOpening = updateGifts(game, player.id, (gifts) =>
    gifts.filter((candidate) => candidate.id !== gift.id),
  );
  return {
    ...afterOpening,
    opened: [...game.opened, entry],
    turn: null,
    start: game.start ?? game.players,
  };
}

function putBack(game: Game, giftId: string): Game {
  const entry = game.opened.find((candidate) => candidate.gift.id === giftId);
  if (!entry) return game;
  return {
    ...returnGift(game, entry),
    opened: game.opened.filter((candidate) => candidate !== entry),
  };
}

const withAllGiftsClosed = (game: Game) => game.opened.reduce(returnGift, game).players;

function returnGift(game: Game, { playerId, gift }: OpenedGift): Game {
  return updateGifts(game, playerId, (gifts) => [...gifts, gift]);
}

function addPlayer(game: Game, name: string): Game {
  if (game.players.length >= MAX_PLAYERS) return game;
  const used = new Set(game.players.map((player) => player.color));
  const color = COLOR_ORDER.find((candidate) => !used.has(candidate)) ?? COLOR_ORDER[0];
  const player = newPlayer(name, color);
  return { ...game, players: [...game.players, player] };
}

function updatePlayer(game: Game, id: string, update: (player: Player) => Player): Game {
  return { ...game, players: game.players.map((p) => (p.id === id ? update(p) : p)) };
}

function updateGifts(game: Game, playerId: string, update: (gifts: Gift[]) => Gift[]): Game {
  return updatePlayer(game, playerId, (player) => ({ ...player, waiting: update(player.waiting) }));
}
