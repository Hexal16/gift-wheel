import type { Reveal } from '../domain/types';
import type { Text } from './en';

/** The washing machine is a preset, so its name follows the language. Typed titles stay as typed. */
export const revealTitle = (reveal: Reveal, text: Text) =>
  reveal.kind === 'washing-machine' ? text.washingMachine : reveal.title;
