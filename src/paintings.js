// Curated photo wall — 4 memories, varied frame styles.
//
// Fields:
//   x         — left tile column on the back wall (1..17)
//   w         — frame width in tiles
//   frame     — frame variant: 'gold_lg' | 'wood_wide' | 'wood_tall' | 'wood_sm' | 'wood_mini'
//   src       — path to the photo file
//   caption   — shown under the photo on interaction
//   scale     — (optional) 0.7..1.0 visual shrink inside the tile footprint

export const PAINTINGS = [
  // Main statement — large ornate gold frame, above the bed zone
  {
    x: 2, w: 4,
    frame: 'gold_lg',
    src:       'assets/paintings/photos/photo_01.png',  // pixel-art preview in the frame
    dialogSrc: 'assets/paintings/photos/moma.jpg',      // real photo shown on interaction
    caption: 'moma trip, first soft launch',
  },
  // Landscape — wide wooden frame above the couch area
  {
    x: 7, w: 3,
    frame: 'wood_wide',
    src:       'assets/paintings/photos/photo_02.png',  // pixel preview
    dialogSrc: 'assets/paintings/photos/snowday.jpg',   // real photo
    caption: 'first snowday together',
  },
  // Square / portrait — standalone between living area and vanity
  {
    x: 11, w: 2,
    frame: 'wood_tall',
    src:       'assets/paintings/photos/photo_03.png',  // pixel preview
    dialogSrc: 'assets/paintings/photos/seattle.jpg',   // real photo
    caption: 'seattle blind boxes',
    scale: 0.95,
  },
  // Small intimate frame near the vanity
  {
    x: 16, w: 1,
    frame: 'wood_sm',
    src:       'assets/paintings/photos/photo_05.png',      // pixel preview
    dialogSrc: 'assets/paintings/photos/cherry_blossom.jpg', // real photo
    caption: 'cherry blossom at central park',
    scale: 0.9,
  },
];
