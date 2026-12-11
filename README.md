# Open Mic Arcade

Four pixel-art games set in the world of open-mic comedy. One web app that installs on a phone and runs offline.

| Game | How to play |
|---|---|
| **Signup Sheet Rush** | Tap where your crowd of comedians should go. Pick the good gates, shoot the dashed ones, beat the boss (he gets furious at half health and calls bodyguards). Joke power-ups: Puns, Roasts, Knock-knock, Big Blast, Mines, Knives, Spotlight, Callback. |
| **Last Train Home** | Tap the left or right side (or swipe) to change lanes. Dodge prams, dogs, bikers and bins; grab flyers, coffee and hearts. |
| **Heckler Hold-Out** | Pick a comedian in the bottom bar, then tap a square to place them. Hosts earn laughs, Punsters and Roasters fire, Doormen block. |
| **Stage Breakout** | Drag to move the mic stand, tap to launch. Break the BOO wall, catch power-ups (W wide, M multi, S slow, L life), dodge tomatoes. |

On a PC: arrow keys or A/D, P to pause. Space launches in Breakout, and keys 1-4 pick comedians in Hold-Out.

## Install on iPhone (before the flight)
1. Open the site in **Safari**.
2. Tap **Share**, then **Add to Home Screen**.
3. Open it once from the icon while still online.
4. Turn on airplane mode and check that it still opens.

## Battery
The background is true black, so those pixels are switched off on OLED screens. The games draw at 180 px wide and
update 20 times per second. Nothing runs on menus or the pause screen, or when the app is in the background.

## Files
| Path | Purpose |
|---|---|
| `index.html` | arcade picker screen |
| `games/<name>/index.html` | one game each |
| `shared/pixel.js`, `shared/arcade.css` | shared engine (font, sprites, loop, effects, high scores) used by Train, Hold-Out and Breakout |
| `sw.js` | offline cache. **Bump `CACHE` after every change** so installed phones update |
| `manifest.webmanifest`, `icon-*.png` | home-screen app settings and icon |

Each game has a `T` object at the top of its script with the difficulty settings.
Rush is self-contained and doesn't use the shared engine.
