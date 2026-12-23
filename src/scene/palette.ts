import type { PlayerColor } from '../domain/types';

interface Shades {
  base: string;
  deep: string;
  ink: string;
}

export const PALETTE: Record<PlayerColor, Shades> = {
  red: { base: '#d81f35', deep: '#9c0f26', ink: '#ffffff' },
  gold: { base: '#f7b92f', deep: '#d98a12', ink: '#4a1a08' },
  ice: { base: '#8fd6ee', deep: '#4aa6cf', ink: '#0b3350' },
  green: { base: '#23935a', deep: '#0f6440', ink: '#ffffff' },
  pink: { base: '#f58fae', deep: '#d85c86', ink: '#4d0c26' },
  plum: { base: '#8546a0', deep: '#5a2476', ink: '#ffffff' },
  orange: { base: '#f27a2c', deep: '#c4500f', ink: '#3d1403' },
  snow: { base: '#f7f7f2', deep: '#cfdbe0', ink: '#7f1020' },
};

export const GOLD = '#f0b545';
export const DISPLAY_FONT = '"Berkshire Swash"';
