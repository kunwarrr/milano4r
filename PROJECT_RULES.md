# MILANO 4R: Sindaco per Sbaglio — Project Rules

Scaffold a static, dependency-free, turn-based strategy game named "MILANO 4R: Sindaco per Sbaglio". Topic: redesigning Milan's urban mobility and public space through the ESG framework (Environmental, Social, Governance) and circular-economy principles. UI strings are Italian. Code, identifiers, comments and file names are English. It is a group school project that answers a teacher's brief, so claims must be traceable to sources. Tone: ironic, but the educational content must be accurate.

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
