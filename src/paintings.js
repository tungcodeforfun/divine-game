// Edit this file to change the photos and captions.
//
// Each painting is 2 tiles wide, 2 tiles tall, mounted on the back wall.
// `x` is the left tile column on the wall (valid range: 1..17).
// `src` — replace the placeholder .svg with any .jpg/.png you want
//         (drop your file into /assets/paintings/ and update the path).
// `caption` — the line of text shown under the photo when she presses E.
//
// Keep 6 entries or add more — the game adapts to however many are here.

export const PAINTINGS = [
  {
    x: 2,
    src: 'assets/paintings/1.svg',
    caption: 'our first date — i already knew.',
  },
  {
    x: 5,
    src: 'assets/paintings/2.svg',
    caption: 'that one rainy afternoon in the city.',
  },
  {
    x: 8,
    src: 'assets/paintings/3.svg',
    caption: 'you, laughing at something dumb i said.',
  },
  {
    x: 11,
    src: 'assets/paintings/4.svg',
    caption: 'central park, first leaves-changing together.',
  },
  {
    x: 14,
    src: 'assets/paintings/5.svg',
    caption: 'home. wherever that ended up being.',
  },
  {
    x: 17,
    src: 'assets/paintings/6.svg',
    caption: 'and all the ones we haven’t taken yet ♥',
  },
];
