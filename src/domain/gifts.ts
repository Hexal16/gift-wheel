import type { Gift, GiftSize, Player, Reveal } from './types';

export const SIZES: GiftSize[] = ['small', 'medium', 'big'];
export const MAX_GIFTS = 40;

export const newId = () => crypto.randomUUID();

export const newGift = (size: GiftSize | null = null, reveal: Reveal | null = null): Gift => ({
  id: newId(),
  size,
  reveal,
});

export const newGifts = (count: number, size: GiftSize | null = null) =>
  Array.from({ length: count }, () => newGift(size));

export const countOf = (player: Player, size: GiftSize | null) =>
  player.waiting.filter((gift) => gift.size === size).length;

/** A last gift with no size given is the big one. */
export function effectiveSize(player: Player, gift: Gift): GiftSize | null {
  return gift.size ?? (player.waiting.length === 1 ? 'big' : null);
}

/** Big gifts wait until only big gifts are left. */
export function pickGift(player: Player, chance: number): Gift {
  const ordinary = player.waiting.filter((gift) => gift.size !== 'big');
  const pool = ordinary.length > 0 ? ordinary : player.waiting;
  return pool[Math.floor(chance * pool.length)];
}

/** Takes away the gifts we know least about first, and prepared surprises last. */
export function withTotal(gifts: Gift[], total: number): Gift[] {
  const target = clampCount(total);
  if (target >= gifts.length) return [...gifts, ...newGifts(target - gifts.length)];

  const order = [null, ...SIZES];
  const removalRank = (gift: Gift) => (gift.reveal ? order.length : 0) + order.indexOf(gift.size);
  const removed = new Set(
    [...gifts].sort((a, b) => removalRank(a) - removalRank(b)).slice(0, gifts.length - target),
  );
  return gifts.filter((gift) => !removed.has(gift));
}

/** Names the size of gifts already counted, and adds new gifts only when all have a size. */
export function withSizeCount(gifts: Gift[], size: GiftSize, count: number): Gift[] {
  const result = [...gifts];
  const current = gifts.filter((gift) => gift.size === size).length;

  for (let i = current; i < count; i++) {
    const unsized = result.findIndex((gift) => gift.size === null);
    if (unsized >= 0) result[unsized] = { ...result[unsized], size };
    else if (result.length < MAX_GIFTS) result.push(newGift(size));
  }
  for (let i = current; i > Math.max(0, count); i--) {
    const plain = result.findIndex((gift) => gift.size === size && !gift.reveal);
    const index = plain >= 0 ? plain : result.findIndex((gift) => gift.size === size);
    result[index] = { ...result[index], size: null };
  }
  return result;
}

/** Puts a surprise on a gift that is already counted, so the number of gifts never changes. */
export function withReveal(gifts: Gift[], reveal: Reveal, size: GiftSize): Gift[] {
  const target = giftForReveal(gifts, size);
  return gifts.map((gift) => (gift === target ? { ...gift, size, reveal } : gift));
}

export const sizesForReveal = (gifts: Gift[]) =>
  SIZES.filter((size) => giftForReveal(gifts, size) !== undefined);

function giftForReveal(gifts: Gift[], size: GiftSize) {
  const plain = gifts.filter((gift) => !gift.reveal);
  return plain.find((gift) => gift.size === size) ?? plain.find((gift) => gift.size === null);
}

const clampCount = (count: number) => Math.min(MAX_GIFTS, Math.max(0, count));
