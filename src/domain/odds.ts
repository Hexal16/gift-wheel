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

/** Slices of the wheel, as fractions of a full circle. Their width is the real chance to win. */
export function wheelSlices(game: Game): Slice[] {
  const players = game.players.filter((player) => player.waiting.length > 0);
  const lead = giftsAhead(game, players);
  const last = game.opened.at(-1)?.playerId;
  const previous = game.opened.at(-2)?.playerId;

  const weights = players.map((player, i) => {
    let weight = PER_EXTRA_GIFT ** lead[i];
    if (player.id === last) weight *= JUST_PICKED;
    else if (player.id === previous) weight *= PICKED_BEFORE_THAT;
    return weight;
  });

  const heaviest = Math.max(...weights);
  const visible = weights.map((weight) => Math.max(weight / heaviest, SMALLEST_WEIGHT));
  const total = visible.reduce((sum, weight) => sum + weight, 0);
  const shares = favorLastInRound(
    game,
    players,
    visible.map((weight) => weight / total),
  );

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
