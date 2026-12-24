# Gift wheel

## [▶ Play the gift wheel](https://hexal16.github.io/gift-wheel/)

A 3D Christmas wheel that decides who opens the next gift.

## Run it

```sh
npm install
npm run dev
```

`npm test` checks the game rules. `npm run build` writes the finished app to `dist`.
`npm run deploy` publishes it to GitHub Pages through the `gh-pages` branch.
Raise `version` in `package.json` for every release. The app shows it at the bottom of Edit gifts.

## How it is organised

| Folder | What it does |
| --- | --- |
| `src/domain` | The rules: players, gifts, chances and spins. Plain functions with tests, no browser code. |
| `src/storage` | Saves the game in the browser before each change is shown. |
| `src/scene` | The 3D scene, built with Three.js. |
| `src/audio` | Sounds made with Web Audio, with no sound files. |
| `src/i18n` | English and Latvian text. |
| `src/ui` | Buttons and forms, built with React. |

## How the wheel is fair

A slice is exactly as wide as that person's chance. It shrinks for every gift someone is ahead of the
person furthest behind, and shrinks sharply for whoever was picked last. When only one person is still waiting
for their gift in a round, they get at least 70% of the wheel.
A slice also grows for someone with many more gifts left than the others, which can outweigh all of that. The numbers are at the top of
`src/domain/odds.ts`.

The result is chosen and saved the moment the wheel starts, so a refresh cannot change it. The wheel can
also be flicked by hand: the flick sets the direction, speed and length of the spin, never the winner.
