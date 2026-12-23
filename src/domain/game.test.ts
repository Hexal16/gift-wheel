import { describe, expect, it } from 'vitest';
import { currentTurn, reduce, resetToBeginning } from './game';
import { countOf, effectiveSize, newGift, newGifts } from './gifts';
import { sliceAt, wheelSlices } from './odds';
import { newGame as createGame, WASHING_MACHINE } from './presets';
import { SPIN_MS, turnsAt } from './spin';
import type { Game } from './types';

const newGame = () => createGame(['Mamma', 'Gerda', 'Brother', 'Dad']);
const spin = (game: Game, wheelChance = Math.random(), giftChance = Math.random()) =>
  reduce(game, { type: 'spin', wheelChance, giftChance, now: 0 });
const playTurn = (game: Game, wheelChance?: number) =>
  reduce(spin(game, wheelChance), { type: 'finish-turn', now: 0 });
const share = (game: Game, playerId: string) =>
  wheelSlices(game).find((slice) => slice.playerId === playerId)?.share ?? 0;

describe('odds', () => {
  it('starts equal and fills the whole wheel', () => {
    expect(wheelSlices(newGame()).map((slice) => slice.share)).toEqual([0.25, 0.25, 0.25, 0.25]);
  });

  it('drops dramatically for whoever was just picked', () => {
    const game = playTurn(newGame(), 0.1);
    expect(share(game, game.players[0].id)).toBeLessThan(0.03);
  });

  it('keeps the number of opened gifts close together', () => {
    for (let round = 0; round < 200; round++) {
      let game = newGame();
      for (let turn = 0; turn < 12; turn++) game = playTurn(game);
      const counts = game.players.map(
        (player) => game.opened.filter((entry) => entry.playerId === player.id).length,
      );
      expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(4);
    }
  });

  it('gives every gift away in the end', () => {
    let game = newGame();
    for (let turn = 0; turn < 23; turn++) game = playTurn(game);
    expect(game.opened).toHaveLength(23);
    expect(wheelSlices(game)).toEqual([]);
    expect(spin(game)).toBe(game);
  });
});

describe('spin', () => {
  it('always stops with the pointer on the chosen player', () => {
    let game = newGame();
    for (let turn = 0; turn < 23; turn++) {
      const slices = wheelSlices(game);
      const spinning = spin(game);
      const { fromTurns, toTurns, playerId } = spinning.turn!;
      const pointer = (1 - (toTurns % 1)) % 1;
      expect(sliceAt(slices, pointer).playerId).toBe(playerId);
      expect(turnsAt(fromTurns, toTurns, SPIN_MS)).toBe(toTurns);
      game = reduce(spinning, { type: 'finish-turn', now: 0 });
    }
  });

  it('cannot be spun again while a turn is open', () => {
    const game = spin(newGame());
    expect(spin(game)).toBe(game);
  });
});

describe('gifts', () => {
  const [mamma] = newGame().players;

  it('leaves the big gift for last', () => {
    let game = { ...newGame(), players: [mamma] };
    for (let turn = 0; turn < 7; turn++) game = playTurn(game);
    expect(game.opened.every((entry) => entry.size !== 'big')).toBe(true);
    expect(currentTurn(spin(game))?.gift.size).toBe('big');
  });

  it('treats a single gift without a size as the big one', () => {
    const [only, second] = newGifts(2);
    expect(effectiveSize({ ...mamma, waiting: [only] }, only)).toBe('big');
    expect(effectiveSize({ ...mamma, waiting: [only, second] }, only)).toBeNull();
    const small = newGift('small');
    expect(effectiveSize({ ...mamma, waiting: [small] }, small)).toBe('small');
  });

  it('changes totals and sizes during the game', () => {
    const playerId = mamma.id;
    let game: Game = { ...newGame(), players: [mamma] };
    game = reduce(game, { type: 'set-size-count', playerId, size: 'small', count: 2 });
    expect(game.players[0].waiting).toHaveLength(8);
    game = reduce(game, { type: 'set-total', playerId, total: 6 });
    expect(countOf(game.players[0], null)).toBe(0);
    expect(countOf(game.players[0], 'big')).toBe(1);
  });

  it('prepares a surprise without changing the total, and keeps it on putting back', () => {
    const playerId = mamma.id;
    let game: Game = { ...newGame(), players: [mamma] };
    game = reduce(game, { type: 'add-reveal', playerId, reveal: WASHING_MACHINE, size: 'big' });
    expect(game.players[0].waiting).toHaveLength(8);

    const prepared = game.players[0].waiting.find((gift) => gift.reveal)!;
    const photo = 'data:image/jpeg;base64,';
    game = reduce(game, { type: 'set-reveal-photo', playerId, giftId: prepared.id, photo });
    for (let turn = 0; turn < 8; turn++) game = playTurn(game);
    const last = game.opened.at(-1)!.gift;
    expect(last.reveal).toEqual({ ...WASHING_MACHINE, photo });
    game = reduce(game, { type: 'put-back', giftId: last.id });
    expect(game.players[0].waiting).toEqual([last]);
  });
});

describe('reset to the beginning', () => {
  const played = () => {
    const [mamma, gerda] = newGame().players;
    let game = newGame();
    game = { ...game, players: [mamma, { ...gerda, name: 'Ģerda' }] };
    const beginning = game.players;
    for (let turn = 0; turn < 4; turn++) game = playTurn(game);
    return { game, beginning };
  };

  it('restores names, gifts, sizes and surprises after changes in the middle', () => {
    const { game, beginning } = played();
    const [{ id: playerId }, { id: removed }] = beginning;
    let changed = reduce(game, { type: 'edit-player', playerId, name: 'Someone else' });
    changed = reduce(changed, { type: 'set-total', playerId, total: 20 });
    changed = reduce(changed, { type: 'remove-player', playerId: removed });

    const reset = resetToBeginning(changed);
    expect(reset.players).toEqual(beginning);
    expect(reset.opened).toEqual([]);
    expect(reset.turn).toBeNull();
  });

  it('puts every opened gift back in games saved before this existed', () => {
    const { game, beginning } = played();
    const reset = resetToBeginning({ ...game, beginning: undefined });
    const ids = (players: Game['players']) =>
      players.map((player) => player.waiting.map((gift) => gift.id).sort());
    expect(ids(reset.players)).toEqual(ids(beginning));
  });

  it('remembers changes made before the first counted spin', () => {
    let game = reduce(spin(newGame()), { type: 'cancel-turn' });
    const playerId = game.players[1].id;
    game = reduce(game, { type: 'set-total', playerId, total: 9 });
    expect(resetToBeginning(playTurn(game)).players[1].waiting).toHaveLength(9);
  });
});
