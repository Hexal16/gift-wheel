import { describe, expect, it } from 'vitest';
import { currentTurn, reduce } from './game';
import { countOf, effectiveSize, newGift, newGifts, sizesForReveal, withReveal } from './gifts';
import { sliceAt, wheelSlices } from './odds';
import { newGame as createGame, WASHING_MACHINE } from './presets';
import { isFlick, spinMs, turnsAt, withinTurn } from './spin';
import type { Game } from './types';

const newGame = () => createGame(['Mamma', 'Gerda', 'Brother', 'Dad']);
const withGifts = (...left: number[]) => {
  const game = newGame();
  return game.players.reduce(
    (next, { id: playerId }, i) => reduce(next, { type: 'set-total', playerId, total: left[i] }),
    game,
  );
};
const spin = (game: Game, wheelChance = Math.random(), giftChance = Math.random()) =>
  reduce(game, { type: 'spin', wheelChance, giftChance, now: 0 });
const playTurn = (game: Game, wheelChance?: number) =>
  reduce(spin(game, wheelChance), { type: 'finish-turn', now: 0 });
const share = (game: Game, playerId: string) =>
  wheelSlices(game).find((slice) => slice.playerId === playerId)?.share ?? 0;

describe('odds', () => {
  it('starts equal and fills the whole wheel', () => {
    expect(wheelSlices(withGifts(5, 5, 5, 5)).map((slice) => slice.share)).toEqual([
      0.25, 0.25, 0.25, 0.25,
    ]);
  });

  it('drops dramatically for whoever was just picked', () => {
    const game = playTurn(withGifts(5, 5, 5, 5), 0.1);
    expect(share(game, game.players[0].id)).toBeLessThan(0.03);
  });

  it('favors the one person still waiting in a round, and only then', () => {
    const opens = (game: Game, index: number) => {
      const { playerId, start, share } = wheelSlices(game)[index];
      expect(playerId).toBe(game.players[index].id);
      return playTurn(game, start + share / 2);
    };
    const twoWaiting = opens(opens(withGifts(5, 5, 5, 5), 0), 1);
    const [, , third, fourth] = twoWaiting.players;
    expect(share(twoWaiting, third.id)).toBeCloseTo(share(twoWaiting, fourth.id));

    const oneWaiting = opens(twoWaiting, 2);
    expect(share(oneWaiting, fourth.id)).toBeCloseTo(0.7);
    expect(wheelSlices(oneWaiting).reduce((sum, slice) => sum + slice.share, 0)).toBeCloseTo(1);

    const everyoneLevel = opens(oneWaiting, 3);
    expect(share(everyoneLevel, fourth.id)).toBeLessThan(0.1);
  });

  it('gives a bigger slice to whoever has many more gifts left', () => {
    const shareOfFirst = (...left: number[]) => wheelSlices(withGifts(...left))[0].share;
    expect(shareOfFirst(6, 5, 5, 5)).toBe(0.25);
    expect(shareOfFirst(7, 5, 5, 5)).toBeGreaterThan(0.3);
    expect(shareOfFirst(8, 5, 5, 5)).toBeGreaterThan(0.4);
    expect(shareOfFirst(20, 1, 1, 1)).toBeLessThan(0.85);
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
  const flicks = [undefined, 0.4, -0.4, 2, -2, 9, -9];
  it.each(flicks)('always stops with the pointer on the chosen player (flick %s)', (flick) => {
    let game = newGame();
    for (let turn = 0; turn < 23; turn++) {
      const slices = wheelSlices(game);
      const wheelChance = Math.random();
      const spinning = reduce(game, { type: 'spin', wheelChance, giftChance: 0, now: 0, flick });
      const { fromTurns, toTurns, playerId } = spinning.turn!;
      const pointer = withinTurn(1 - toTurns);
      expect(playerId).toBe(sliceAt(slices, wheelChance).playerId);
      expect(Math.sign(toTurns - fromTurns)).toBe(Math.sign(flick ?? 1));
      expect(sliceAt(slices, pointer).playerId).toBe(playerId);
      expect(turnsAt(spinning.turn!, spinMs(spinning.turn!))).toBe(toTurns);
      game = reduce(spinning, { type: 'finish-turn', now: 0 });
    }
  });

  it('goes further and faster after a harder flick', () => {
    const flicked = (flick: number) =>
      reduce(newGame(), { type: 'spin', wheelChance: 0.5, giftChance: 0, now: 0, flick }).turn!;
    const speed = (flick: number) => turnsAt(flicked(flick), 100) - flicked(flick).fromTurns;
    expect(speed(3)).toBeGreaterThan(speed(1.5));
    expect(speed(1.5)).toBeGreaterThan(speed(0.5));
    expect(spinMs(flicked(3))).toBeGreaterThan(spinMs(flicked(0.5)));
    expect([isFlick(0.1), isFlick(-0.1), isFlick(-1)]).toEqual([false, false, true]);
  });

  it('stays where it was turned by hand, without counting a spin', () => {
    const game = reduce(newGame(), { type: 'turn-wheel', turns: -0.25 });
    expect(game.wheelTurns).toBe(0.75);
    expect(game.turn).toBeNull();
    expect(spin(game).turn!.fromTurns).toBe(0.75);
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

  it('never adds a gift for a surprise, even when every gift has one', () => {
    let gifts = newGifts(2, 'small');
    expect(sizesForReveal(gifts)).toEqual(['small']);
    expect(withReveal(gifts, WASHING_MACHINE, 'big')).toEqual(gifts);
    for (let i = 0; i < 3; i++) gifts = withReveal(gifts, WASHING_MACHINE, 'small');
    expect(gifts).toHaveLength(2);
    expect(gifts.every((gift) => gift.reveal)).toBe(true);
    expect(sizesForReveal(gifts)).toEqual([]);
  });
});

describe('new game and reset', () => {
  const start = () => reduce(newGame(), { type: 'save-start' });

  it('always resets to the names and gifts the game started with', () => {
    let game = start();
    const [{ id: playerId }, { id: removed }] = game.players;
    for (let round = 0; round < 2; round++) {
      for (let turn = 0; turn < 4; turn++) game = playTurn(game);
      game = reduce(game, { type: 'edit-player', playerId, name: 'Someone else' });
      game = reduce(game, { type: 'set-total', playerId, total: 20 });
      game = reduce(game, { type: 'remove-player', playerId: removed });
      game = reduce(game, { type: 'reset' });
      expect(game).toEqual({ ...start(), players: game.start, start: game.start });
      expect(game.players.map(({ name, waiting }) => [name, waiting.length])).toEqual([
        ['Mamma', 8],
        ['Gerda', 5],
        ['Brother', 5],
        ['Dad', 5],
      ]);
    }
  });

  it('starts a new game from the last names and gifts, ready to change', () => {
    let game = reduce(playTurn(start()), { type: 'new-game' });
    expect(game.opened).toEqual([]);
    const playerId = game.players[1].id;
    game = reduce(game, { type: 'edit-player', playerId, name: 'Jānis' });
    game = reduce(game, { type: 'save-start' });
    game = reduce(playTurn(game), { type: 'reset' });
    expect(game.players.map((player) => player.name)).toEqual(['Mamma', 'Jānis', 'Brother', 'Dad']);
  });

  it('remembers the setup at the first opened gift when nobody pressed start', () => {
    let game = reduce(spin(newGame()), { type: 'cancel-turn' });
    expect(reduce(game, { type: 'reset' })).toBe(game);
    game = reduce(game, { type: 'set-total', playerId: game.players[1].id, total: 9 });
    game = reduce(playTurn(game), { type: 'reset' });
    expect(game.players[1].waiting).toHaveLength(9);
  });

  it('saves exactly the numbers shown, even when gifts are already opened', () => {
    let game = playTurn(playTurn(start()));
    for (const { id: playerId } of game.players) {
      game = reduce(game, { type: 'set-total', playerId, total: 1 });
    }
    game = reduce(game, { type: 'save-start' });
    expect(game.opened).toHaveLength(2);
    game = reduce(playTurn(game), { type: 'reset' });
    expect(game.players.map((player) => player.waiting.length)).toEqual([1, 1, 1, 1]);
  });

  it('removes any spin and restores the gift and the chances', () => {
    const before = playTurn(start(), 0.1);
    const after = playTurn(before, 0.9);
    const removed = reduce(after, { type: 'put-back', giftId: after.opened[1].gift.id });
    expect(removed.opened).toEqual(before.opened);
    expect(wheelSlices(removed)).toEqual(wheelSlices(before));

    const withoutFirst = reduce(after, { type: 'put-back', giftId: after.opened[0].gift.id });
    expect(withoutFirst.opened).toEqual([after.opened[1]]);
  });

  it('closes every gift in games saved before starts were remembered', () => {
    const game = playTurn(playTurn(newGame()));
    const reset = reduce({ ...game, start: undefined }, { type: 'reset' });
    expect(reset.players.map((player) => player.waiting.length)).toEqual([8, 5, 5, 5]);
  });
});
