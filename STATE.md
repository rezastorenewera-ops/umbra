# UMBRA • project state

Playable Three.js arena FPS prototype, version 1.0. Three waves, 14 drones including one Warden, one automatic carbine and one 42 × 50 m arena. The release runs locally in a WebGL 2 browser.

| Pass | State | Check |
| --- | --- | --- |
| 1. Movement and gun | Complete | Wall slide, cover, recoil, diagonal speed and reload |
| 2. Arena lighting | Complete | Directional shadow depth, metal highlights, reflections and surface contrast |
| 3. Combat | Complete | Aim alignment, sight lines, drone movement, damage and three waves |
| 4. HUD and controls | Complete | Pointer capture, touch, pause, settings and score |
| 5. Rendering cost | Revised | Reduced geometry and shading in Performance mode |
| 6. Release | Verified locally | Scripted win, idle loss, replay and disconnected launch |

Unverified on physical mobile hardware and dedicated GPUs. Software WebGL showed uneven pacing. See QA.md for results. The next useful test is a sustained play session on a physical phone to check heat, battery use and touch sensitivity.
