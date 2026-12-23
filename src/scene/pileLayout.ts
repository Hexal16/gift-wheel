import { effectiveSize } from '../domain/gifts';
import type { Gift, GiftSize, Player } from '../domain/types';

export interface StackedGift {
  gift: Gift;
  x: number;
  y: number;
  width: number;
}

export const BOX_WIDTH: Record<GiftSize | 'unknown', number> = {
  small: 0.5,
  medium: 0.72,
  big: 1.1,
  unknown: 0.62,
};

const PILE_WIDTH = 1.9;
const GAP = 0.03;

export const boxHeight = (width: number) => width * 0.78;

/** Stacks boxes like falling blocks: the largest first, each where the pile is lowest. */
export function stackGifts(player: Player): StackedGift[] {
  const placed: StackedGift[] = [];
  const widthOf = (gift: Gift) => BOX_WIDTH[effectiveSize(player, gift) ?? 'unknown'];
  const topAt = (left: number, right: number) =>
    Math.max(
      0,
      ...placed
        .filter((box) => box.x - box.width / 2 < right && box.x + box.width / 2 > left)
        .map((box) => box.y + boxHeight(box.width)),
    );

  for (const gift of [...player.waiting].sort((a, b) => widthOf(b) - widthOf(a))) {
    const width = widthOf(gift);
    const edge = PILE_WIDTH / 2;
    const lefts = [-edge, ...placed.map((box) => box.x + box.width / 2 + GAP)].filter(
      (left) => left + width <= edge + 0.01,
    );
    const best = lefts
      .map((left) => ({ left, y: topAt(left, left + width) }))
      .reduce((a, b) => (b.y < a.y - 0.001 ? b : a));
    placed.push({ gift, width, x: best.left + width / 2, y: best.y });
  }
  return centred(placed);
}

function centred(boxes: StackedGift[]) {
  const left = Math.min(...boxes.map((box) => box.x - box.width / 2));
  const right = Math.max(...boxes.map((box) => box.x + box.width / 2));
  return boxes.map((box) => ({ ...box, x: box.x - (left + right) / 2 }));
}
