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
  // Rug in center
  for (let y = 7; y <= 10; y++) {
    for (let x = 7; x <= 12; x++) m[y][x] = 2;
  }
  // Bed (lower-left)
  for (let y = 10; y <= 12; y++) {
    for (let x = 1; x <= 3; x++) m[y][x] = 3;
  }
  // Plant (lower-right corner area)
  m[11][17] = 4;
  m[11][18] = 4;
  return m;
}

const SOLID = new Set([1, 3, 4]);
const isSolid = (tx, ty) => {
  if (tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) return true;
  return SOLID.has(map[ty][tx]);
};

// ---- Player ----
const player = {
  x: Math.floor(COLS / 2) * TILE,
  y: Math.floor(ROWS / 2) * TILE + 16,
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

// ---- Painting state ----
// paintings are 2x2 on the back wall (rows 0-1), so y is always 0.
const paintings = PAINTINGS.map((p, i) => ({
  id: i,
  x: p.x,
  y: 0,
  w: 2,
  h: 2,
  src: p.src,
  caption: p.caption,
  image: loadImage(p.src),
}));

function loadImage(src) {
  const img = new Image();
  img.src = src;
  return img;
}

let openPainting = null; // painting object or null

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
  drawPaintings();
  drawDecor();
  drawPlayer();
  const target = openPainting ? null : findInteractionTarget();
  if (target) drawHint(target);
  if (openPainting) drawDialog(openPainting);
}

function drawFloor() {
  for (let y = 2; y < ROWS - 1; y++) {
    for (let x = 1; x < COLS - 1; x++) {
      const t = map[y][x];
      const px = x * TILE, py = y * TILE;
      if (t === 0 || t === 3 || t === 4) {
        ctx.fillStyle = (x + y) % 2 === 0 ? COLORS.floorA : COLORS.floorB;
        ctx.fillRect(px, py, TILE, TILE);
      } else if (t === 2) {
        // rug — warm pink with small diamond pattern
        ctx.fillStyle = COLORS.rug;
        ctx.fillRect(px, py, TILE, TILE);
        ctx.fillStyle = COLORS.rugTrim;
        ctx.fillRect(px + 14, py + 14, 4, 4);
      }
    }
  }
  // rug border (softer outline)
  ctx.strokeStyle = COLORS.rugTrim;
  ctx.lineWidth = 2;
  roundedRect(7 * TILE + 1, 7 * TILE + 1, 6 * TILE - 2, 4 * TILE - 2, 10);
  ctx.stroke();
}

function drawWalls() {
  // back wall (rows 0-1): pink with trim line between wall and floor
  for (let x = 0; x < COLS; x++) {
    ctx.fillStyle = COLORS.wall;
    ctx.fillRect(x * TILE, 0, TILE, TILE * 2);
    // subtle horizontal stripe
    ctx.fillStyle = COLORS.wallShade;
    ctx.fillRect(x * TILE, TILE - 2, TILE, 1);
  }
  // wall trim line (baseboard)
  ctx.fillStyle = COLORS.wallTrim;
  ctx.fillRect(0, TILE * 2 - 4, W, 4);

  // left, right, bottom walls
  for (let y = 2; y < ROWS; y++) {
    ctx.fillStyle = COLORS.wall;
    ctx.fillRect(0, y * TILE, TILE, TILE);
    ctx.fillRect((COLS - 1) * TILE, y * TILE, TILE, TILE);
  }
  for (let x = 0; x < COLS; x++) {
    ctx.fillStyle = COLORS.wall;
    ctx.fillRect(x * TILE, (ROWS - 1) * TILE, TILE, TILE);
  }
}

function drawPaintings() {
  for (const p of paintings) {
    const px = p.x * TILE;
    const py = p.y * TILE;
    const pw = p.w * TILE;
    const ph = p.h * TILE;
    // frame
    ctx.fillStyle = '#8a5a7a';
    ctx.fillRect(px + 2, py + 4, pw - 4, ph - 4);
    ctx.fillStyle = '#fdf4e3';
    ctx.fillRect(px + 5, py + 7, pw - 10, ph - 10);
    // painting image (clipped to inner area)
    if (p.image && p.image.complete && p.image.naturalWidth > 0) {
      ctx.drawImage(p.image, px + 6, py + 8, pw - 12, ph - 12);
    }
    // shadow under frame
    ctx.fillStyle = COLORS.shadow;
    ctx.fillRect(px + 4, py + ph - 2, pw - 8, 2);
  }
}

function drawDecor() {
  // Bed
  const bx = 1 * TILE, by = 10 * TILE, bw = 3 * TILE, bh = 3 * TILE;
  ctx.fillStyle = COLORS.bed;
  roundedRect(bx + 2, by + 2, bw - 4, bh - 4, 8);
  ctx.fill();
  ctx.fillStyle = COLORS.bedSheet;
  roundedRect(bx + 6, by + 6, bw - 12, bh - 24, 6);
  ctx.fill();
  // pillow
  ctx.fillStyle = '#ffffff';
  roundedRect(bx + 8, by + 8, bw - 16, 14, 4);
  ctx.fill();

  // Plant
  const plx = 17 * TILE, ply = 11 * TILE;
  ctx.fillStyle = COLORS.plantPot;
  ctx.fillRect(plx + 6, ply + 18, 20, 14);
  ctx.fillRect(plx + 38, ply + 18, 20, 14);
  // leaves (two pots, one tile each)
  drawLeaves(plx + 16, ply + 16);
  drawLeaves(plx + 48, ply + 16);
}

function drawLeaves(cx, cy) {
  ctx.fillStyle = COLORS.plantLeafDark;
  circle(cx - 4, cy - 4, 7);
  circle(cx + 6, cy - 2, 7);
  ctx.fillStyle = COLORS.plantLeaf;
  circle(cx, cy - 9, 7);
  circle(cx - 8, cy + 2, 6);
  circle(cx + 9, cy + 2, 6);
}

function drawPlayer() {
  const bob = player.moving ? Math.sin(player.step * 6) * 1.2 : 0;
  const cx = Math.round(player.x);
  const feetY = Math.round(player.y + bob);

  // shadow
  ctx.fillStyle = COLORS.shadow;
  ctx.beginPath();
  ctx.ellipse(cx, feetY - 1, 10, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  const top = feetY - player.spriteH;
  // body (dress)
  ctx.fillStyle = '#ffb9cd';
  roundedRect(cx - 10, top + 14, 20, 14, 3);
  ctx.fill();
  // dress accent
  ctx.fillStyle = '#ff8fb0';
  ctx.fillRect(cx - 10, top + 24, 20, 2);

  // arms
  ctx.fillStyle = '#ffd9b0';
  ctx.fillRect(cx - 12, top + 15, 3, 8);
  ctx.fillRect(cx + 9, top + 15, 3, 8);

  // legs
  ctx.fillStyle = '#ffd9b0';
  ctx.fillRect(cx - 6, top + 26, 4, 4);
  ctx.fillRect(cx + 2, top + 26, 4, 4);

  // head
  ctx.fillStyle = '#ffd9b0';
  circle(cx, top + 8, 8);
  // hair — long, flowy
  ctx.fillStyle = '#3a2a28';
  ctx.beginPath();
  ctx.arc(cx, top + 6, 9, Math.PI, 0, false);
  ctx.rect(cx - 9, top + 6, 18, 10);
  ctx.fill();
  // hair front piece based on facing
  ctx.fillStyle = '#3a2a28';
  if (player.facing === 'up') {
    // showing back of head — full hair
    ctx.fillRect(cx - 9, top + 4, 18, 12);
  } else {
    // little bangs
    ctx.fillRect(cx - 7, top + 4, 14, 4);
  }

  // face (hidden when facing up)
  if (player.facing !== 'up') {
    ctx.fillStyle = '#3a2a28';
    if (player.facing === 'left') {
      ctx.fillRect(cx - 4, top + 9, 1.5, 1.5);
    } else if (player.facing === 'right') {
      ctx.fillRect(cx + 2.5, top + 9, 1.5, 1.5);
    } else {
      ctx.fillRect(cx - 3, top + 9, 1.5, 1.5);
      ctx.fillRect(cx + 2, top + 9, 1.5, 1.5);
    }
    // little smile
    ctx.fillStyle = '#c97fa0';
    ctx.fillRect(cx - 1, top + 12, 2, 1);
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
  if (p.image && p.image.complete && p.image.naturalWidth > 0) {
    // letterbox to fit
    const ir = iw / ih;
    const sr = p.image.naturalWidth / p.image.naturalHeight;
    let dw = iw, dh = ih, dx = ix, dy = iy;
    if (sr > ir) {
      dh = iw / sr;
      dy = iy + (ih - dh) / 2;
    } else {
      dw = ih * sr;
      dx = ix + (iw - dw) / 2;
    }
    ctx.drawImage(p.image, dx, dy, dw, dh);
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
