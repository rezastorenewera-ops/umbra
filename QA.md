# UMBRA • verification log

All captures come from the playable Three.js build or the named development pass. The browser checks used headless Chromium and SwiftShader in a Linux environment without a dedicated GPU. Touch checks used browser emulation. The 11-second gameplay preview was recorded one frame at a time with scripted inputs at 24 fps. Its audio uses the game's synthesized cues, rendered offline and peak-limited. Playback speed does not measure rendering performance.

## Review and changes

| Pass | What failed or looked wrong | Change and check |
| --- | --- | --- |
| 01 • core | The floor provided no speed cues, the plain weapon block occupied the right corner, and the variable step could lose time during long frames. | Added deck seams and markings, redesigned the weapon and used a fixed 120 Hz game tick. A scripted firing run landed three hits, then moved forward. Boundary, wall slide, diagonal movement and cover tests passed. |
| 02 • lighting | Wet reflections competed with targets. The first full scene took two geometry passes. A terrain optimization briefly turned the ridges into horizontal bands. | Reduced the reflection mix, disabled the reflected camera outside High, restored matching vertex row indices and checked the revised skyline. |
| 03 • combat | The carbine rail crowded the ammo counter. The title drone lost a wing at the frame edge. The first wave sat at one height. | Shortened the rail, moved the carbine back, reframed the drone by aspect ratio and varied hover heights. Checked the centered sight and left room around the title. |
| 04 • controls | In headless Chromium, a large cursor warp during mouse capture snapped the view upward. Manual reload could be lost just after a shot. | Filtered large pointer-lock warp events and buffered reload until the bolt delay clears. The rerun fired through pointer lock, killed the opening drone, moved, aimed, reloaded, paused, lost and restarted. |
| 05 • speed | A lower render resolution alone still sent roughly 64,000 triangles through the software renderer in the opening fight. | Added reduced meshes, simpler lighting and fewer background details. Performance mode now submits about 29,000 triangles in this view. Automatic mode steps down if measured frame rate stays below 32 fps. |
| 06 • release | The touch reload button and SVG symbol shared an ID. The left stick overlapped health at 667 × 375. Simultaneous firing and turning also needed checking. | Gave the icon its own ID and raised the stick. Tested tap reload, two simultaneous touch points, dragging while firing, aim toggle, pause, resume and return to menu. All six viewport checks passed. |

## Final checks

- A scripted browser run reached the sector-clear screen with all 14 drones down, 72 hits from 97 shots, 52 health and 4,120 points. The capture test advances virtual time and renders selected checkpoints. It does not measure real-time speed.
- The separate simulation tests covered both a stationary loss and a perfect-aim win. The loss and replay flow was also exercised through the browser. These runs have different shot counts and scores.
- Touch control bounds were checked at 390 × 844, 851 × 393, 667 × 375, 568 × 320, 360 × 640 and 768 × 1024 CSS pixels. Landscape gives more peripheral vision.
- The release opened offline with no HTTP requests, no debug hooks and no reported console errors. Fire, pause, resume, exit and preference persistence passed.
- The final Performance sample averaged **8.5 fps** over 50 animation frames at a 1280 × 720 viewport with a 717 × 403 drawing buffer. Median time was 61.1 ms and p95 was 464.8 ms. A preceding run averaged 9.2 fps. Performance remains poor on this software renderer. No physical device or GPU frame rate is claimed.

## Reproduction

The README lists the commands. Filenames in runs begin with the pass number. The browser harness is included for the final build. The early blockout and art-pass images document earlier implementations. Rebuilding produces the current game. The graphics menu can force High, Balanced or Performance for comparison. High uses a reflected camera. Balanced retains detailed meshes with a cheaper deck. Performance also switches meshes and simplifies lighting.

## Scope

This is a single-player prototype. Enemy hit volumes are forgiving spheres around the drone bodies. Static cover casts directional shadows while moving drones use soft contact shadows. Camera recoil is intentionally brief. The game uses a bounded accumulator and can slow down under long stalls. Frame pacing, sustained thermal behavior, browser audio differences and mouse capture outside Chromium still need verification on physical hardware.
