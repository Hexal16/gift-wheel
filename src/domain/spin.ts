import type { Slice } from './odds';

export const SPIN_MS = 9000;
const FULL_TURNS = 7;
const WIND_UP_MS = 550;
const WIND_UP_TURNS = 0.035;
const EDGE_MARGIN = 0.06;

/** Where the wheel must stop so that the pointer rests on `point` of the slice circle. */
export function landingTurns(fromTurns: number, point: number, slice: Slice): number {
  const margin = slice.share * EDGE_MARGIN;
  const inside = clamp(point, slice.start + margin, slice.start + slice.share - margin);
  const from = fromTurns - Math.floor(fromTurns);
  const forward = (1 - inside - from + 1) % 1;
  return fromTurns + FULL_TURNS + forward;
}

/** Wheel position during a spin: a short pull back, a hard push, a long suspenseful slowdown. */
export function turnsAt(fromTurns: number, toTurns: number, elapsedMs: number): number {
  if (elapsedMs >= SPIN_MS) return toTurns;
  if (elapsedMs < WIND_UP_MS) {
    const t = Math.max(0, elapsedMs) / WIND_UP_MS;
    return fromTurns - WIND_UP_TURNS * Math.sin((t * Math.PI) / 2);
  }
  const t = (elapsedMs - WIND_UP_MS) / (SPIN_MS - WIND_UP_MS);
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
