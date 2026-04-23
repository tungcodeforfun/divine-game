import { PAINTINGS } from './paintings.js';

const TILE = 32;
const COLS = 20;
const ROWS = 15;
const W = COLS * TILE;
const H = ROWS * TILE;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const COLORS = {
  floorA: '#fdf4e3',
  floorB: '#f6ead0',
  wall: '#f4c4c4',
  wallShade: '#d89aa0',
  wallTrim: '#e7a8c0',
  rug: '#e7a8c0',
  rugTrim: '#c97fa0',
  bed: '#d4b5e8',
  bedSheet: '#fbe8ff',
  plantPot: '#c88a6b',
  plantLeaf: '#a8c9a0',
  plantLeafDark: '#7fa77a',
  shadow: 'rgba(138,90,122,0.18)',
  hint: '#8a5a7a',
  ink: '#4a3a44',
  panel: '#fdf4e3',
  panelBorder: '#e7a8c0',
};

// Tiles: 0 floor, 1 wall, 2 rug, 3 bed, 4 plant
// Rug and floor walkable; wall/bed/plant block.
const map = buildMap();

function buildMap() {
  const m = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
  for (let x = 0; x < COLS; x++) {
    m[0][x] = 1;
    m[1][x] = 1;
    m[ROWS - 1][x] = 1;
  }
  for (let y = 0; y < ROWS; y++) {
    m[y][0] = 1;
    m[y][COLS - 1] = 1;
  }
  // ── ZONE 1: BEDROOM (bed at cols 2-4, nightstand at col 5) ──
  for (let y = 3; y <= 6; y++) {
    for (let x = 2; x <= 4; x++) m[y][x] = 3;
  }
  m[3][5] = 7; // nightstand at bed head

  // ── ZONE 2: VANITY (upper-right, grounded with a single plant) ──
  for (let y = 2; y <= 4; y++) {
    for (let x = 14; x <= 15; x++) m[y][x] = 6;
  }
  // One plant anchoring the vanity corner (floor, single piece)
  m[2][17] = 4;
  m[3][17] = 4;

  // ── ZONE 3: LIVING AREA (couch/rug/TV each shifted UP 1 row) ──
  // Rug 4×3
  for (let y = 7; y <= 9; y++) {
    for (let x = 7; x <= 10; x++) m[y][x] = 2;
  }
  // Couch 3w × 2h facing SOUTH
  for (let y = 6; y <= 7; y++) {
    for (let x = 7; x <= 9; x++) m[y][x] = 11;
  }
  // TV 2w × 2h
  for (let y = 10; y <= 11; y++) {
    for (let x = 7; x <= 8; x++) m[y][x] = 10;
  }
  // ── RIGHT-MIDDLE ACCENT: small potted plant to anchor the east side ──
  m[8][15] = 4;

  // ── ZONE 4: STORAGE (bookshelf + one plant, no floor clutter) ──
  for (let y = 10; y <= 12; y++) {
    for (let x = 1; x <= 2; x++) m[y][x] = 5;
  }
  // One sunflower next to bookshelf
  m[11][3] = 4;
  m[12][3] = 4;

  // ── ZONE 5: DOOR (centered on bottom wall) ─────────────────
  m[13][9] = 9; m[13][10] = 9;
  return m;
}

// 0 floor, 1 wall, 2 rug (walkable), 3 bed, 4 plant, 5 bookshelf,
// 6 vanity, 7 nightstand, 8 stool, 9 door, 10 tv, 11 couch
const SOLID = new Set([1, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
const isSolid = (tx, ty) => {
  if (tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) return true;
  return SOLID.has(map[ty][tx]);
};

// ---- Assets ----
const assets = {
  playerSheet: loadImageEarly('assets/sprites/player_sheet.png'),
  frame:       loadImageEarly('assets/ui/frame.png'),
  title:       loadImageEarly('assets/ui/title.png'),
  cottage:     loadImageEarly('assets/ui/cottage.png'),
  floor:       loadImageEarly('assets/tiles/floor_wood.png'),
  wall:        loadImageEarly('assets/tiles/wall_pink.png'),
  bedCanopy:   loadImageEarly('assets/furniture/bed_canopy.png'),
  rug:         loadImageEarly('assets/furniture/rug_oval.png'),
  plant:       loadImageEarly('assets/furniture/plant.png'),
  bookshelf:   loadImageEarly('assets/furniture/bookshelf.png'),
  vanity:      loadImageEarly('assets/furniture/vanity.png'),
  nightstand:  loadImageEarly('assets/furniture/nightstand.png'),
  table:       loadImageEarly('assets/furniture/table_round.png'),
  window:      loadImageEarly('assets/furniture/window.png'),
  archway:     loadImageEarly('assets/furniture/archway.png'),
  bedSingle:   loadImageEarly('assets/furniture/bed_single.png'),
  couch:       loadImageEarly('assets/furniture/couch_front.png'),
  couchLeft:   loadImageEarly('assets/furniture/couch_left.png'),
  couchRight:  loadImageEarly('assets/furniture/couch_right.png'),
  couchBack:   loadImageEarly('assets/furniture/couch_back.png'),
  tv:          loadImageEarly('assets/furniture/tv_back.png'),
  tvFront:     loadImageEarly('assets/furniture/tv_front.png'),
  tvLeft:      loadImageEarly('assets/furniture/tv_left.png'),
  tvRight:     loadImageEarly('assets/furniture/tv_right.png'),

  // Frame variants (per-painting)
  frame_gold_lg:   loadImageEarly('assets/paintings/frames/frame_gold_lg.png'),
  frame_wood_wide: loadImageEarly('assets/paintings/frames/frame_wood_wide.png'),
  frame_wood_tall: loadImageEarly('assets/paintings/frames/frame_wood_tall.png'),
  frame_wood_sm:   loadImageEarly('assets/paintings/frames/frame_wood_sm.png'),
  frame_wood_mini: loadImageEarly('assets/paintings/frames/frame_wood_mini.png'),

  // Wall decor
  fairyLights: loadImageEarly('assets/tiles/wall_fairy_lights.png'),

  // Plant variants
  plantHangingLeaf:   loadImageEarly('assets/plants/plant_hanging_1.png'),
  plantHangingFlower: loadImageEarly('assets/plants/plant_hanging_2.png'),
  plantMint:          loadImageEarly('assets/plants/plant_mint.png'),
  vasePink:           loadImageEarly('assets/plants/vase_pink.png'),
  sunflower:          loadImageEarly('assets/plants/sunflower.png'),
  lamp:               loadImageEarly('assets/plants/lamp.png'),

  // Clutter props
  teddy:         loadImageEarly('assets/clutter/teddy.png'),
  pillowHearts:  loadImageEarly('assets/clutter/pillow_hearts.png'),
  blanket:       loadImageEarly('assets/clutter/blanket.png'),
  perfume:       loadImageEarly('assets/clutter/perfume.png'),
  bookOpen:      loadImageEarly('assets/clutter/book_open.png'),
  cupOnBooks:    loadImageEarly('assets/clutter/cup_on_books.png'),
  booksStacked:  loadImageEarly('assets/clutter/books_stacked.png'),
  candleYellow:  loadImageEarly('assets/clutter/candle_yellow.png'),
  photoTable:    loadImageEarly('assets/clutter/photo_table.png'),
  plantSmall:    loadImageEarly('assets/clutter/plant_small.png'),
};

const FRAME_BY_KEY = {
  gold_lg:   'frame_gold_lg',
  wood_wide: 'frame_wood_wide',
  wood_tall: 'frame_wood_tall',
  wood_sm:   'frame_wood_sm',
  wood_mini: 'frame_wood_mini',
};
function loadImageEarly(src) {
  const img = new Image();
  img.src = src;
  return img;
}

// Sprite sheet: 3 cols x 3 rows.
// Row 0 = facing down (front), Row 1 = facing up (back), Row 2 = facing left (flipped for right).
// Cols: 0 = idle, 1/2 = walk frames.
const SPRITE_ROW = { down: 0, up: 1, left: 2, right: 2 };

// ---- Player ----
const player = {
  x: 9 * TILE + 16,
  y: 12 * TILE + 20, // spawn on the floor just in front of the (now solid) door
  w: 20,
  h: 16, // feet hitbox
  spriteH: 28,
  speed: 2.2,
  facing: 'down',
  step: 0, // for subtle walking bob
  moving: false,
};

const keys = new Set();
const justPressed = new Set();

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (!keys.has(k)) justPressed.add(k);
  keys.add(k);
  if (['w', 'a', 's', 'd', 'e', ' '].includes(k)) e.preventDefault();
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
// clear stuck keys when window loses focus
window.addEventListener('blur', () => keys.clear());

// ---- Touch controls (mobile) ----
// Wire the on-screen D-pad + action button to the same `keys` set the keyboard
// uses, so movement and interaction work identically on touch devices.
function wireTouchButton(id, key) {
  const el = document.getElementById(id);
  if (!el) return;
  const press = (e) => {
    e.preventDefault();
    if (!keys.has(key)) justPressed.add(key);
    keys.add(key);
  };
  const release = (e) => {
    e.preventDefault();
    keys.delete(key);
  };
  el.addEventListener('touchstart', press, { passive: false });
  el.addEventListener('touchend', release);
  el.addEventListener('touchcancel', release);
  // Also respond to mouse for trackpad/laptop testing of the touch UI
  el.addEventListener('mousedown', press);
  el.addEventListener('mouseup', release);
  el.addEventListener('mouseleave', release);
  // Stop iOS from double-tap-zooming on the buttons
  el.addEventListener('contextmenu', (e) => e.preventDefault());
}
wireTouchButton('btn-up',     'w');
wireTouchButton('btn-down',   's');
wireTouchButton('btn-left',   'a');
wireTouchButton('btn-right',  'd');
wireTouchButton('btn-action', 'e');

// ---- Painting state ----
// Curated frames on the back wall (y=0, rows 0-1). Width comes from data.
const paintings = PAINTINGS.map((p, i) => ({
  id: i,
  x: p.x,
  y: 0,
  w: p.w ?? 2,
  h: 2,
  scale: p.scale ?? 1,
  frame: p.frame ?? 'wood_sm',
  src: p.src,
  caption: p.caption,
  image: loadImage(p.src),
  // Optional: a separate full-res photo shown in the dialog when interacting.
  dialogImage: p.dialogSrc ? loadImage(p.dialogSrc) : null,
}));

function loadImage(src) {
  const img = new Image();
  img.src = src;
  return img;
}

let openPainting = null; // painting object or null
let gameState = 'splash'; // 'splash' | 'playing'

// ---- Game loop ----
let last = performance.now();
requestAnimationFrame(loop);

function loop(now) {
  const dt = Math.min(32, now - last);
  last = now;
  update(dt);
  render();
  justPressed.clear();
  requestAnimationFrame(loop);
}

function update(dt) {
  // Splash screen: any key starts the game
  if (gameState === 'splash') {
    if (justPressed.size > 0) gameState = 'playing';
    return;
  }

  // Dialog open: E/Space closes
  if (openPainting) {
    if (justPressed.has('e') || justPressed.has(' ') || justPressed.has('escape')) {
      openPainting = null;
    }
    return;
  }

  // Movement
  let dx = 0, dy = 0;
  if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
  if (keys.has('d') || keys.has('arrowright')) dx += 1;
  if (keys.has('w') || keys.has('arrowup')) dy -= 1;
  if (keys.has('s') || keys.has('arrowdown')) dy += 1;

  if (dx && dy) {
    // normalize diagonals
    dx *= 0.7071;
    dy *= 0.7071;
  }

  player.moving = dx !== 0 || dy !== 0;
  if (dx < 0) player.facing = 'left';
  else if (dx > 0) player.facing = 'right';
  else if (dy < 0) player.facing = 'up';
  else if (dy > 0) player.facing = 'down';

  const step = player.speed * (dt / 16.67);
  moveAxis(dx * step, 0);
  moveAxis(0, dy * step);

  if (player.moving) player.step += dt * 0.012;

  // Interaction target
  const target = findInteractionTarget();
  if (target && justPressed.has('e')) openPainting = target;
}

function moveAxis(dx, dy) {
  const nx = player.x + dx;
  const ny = player.y + dy;
  // hitbox is centered horizontally, anchored at feet
  const left = nx - player.w / 2;
  const right = nx + player.w / 2 - 1;
  const top = ny - player.h;
  const bottom = ny - 1;

  const tiles = [
    [Math.floor(left / TILE), Math.floor(top / TILE)],
    [Math.floor(right / TILE), Math.floor(top / TILE)],
    [Math.floor(left / TILE), Math.floor(bottom / TILE)],
    [Math.floor(right / TILE), Math.floor(bottom / TILE)],
  ];
  for (const [tx, ty] of tiles) {
    if (isSolid(tx, ty)) return;
  }
  player.x = nx;
  player.y = ny;
}

function findInteractionTarget() {
  if (player.facing !== 'up') return null;
  // Player feet tile
  const ptx = Math.floor(player.x / TILE);
  const pty = Math.floor((player.y - 1) / TILE);
  // Painting is at rows 0..1; player standing at row 2 (or 3 if close enough) facing up.
  if (pty > 3) return null;
  for (const p of paintings) {
    if (ptx >= p.x && ptx < p.x + p.w) {
      return p;
    }
  }
  return null;
}

// ---- Rendering ----
function render() {
  ctx.clearRect(0, 0, W, H);
  drawFloor();
  drawWalls();
  drawWallDecor();
  drawPaintings();
  drawDecor();
  drawClutter();
  drawPlayer();
  const target = (gameState !== 'playing' || openPainting) ? null : findInteractionTarget();
  if (target) drawHint(target);
  if (openPainting) drawDialog(openPainting);
  if (gameState === 'splash') drawSplash();
}

function drawWallDecor() {
  // Fairy lights strung in the gap between F3 (ends col 12) and F4 (col 16)
  const fl = assets.fairyLights;
  if (fl && fl.complete && fl.naturalWidth > 0) {
    ctx.drawImage(fl, 13 * TILE - 4, 0, 3 * TILE + 8, 2 * TILE);
  }
  // Hanging plant in the single-tile gap between F2 (ends col 9) and F3 (col 11)
  const hp = assets.plantHangingFlower;
  if (hp && hp.complete && hp.naturalWidth > 0) {
    ctx.drawImage(hp, 10 * TILE - 4, -4, TILE + 8, 2 * TILE + 4);
  }
}

function drawClutter() {
  // Minimal, anchored clutter. The vanity sprite already includes its own
  // tabletop items (little bottles, stool) so we don't stack more on top.

  // ── ON COUCH ─── single heart throw pillow (couch moved up 1 row) ──
  drawSprite(assets.pillowHearts, 7 * TILE + 4, 6 * TILE + 4, TILE * 1.1, TILE * 0.6);

  // ── ON BOOKSHELF TOP ─── lamp ────────────────────────────────────
  drawSprite(assets.lamp, 1 * TILE, 9 * TILE - 4, TILE * 1.1, TILE * 1.5);
}

function drawSplash() {
  // soft cream backdrop
  ctx.fillStyle = 'rgba(253, 244, 227, 0.96)';
  ctx.fillRect(0, 0, W, H);

  // title banner (scaled to fit, max 80% width)
  const t = assets.title;
  if (t && t.complete && t.naturalWidth > 0) {
    const maxW = W * 0.8;
    const scale = Math.min(maxW / t.naturalWidth, 1.5);
    const dw = t.naturalWidth * scale;
    const dh = t.naturalHeight * scale;
    const dx = (W - dw) / 2;
    const dy = H * 0.28;
    ctx.drawImage(t, dx, dy, dw, dh);
  }

  // subtitle / prompt
  ctx.fillStyle = COLORS.hint;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillText('made for you, with love', W / 2, H * 0.66);

  const pulse = 0.6 + 0.4 * Math.abs(Math.sin(performance.now() * 0.003));
  ctx.globalAlpha = pulse;
  ctx.font = '600 14px Georgia, serif';
  ctx.fillText('press any key to begin', W / 2, H * 0.78);
  ctx.globalAlpha = 1;
}

function drawFloor() {
  const f = assets.floor;
  const fReady = f && f.complete && f.naturalWidth > 0;
  for (let y = 2; y < ROWS - 1; y++) {
    for (let x = 1; x < COLS - 1; x++) {
      const px = x * TILE, py = y * TILE;
      if (fReady) {
        ctx.drawImage(f, px, py, TILE, TILE);
      } else {
        ctx.fillStyle = (x + y) % 2 === 0 ? COLORS.floorA : COLORS.floorB;
        ctx.fillRect(px, py, TILE, TILE);
      }
    }
  }

  // Single smaller living-area rug (4×3) — shifted up 1 row
  const r = assets.rug;
  if (r && r.complete && r.naturalWidth > 0) {
    ctx.drawImage(r, 7 * TILE, 7 * TILE, 4 * TILE, 3 * TILE);
  } else {
    ctx.fillStyle = COLORS.rug;
    ctx.fillRect(7 * TILE, 7 * TILE, 4 * TILE, 3 * TILE);
  }
}

function drawWalls() {
  const w = assets.wall;
  const wReady = w && w.complete && w.naturalWidth > 0;

  // Helper: draw wall panel with rotation so its baseboard always faces the floor.
  function drawPanelRotated(cx, cy, dw, dh, rot) {
    if (!wReady) {
      ctx.fillStyle = COLORS.wall;
      ctx.fillRect(cx - dw / 2, cy - dh / 2, dw, dh);
      return;
    }
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.drawImage(w, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
  }

  // ── BACK WALL (rows 0-1) ─── baseboard naturally at bottom ───────
  if (wReady) {
    const panelW = 80, panelH = TILE * 2;
    for (let x = 0; x < W; x += panelW) {
      ctx.drawImage(w, x, 0, panelW, panelH);
    }
  } else {
    ctx.fillStyle = COLORS.wall;
    ctx.fillRect(0, 0, W, TILE * 2);
  }

  // ── LEFT WALL (col 0) ─── rotate -90° so trim ends up on right (inside) edge ─
  const sideH = (ROWS - 2) * TILE; // from row 2 to row ROWS (bottom)
  for (let y = TILE * 2; y < ROWS * TILE; y += 80) {
    drawPanelRotated(TILE / 2, y + 40, 80, TILE, -Math.PI / 2);
  }
  // ── RIGHT WALL (col 19) ─── rotate +90° ───
  for (let y = TILE * 2; y < ROWS * TILE; y += 80) {
    drawPanelRotated((COLS - 1) * TILE + TILE / 2, y + 40, 80, TILE, Math.PI / 2);
  }
  // ── BOTTOM WALL (row 14) ─── rotate 180° so trim appears at top edge ───
  for (let x = 0; x < W; x += 80) {
    drawPanelRotated(x + 40, (ROWS - 1) * TILE + TILE / 2, 80, TILE, Math.PI);
  }

  // ── CORNER ACCENTS ─── darker pink quads to "close" the corners ───
  ctx.fillStyle = COLORS.wallShade;
  // back-left, back-right (inside of the back wall meeting side)
  ctx.fillRect(TILE - 2, TILE * 2 - 4, 4, 4);
  ctx.fillRect((COLS - 1) * TILE - 2, TILE * 2 - 4, 4, 4);
  // front-left, front-right (inside of bottom wall meeting side)
  ctx.fillRect(TILE - 2, (ROWS - 1) * TILE, 4, 4);
  ctx.fillRect((COLS - 1) * TILE - 2, (ROWS - 1) * TILE, 4, 4);

  // ── DROP SHADOW from walls onto floor ─── visual wall thickness ─
  ctx.fillStyle = 'rgba(138, 90, 122, 0.18)';
  // from left wall
  ctx.fillRect(TILE, TILE * 2, 4, (ROWS - 3) * TILE);
  // from right wall
  ctx.fillRect((COLS - 1) * TILE - 4, TILE * 2, 4, (ROWS - 3) * TILE);
  // from back wall cast downward onto floor
  ctx.fillStyle = 'rgba(138, 90, 122, 0.12)';
  ctx.fillRect(TILE, TILE * 2, (COLS - 2) * TILE, 3);
}

// Per-frame inner-opening insets (fractions of frame w, h).
// Measured to match each frame sprite's actual mat opening so the photo
// sits INSIDE the frame with visible border on all sides.
const FRAME_INSETS = {
  gold_lg:   { x: 0.22, y: 0.26 },
  wood_wide: { x: 0.16, y: 0.26 },
  wood_tall: { x: 0.20, y: 0.14 },
  wood_sm:   { x: 0.22, y: 0.22 },
  wood_mini: { x: 0.26, y: 0.26 },
};

function drawPaintings() {
  for (const p of paintings) {
    // Footprint in world coords
    const baseX = p.x * TILE;
    const baseY = p.y * TILE;
    const baseW = p.w * TILE;
    const baseH = p.h * TILE;

    // Per-frame scale for visual variety
    const drawW = baseW * p.scale;
    const drawH = baseH * p.scale;
    const px = baseX + (baseW - drawW) / 2;
    const py = baseY + (baseH - drawH) / 2;
    const pw = drawW;
    const ph = drawH;

    // Drop shadow under the frame
    ctx.fillStyle = COLORS.shadow;
    ctx.fillRect(px + 4, py + ph - 2, pw - 8, 2);

    // Resolve the frame asset
    const frameKey = FRAME_BY_KEY[p.frame] ?? 'frame_wood_sm';
    const frameImg = assets[frameKey];
    const frameReady = frameImg && frameImg.complete && frameImg.naturalWidth > 0;

    // 1) Draw the frame (includes its own mat/border visual)
    if (frameReady) {
      ctx.drawImage(frameImg, px, py, pw, ph);
    } else {
      ctx.strokeStyle = '#8a5a7a';
      ctx.lineWidth = 3;
      ctx.strokeRect(px + 1.5, py + 1.5, pw - 3, ph - 3);
    }

    // 2) Compute the inner opening rect for this frame style
    const ins = FRAME_INSETS[p.frame] ?? { x: 0.18, y: 0.18 };
    const insetX = Math.round(pw * ins.x);
    const insetY = Math.round(ph * ins.y);
    const ix = px + insetX;
    const iy = py + insetY;
    const iw = pw - insetX * 2;
    const ih = ph - insetY * 2;

    // 3) Clip to the opening, then render the photo in COVER mode (fills the
    //    opening, auto-crops outer 8% to strip the photo's own built-in border).
    if (p.image && p.image.complete && p.image.naturalWidth > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(ix, iy, iw, ih);
      ctx.clip();
      drawImageCoverCropped(p.image, ix, iy, iw, ih, 0.08);
      ctx.restore();
    }
  }
}

function drawImageContain(img, dx, dy, dw, dh) {
  const ir = img.naturalWidth / img.naturalHeight;
  const tr = dw / dh;
  let w = dw, h = dh, ox = 0, oy = 0;
  if (ir > tr) {
    h = dw / ir;
    oy = (dh - h) / 2;
  } else {
    w = dh * ir;
    ox = (dw - w) / 2;
  }
  ctx.drawImage(img, dx + ox, dy + oy, w, h);
}

// Cover-mode draw: photo fills the destination rect (crops as needed) and
// additionally strips `margin` fraction from the outer edges of the source
// image to remove any built-in polaroid/white border the photo has.
function drawImageCoverCropped(img, dx, dy, dw, dh, margin) {
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  const ir = iw / ih;
  const tr = dw / dh;
  let sw, sh;
  if (ir > tr) {
    sh = ih;
    sw = ih * tr;
  } else {
    sw = iw;
    sh = iw / tr;
  }
  let sx = (iw - sw) / 2;
  let sy = (ih - sh) / 2;
  sx += sw * margin;
  sy += sh * margin;
  sw *= 1 - margin * 2;
  sh *= 1 - margin * 2;
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

function drawDecor() {
  // Door (cosmetic, centered on bottom wall — shifted down so it sits on row 13/14)
  drawSprite(assets.archway, 9 * TILE, 13 * TILE - 8, 2 * TILE, 2 * TILE);

  // ── BEDROOM ─── bed at cols 2-4, nightstand at col 5 ─────
  drawSprite(assets.bedCanopy, 2 * TILE, 3 * TILE - 4, 3 * TILE, 4 * TILE + 4);
  drawSprite(assets.nightstand, 5 * TILE, 3 * TILE - 4, TILE, TILE + 8);

  // ── VANITY CORNER ─────────────────────────────────────────
  drawSprite(assets.vanity, 14 * TILE, 2 * TILE - 4, 2 * TILE, 3 * TILE + 4);
  // ONE plant near vanity (floor, single piece)
  drawSprite(assets.plantMint, 17 * TILE, 2 * TILE - 4, TILE, 2 * TILE + 4);

  // ── LIVING AREA (shifted up 1 row) ────────────────────────
  drawCouch(7 * TILE, 6 * TILE, 3 * TILE, 2 * TILE);
  drawTV(7 * TILE, 10 * TILE, 2 * TILE, 2 * TILE);

  // ── RIGHT-MIDDLE ACCENT ─── small potted plant ────────────
  drawSprite(assets.plantSmall ?? assets.plantMint, 15 * TILE, 8 * TILE - 4, TILE, TILE + 8);

  // ── STORAGE ───────────────────────────────────────────────
  drawSprite(assets.bookshelf, 1 * TILE, 10 * TILE - 4, 2 * TILE, 3 * TILE + 4);
  // ONE plant next to bookshelf
  drawSprite(assets.sunflower, 3 * TILE, 11 * TILE - 4, TILE, 2 * TILE + 4);
}

function drawSprite(img, dx, dy, dw, dh) {
  if (img && img.complete && img.naturalWidth > 0) {
    ctx.drawImage(img, dx, dy, dw, dh);
  } else {
    ctx.fillStyle = 'rgba(200,150,170,0.3)';
    ctx.fillRect(dx, dy, dw, dh);
  }
}

function drawCouch(x, y, w, h) {
  // South-facing couch (front view, back at top)
  const img = assets.couch;
  if (img && img.complete && img.naturalWidth > 0) {
    ctx.drawImage(img, x, y, w, h);
    return;
  }
  // Procedural pastel couch (placeholder)
  const r = 6;
  // shadow
  ctx.fillStyle = COLORS.shadow;
  roundedRect(x + 4, y + h - 4, w - 8, 6, 3); ctx.fill();
  // back cushion
  ctx.fillStyle = '#ffb9cd';
  roundedRect(x + 2, y + 2, w - 4, h * 0.55, r); ctx.fill();
  // back cushion highlight
  ctx.fillStyle = '#ffd0dd';
  roundedRect(x + 6, y + 5, w - 12, 4, 2); ctx.fill();
  // armrests
  ctx.fillStyle = '#f49eb4';
  roundedRect(x, y + h * 0.35, 10, h * 0.55, 4); ctx.fill();
  roundedRect(x + w - 10, y + h * 0.35, 10, h * 0.55, 4); ctx.fill();
  // seat cushions (3 segments)
  const seatY = y + h * 0.55;
  const seatH = h * 0.38;
  const segW = (w - 20) / 3;
  ctx.fillStyle = '#ffc9d4';
  for (let i = 0; i < 3; i++) {
    roundedRect(x + 10 + i * segW + 1, seatY, segW - 2, seatH, 4);
    ctx.fill();
  }
  // wooden feet
  ctx.fillStyle = '#8a5a3a';
  ctx.fillRect(x + 2, y + h - 4, 6, 4);
  ctx.fillRect(x + w - 8, y + h - 4, 6, 4);
}

function drawTV(x, y, w, h) {
  // North-facing TV (screen points up toward couch above it)
  const img = assets.tv; // tv_back.png — back view, screen faces away = north
  if (img && img.complete && img.naturalWidth > 0) {
    ctx.drawImage(img, x, y, w, h);
    return;
  }
  // Procedural retro TV on wooden stand (placeholder)
  const standH = h * 0.35;
  const standY = y + h - standH;
  // shadow
  ctx.fillStyle = COLORS.shadow;
  roundedRect(x + 4, y + h - 4, w - 8, 6, 3); ctx.fill();
  // wooden stand
  ctx.fillStyle = '#a8744a';
  roundedRect(x + 2, standY, w - 4, standH, 3); ctx.fill();
  ctx.fillStyle = '#8a5a3a';
  ctx.fillRect(x + 2, standY + standH - 3, w - 4, 3);
  // TV body
  const tvY = y + 4;
  const tvH = h - standH - 6;
  ctx.fillStyle = '#3a2a44';
  roundedRect(x + 6, tvY, w - 12, tvH, 4); ctx.fill();
  // screen
  ctx.fillStyle = '#7bb8d4';
  roundedRect(x + 10, tvY + 4, w - 20, tvH - 8, 2); ctx.fill();
  // screen highlight (cozy glow)
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundedRect(x + 12, tvY + 6, (w - 24) * 0.4, (tvH - 10) * 0.35, 1); ctx.fill();
  // tiny antenna bump
  ctx.fillStyle = '#8a5a7a';
  ctx.fillRect(x + w / 2 - 1, tvY - 3, 2, 3);
}

function drawPlayer() {
  const sheet = assets.playerSheet;
  const cx = Math.round(player.x);

  // 4-beat walk cycle with a vertical bob
  let col = 0;
  let bob = 0;
  if (player.moving) {
    const phase = Math.floor(player.step * 2.5) % 4;  // 0..3, slow enough to read
    col = [1, 0, 2, 0][phase];                         // left-step, idle, right-step, idle
    bob = (phase === 1 || phase === 3) ? 0 : -1;       // tiny lift on step frames
  }
  const feetY = Math.round(player.y + bob);

  // shadow
  ctx.fillStyle = COLORS.shadow;
  ctx.beginPath();
  ctx.ellipse(cx, Math.round(player.y) - 1, 12, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (!sheet || !sheet.complete || !sheet.naturalWidth) return;

  const cellW = sheet.naturalWidth / 3;
  const cellH = sheet.naturalHeight / 3;
  const row = SPRITE_ROW[player.facing] ?? 0;
  const sx = col * cellW;
  const sy = row * cellH;

  const drawH = 52;
  const drawW = drawH * (cellW / cellH);
  const dx = Math.round(cx - drawW / 2);
  const dy = Math.round(feetY - drawH + 2);

  if (player.facing === 'right') {
    ctx.save();
    ctx.translate(dx + drawW, dy);
    ctx.scale(-1, 1);
    ctx.drawImage(sheet, sx, sy, cellW, cellH, 0, 0, drawW, drawH);
    ctx.restore();
  } else {
    ctx.drawImage(sheet, sx, sy, cellW, cellH, dx, dy, drawW, drawH);
  }
}

function drawHint(p) {
  const cx = (p.x + p.w / 2) * TILE;
  const y = (p.y + p.h) * TILE + 6;
  ctx.fillStyle = COLORS.hint;
  ctx.font = '600 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  // little bobbing arrow
  const bob = Math.sin(performance.now() * 0.006) * 2;
  ctx.fillText('▲ press E', cx, y + bob);
}

function drawDialog(p) {
  // dim world
  ctx.fillStyle = 'rgba(74,58,68,0.35)';
  ctx.fillRect(0, 0, W, H);

  const pw = 420, ph = 380;
  const px = (W - pw) / 2;
  const py = (H - ph) / 2;

  // panel shadow
  ctx.fillStyle = 'rgba(74,58,68,0.25)';
  roundedRect(px + 6, py + 8, pw, ph, 16);
  ctx.fill();

  // panel
  ctx.fillStyle = COLORS.panel;
  roundedRect(px, py, pw, ph, 16);
  ctx.fill();
  ctx.strokeStyle = COLORS.panelBorder;
  ctx.lineWidth = 4;
  roundedRect(px, py, pw, ph, 16);
  ctx.stroke();

  // image area
  const ix = px + 30, iy = py + 30, iw = pw - 60, ih = 260;
  ctx.fillStyle = '#ffffff';
  roundedRect(ix, iy, iw, ih, 8);
  ctx.fill();
  // Prefer the full-res dialog image when available; fall back to the preview
  const dialogImg = (p.dialogImage && p.dialogImage.complete && p.dialogImage.naturalWidth > 0)
    ? p.dialogImage
    : p.image;
  if (dialogImg && dialogImg.complete && dialogImg.naturalWidth > 0) {
    // letterbox to fit
    const ir = iw / ih;
    const sr = dialogImg.naturalWidth / dialogImg.naturalHeight;
    let dw = iw, dh = ih, dx = ix, dy = iy;
    if (sr > ir) {
      dh = iw / sr;
      dy = iy + (ih - dh) / 2;
    } else {
      dw = ih * sr;
      dx = ix + (iw - dw) / 2;
    }
    ctx.drawImage(dialogImg, dx, dy, dw, dh);
  }
  ctx.strokeStyle = COLORS.panelBorder;
  ctx.lineWidth = 2;
  roundedRect(ix, iy, iw, ih, 8);
  ctx.stroke();

  // caption
  ctx.fillStyle = COLORS.ink;
  ctx.font = 'italic 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  wrapText(p.caption, px + pw / 2, py + 310, pw - 60, 22);

  // close hint
  ctx.fillStyle = COLORS.hint;
  ctx.font = '12px Georgia, serif';
  ctx.fillText('press E or space to close', px + pw / 2, py + ph - 24);
}

function wrapText(text, cx, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  const lines = [];
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], cx, y + i * lineHeight);
  }
}

// ---- Canvas helpers ----
function roundedRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function circle(cx, cy, r) {
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
}
