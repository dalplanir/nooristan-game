# نورستان — Nooristan Pro v1

A mobile-first, browser-playable 3D adventure prototype designed to later ship as an Android app using Capacitor.

## Tech stack
- Three.js 0.160 (3D rendering)
- JavaScript ES modules (kept dependency-light for this first playable build)
- Capacitor (planned Android packaging layer)
- GitHub Pages (browser deployment)

## Run locally
This project uses ES modules. Do not open `index.html` directly from the file manager.
Run a local static server from this folder, for example:

```bash
python -m http.server 8000
```

Open `http://localhost:8000`.

## Publish on GitHub Pages
1. Create a repository named `nooristan-game`.
2. Upload all project files and folders, keeping `index.html` at the repository root.
3. Go to Settings → Pages.
4. Select Deploy from a branch → `main` → `/ (root)`.
5. Save and wait for the deployment URL.

## Android packaging (next packaging step)
After the browser version is stable, install Node.js and run:

```bash
npm init -y
npm install three @capacitor/core @capacitor/cli
npm install @capacitor/android
npx cap init Nooristan com.nooristan.game --web-dir .
npx cap add android
npx cap sync android
npx cap open android
```

Build the APK from Android Studio. These commands are a packaging guide; an Android APK is not included in this source ZIP.

## Controls
- Desktop: WASD / arrow keys; Shift to run.
- Mobile: left virtual joystick; right-side Jump and Run buttons.
- Collect three glowing shards to complete the first quest.
- Language toggle: Persian, English, Arabic.

## Performance choices in this prototype
- Capped device pixel ratio (1.65)
- Fog and bounded play area
- Mostly low-poly procedural meshes
- Limited shadow map resolution
- No heavy post-processing

## Current scope
This is a playable vertical slice, not a finished commercial game. It includes a stylized courtyard, a player avatar, follow camera, touch controls, three collectibles, gate-unlock completion, pause, and three UI languages.

Not included: final character animation rig, authored production art, save slots, sound assets, online accounts, multiplayer, payment systems, or the full campaign.
