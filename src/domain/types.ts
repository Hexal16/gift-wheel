export type GiftSize = 'small' | 'medium' | 'big';

export type PlayerColor = 'red' | 'gold' | 'ice' | 'green' | 'pink' | 'plum' | 'orange' | 'snow';

export interface Reveal {
  kind: 'washing-machine' | 'custom';
  title: string;
  photo?: string;
}

export interface Gift {
  id: string;
  size: GiftSize | null;
  reveal: Reveal | null;
}

export interface Player {
  id: string;
  name: string;
  color: PlayerColor;
  waiting: Gift[];
}

export interface OpenedGift {
  gift: Gift;
  playerId: string;
  size: GiftSize | null;
  openedAt: number;
}

/** One spin and its result. Stored the moment the wheel starts, so a refresh cannot change it. */
export interface Turn {
  playerId: string;
  giftId: string;
  startedAt: number;
  fromTurns: number;
  toTurns: number;
  unwrapped: boolean;
}

/** What "even" means: the same number of gifts each, or everybody finishing together. */
export type Balance = 'same-count' | 'finish-together';

export interface Game {
  version: 1;
  players: Player[];
  opened: OpenedGift[];
  turn: Turn | null;
  wheelTurns: number;
  balance: Balance;
  /** Everyone as they were before the first spin. Missing in games saved by older versions. */
  beginning?: Player[];
}
