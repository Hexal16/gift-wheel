import type { Game, Player } from './types';

export interface Slice {
  playerId: string;
  start: number;
  share: number;
}

const PER_EXTRA_GIFT = 0.45;
const JUST_PICKED = 0.12;
const PICKED_BEFORE_THAT = 0.6;
const SMALLEST_WEIGHT = 0.04;
const LAST_IN_ROUND = 0.7;
const PER_GIFT_TOO_MANY = 1.5;
const MOST_TOO_MANY = 6;

/** Slices of the wheel, as fractions of a full circle. Their width is the real chance to win. */
export function wheelSlices(game: Game): Slice[] {
  const players = game.players.filter((player) => player.waiting.length > 0);
  const lead = giftsAhead(game, players);
  const tooMany = giftsTooMany(players);
  const last = game.opened.at(-1)?.playerId;
  const previous = game.opened.at(-2)?.playerId;

  const weights = players.map((player, i) => {
    let weight = PER_EXTRA_GIFT ** Math.max(0, lead[i] - tooMany[i]);
    if (player.id === last) weight *= JUST_PICKED;
    else if (player.id === previous) weight *= PICKED_BEFORE_THAT;
    return weight;
  });

  const heaviest = Math.max(...weights);
  const visible = weights.map((weight) => Math.max(weight / heaviest, SMALLEST_WEIGHT));
  const favored = favorLastInRound(game, players, toShares(visible));
  const shares = toShares(favored.map((share, i) => share * PER_GIFT_TOO_MANY ** tooMany[i]));

  let start = 0;
  return players.map((player, i) => {
    const share = shares[i];
    const slice = { playerId: player.id, start, share };
    start += share;
    return slice;
  });
}

export function sliceAt(slices: Slice[], point: number): Slice {
  return slices.find((slice) => point < slice.start + slice.share) ?? slices[slices.length - 1];
}

/** When everyone else has had their gift this round, the one still waiting gets most of the wheel. */
function favorLastInRound(game: Game, players: Player[], shares: number[]): number[] {
  if (game.balance !== 'same-count') return shares;
  const waiting = giftsAhead(game, players).flatMap((ahead, i) => (ahead === 0 ? [i] : []));
  const [last] = waiting;
  const wasJustPicked = players[last]?.id === game.opened.at(-1)?.playerId;
  if (waiting.length !== 1 || wasJustPicked || shares[last] >= LAST_IN_ROUND) return shares;

  const shrink = (1 - LAST_IN_ROUND) / (1 - shares[last]);
  return shares.map((share, i) => (i === last ? LAST_IN_ROUND : share * shrink));
}

/** How far each player's pile stands out above the average of the others. One gift more is normal. */
function giftsTooMany(players: Player[]): number[] {
  const left = players.map((player) => player.waiting.length);
  const total = left.reduce((sum, count) => sum + count, 0);
  return left.map((count) => {
    const othersAverage = (total - count) / Math.max(1, left.length - 1);
    return Math.min(MOST_TOO_MANY, Math.max(0, count - othersAverage - 1));
  });
}

function toShares(weights: number[]) {
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  return weights.map((weight) => weight / total);
}

/** How many gifts each player is ahead of the player who is furthest behind. */
function giftsAhead(game: Game, players: Player[]): number[] {
  const opened = players.map(
    (player) => game.opened.filter((entry) => entry.playerId === player.id).length,
  );
  if (game.balance === 'same-count') return aboveMinimum(opened);

  const totals = players.map((player, i) => player.waiting.length + opened[i]);
  const averageTotal = totals.reduce((sum, total) => sum + total, 0) / totals.length;
  return aboveMinimum(opened.map((count, i) => (count / totals[i]) * averageTotal));
}

function aboveMinimum(values: number[]) {
  const minimum = Math.min(...values);
  return values.map((value) => value - minimum);
}
