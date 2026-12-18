# Team Guide

This guide explains how teammates add content to MILANO 4R without touching the engine. It covers four jobs: adding an event, adding an action, adding a source, and adding an encyclopedia entry or a real case. It closes with the test commands and the branch + pull request workflow.

## Ground rules

- Text shown to players is Italian. Code, comments and identifiers are English.
- Never invent a source id. All ids live in `docs/SOURCES.md` and in `js/data-sources.js` (they must match).
- Every real-world claim carries `sources` (array of ids from `docs/SOURCES.md`) and `sourceStatus`:
  - `cited`: the listed source supports the claim.
  - `to-verify`: the claim is plausible but no listed source confirms it.
  - `game-hypothesis`: the number or rule is invented for the game balance.
- Do not put numbers in the text that the source does not support. If a number is only a model estimate, say so.
- Data files (`js/data-*.js`), `js/config.js`, `js/rng.js` and `js/engine.js` are pure: no `window`, no `document`, no `localStorage`, no `Math.random`, no `Date.now`, no `fetch(`. The test suite rejects these words in those files, even in comments.
- After every change run `node tests/sim.js` (or `bun tests/sim.js` when Node is missing). The run must end with `All checks passed`.

## 1. Add an event

Open `js/data-events.js` (base events) or `js/data-events-trend.js` (trend events, no `sources` field allowed). Copy an existing entry, give it a new unique id, then edit:

```js
{
  id: "event_pista_notturna",          // unique, snake_case, prefix event_ or trend_
  title: "Pista ciclabile di notte",
  text: "Un gruppo di residenti chiede più luci sulla nuova pista.",
  scope: "city",                        // "city" or "target" (one municipality)
  polarity: "neutral",                  // "positive", "negative" or "neutral"
  rarity: "common",                     // "common", "uncommon" or "rare"
  weight: 6,                            // draw weight, 0 = never drawn at random
  cooldownTurns: 6,                     // turns before it can be drawn again
  conditions: {},                       // optional thresholds, see other events
  choices: [
    {
      text: "Installa le luci subito",
      outcome: "Le luci arrivano in una settimana.",
      cost: 10,                         // budget cost in M€, 0 if free
      effects: {
        stat: { safety: 3 },            // keys from CONFIG.STAT_KEYS
        res: { consensus: 2, budget: -10 }, // keys from CONFIG.RESOURCE_KEYS
        fac: { comitati: 4 }            // faction ids from js/data-factions.js
      }
    },
    {
      text: "Rimanda al prossimo bilancio",
      outcome: "I residenti non la prendono bene.",
      cost: 0,
      effects: { stat: { safety: -2 }, res: { consensus: -2 } }
    }
  ],
  sources: ["S00"],
  sourceStatus: "game-hypothesis"
}
```

Rules:

- `negative` events are drawn only when the difficulty's negative roll succeeds; keep at least one `positive` or `neutral` alternative for every new negative event.
- Sensitive events (tag them exactly as the existing ones do, see `data-events.js`) are hidden by Modalità prof and by the "Eventi sensibili" setting.
- Every stat key, resource key and faction id must already exist in `M4R.CONFIG` / `M4R.DATA.FACTIONS`. Do not add keys in the data file.
- Keep `text` and `outcome` short: two lines at most on a phone screen.
- Run the tests: the suite checks ids, unique titles, sources, `sourceStatus` and that every faction id exists.

## 2. Add an action

Open `js/data-actions-nbs-gov.js` (new actions and flagship programs) or `js/data-actions.js`. Copy a neighbour and edit:

```js
{
  id: "regen_tetti_verdi",              // unique, prefix by branch: reduce_, reuse_, recycle_, recover_, regen_, rethink_
  branch: "regenerate",
  name: "Tetti verdi",
  desc: "Coperture vegetali su scuole e depositi per assorbire la pioggia.",
  cost: 55,                              // base cost in M€ (city-wide actions are multiplied by 3 by the engine)
  duration: 2,                           // turns on the building site
  prerequisites: ["reduce_park_ride"],   // existing action ids, at least one for tier > 0
  rpCost: 1,                             // research points
  effects: {
    target: "municipio",                 // "municipio" or "city"
    deltas: { water: 7, air: 2 },        // keys from CONFIG.STAT_KEYS, positive numbers; the engine applies traits, diminishing returns and multipliers
    resources: { materials: 4 }          // optional keys from CONFIG.RESOURCE_KEYS
  },
  factions: { ambientalisti: 4, suv_lobby: -2 },
  upkeep: 2,
  traitsGood: ["denso"],                 // municipality traits that boost the action
  traitsBad: ["periferia"],
  didYouKnow: "I tetti verdi trattengono una parte della pioggia.",
  sources: ["S00"],
  sourceStatus: "game-hypothesis",
  inspiredBy: "caso_tetti_verdi"
}
```

Rules:

- `deltas` are written as positive gains for "good" stats. For `traffic` write the reduction you want as a positive number: the engine treats it as a reduction and the bots know this too.
- The six branches are `reduce`, `reuse`, `recycle`, `recover`, `regenerate`, `rethink`. The id prefix must match the branch.
- Every new action must have at least one prerequisite path from an existing action, and no cycles: the test suite builds the DAG and rejects cycles.
- Keep balance sane: compare with neighbours in the same branch (cost 35-80, delta 3-8, upkeep 1-4). Flagship programs use `flagship: true`, cost 100-120, duration 3-4, and two prerequisites from two branches.
- If the action unlocks a real case, add `built_<actionId>` to that case's unlock and the card opens when the work is completed.
- Do not change `M4R.CONFIG` for a single action: put the numbers in the action itself.

## 3. Add a source

1. Add the entry to `docs/SOURCES.md` with the next free id (S12, S13, ...): citation, link, what it supports, caution, status.
2. Mirror the same entry in `js/data-sources.js` inside `M4R.SOURCES`:

```js
S12: {
  id: "S12",
  citation: "Autore, Anno. Titolo. Rivista o ente.",
  url: "https://example.org/rapporto",
  supports: "Che cosa la fonte sostiene davvero, in una frase.",
  caution: "Che cosa non dice o dove è debole.",
  status: "cited"
}
```

Rules:

- `sources` arrays elsewhere may only reference ids that exist here. The tests fail on unknown ids.
- A page that merely repeats a claim is not a stronger source than the original: cite the original and use `to-verify` until you have read it.
- Never cite a source you have not opened. If a number is a model estimate, write it in `caution`.

## 4. Add an encyclopedia entry, case, future card or achievement

All of them live in `js/data-encyclopedia.js`:

- Encyclopedia entry: `chapter` 1-4, unique `id`, `title`, `text` (Italian, 2-4 sentences), `unlock` (`{ type: "turn", value: 3 }`, `{ type: "flag", id: "built_<action>" }`, `{ type: "mission", id: "mission_..." }` or `{ type: "stat", stat: "E", op: ">=", value: 62 }`), `sources`, `sourceStatus`. State clearly when a figure is a game value ("ipotesi di gioco") and avoid figures the source does not support.
- Real case: unique `id`, `name`, `place`, one neutral sentence in `text` (single sentence, ends with a full stop), `unlock: { type: "flag", id: "built_<actionId>" }` pointing to an existing action, `sources` and `sourceStatus`. If you have no verified source, set `sources: []` and `sourceStatus: "to-verify"`.
- Future card: `name`, `text`, critical `question` ending in `?`, `label` exactly `"concetto o progetto, non risultato verificato"`, `sources`, `sourceStatus`.
- Inspiration: titles and authors only, never quote text (`{ id, title, author }`).
- Achievement: `{ id, name, desc, rule }` where `rule` is a pure predicate of type `flag`, `flagPrefixCount`, `turn`, `win`, `ending`, `esgMin`, `stat`, `municipiStat`, `missionDone`, `sources`, `advisors` or `both`. The engine evaluates rules in `ruleMet`; add a new rule type there only if a data-only rule cannot express it, and add a test.

## Tests

Run from the project root:

```
node tests/sim.js
```

When Node is not installed, use Bun (same output, same exit code):

```
bun tests/sim.js
```

Quick options:

- `M4R_GAMES=200 bun tests/sim.js` runs fewer bot games while tuning balance.
- Syntax check one file: `bun build --no-bundle js/ui.js --outdir /tmp/check` (Node: `node --check js/ui.js`).

What the suite checks, in order: index.html shell and script order, pure-file rules, config pins, RNG, data lists (actions, events, factions, advisors, missions, encyclopedia, cases, futures, achievements), engine pipeline and invariants, save/load, settings and text, bots (1000 games per difficulty, random and greedy, plus reckless runs), report builders, minigame data, QA greps (no `console.log` in `js/`, all `localStorage` keys via `m4r:`, no absolute URLs).

When a test fails it prints the group name in brackets, for example `[DATA.ACTIONS and DAG] ...`. Fix the data, not the test. Change a test only when the requirement itself changed, and write why in `DECISIONS.md`.

## Balance tuning

Balance numbers live only in `M4R.CONFIG` (`js/config.js`). Tune there, never in engine code. The targets for the greedy bot are: Stagista 60-80% wins, Assessore 35-55%, Sindaco 15-30%, Trenord 3-10%, random bot under 5%.

## Branch and pull request workflow

1. Start from an updated `main`: `git switch main && git pull`.
2. Create a branch named after the job: `content/nome-evento`, `fix/nome-bug` or `docs/nome-guida`.
3. Make one change per branch (one event, one action, one guide section).
4. Run `node tests/sim.js` (or `bun tests/sim.js`) and make sure it ends with `All checks passed`.
5. Commit with a short message that says why, not only what:

```
git add js/data-events.js tests/sim.js
git commit -m "Add night bike lane event with balanced choices"
```

6. Push the branch and open a pull request to `main`. In the description write: what changed, which brief item it serves (B1-B14), and the test output line (`All checks passed: ...`).
7. One teammate reviews: check Italian text, sources and `sourceStatus`, numbers against neighbours, and that the tests ran.
8. Merge only after the review. Never commit directly to `main` during group work, and never commit saves, screenshots or `node_modules`.

## Common mistakes

- Adding a `sources` field to a trend event: not allowed, `data-events-trend.js` items carry no `sources` field.
- Using `window`, `document` or `Date.now` in a data file or in `config.js`, `rng.js`, `engine.js`: the pure-file test rejects these words even in comments.
- Writing "riduce del 30%" when the source says "stima fino al 30% in un modello": rewrite with the caution, or use `to-verify`.
- Forgetting `id` uniqueness: ids are global across a data file, not just per branch.
- Using `console.log` in a runtime file: the QA grep fails. Use `announce(text)` in `js/ui.js` for screen-reader messages instead.
