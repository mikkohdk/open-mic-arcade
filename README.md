# Open Mic Arcade

Four pixel-art games set in the world of open-mic comedy. One web app that installs on a phone and runs offline.

| Game | How to play |
|---|---|
| **Signup Sheet Rush** | Tap where your crowd of comedians should go. Pick the good gates (a tick or cross flashes on the one you took), shoot the dashed ones, dodge swinging mic stands and rolling speakers. Short levels with a progress bar to the boss; the boss is big, his strength follows the crowd you bring, and his tomatoes land where a red ring shows; in the boss fight you can drag the crowd up and down too. Heckler hordes grow with your crowd, and one joke drops one heckler, so take the blue POW gates (more and harder jokes, kept for the whole run) to clear the big ones. After the boss the crowd climbs the ENCORE STAIRS (x1.2 ... x5 coins). Coins from every run, even a lost one, buy upgrades (bigger crew, sharper jokes, longer power-ups, extra heart), shirts and hats in the SHOP. 1-3 stars per level, a DAILY level (one heart, best of the day), a new stage look every 5 levels, optional sound. A lost heart keeps half your crowd. |
| **Last Train Home** | Tap the left or right side (or swipe) to change lanes. Dodge prams, dogs, bikers and bins; grab flyers, coffee and hearts. |
| **Heckler Hold-Out** | Pick a comedian in the bottom bar, then tap a square to place them. Hosts earn laughs, Punsters and Roasters fire, Doormen block. Hecklers get tougher each level, and you start later levels with more laughs. Each level is a timeline of waves (some rush one column) ending in a HUGE WAVE and the big heckler. New hecklers arrive one at a time: drunk (L2), big guy (L3), jumper that hops one comedian (L4), phone guy who shrugs off puns (L6). Every 5th level is Open Mic Night: no laughs, free random comedian cards. |
| **Stage Breakout** | Drag anywhere on the stage under the paddle to run the comedian and mic stand, tap to launch. 12 designed levels (OPEN MIC ... THE CLOSER), then they repeat one notch tougher. Gold ? bricks always drop a power-up, !! bricks blow up their neighbours, steel can't break, hecklers throw tomatoes. If nothing breaks for 6 seconds, the ball bounces a little off its line so it can't loop forever. Power-ups: W wide mic, T twin mic (a mirrored second paddle), M more jokes, Z laser mic, S slow, L life. |
| **Comedy Club Pinball** | Hold the left or right half of the screen to flip, tap to launch. Mic bumpers, three brick walls, the drink target, M-I-C lanes (multiplier; the launch rolls across them), J-O-K-E targets mid-table (all four bring in a second ball and raise the HOST post that saves one drain), two rubber posts and the green room each get a one-liner. A one-way gate closes the launch lane once the ball is on the table. |
| **Flyer Wars** | One shared clock: every 4 s you may play ONE card from a hand of 3 (a new one is drawn): Confetti Cannon, Wall, Pun Blaster, Spotlight Laser, Flyer Drone go on your half; a Paint Bomb lands anywhere; Freeze stops the rival's gadgets for 4 s. Paint splats with rings, a thick score bar at the top, the last 10 seconds fire twice as fast with a countdown, then SHOWTIME counts up the result. Cover more floor than your rival to get the gig. Drawn at full screen resolution in a flat-shaded low-poly style. |
| **Sushi Pier** | Idle tycoon with big characters and almost no text. There is always one goal (shown in the HUD, with an arrow on the floor and a bouncing marker over its pad) that pays a bonus; coins fly from the tills to the money counter. Drag anywhere to walk the boss through a tall pier (sea, deck, kitchen, shop; the camera follows him) and stand on a gold spot to buy it. Level 1: hire the crew, each empty spot shows a ghost of who will stand there. Level 2: replace every worker with a robot (3x faster). Level 3: a globe spot opens a world map where you open and star up branches in 8 cities. Saves itself and earns at half speed for up to 2 h while closed. |
| **Exit Stage Left** | Arrow-escape puzzle. Tap an arrow and it slides out the way its head points, if nothing is in the way; a bump costs one of 3 lives. Every level is generated so it can always be solved, and bigger levels build longer chains. From level 3 the rim arrows tend to point inward and most arrows start blocked. From level 10, every 5th level is a designed stage, in turn: KEY ARROW, ONION, DOUBLE ACT and THE CURTAIN. Hint and Restart in the top bar. White board, its own look. |
| **Haitariukko** | Pass-and-play drawing for 2+ players on one phone. Each player draws one part of a figure (3, 4, 6 or 9 folds) seeing only the guide lines of the previous part; the paper unfolds at the end. Smooth drawing, not pixel art. |
| **Board Game Bank** | Money for a board game (made for Modern Art) on everyone's phone. The banker makes a game and sets the starting money; players join with the 5-letter code, the QR code or a WhatsApp link. Pay another player or the bank, or ask the bank for money (the banker says yes or no). Everyone sees their own balance and the last 3 moves, nothing more; all balances show at the end. Rejoining with the same name puts you back in your old seat with your money (one seat per name; the banker's name is taken). The banker's YES/NO ignores a second tap for 1 s, and END GAME must be held for 1 s. **Needs internet**: the only game that does not work in airplane mode. |

To leave a game, **hold** the round ⌂ button in the top-left corner for 1.2 s (a tap only shows HOLD, so you can't leave by accident). The pause button sits top-right; QUIT in the pause menu (and Sushi's START OVER) must be held too.

On a PC: arrow keys or A/D, P to pause. Space launches in Breakout and Pinball (Z/M or arrows flip), keys 1-4 pick comedians in Hold-Out, and keys 1-5 pick gadgets in Flyer Wars.

## Install on iPhone (before the flight)
1. Open the site in **Safari**.
2. Tap **Share**, then **Add to Home Screen**.
3. Open it once from the icon while still online.
4. Turn on airplane mode and check that it still opens.

## Getting an update
Open the app while online: it loads the newest files and keeps them for offline. The version is at the bottom of the
picker. The Home Screen app keeps its own storage, separate from Safari, so clearing Safari's website data does not
touch it. If an old version (v2 or older) is stuck, delete the Home Screen icon and add it again from Safari.

## Battery
The background is true black, so those pixels are switched off on OLED screens. The games draw at 180 px wide and
update 20 times per second. Nothing runs on menus or the pause screen, or when the app is in the background.

## Files
| Path | Purpose |
|---|---|
| `index.html` | arcade picker screen; sorts the games by how often you open them on this device (older plays fade, half weight after 30 days) |
| `games/<name>/index.html` | one game each |
| `shared/pixel.js`, `shared/arcade.css` | shared engine (font, sprites, loop, effects, high scores) used by Train, Hold-Out, Breakout, Pinball and Flyer Wars. A game can set `<html data-w="300">` for a wider canvas and `data-hd="1"` to draw at full screen resolution with a clean font |
| `games/bank/net.js` | Board Game Bank's network and ledger. Phones talk through two free public MQTT relays (HiveMQ, EMQX) over secure WebSockets, no account; the banker's phone keeps the ledger and publishes it as a retained message under `oma-bank-1/<code>/state`, players send requests to `.../req` and repeat them until the ledger lists them as done. Anyone who knows the code could read the messages |
| `shared/home.js` | the hold-to-leave ⌂ button (it turns every link or button back to the arcade into it), and hold-to-confirm for any button with `data-hold="1"` |
| `shared/qrcode.js` | QR code generator (Kazuhiko Arase, MIT licence) for the bank's invite |
| `sw.js` | offline cache. network first, cache when offline. **Bump `CACHE` and `VERSION` (picker) after every change**; the version shows at the bottom of the picker |
| `manifest.webmanifest`, `icon-*.png` | home-screen app settings and icon |

Each game has a `T` object at the top of its script with the difficulty settings.
Rush, Haitariukko, Exit Stage Left and Board Game Bank are self-contained and don't use the shared engine. Haitariukko's **AI carnival sketch** button turns the finished figure into a charcoal carnival caricature with a name and a short story. It needs Claude, so it only draws inside the claude.ai copy of the game (a private page of Mikko's, linked from the button). On this site the button shows the drawing to save and that link; in Claude, "AI sketch from a saved drawing" takes the saved picture. Keep the claude.ai copy in step when `games/haitari/index.html` changes.
