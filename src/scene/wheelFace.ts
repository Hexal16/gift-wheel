import type { PlayerColor } from '../domain/types';
import { MOTIFS, stamp } from './motifs';
import { DISPLAY_FONT, GOLD, PALETTE } from './palette';

export interface FaceSlice {
  playerId: string;
  name: string;
  color: PlayerColor;
  start: number;
  share: number;
}

const FULL = Math.PI * 2;
const WIDE_ENOUGH_FOR_CURVED_NAME = 0.15;

/** Paints the slices clockwise from the top of the wheel. */
export function paintWheelFace(ctx: CanvasRenderingContext2D, slices: FaceSlice[]) {
  const radius = ctx.canvas.width / 2;
  ctx.setTransform(1, 0, 0, 1, radius, radius);
  ctx.clearRect(-radius, -radius, radius * 2, radius * 2);
  slices.forEach((slice, i) => paintSlice(ctx, slice, radius, MOTIFS[i % MOTIFS.length]));
  if (slices.length > 1) slices.forEach((slice) => paintDivider(ctx, slice.start, radius));
}

function paintSlice(
  ctx: CanvasRenderingContext2D,
  slice: FaceSlice,
  radius: number,
  motif: (typeof MOTIFS)[number],
) {
  const { base, deep, ink } = PALETTE[slice.color];
  const angle = slice.share * FULL;

  ctx.save();
  ctx.rotate(slice.start * FULL);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, radius, -Math.PI / 2, -Math.PI / 2 + angle);
  ctx.closePath();
  ctx.clip();

  const fill = ctx.createRadialGradient(0, 0, radius * 0.2, 0, 0, radius);
  fill.addColorStop(0, deep);
  fill.addColorStop(0.55, base);
  fill.addColorStop(1, base);
  ctx.fillStyle = fill;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);

  ctx.fillStyle = ctx.strokeStyle = ink;
  ctx.globalAlpha = 0.17;
  paintPattern(ctx, motif, angle, radius);
  ctx.globalAlpha = 1;

  ctx.fillStyle = ink;
  if (slice.share >= WIDE_ENOUGH_FOR_CURVED_NAME) {
    paintCurvedName(ctx, slice.name, angle, radius);
  } else {
    paintRadialName(ctx, slice.name, angle, radius);
  }
  ctx.restore();
}

function paintPattern(
  ctx: CanvasRenderingContext2D,
  motif: (typeof MOTIFS)[number],
  angle: number,
  radius: number,
) {
  const rings = [0.36, 0.52, 0.9];
  rings.forEach((ring, i) => {
    const spacing = 0.2 / ring;
    const count = Math.ceil(angle / spacing);
    for (let k = 0; k <= count; k++) {
      const at = angle / 2 + (k - count / 2 + (i % 2) / 2) * spacing;
      const x = Math.sin(at) * ring * radius;
      const y = -Math.cos(at) * ring * radius;
      stamp(ctx, motif, x, y, radius * 0.045, at);
    }
  });
}

function paintCurvedName(
  ctx: CanvasRenderingContext2D,
  name: string,
  angle: number,
  radius: number,
) {
  const baseline = radius * 0.66;
  const available = angle * baseline * 0.84;
  setFont(ctx, radius * 0.2);
  const scale = Math.min(1, available / ctx.measureText(name).width);
  setFont(ctx, radius * 0.2 * scale);
  ctx.textAlign = 'left';

  const letters = [...name];
  const offsets = letters.map((_, i) => ctx.measureText(letters.slice(0, i).join('')).width);
  const total = ctx.measureText(name).width;
  letters.forEach((letter, i) => {
    const half = ctx.measureText(letter).width / 2;
    ctx.save();
    ctx.rotate(angle / 2 + (offsets[i] + half - total / 2) / baseline);
    ctx.fillText(letter, -half, -baseline);
    ctx.restore();
  });
}

function paintRadialName(
  ctx: CanvasRenderingContext2D,
  name: string,
  angle: number,
  radius: number,
) {
  const size = Math.min(radius * 0.15, angle * radius * 0.5);
  setFont(ctx, size);
  const scale = Math.min(1, (radius * 0.56) / ctx.measureText(name).width);
  setFont(ctx, size * scale);
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.rotate(angle / 2 - Math.PI / 2);
  ctx.fillText(name, radius * 0.92, 0);
}

function paintDivider(ctx: CanvasRenderingContext2D, start: number, radius: number) {
  ctx.save();
  ctx.rotate(start * FULL);
  const width = radius * 0.016;
  const metal = ctx.createLinearGradient(-width, 0, width, 0);
  metal.addColorStop(0, '#a86a12');
  metal.addColorStop(0.45, '#fff0b8');
  metal.addColorStop(1, GOLD);
  ctx.fillStyle = metal;
  ctx.fillRect(-width / 2, -radius, width, radius);
  ctx.restore();
}

function setFont(ctx: CanvasRenderingContext2D, size: number) {
  ctx.font = `${size}px ${DISPLAY_FONT}, serif`;
  ctx.textBaseline = 'alphabetic';
}
