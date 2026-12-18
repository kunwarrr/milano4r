# MILANO 4R: Sindaco per Sbaglio — Freebuff / DeepSeek prompt pack v2 (English)

Aligned with the teacher's brief "Riprogettare lo Spazio Urbano del Domani" (ESG, six urban models, nature-based solutions, evidence-based proposals, four research questions, videogame as allowed format).

## What changed versus v1

1. Global indicators are now **E, S, G** (the brief's ESG pillars) plus Circularity, each built from the sub-criteria the brief lists.
2. New nature layer: the **3-30-300 rule** (three sub-stats), a water stat (sponge city), and a **REGENERATE** branch of nature-based solutions.
3. New **RETHINK** branch (governance, transparency, participation, smart city) and six **flagship programs**, one per urban model in the brief (15-minute city, biophilic, circular, Città 30, archipelago, smart city).
4. **Evidence system**: every action, event and encyclopedia entry points to a source in `docs/SOURCES.md`. No invented citations. Unverified items are labeled.
5. **R-wheel**: the brief's five R's (Rethink, Regenerate, Reduce, Reuse, Recover) plus Recycle, shown as a six-spoke radar. The win condition still uses the four circular R's, so your validated events file keeps working.
6. Six **endings** (utopia and dystopia archetypes), a **Casi reali** gallery, a **Report** export that answers the four research questions, a **Presentation mode**, and docs for the group (`BRIEF_MAPPING.md`, `TEAM_GUIDE.md`).
7. Phase 2 now loads the 60 trend events (`data-events-trend.js`) you already have.

## How to use

1. Create an empty folder and start Freebuff inside it.
2. Paste PHASE 0. Wait until the agent reports that `node tests/sim.js` exits with code 0.
3. Paste the next phase only after the previous one passes. Never paste two phases in one message.
4. Before PHASE 2, copy `data-events-trend.js` into the `js/` folder yourself.
5. If something breaks, paste only the browser console error (F12) or the failing test output. Nothing else.
6. Alternative: copy this file into the project folder and send "Read milano4r-freebuff-prompts-v2.md and execute PHASE N only."

Each phase tells the agent to re-read PROJECT_RULES.md, which PHASE 0 creates, so the rules carry across phases and the context stays small.

---

## PHASE 0 — Foundation, rules file, sources, deterministic core

```
<objective>
Scaffold a static, dependency-free, turn-based strategy game named "MILANO 4R: Sindaco per Sbaglio". Topic: redesigning Milan's urban mobility and public space through the ESG framework (Environmental, Social, Governance) and circular-economy principles. UI strings are Italian. Code, identifiers, comments and file names are English. It is a group school project that answers a teacher's brief, so claims must be traceable to sources. Tone: ironic, but the educational content must be accurate.
</objective>

<hard_constraints>
H1  Deliver real files in the working directory with your file tools. Never paste code into chat.
H2  Zero runtime dependencies: no npm packages, CDN, remote fonts or remote images. Graphics are inline SVG, CSS and hand-drawn SVG icons. Audio is Web Audio API synthesis only.
H3  The game must run by opening index.html from file:// AND from a GitHub Pages project URL (https://<user>.github.io/<repo>/). Therefore: classic <script defer src="js/x.js"> tags, NO ES modules (Chromium blocks module scripts on file://), NO fetch() of local JSON, NO service workers, and only relative URLs without a leading slash.
H4  One global namespace: `const M4R = (globalThis.M4R = globalThis.M4R || {});`. Every file is an IIFE that attaches exactly one sub-namespace: M4R.CONFIG, M4R.RNG, M4R.DATA, M4R.SOURCES, M4R.ENGINE, M4R.SAVE, M4R.MAP, M4R.UI, M4R.AUDIO, M4R.MINI, M4R.TEXT, M4R.REPORT. Several data files may extend M4R.DATA.
H5  CONFIG, RNG, DATA, SOURCES and ENGINE are pure: no DOM, window, document, localStorage, Date.now() or Math.random() anywhere in them. Time and randomness enter only as parameters. The whole game state is a plain JSON-serializable object (no classes, functions, Map, Set or Date).
H6  Determinism: all randomness comes from M4R.RNG (mulberry32, 32-bit state stored in state.rngState). Same seed plus same action sequence must produce a byte-identical JSON state.
H7  Every balance number lives in M4R.CONFIG, deep-frozen with Object.freeze. No magic numbers in engine code.
H8  No TODO, stub, empty function, placeholder text or commented-out code, except the one-line stubs explicitly allowed in PHASE 0 task 3.
H9  Do not ask me questions. If a spec is ambiguous, choose the simplest reading and append one line to DECISIONS.md.
H10 All files are UTF-8, index.html has <meta charset="utf-8">. Italian accents must render correctly.
</hard_constraints>

<project_rules>
## GAME RULES
TURNS: 16, from Q1 2027 to Q4 2030. "End turn" runs this pipeline in this exact order: (1) income, (2) upkeep, (3) project progress, (4) stat decay, (5) pending-event resolution, (6) random event draw, (7) indicator recomputation, (8) win/lose check, (9) autosave. Max 3 concurrent projects (4 with the advisor who grants it).
CITY RESOURCES: budget (M€, may go negative), consensus 0-100 (citizen participation proxy), transparency 0-100, energy 0-200, materials 0-200, rp (research points, integer), euFunds (M€).
DIFFICULTY (start budget / income per turn / probability of a negative event / start consensus): Stagista 800/130/0.35/60; Assessore 600/110/0.50/50; Sindaco 450/90/0.60/45; "Trenord in ritardo" 350/80/0.70/40 and every negative delta is multiplied by 2. Start transparency is 40 on every difficulty.
MUNICIPALITY STATS (float 0-100, 14 keys, in this order): air, publicTransport, cycling, traffic (higher = worse), satisfaction, safety, trees3, canopy30, park300, water, reduce, reuse, recycle, recover. Each municipality also stores `base` (the value each stat decays toward).
 - trees3, canopy30, park300 are the three halves of the 3-30-300 rule scaled to 0-100: share of homes that see at least 3 trees; tree canopy cover scaled so that 30% = 100; share of residents within 300 m of quality green space. A criterion is "met" when its stat >= CONFIG.RULE_3_30_300_PASS (80).
 - water = stormwater absorption and water reuse (sponge-city capacity).
DERIVED VALUES (computed, never stored): green = mean(trees3, canopy30, park300); publicHealth = mean(air, cycling, green, 100 - traffic); carbonIndex = mean(100 - traffic, publicTransport, cycling, recover); proximity = mean(publicTransport, cycling, safety, park300) (the "15-minute" layer).
GLOBAL INDICATORS (municipality stats are population-weighted):
 E (Environmental) = mean(air, carbonIndex, green, water, circularity)
 S (Social) = mean(satisfaction, safety, publicTransport, cycling, publicHealth)
 G (Governance) = mean(transparency, consensus, fiscal, smartResources) with fiscal = clamp(50 + budget/10, 0, 100) and smartResources = clamp((energy + materials)/4, 0, 100)
 circularity = population-weighted mean of reduce, reuse, recycle, recover.
R-WHEEL (display only, six spokes): rethink = mean(transparency, consensus); regenerate = mean(green, water); reduce; reuse; recycle; recover.
CIRCULAR LOOP per turn: materials += avgRecycle/10; energy += avgRecover/8; income += 0.3 * energy. Discount on Reduce and Reuse action costs = min(0.30, materials/500). Energy lowers upkeep of electric works by up to 50%.
ACTION EFFECT PIPELINE (apply in this order, then clamp to 0-100): base delta -> trait multiplier -> diminishing returns `delta * (1 - currentStat/150)` -> faction/advisor modifiers (additive first, then multiplicative) -> closed-loop bonus (+10% if the municipality has all four circular R stats > 50) -> difficulty multiplier on negatives.
DECAY: each turn every stat moves 0.5 toward its `base` unless an active completed work maintains it. Each completed work costs 2-5 M€ upkeep per turn.
WIN (end of Q4 2030): E, S, G all >= 65 AND circularity >= 60. LOSE: consensus <= 0 OR budget < -150.
ENDINGS (checked at the end, Q4 2030 or on loss): collapse (lose condition); "Milano in Natura" (win with E, S, G all >= 75); "Milano Arcipelago" (win otherwise); "Eco-fortezza" (E >= 65 and S < 50: green but exclusionary); "Città sorvegliata" (G >= 65 and S < 50: efficient but controlling); "Milano S.p.A." (budget score high, E < 50); "Milano di sempre" (everything else).

## BRIEF ALIGNMENT (teacher's brief, source S00)
B1  Territory: a real city (Milan) plus utopian/dystopian ending archetypes.
B2  Focus on at least one criticality: sustainable mobility (fewer private cars, cycling, public health).
B3  Solutions grounded in scientific and sociological evidence: see EVIDENCE RULES.
B4  Presentation format: videogame, plus a Report export and a Presentation mode.
B5  ESG approach. E: carbon neutrality, biodiversity, water management, clean energy. S: inclusiveness, public health, gathering spaces, soft mobility, safety. G: transparency, citizen participation, smart management of resources. The indicators above are simplified game indices of these criteria; the UI must say so.
B6  Six urban models implemented as flagship programs: 15-minute city, biophilic city, circular city (the brief lists Rethink, Regenerate, Reduce, Reuse, Recover), Città 30, archipelago city ("Milano policentrica"), smart city.
B7  Nature-based solutions and the 3-30-300 rule.
B8  Real reference cases (Milan Bosco Verticale and La Goccia, Wuhan, Berlin, London, Dodoma, Edmonton and Sydney, Paris Senna, Barcelona Superblocks, Helsinki Eco-Viikki, Reggio Emilia Officine Reggiane, London Battersea, Tokyo Azabudai Hills, Siemensstadt Square, Porto Vecchio Trieste, Park Rise Athens, Atlante dei Quartieri Milano) shown as a "Casi reali" gallery.
B9  Futuristic and ad hoc models (Arcosanti, Venus Project, Woven City, NEOM The Line, Cancún Smart Forest City, Telosa, Nüwa City, Singapore 2100) shown as "Futuri possibili" entries, always labeled as concepts or projects, not proven results.
B10 Cross-media inspirations (Calvino's Le città invisibili, Blade Runner, Her, Metropolis, Black Mirror, Moro, Campanella, Boullée) appear only as titles in a credits page and as allusions in ending names. Never quote their text.
B11 The four guiding research questions become the four chapters of the encyclopedia and the four sections of the Report: (1) what is urban sustainability, (2) technological innovations, (3) social and cultural transformations, (4) sustainable mobility and public health.
B12 Group work: docs/TEAM_GUIDE.md explains how teammates add an event, action or encyclopedia entry.
B13 Presentation: a Presentation mode for the oral exam.
B14 Traceability: docs/BRIEF_MAPPING.md maps every B-item to the feature and file that implements it.

## EVIDENCE RULES
V1  docs/SOURCES.md is the single source of truth for citations; js/data-sources.js mirrors it as M4R.SOURCES = { S00: {id, citation, url, supports, caution, status}, ... }.
V2  Every action, event, encyclopedia entry and "caso reale" has `sources: [ids]` and `sourceStatus`: "cited" (all ids exist in M4R.SOURCES), "to-verify" (real-world claim without a verified source, shown with a "da verificare" badge), or "game-hypothesis" (a mechanic invented for the game, shown with an "ipotesi di gioco" badge).
V3  Never invent citations, authors, DOIs, URLs, statistics or quotes. If a number is not in a listed source, write "dato indicativo" and set "to-verify". Model estimates must be worded as estimates, not as measured facts.
V4  The UI shows a "Fonte" chip on every educational item; it opens a <dialog> with the citation, URL, `supports` and `caution`.
V5  The seed list in PHASE 0 is verified for existence and title only. Do not add specific numbers from those sources beyond what the `supports` field says.

## DATA RULES
Population figures are rounded and indicative: M1 90k, M2 150k, M3 140k, M4 160k, M5 125k, M6 150k, M7 160k, M8 190k, M9 190k. Label estimates as "dato indicativo". Never invent official statistics.

## LAYOUT AND DPI SCALING
L1  Design reference is 1920x1080 CSS px at 100% scale. Mandatory verification viewports (CSS px): 1920x1080 @100%, 1536x864 @125%, 1280x720 @150%, 1366x768 @100%, and 390x844 portrait. Browser chrome removes about 130 px of height, so nothing critical may sit in the bottom 130 px of the design.
L2  Layout is CSS Grid + Flexbox with fr/minmax() tracks. Sizes in rem, %, fr, ch. No fixed px width on containers. Root: `html { font-size: clamp(1rem, 0.75rem + 0.4vw, 1.375rem); }`. All text in rem. Never size text with vw/vh alone (it breaks browser zoom, WCAG 1.4.4).
L3  Spacing and size tokens are multiples of 4 CSS px (`--u: 0.25rem`, tokens --s1 ... --s16 as multiples of --u) so they land on whole device pixels at 125% and 150%. Borders are at least 2px (1px borders render as ~0.67 device px at 150%). Avoid fractional transforms and `translate(-50%, -50%)` on odd-sized boxes; center with grid or `inset: 0; margin: auto`.
L4  App shell: `body { height: 100dvh; overflow: hidden; }` with grid areas hud / rail / stage / panel / log. Only panels scroll (`overflow: auto; overscroll-behavior: contain; min-height: 0`).
L5  Map stage: a container with `aspect-ratio: 16 / 9` holding one SVG with `viewBox="0 0 1920 1080"` and `preserveAspectRatio="xMidYMid meet"`. The map and the UI never use <canvas>. The R-wheel is inline SVG.
L6  <canvas> is allowed only in minigames and the end-screen chart. Backing store = Math.round(cssSize * devicePixelRatio); call `ctx.setTransform(dpr,0,0,dpr,0,0)`; re-run on ResizeObserver and whenever DPR changes (matchMedia(`(resolution: ${dpr}dppx)`) with a one-shot `change` listener re-armed each time).
L7  Fully usable at browser zoom 200% and with OS text scaling. No `maximum-scale` or `user-scalable=no`. Respect prefers-reduced-motion and prefers-contrast. Visible :focus-visible rings. Every control reachable by keyboard. Touch targets at least 44x44 CSS px.

## VISUAL STYLE (anti-generic)
S1  Banned: Inter, Roboto, system-ui or Space Grotesk as primary font; violet/indigo hues; dark-navy-plus-teal "tech" palettes; soft gradients; glassmorphism; centered hero with three equal cards; bento grids; icons inside colored circles; uniform soft shadows; one border-radius everywhere; emoji as UI icons (use hand-drawn SVG icons).
S2  Tokens in :root, max 6 brand colors: ink black, paper cream, highlighter yellow, red, plus the real Milan metro line colors (red M1, green M2, yellow M3, blue M4, lilac M5) used only as data colors.
S3  Type: display = Anton or Archivo Black; handwritten = Permanent Marker; numerals = a monospace. Self-host .woff2 files in fonts/ (open licenses only: OFL or Apache 2.0) with `@font-face { font-display: swap; }`. If you cannot obtain the files, fall back to `Impact, "Arial Black", sans-serif`, note it in DECISIONS.md, and I will add the fonts manually. Type scale: modular, ratio 1.25.
S4  Intentional imperfection: stickers rotated 1-3 degrees, torn edges via clip-path, tape strips, halftone via radial-gradient, paper/photocopy grain via an inline SVG feTurbulence data URI, hard offset shadows (`box-shadow: 4px 4px 0 var(--ink)`) with zero blur, controlled misalignment.
S5  Copy is specific and Milanese (Navigli, Cadorna, Corso Buenos Aires, Area C, Bovisa), short sentences, concrete numbers. Banned words and patterns: "Benvenuto", "Scopri", "rivoluziona", "innovativo", triplets of adjectives, em dashes, exclamation marks in neutral UI labels.
S6  The first screen after the difficulty picker is the playable map, never a generic illustration.
S7  Content safety (school use). Jokes, sponsors, personas and narrator lines are original and invented: do not imitate real creators, copy catchphrases or name real people or brands in humor. Educational content (encyclopedia, "Casi reali", "Futuri possibili", sources, credits) may name real cities, public projects, buildings and published works, factually and with sources. No profanity, no insults to groups.
S8  "Modalità prof" (professor mode): a settings toggle that forces trash level Soft, no-flash mode, visible source chips, a calmer narrator, and hides sensitive-tagged events. It is the default for Presentation mode.

## GITHUB PAGES
G1  Static files only. Relative paths only (js/game.js, never /js/game.js).
G2  Every localStorage key is prefixed `m4r:` (the origin is shared with every other project site of the same account).
G3  Create an empty .nojekyll at the repo root. Keep the published site under 1 GB.
G4  Provide favicon.svg, <html lang="it">, a real <title> and meta description, and `<meta name="viewport" content="width=device-width, initial-scale=1">`.
</project_rules>

<seed_sources>
Write these verbatim into docs/SOURCES.md (a table) and mirror them in js/data-sources.js. status "title-verified" means only that the title and link exist.
S00 | Teacher's brief "Riprogettare lo Spazio Urbano del Domani" (course material) | no URL | supports: the six urban models, the E/S/G criteria, the lists of real cases and futuristic projects, the four research questions | status: provided-by-user
S01 | Konijnendijk C.C., "Evidence-based guidelines for greener, healthier, more resilient neighbourhoods: Introducing the 3-30-300 rule", Journal of Forestry Research, DOI 10.1007/s11676-022-01523-z | https://link.springer.com/content/pdf/10.1007/s11676-022-01523-z.pdf | supports: origin and definition of the 3-30-300 rule | status: title-verified
S02 | Moreno C. et al., "Introducing the 15-Minute City: Sustainability, Resilience and Place Identity in Future Post-Pandemic Cities", Smart Cities 4(1), 2021 | https://www.mdpi.com/2624-6511/4/1/6 | supports: definition and aims of the 15-minute city | status: title-verified
S03 | Mueller N. et al., "Changing the urban design of cities for health: The superblock model", Environment International, 2020 | https://www.pubmed.gov/31515043/ | supports: modelled health benefits of the Barcelona superblock model | caution: modelling study, so figures are estimates, not observed outcomes; check authors and year before citing | status: title-verified
S04 | ISGlobal, press release on the superblock study (about 700 premature deaths per year avoidable under the original plan) | https://www.isglobal.org/en/-/el-proyecto-original-de-las-supermanzanas-podria-evitar-cerca-de-700-muertes-prematuras-anuales-en-barcelona | caution: modelled estimate for the original plan, not what happened | status: headline-verified
S05 | Il Fatto Quotidiano, 16 January 2025, Bologna Città 30 first-year balance (fatalities roughly halved, no pedestrian deaths) | https://www.ilfattoquotidiano.it/2025/01/16/bologna-citta-30-bilancio-un-dimezzati-morti-nessun-pedone-ucciso-dati-news/7839416/ | caution: outlets report different reductions (about -40% to -49%), one year is short, an association is not proof of causation, and critics exist | status: headline-verified
S06 | Città metropolitana di Bologna, Rapporto incidentalità anno 2023 (ed. 2024) | https://cittametropolitana.bo.it/statistica/Engine/RAServeFile.php/f/Rapporto_incidentalit%E0_anno_2023_ed2024.pdf | supports: official road-crash statistics; use it to check S05 | status: exists, not read
S07 | "Flood mitigation by permeable pavements in Chinese sponge city construction", Frontiers in Water, 2024, DOI 10.3389/frwa.2024.1406520 | https://www.frontiersin.org/articles/10.3389/frwa.2024.1406520/full | supports: permeable pavements as a sponge-city measure | caution: read before quoting numbers | status: title-verified
S08 | "Building climate resilience and water security in cities: lessons from the Sponge City of Wuhan, China" | https://eprints.whiterose.ac.uk/id/eprint/158437/1/Building-climate-resilience-and-water-security-in-cities-lessons-from-the-Sponge-City-of-Wuhan-China-final.pdf | supports: the Wuhan sponge-city case | caution: read before quoting numbers | status: title-verified
S09 | FAI, "La Goccia di Bovisa con i suoi gasometri" | https://fondoambiente.it/luoghi/la-goccia-di-bovisa-con-i-suoi-gasometri | supports: description of the Bovisa gasometers area in Milan | status: exists
S10 | Politecnico di Milano, "Campus dei Gasometri" | https://www.polimi.it/il-politecnico/architetture-al-politecnico-di-milano/campus-dei-gasometri | supports: reuse of the Bovisa gasometers area | status: exists
S11 | Wikipedia (it), "Bosco Verticale" | https://it.wikipedia.org/wiki/Bosco_Verticale | supports: general description of the Milan towers | caution: secondary source, prefer a primary one before presenting | status: unchecked-link
</seed_sources>

<tasks>
1. Create PROJECT_RULES.md containing <hard_constraints> and <project_rules> verbatim. Re-read it at the start of every later phase.
2. Create docs/SOURCES.md and js/data-sources.js from <seed_sources>. Create docs/BRIEF_MAPPING.md listing B1-B14 with columns "feature", "file", "status" (all "todo"). Create docs/TEAM_GUIDE.md with a one-paragraph stub.
3. Create this tree, each JS file containing only its IIFE namespace header and a one-line purpose comment (these one-line stubs are the only allowed stubs, and later phases replace them): index.html; css/tokens.css, css/layout.css, css/components.css, css/effects.css; js/config.js, js/rng.js, js/data-municipi.js, js/data-actions.js, js/data-actions-nbs-gov.js, js/data-events.js, js/data-text.js, js/data-encyclopedia.js, js/data-sources.js, js/engine.js, js/save.js, js/map.js, js/ui.js, js/audio.js, js/minigames.js, js/report.js, js/main.js; tests/sim.js; fonts/README.txt; DECISIONS.md; README.md; .nojekyll; favicon.svg. (js/data-events-trend.js will be added by me in PHASE 2.)
4. index.html loads CSS in order tokens, layout, components, effects, and JS with `defer` in dependency order. Render the app shell grid (hud / rail / stage / panel / log) using the L1-L7 rules.
5. Implement M4R.CONFIG: every number from GAME RULES (including RULE_3_30_300_PASS and the ending thresholds), deep-frozen.
6. Implement M4R.RNG: mulberry32 over a state integer. API: `float(state)`, `int(state, min, max)`, `pick(state, array)`, `weighted(state, items, weightFn)`, `shuffle(state, array)` (Fisher-Yates), `hash32(string)` (FNV-1a) for seeds. Each call mutates `state.rngState`.
7. Implement M4R.ENGINE.createInitialState(difficulty, seed, mode) returning exactly this JSON shape: { v:1, seed, rngState, difficulty, mode, turn:0, year:2027, quarter:1, resources:{budget, consensus, transparency, energy, materials, rp, euFunds}, municipi:[{id, population, stats:{14 keys}, base:{14 keys}, built:[], traits:[]}], projects:[], factions:{}, advisors:[], missions:{}, flags:{}, pendingEvents:[], eventCooldowns:{}, history:[], reportLog:[], sourcesSeen:[], ending:null, log:[], unlocks:{encyclopedia:[], achievements:[]}, weather:"clear" }. Municipality data may be zero-filled until PHASE 1.
8. Implement M4R.ENGINE.computeIndicators(state) returning { E, S, G, circularity, wheel:{rethink, regenerate, reduce, reuse, recycle, recover}, derived:{green, publicHealth, carbonIndex, proximity per municipality} } exactly as in GAME RULES, and M4R.ENGINE.assertInvariants(state) (throws on NaN, out-of-range stats, missing keys).
9. Write tests/sim.js (run with `node tests/sim.js`). Load every js/*.js in index.html order with `vm.runInThisContext(fs.readFileSync(f, "utf8"))`. Use node:assert. Test: RNG determinism for 10,000 draws, JSON round-trip of createInitialState, invariants, Object.isFrozen(M4R.CONFIG) recursively, M4R.SOURCES has S00-S11 with the fields id, citation, supports, status.
10. Run the test and fix until it passes. Open nothing in a browser; verify with `node --check` on every JS file.
</tasks>

<acceptance_criteria>
A1 `node tests/sim.js` exits 0.
A2 `node --check` passes on every js/*.js file.
A3 No file references window, document or localStorage inside config, rng, data-*, sources, engine.
A4 PROJECT_RULES.md exists and matches this message.
</acceptance_criteria>

<output_format>
Reply with at most 6 lines: files created, test result, open issues.
</output_format>
```

---

## PHASE 1 — Map, municipality data, core turn engine, HUD, save system

```
Read PROJECT_RULES.md and obey it. Do not ask questions.

<objective>
Make the game playable end to end with a small set of actions: interactive SVG map, full turn pipeline, ESG HUD, R-wheel, save/load.
</objective>

<tasks>
1. js/data-municipi.js: nine municipalities with id (1-9), name, 3-5 neighborhoods, rounded indicative population, a character label ("centro storico", "periferia dormitorio", "polo universitario", "zona industriale riconvertibile"), 2-3 traits that act as per-action multipliers (for example ZTL forte, tanti parcheggi, zone dismesse), the 14 initial stats plausible and DIFFERENT between municipalities (the centre has low canopy30 but good publicTransport; peripheries have more park300 but worse publicTransport; do not copy real statistics), and a citizen archetype with 8 original one-liners. Every figure carries a "dato indicativo" flag.
2. js/map.js, SVG map: nine hand-authored <path> polygons inside <g data-municipio="n"> in a 0 0 1920 1080 viewBox, laid out like real Milan (M1 center, M2 north-east, M3 east, M4 south-east, M5 south, M6 south-west, M7 west, M8 north-west, M9 north). Centered labels, small neighborhood labels.
3. Pan and zoom on a single <g id="viewport"> using a transform matrix. Use Pointer Events with setPointerCapture and `touch-action: none` on the SVG; mouse wheel zoom with `addEventListener("wheel", fn, { passive: false })` anchored at the cursor; two-pointer pinch zoom; scale clamped to 0.8-6; a "center map" button; a minimap (second SVG) with a draggable viewport rectangle.
4. Hover tooltip (name, three key stats) and click selection with a visible selected state. Selection is also reachable with Tab and Enter (each municipality `<g>` has role="button", tabindex="0", aria-label).
5. Layers toggled by a `data-layer` attribute on the stage root and driven purely by CSS: Sostenibilità (ESG composite), Traffico, Smog, Area B/C boundary, Metro, Ciclabili, R dominante, Consenso, plus four new ones: "Verde 3-30-300" (per municipality, three small pass/fail markers for trees3, canopy30, park300, with a pattern as well as a color), "Prossimità 15 min" (the derived proximity), "Acque" (water, sponge-city capacity) and "Salute" (derived publicHealth). Heatmap fills use a precomputed 9-step ramp from red through yellow to green, set via CSS custom properties updated after each turn.
6. Metro: five stylized polylines (M1 red, M2 green, M3 yellow, M4 blue, M5 lilac) with `stroke-linejoin: round` and station circles for main stops.
7. Ambient animation in one requestAnimationFrame loop with a delta-time accumulator: commuter dots moving along metro polylines (use getPointAtLength), traffic particles whose count scales with traffic (hard cap 150), smog cloud opacity bound to air quality, weather overlay (clear, rain, fog) as CSS, day/night tint per quarter via CSS custom properties. Pause the loop on `visibilitychange` hidden and disable particles under prefers-reduced-motion.
8. js/engine.js: implement the full End-turn pipeline, the action effect pipeline, the project queue, upkeep, decay, the circular loop, computeIndicators, win/lose checks and the ending selection, all exactly as in PROJECT_RULES.md. Every applied action and every event choice appends {turn, kind, id, targetMunicipio, effects} to state.reportLog and its source ids to state.sourcesSeen (deduplicated). Actions are data-driven with schema { id, branch, name, desc, cost, duration, prerequisites[], rpCost, effects:{target:"municipio"|"city", deltas:{}, resources:{}}, upkeep, traitsGood[], traitsBad[], sources[], sourceStatus, inspiredBy }. Include 10 provisional actions (2 per branch: reduce, reuse, recycle, recover, regenerate) in js/data-actions.js.
9. js/ui.js: HUD with resource chips and the three ESG indicators (E, S, G, each with a tooltip listing its sub-criteria in Italian and the note "indice di gioco semplificato") plus circularity; the R-wheel as an inline-SVG radar with six spokes; a side panel for the selected municipality (14 stats as bars, grouped Mobilità / Società / Natura / Circolare; the 3-30-300 trio shown as three meters with the 80 threshold marked); action picker; active-project list; a log region with `aria-live="polite"`; an "End turn" button; a difficulty picker screen; a simple end screen. Modals use the native <dialog> element.
10. js/save.js: saveVersion field plus a migration table; three manual slots (`m4r:slot:1..3`) and one autosave (`m4r:auto`); export as base64 of the UTF-8 JSON (TextEncoder) with an FNV-1a checksum prefix; import validates checksum and version, and rejects tampered data with a readable Italian error.
11. Extend tests/sim.js: a random bot and a greedy bot play 1,000 full games per difficulty; assertInvariants runs after every turn; assert that saving and loading mid-game and continuing yields the same final JSON as an uninterrupted game with the same seed. Print win rate and mean final E, S, G and circularity per difficulty. Fix until green.
</tasks>

<acceptance_criteria>
A1 `node tests/sim.js` exits 0 and prints the table.
A2 Zero console errors when index.html is opened from file:// (reason through the code; do not claim you ran a browser).
A3 All L1-L7 layout rules are implemented in CSS (list the selectors that implement L2, L3, L4, L5).
A4 Update docs/BRIEF_MAPPING.md rows B2, B5, B7 with file and status.
</acceptance_criteria>

<output_format>
At most 6 lines: what works, test table, what is missing.
</output_format>
```

---

## PHASE 2 — Content, evidence and political systems

```
Read PROJECT_RULES.md and obey it. Do not ask questions.

<objective>
Fill the engine with content grounded in the brief: five circular and nature branches, a governance branch, six model programs, events, factions, advisors, missions. Do not change any rule in PROJECT_RULES.md.
</objective>

<tasks>
1. js/data-actions.js: a tech tree rendered like a Hoi4 focus tree on its own screen (SVG connectors between nodes, locked/available/active/done states). Four branches x 8 actions = 32 actions. Each action has: id, branch, name (ironic), desc (serious), cost 20-150 M€, duration 1-4 turns, prerequisites[], rpCost, per-stat deltas (absolute value 1-12), faction side effects, upkeep, traitsGood[], traitsBad[], didYouKnow, sources[], sourceStatus, inspiredBy (a real case name or null). An action targets one municipality, or the whole city at 3x cost.
   REDUCE: 30 km/h zones, Area B extension, public-sector remote work, park-and-ride hubs, pedestrianization, dynamic Area C pricing, staggered school and office hours, night logistics.
   REUSE: bike sharing, electric car sharing, reuse of retired ATM vehicles, refurbished bikes, new cycle lanes, regulated e-scooters, single integrated fare, shared neighborhood depots.
   RECYCLE: e-bus battery recycling, construction-site materials, ATM circular workshop, depot sorting, end-of-life tires, recycled asphalt, seat-fabric recycling, materials research center.
   RECOVER: metro regenerative-braking energy, disused rail yards, waste heat, depot solar panels, biomethane for buses, former-industrial-site recovery, groundwater district heating, underpass urban gardens.
2. js/data-actions-nbs-gov.js (extends M4R.DATA): 
   REGENERATE (nature-based solutions, 8 actions, each with `inspiredBy`): vertical-forest facades (Milan, Bosco Verticale); brownfield to park (Milan, La Goccia in Bovisa); permeable paving and rain gardens (Wuhan sponge city); pollinator meadows (Berlin); nesting habitats for raptors and birds (London); green-blue wildlife corridors (Edmonton and Sydney); grey-water reuse and recycling networks (Dodoma); street-tree program "3 alberi in vista" (3-30-300). Effects must move trees3, canopy30, park300 and water in plausible, differentiated ways.
   RETHINK (governance, 6 actions): open-data city dashboard; participatory budgeting; neighborhood assemblies (inspired by the Atlante dei Quartieri, Milan); sensor network for air and traffic (smart city); environmental-impact and evidence review unit; school citizen-science program where students measure air and trees. Effects move transparency and consensus, and may unlock research points.
   SIX FLAGSHIP PROGRAMS (one per urban model of the brief, duration 3-4 turns, cost 100-150 M€, strong multi-stat effects, unlocked by prerequisites from at least two branches): Città dei 15 Minuti (cite S02), Città Biofilica (cite S01), Città Circolare, Città 30 (cite S05 and S06, wording must mention that results are one year of data and association, not proof), Milano Arcipelago ("Milano policentrica"), Smart City. Each program gets a `didYouKnow` that cites its source or is labeled "to-verify".
   Set `sources` and `sourceStatus` on every action using only ids in M4R.SOURCES. Actions that mirror a real case without a listed source get sourceStatus "to-verify". Total actions: at least 52.
3. Validate the action prerequisites as a DAG: no cycles, every referenced id exists, every action reachable from a root.
4. js/data-events.js: at least 40 base events focused on the brief (at least 12 each for the E, S and G pillars, tagged "E", "S" or "G"), schema { id, title, text, tags[], weight, rarity ("common"|"rare"|"legendary"), conditions:{ turnMin, turnMax, municipi[], statBelow:{}, statAbove:{}, flagsAll[], flagsNone[] }, cooldownTurns, scope ("city"|"target"), choices:[{ text, cost, effects:{res, stat, fac, only}, outcome, chain:{ id, afterTurns } }], didYouKnow, sources[], sourceStatus }. Topics to cover: cloudburst and flooded streets (sponge-city payoff), urban heat island and tree canopy, a participation conflict over a pedestrianized street, open-data scandal, school street closures, a green roof leak, residents against a cycle lane, noise from night logistics, a citizen-science discovery, an EU call for nature-based solutions. Same selection rules as before: weighted draw with weight * rarityMultiplier (common 1, rare 0.35, legendary 0.08), filtered by conditions and cooldowns, using M4R.RNG.weighted. Chained events go through state.pendingEvents with a dueTurn. At least 6 chained events and every event has 2-3 choices with non-trivial trade-offs.
5. Load js/data-events-trend.js (I will place it there; do not edit its content) after js/data-events.js. Build the event pool as M4R.DATA.EVENTS.concat(M4R.DATA.EVENTS_TREND). Events with weight 0 are chain-only and never enter the random draw. Support the new keys: effects.fac (faction relation deltas), effects.only (restrict stat deltas to the listed municipality ids), event.scope ("city" applies stat deltas to every municipality, "target" only to the municipality drawn for the event, chosen among those allowed by conditions.municipi). Add a Settings checkbox "Eventi sensibili" (default on) that excludes every event tagged "sensitive" from the draw; Modalità prof forces it off. Events in that file have no `sources` field: treat them as sourceStatus "game-hypothesis" unless they carry a didYouKnow, in which case show "dato indicativo, stampa locale".
6. Factions: six with relation in [-100, 100]: SUV lobby, "Non toccate il mio parcheggio" committee, extreme cyclists, businesses, environmentalists, transit unions. Each has a mood, dated demands, and reactions bound to specific actions. Below -60 a faction can block one action category or trigger a hostile event.
7. Advisors: five hireable (max 3, salary per turn), each a passive modifier in the effect pipeline, with original names, personalities and quotes.
8. Missions: 12 secondary missions with data-driven objectives { stat, scope:"city"|municipio, op:">="|"<=", value, byTurn } and rewards (rp, euFunds, consensus, transparency, unlocks). At least 4 must tie to the brief: meet the 3-30-300 rule in three municipalities; raise proximity above 70 in four municipalities; keep a Città 30 program running for 4 turns with no loss of consensus; publish an open-data dashboard before 2029.
9. Circular-flow diagram: a Sankey-style SVG of materials and energy between the circular R's. Link thickness proportional to flow; paths are cubic Bezier curves; recomputed every turn.
10. Extend tests/sim.js: DAG validation, no duplicate ids across actions/events/missions, every chain target exists, every event has at least 2 valid choices, every effect key is a known stat, resource or faction, every `sources` id exists in M4R.SOURCES, every item has a valid sourceStatus, and the greedy bot reaches both a win and a loss on every difficulty (reachability check). Fix until green.
</tasks>

<acceptance_criteria>
A1 `node tests/sim.js` exits 0.
A2 Counts printed: actions (>= 52), base events (>= 40), trend events (60), missions (12), factions (6), advisors (5), and the number of items per sourceStatus.
A3 Update docs/BRIEF_MAPPING.md rows B3, B6, B7, B8 (partly), B14.
</acceptance_criteria>

<output_format>
At most 6 lines.
</output_format>
```

---

## PHASE 3 — Visual identity, narrator, social feed, live panel, audio, accessibility

```
Read PROJECT_RULES.md and obey it, especially VISUAL STYLE S1-S8 and LAYOUT L1-L7. Do not ask questions.

<objective>
Give the game its identity: an ironic interface inspired by the spirit of Italian internet-trash culture, built as a coherent design system rather than decoration, with a calm "Modalità prof" for the oral presentation.
</objective>

<tasks>
1. css/tokens.css: colors, the modular type scale (ratio 1.25), the 4 px spacing scale, border widths (2, 4, 8 px), hard-shadow tokens, z-index scale, easing tokens. Dark and light variants via custom properties.
2. css/components.css and css/effects.css: buttons, panels, chips, bars, tooltips, dialogs, stickers, tape, torn paper (clip-path polygon), halftone and photocopy grain, "BREAKING" banners, invented sponsor banners ("Pista Ciclabile Premium", "Integratore Anti-Traffico"), fake pop-ups, shake and zoom on key moments. All animation uses transform and opacity only. Include the "Fonte" chip and the badges "da verificare" and "ipotesi di gioco" (different shape and pattern, not color alone).
3. Photosensitivity safety (WCAG 2.3.1): nothing flashes more than 3 times per second and no large area flashes red. A "No-flash mode" setting disables flash, shake and strobing, and is also forced on by prefers-reduced-motion.
4. js/data-text.js: the Narrator, at least 150 original lines grouped by context tag (turnStart, win, lose, goodChoice, badChoice, event, factionAngry, closedLoop, lowBudget, lowConsensus, ruleMet321, floodSaved, sourceUnlocked). Selection with a no-repeat window of the last 10 lines. Rendered in an animated speech bubble. In Modalità prof use only the lines tagged "calm".
5. Social feed: at least 80 post templates with placeholders ({municipio}, {stat}, {faction}) and predicate conditions; likes, dislikes and shares animate and drift. A clickbait headline generator runs each turn.
6. "Live" panel: a parody webcam with an emoji-free SVG avatar that has four states (happy, screaming, despair, smug); a scrolling chat of at least 100 message templates implemented as a ring buffer capped at 60 DOM nodes, spawned on a jittered 800-2500 ms timer; fake donations with a sound; a viewer counter bound to consensus.
7. Settings dialog: trash level (Soft / Medium / Maximum) that scales joke density and effect intensity; Modalità prof; Eventi sensibili; No-flash mode; music volume; effects volume; text size (scales the root clamp, not px); high-contrast toggle. Persist under `m4r:settings`.
8. js/audio.js, Web Audio API with no audio files: create the AudioContext only after the first user gesture (autoplay policy); master GainNode into a DynamicsCompressorNode; SFX for click, success, failure, event, donation; a procedural eurodance-style loop driven by a lookahead scheduler (setTimeout every 25 ms scheduling notes up to 100 ms ahead on the audio clock, not setInterval timing); mute toggle and separate music/SFX buses.
9. Accessibility pass: all interactive elements have accessible names, dialogs trap focus and restore it on close, `aria-live` regions do not spam (throttle announcements to one per second), color is never the only carrier of information (patterns or labels on the heatmap too), contrast at least 4.5:1 for body text.
10. Re-run tests/sim.js. Verify by reading the code that there is no console error path at startup.
</tasks>

<acceptance_criteria>
A1 `node tests/sim.js` exits 0.
A2 grep finds no use of Inter, Roboto, system-ui as a primary font, no `linear-gradient` with violet/indigo hues, no `backdrop-filter`.
A3 List the CSS rules that implement no-flash mode, prefers-reduced-motion and Modalità prof.
</acceptance_criteria>

<output_format>
At most 6 lines.
</output_format>
```

---

## PHASE 4 — Minigames, modes, encyclopedia, endings, report, QA, deployment

```
Read PROJECT_RULES.md and obey it. Do not ask questions.

<objective>
Finish the game: minigames, modes, encyclopedia with the four research chapters, real-case galleries, endings, report export, presentation mode, quality assurance and GitHub Pages readiness.
</objective>

<tasks>
1. js/minigames.js, three minigames sharing one fixed-timestep loop (accumulator, step 1/60 s, render with requestAnimationFrame):
   a) "Differenziata Rush": items fall; drag them with Pointer Events into the correct bin (paper, plastic, glass, organic, residual) within 30 s; AABB collision tests; score converts to materials. Canvas follows L6 (DPR-correct backing store).
   b) Quiz between years: 3 questions drawn from a pool of at least 40 (seeded shuffle, 4 options each, explanation after the answer). At least 20 questions must test the brief's models and the 3-30-300 rule, the Città 30 and 15-minute city definitions, and ESG criteria; each question has `sources` or sourceStatus. Correct answers grant rp.
   c) "Incastra i mezzi": pick the best transport mode for five typical trips by CO2, time, cost and public-health effect; grants consensus.
   Triggered by events or by a "Pausa caffè" button, at most once per year.
2. Modes: Campaign (16 turns), Sandbox (endless, adjustable starting budget), Daily Challenge (seed = hash32 of the YYYY-MM-DD date computed with Intl.DateTimeFormat in the Europe/Rome time zone; shareable score string), Tutorial (skippable, 6 steps, spotlight overlay positioned from getBoundingClientRect with a box-shadow cutout, focus trap), and Presentation mode: a fixed seed, Modalità prof on, a six-stop guided run with captions that walk through ESG, the 3-30-300 layer, a flagship program, an event with sources, the R-wheel and the ending, controllable with arrow keys.
3. js/data-encyclopedia.js: 30 educational entries organized in the four research chapters of the brief (1 urban sustainability, 2 technological innovations, 3 social and cultural transformations, 4 sustainable mobility and public health), unlocked by gameplay conditions. Every entry has `sources` and `sourceStatus`. Mark uncertain facts "dato indicativo". Do not write specific figures that are not in M4R.SOURCES `supports` fields.
4. "Casi reali" gallery: 16 cards from the brief (Milan Bosco Verticale and La Goccia, Wuhan, Berlin, London falcons, Dodoma, Edmonton and Sydney, Paris Senna, Barcelona Superblocks, Helsinki Eco-Viikki, Reggio Emilia Officine Reggiane, London Battersea Power Station, Tokyo Azabudai Hills, Siemensstadt Square, Porto Vecchio Trieste, Park Rise Athens, Atlante dei Quartieri Milan), each unlocked when the player builds the matching action. One neutral sentence per card, with `sources` or "to-verify".
5. "Futuri possibili" gallery: 8 cards for the brief's futuristic projects (Arcosanti, Venus Project, Woven City, NEOM The Line, Cancún Smart Forest City, Telosa, Nüwa City, Singapore 2100). Each card is labeled "concept o progetto, non risultato verificato", and has a one-line critical question for the player (who lives there, who pays, who decides). Plus a credits page "Ispirazioni" listing the cross-media works of B10 by title only.
6. Achievements: at least 20, defined as pure predicates over state and history, shown through a popup queue that never shows two at once. At least 5 relate to E, S and G balance and to the 3-30-300 rule.
7. End screen: grade A-F from fixed thresholds in CONFIG, the ending archetype from PROJECT_RULES.md with a short educational paragraph and an ironic title, a DPR-correct canvas line chart of E, S, G and circularity over time, the six-spoke R-wheel (best and worst R), a bibliography of the sources in state.sourcesSeen, and a "Copy result" button using navigator.clipboard.writeText with a document.execCommand("copy") fallback. Loss screen: ironic "sfiduciato" variant.
8. js/report.js: "Esporta report" builds a Markdown document and a print-friendly HTML view (with @media print rules) containing: the chosen city and difficulty, the final E, S, G and circularity, the timeline from state.reportLog (turn, decision, effects), a section for each of the four research questions with at least 3 bullets drawn from the run, the bibliography from state.sourcesSeen, and a final "limiti del modello" paragraph (game indices are simplified, figures are indicative). Download through a Blob and an <a download>.
9. Debug panel on the D key: edit resources, skip turns, force an event by id, dump state JSON. Never visible unless toggled.
10. Balance tuning, changing only M4R.CONFIG: greedy-bot win rate Stagista 60-80%, Assessore 35-55%, Sindaco 15-30%, "Trenord in ritardo" 3-10%; random-bot win rate under 5% on every difficulty. Print the final table.
11. docs: finish docs/BRIEF_MAPPING.md (every B1-B14 row has a file and "done" or an honest "partial" with a reason), write docs/TEAM_GUIDE.md (how to add an event, an action, a source and an encyclopedia entry, with a copy-paste template for each, how to run the tests, a branch-and-pull-request workflow for a group), and README.md (how to play, how to edit data and balance, how to run tests, how to deploy to GitHub Pages via Settings > Pages > Deploy from a branch > main / root, how to add fonts to fonts/).
12. QA, performed by reading and by running Node, and reported as a checklist:
   - All L1-L7 rules are implemented for 1920x1080@100%, 1536x864@125%, 1280x720@150%, 1366x768@100%, 390x844 portrait.
   - No absolute URLs or leading-slash paths anywhere in code (grep), except the http(s) links stored as data in M4R.SOURCES.
   - Every localStorage key starts with `m4r:` (grep).
   - No `console.log` left outside tests.
   - Every item with sourceStatus "cited" has existing source ids; count of items per sourceStatus is printed; no citation, DOI or author exists in the code that is not in docs/SOURCES.md.
   - `node tests/sim.js` passes with 1,000 games per difficulty, and a winnable-and-losable game exists on each difficulty.
   - index.html loads with `defer` scripts in dependency order and no module scripts.
13. Final pass on DECISIONS.md: one line per ambiguous choice made during all phases.
</tasks>

<acceptance_criteria>
A1 `node tests/sim.js` exits 0.
A2 Every QA checklist item above is reported as PASS or FAIL with the evidence (grep output or test output).
</acceptance_criteria>

<output_format>
At most 10 lines: final state, QA checklist result, balance table, known limits.
</output_format>
```
