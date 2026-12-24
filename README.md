# Cirulla

The Genoese card game, one player against the computer, with fourteen Italian regional decks. Made for the iPhone home screen and works offline.

**Install:** open https://mpenja.github.io/cirulla/ in Safari, tap Share, then Add to Home Screen.

- `src/engine.ts` the rules, `src/ai.ts` the computer players (they never see hidden cards), `src/main.ts` the screens
- `npm run dev` to try it, `npm test` for the rules, `CHROME=/path/to/chrome npm run e2e` for whole hands in a browser
- Every push to `main` is tested and published by GitHub Pages

Rules follow [pagat.com](https://www.pagat.com/fishing/cirulla.html), with house rules under Options. Card art belongs to its makers and scanners: see `CREDITS.md`, also shown in the app. To have something changed or removed, open an issue.

## Languages

Twenty-four, one text file each in `src/lang`. To correct a line, edit it there; `npm test` checks that nothing is missing. The Italian score card, the card back names and the makers' credits are the same in every language.
