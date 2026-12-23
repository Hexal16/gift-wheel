type Note = [midi: number, beats: number];

const jingleBells: Note[] = [
  [76, 1],
  [76, 1],
  [76, 2],
  [76, 1],
  [76, 1],
  [76, 2],
  [76, 1],
  [79, 1],
  [72, 1],
  [74, 1],
  [76, 4],
];
const deckTheHalls: Note[] = [
  [79, 1.5],
  [77, 0.5],
  [76, 1],
  [74, 1],
  [72, 1],
  [74, 1],
  [76, 1],
  [72, 1],
  [74, 0.5],
  [76, 0.5],
  [77, 0.5],
  [74, 0.5],
  [76, 1.5],
  [74, 0.5],
  [72, 1],
  [71, 1],
  [72, 3],
];
const weWishYou: Note[] = [
  [67, 1],
  [72, 1],
  [72, 0.5],
  [74, 0.5],
  [72, 0.5],
  [71, 0.5],
  [69, 1],
  [69, 1],
  [69, 1],
  [74, 1],
  [74, 0.5],
  [76, 0.5],
  [74, 0.5],
  [72, 0.5],
  [71, 1],
  [67, 2],
];
const christmasTree: Note[] = [
  [67, 1],
  [72, 1.5],
  [72, 0.5],
  [72, 2],
  [74, 1],
  [76, 1.5],
  [76, 0.5],
  [76, 3],
];
const joyToTheWorld: Note[] = [
  [84, 2],
  [83, 1.5],
  [81, 0.5],
  [79, 3],
  [77, 1],
  [76, 2],
  [74, 2],
  [72, 3],
];

export const MELODIES = [jingleBells, deckTheHalls, weWishYou, christmasTree, joyToTheWorld];

export const noteFrequency = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
