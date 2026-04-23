# divine-game

A tiny cozy world for Divine. Walk around with **WASD**, press **E** near paintings to see photos.

## Run locally

ES modules need a real server (not `file://`), so:

```bash
cd ~/development/divine-game
python3 -m http.server 8000
```

Open http://localhost:8000 — done.

## Customize

- **Captions** — edit `src/paintings.js`. Each entry has a `caption` string.
- **Photos** — drop your files into `assets/paintings/`, then update the `src:` in `paintings.js` to match.
- **Painting positions** — `x` is the tile column on the back wall (1–17 valid). Paintings are 2 tiles wide.

## Deploy to GitHub Pages

1. Create a new GitHub repo (e.g. `divine-game`) — make it **public** if you want Pages on the free tier.
2. From this folder:
   ```bash
   git remote add origin git@github.com:<your-username>/divine-game.git
   git branch -M main
   git push -u origin main
   ```
3. Repo → **Settings → Pages** → Source: **Deploy from a branch** → Branch: **main / (root)** → Save.
4. Wait ~1 minute. Your game will be live at `https://<your-username>.github.io/divine-game/`.

That URL is what you share with her.

## Files

- `index.html`, `style.css` — page shell
- `src/game.js` — world, player, input, rendering (all the logic)
- `src/paintings.js` — the 6 paintings (edit this)
- `assets/paintings/` — the photo files
