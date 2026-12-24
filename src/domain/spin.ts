import type { Slice } from './odds';
import type { Turn } from './types';

const BUTTON_SPIN = { ms: 9000, fullTurns: 7 };
const WIND_UP_MS = 550;
const WIND_UP_TURNS = 0.035;
const EDGE_MARGIN = 0.06;

/** Flick speeds are in turns per second. Anything slower than the gentlest is not a spin. */
const GENTLEST_FLICK = { speed: 0.35, ms: 5000, fullTurns: 2 };
const STRONGEST_FLICK = { speed: 4, ms: 11000, fullTurns: 18 };

export const isFlick = (speed: number) => Math.abs(speed) >= GENTLEST_FLICK.speed;

/** How long a spin lasts and how far it goes. A harder flick does more of both. */
function strengthOf(flick: number | undefined) {
  if (flick === undefined) return BUTTON_SPIN;
  const range = STRONGEST_FLICK.speed - GENTLEST_FLICK.speed;
  const amount = clamp((Math.abs(flick) - GENTLEST_FLICK.speed) / range, 0, 1);
  const between = (key: 'ms' | 'fullTurns') =>
    Math.round(GENTLEST_FLICK[key] + (STRONGEST_FLICK[key] - GENTLEST_FLICK[key]) * amount);
  return { ms: between('ms'), fullTurns: between('fullTurns') };
}

export const spinMs = (turn: Pick<Turn, 'flick'>) => strengthOf(turn.flick).ms;

/** The part of a turn past the last full one, also for wheels turned backwards. */
export const withinTurn = (turns: number) => turns - Math.floor(turns);

/** Where the wheel must stop so that the pointer rests on `point` of the slice circle. */
export function landingTurns(
  fromTurns: number,
  point: number,
  slice: Slice,
  flick?: number,
): number {
  const margin = slice.share * EDGE_MARGIN;
  const inside = clamp(point, slice.start + margin, slice.start + slice.share - margin);
  const forward = withinTurn(1 - inside - fromTurns);
  const { fullTurns } = strengthOf(flick);
  const isBackward = flick !== undefined && flick < 0;
  return isBackward ? fromTurns - fullTurns - (1 - forward) : fromTurns + fullTurns + forward;
}

/** Wheel position during a spin. A flicked wheel leaves the hand at speed and only slows down. */
export function turnsAt(turn: Turn, elapsedMs: number): number {
  const { fromTurns, toTurns, flick } = turn;
  const ms = spinMs(turn);
  if (elapsedMs >= ms) return toTurns;
  if (flick === undefined) return buttonSpinAt(fromTurns, toTurns, elapsedMs);
  const left = 1 - Math.max(0, elapsedMs) / ms;
  return fromTurns + (toTurns - fromTurns) * (1 - left ** DECAY);
}

/** A short pull back, a hard push, a long suspenseful slowdown. */
function buttonSpinAt(fromTurns: number, toTurns: number, elapsedMs: number): number {
  if (elapsedMs < WIND_UP_MS) {
    const t = Math.max(0, elapsedMs) / WIND_UP_MS;
    return fromTurns - WIND_UP_TURNS * Math.sin((t * Math.PI) / 2);
  }
  const t = (elapsedMs - WIND_UP_MS) / (BUTTON_SPIN.ms - WIND_UP_MS);
  const start = fromTurns - WIND_UP_TURNS;
  return start + (toTurns - start) * easeSpin(t);
}

const RAMP = 0.09;
const DECAY = 3.4;

/** Speed rises over RAMP and then decays to zero; this is the integral of that speed. */
function easeSpin(t: number) {
  const rampDistance = RAMP / 2;
  const coastDistance = (1 - RAMP) / DECAY;
  const total = rampDistance + coastDistance;
  if (t < RAMP) return (t * t) / (2 * RAMP) / total;
  const left = 1 - (t - RAMP) / (1 - RAMP);
  return (rampDistance + coastDistance * (1 - left ** DECAY)) / total;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
