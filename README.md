# MILANO 4R: Sindaco per Sbaglio

A static, dependency-free, turn-based strategy game about Milan's urban mobility, public space and ESG transition. You govern the city for 16 quarters, from Q1 2027 to Q4 2030, with budget, consensus, transparency, energy, materials, research points (RP) and EU funds. The teacher's brief is source S00.

## Play

Open `index.html` directly from the file system (`file://`), or publish the folder with GitHub Pages. The game uses classic `<script defer>` tags and relative paths only, so both work. No build step, no npm packages, no remote requests.

On the start screen choose a mode and a role:

- **Campagna**: 16 quarters, multiple endings, grade A-F.
- **Sandbox**: no turn limit; only a collapse ends the game. You pick the starting budget (300-2000 M€).
- **Sfida del giorno**: same seed for everyone on the same day (date in Europe/Rome, hashed with hash32). Share the seed string `daily-YYYY-MM-DD` and the role to compare runs.
- **Tutorial**: six skippable steps with a spotlight overlay.
- **Presentazione**: fixed seed `presentazione-2030`, Modalità prof on, six map stops driven by the left and right arrow keys (Esc exits).

In game:

- **Pausa caffè** (once per game year): Differenziata Rush (drag waste into 5 bins in 30 s, earns materials), Quiz fra gli anni (3 questions from a pool of 40 with sources, earns RP), Incastra i mezzi (5 typical trips, pick the best mode, earns consensus).
- **Rail**: Mappa, Azioni (tech tree), Progetti, Enciclopedia (30 entries in 4 chapters, unlocked by play), Casi reali (16 unlocked cards + 8 future concepts + inspirations), Report (Markdown + print HTML download).
- **End screen**: archetype, ironic title, grade, E/S/G/circolarità line chart, R-wheel best and worst spoke, bibliography from seen sources, "Copia risultato".
- **D key**: toggles the hidden debug panel (edit resources, skip a turn, force an event by id, dump state JSON). For testing only.

## Project layout

| Path | Purpose |
| --- | --- |
| `index.html` | App shell: HUD, rail, map stage, panel, log, dialogs |
| `css/tokens.css` | Colors, spacing, type scale, borders, radii, theme variants |
| `css/layout.css` | App shell grid and breakpoints |
| `css/components.css` | Shell components, map styles, dialogs, phase 4 components |
| `css/effects.css` | Paper grain, halftone, stickers, tape, torn edges, keyframes |
| `js/config.js` | Every balance number, deep-frozen in `M4R.CONFIG` |
| `js/rng.js` | Deterministic mulberry32 generator and FNV-1a seed hash |
| `js/data-*.js` | Municipality, action, event, faction, advisor, mission, text, encyclopedia, source data |
| `js/engine.js` | Pure game engine: state, actions, events, indicators, endings, grades, achievements, unlocks |
| `js/save.js` | Save slots, autosave, export/import, settings (`m4r:` keys) |
| `js/map.js` | SVG map, layers, minimap, selection |
| `js/ui.js` | HUD, panels, dialogs, modes, tutorial, presentation, debug, report and minigame wiring |
| `js/audio.js` | Web Audio SFX and procedural eurodance loop |
| `js/minigames.js` | Three canvas minigames, shared fixed-timestep loop, DPR canvases |
| `js/report.js` | Markdown and print HTML builders |
| `js/main.js` | Boot |
| `tests/sim.js` | Checks for the deterministic core, bots, data and QA greps |
| `docs/` | Sources, brief mapping, team guide |
| `fonts/` | Self-hosted open-license fonts and their licenses |
| `PROJECT_RULES.md` | Game, evidence, layout and style rules |

## Rules in one glance

- 16 turns, Q1 2027 to Q4 2030 (campaign).
- Four difficulties: Stagista, Assessore, Sindaco, Trenord in ritardo.
- Nine municipi (M1 to M9) with 14 municipality stats each.
- Indicators: E (environment), S (social), G (governance), circularity, and the six-spoke R-wheel. These are simplified game indices, not official data.
- Win at the end of Q4 2030 with E, S and G at 65 or more and circularity at 60 or more. Lose with consensus at 0 or less, or budget below -150 M€.
- Every educational claim points to a source in `docs/SOURCES.md`. Unverified items are marked "da verificare" or "ipotesi di gioco".
- Achievements: 22 pure predicates in `js/data-encyclopedia.js`, popups shown one at a time.

## Edit data and balance

- **Balance**: all tuning numbers are in `M4R.CONFIG` (`js/config.js`). That includes difficulty parameters, `gainMultiplier` and `negativeMultiplier` per role, circular-loop divisors, grades (`GRADES`), modes (`MODES`), minigame timings and limits (`MINIGAMES`). Do not hard-code balance in the engine or in data files.
- **Difficulty gain knob**: `C.DIFFICULTIES[x].gainMultiplier` scales positive stat gains from actions per role. It is the PHASE 4 balance lever; it does not touch cost, upkeep, decay or thresholds.
- **Content**: events, actions, sources and encyclopedia entries are plain data. Copy-paste templates and rules are in `docs/TEAM_GUIDE.md`.
- After a change run the tests; the bot table shows win rates against the target (greedy: Stagista 60-80%, Assessore 35-55%, Sindaco 15-30%, Trenord 3-10%; random under 5%).

## Tests

Run the checks with Node:

```
node tests/sim.js
```

When Node is not installed, Bun runs the same file:

```
bun tests/sim.js
```

`tests/sim.js` loads the scripts in the same order as `index.html` and checks: shell and script order, pure-file rules, config pins, RNG, data lists (actions, events, encyclopedia, cases, futures, achievements), engine pipeline and invariants, save/load, settings and text, bots (1000 full games per difficulty, random and greedy, plus reckless runs), report builders, minigame data and QA greps. `M4R_GAMES=200` runs fewer games while tuning.

## Deploy on GitHub Pages

1. Push the folder to a GitHub repository (the default branch is `main`).
2. Open Settings > Pages > Deploy from a branch, select `main` and the root folder `/`.
3. The empty `.nojekyll` file at the root keeps Jekyll off.
4. The site is served at `https://<user>.github.io/<repo>/`.

All `localStorage` keys start with `m4r:` (`m4r:auto`, `m4r:slot:1..3`, `m4r:settings`). No absolute URLs, no leading-slash paths, no remote requests.

## Fonts

The files in `fonts/` are self-hosted `.woff2` subsets under open licenses: Anton (OFL 1.1), Permanent Marker (Apache 2.0) and Space Mono (OFL 1.1). The license texts are next to the font files. See `fonts/README.txt`.

## Credits

Sources: see `docs/SOURCES.md`. Cross-media inspirations appear only as titles, in the "Casi reali" dialog. The game is a school project; the data are indicative.
