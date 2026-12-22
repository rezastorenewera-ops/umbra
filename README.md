# UMBRA • Sector 07

Fight off three waves of drones on a solar facility during an eclipse. The last wave includes an armored Warden that fires a spread of three bolts.

## Play

Open **dist/UMBRA.html** in a current WebGL 2 browser and choose **Deploy**. Everything needed for play is embedded. No server, installation, login or download of additional assets is required. If an app displays the file as text, save it locally and open it with a browser. On phones, landscape gives the widest view.

| Action | Desktop | Touch |
| --- | --- | --- |
| Move | W A S D, hold Shift to sprint | Left stick |
| Turn | Mouse or arrows | Drag the play area |
| Fire | Hold left mouse or Space | Hold the bullet button and drag to track |
| Aim | Hold right mouse | Tap the crosshair button |
| Reload | R or empty the magazine | Circular arrow or empty the magazine |
| Pause | Esc or P | Pause icon |

A mouse click requests pointer capture. If the browser prevents it, drag to look or use the arrow keys. Camera motion, volume, look sensitivity, graphics and an FPS counter are under Settings. Preferences and personal best use local browser storage when available.

## Tactics

The drones expose their red lenses before firing. Watch for the exclamation mark, strafe to dodge and use the tall machinery to block shots. Small orange arrows point toward threats outside the camera view. The rifle has 28 rounds and unlimited refills. Between waves you recover 30 health, capped at 100, and get a fresh magazine.

Each hit earns 10 points. A drone is worth another 100 and the Warden is worth 500. Consecutive kills within three seconds raise the kill multiplier up to 5×.

## Build and verify

The source uses ES modules and a small esbuild script. The following commands use Node.js with npm. Rebuilding fetches dependencies on the first installation. The bundled release is ready to play offline.

```sh
npm ci
npm test
npm run build
```

Browser checks use Playwright and the Linux Chromium package listed in package-lock.json. Run them from the project root. The QA build temporarily exposes test inputs. The last command restores the release and checks it with networking disabled.

```sh
npm run qa
node qa/play.cjs
TOUCH=1 node qa/play.cjs
node qa/mobile.cjs
node qa/director.cjs
node qa/bench.cjs
npm run release
```

For the 11-second preview, use the QA build, run `FILM=1 node qa/director.cjs` and then `bash qa/encode.sh` with FFmpeg installed. This records the game at fixed simulated time steps and renders its sound cues offline. Restore the release afterward with `npm run build`.

## Code map

| File in src | Responsibility |
| --- | --- |
| main.js | Browser lifecycle, menus, preferences and 120 Hz simulation loop |
| config.js | Arena dimensions, collision boxes, tuning and seeded randomness |
| input.js | Pointer lock, keyboard, multitouch and focus handling |
| physics.js | Circle movement, line of sight and projectile intersections |
| player.js, combat.js | Weapon timing, hits, scoring, recovery and match state |
| ai.js | Wave composition, steering, elevation, telegraphs and bolts |
| audio.js | Web Audio synthesis, wind, movement, combat and feedback |
| hud.js, index.html, ui.css | HUD, damage direction, settings and responsive controls |
| view.js, lighting.js | Cameras, depth shadows, reflection pass, procedural sky and shading |
| geometry.js, arena.js, textures.js | Merged meshes, environment, contact shading and surface detail |
| drone.js, weapon.js, effects.js | Drone models, first-person weapon, muzzle effects and pooled sparks |

The models and procedural artwork are original to this project. The build embeds Three.js and the Latin subsets of Barlow, Barlow Condensed and IBM Plex Mono. Their license notices are included in the standalone file.

## License

Original UMBRA source code is licensed under the [MIT License](LICENSE), copyright (c) 2026 UMBRA contributors. Third-party dependencies retain their original licenses; their notices are included in the standalone build.
