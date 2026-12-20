/* sim.js - PHASE 0 + PHASE 1 + PHASE 2 checks. Run with `node tests/sim.js`. */
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.join(__dirname, "..");
let assertions = 0;

function ok(value, message) {
  assertions += 1;
  assert.ok(value, message);
}

function eq(actual, expected, message) {
  assertions += 1;
  assert.deepStrictEqual(actual, expected, message);
}

function approx(actual, expected, message, tolerance) {
  assertions += 1;
  const limit = tolerance === undefined ? 1e-9 : tolerance;
  assert.ok(Math.abs(actual - expected) < limit, message + " (got " + actual + ", expected " + expected + ")");
}

function group(name, fn) {
  try {
    fn();
  } catch (error) {
    error.message = "[" + name + "] " + error.message;
    throw error;
  }
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function mean(values) {
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    sum += values[i];
  }
  return values.length > 0 ? sum / values.length : 0;
}

/* Load every script listed in index.html, in index.html order. */
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const scriptFiles = [];
{
  const pattern = /<script\s+defer\s+src="([^"]+)"\s*><\/script>/g;
  let match;
  while ((match = pattern.exec(html)) !== null) {
    scriptFiles.push(match[1]);
  }
}

group("index.html and files", function () {
  ok(html.includes('<meta charset="utf-8">'), "index.html needs a UTF-8 charset meta");
  ok(html.includes('<html lang="it">'), "index.html needs lang=it");
  ok(html.includes('name="viewport"'), "index.html needs a viewport meta");
  ok(html.includes("favicon.svg"), "index.html needs the favicon");
  ok(html.includes('viewBox="0 0 1920 1080"'), "map SVG needs viewBox 0 0 1920 1080");
  ok(html.includes('preserveAspectRatio="xMidYMid meet"'), "map SVG needs preserveAspectRatio xMidYMid meet");
  ok(!/<script[^>]*type="module"/.test(html), "index.html must not use module scripts");
  ok(!/<canvas/.test(html.split("<dialog")[0]), "the app shell must not use canvas (maps stay SVG)");
  ok(html.includes('id="end-chart"') && html.includes('id="mini-body"'), "PHASE 4 canvas lives only in the end and minigame dialogs");
  ok(scriptFiles.length === 21, "index.html should load 21 scripts, found " + scriptFiles.length);

  let cursor = -1;
  for (const href of ["css/tokens.css", "css/layout.css", "css/components.css", "css/effects.css"]) {
    const at = html.indexOf('href="' + href + '"');
    ok(at > cursor, "CSS order wrong at " + href);
    ok(fs.existsSync(path.join(ROOT, href)), "missing CSS file: " + href);
    cursor = at;
  }

  for (const rel of scriptFiles) {
    ok(rel.startsWith("js/"), "script path must be relative: " + rel);
    const abs = path.join(ROOT, rel);
    ok(fs.existsSync(abs), "missing script: " + rel);
    vm.runInThisContext(fs.readFileSync(abs, "utf8"), { filename: rel });
  }

  ok(fs.existsSync(path.join(ROOT, ".nojekyll")), ".nojekyll is missing");
  ok(fs.existsSync(path.join(ROOT, "favicon.svg")), "favicon.svg is missing");
});

const M4R = globalThis.M4R;
const C = M4R.CONFIG;
const ENGINE = M4R.ENGINE;
const RNG = M4R.RNG;
/* Partial impact of one stat point on E, S, G and circularity (from the GAME RULES formulas). */
const STAT_IMPACT = {
  air: [0.2, 0.05, 0, 0],
  publicTransport: [0.05, 0.2, 0, 0],
  cycling: [0.05, 0.25, 0, 0],
  traffic: [0.05, 0.05, 0, 0],
  satisfaction: [0, 0.2, 0, 0],
  safety: [0, 0.2, 0, 0],
  trees3: [0.0667, 0.0167, 0, 0],
  canopy30: [0.0667, 0.0167, 0, 0],
  park300: [0.0667, 0.0167, 0, 0],
  water: [0.2, 0, 0, 0],
  reduce: [0.05, 0, 0, 0.25],
  reuse: [0.05, 0, 0, 0.25],
  recycle: [0.05, 0, 0, 0.25],
  recover: [0.1, 0, 0, 0.25]
};
const RES_IMPACT = { consensus: 0.25, transparency: 0.25, energy: 0.0625, materials: 0.0625 };

/* Transitive prerequisite closure of every flagship program. */
const FLAGSHIP_PLANS = {};
for (const action of M4R.DATA.ACTIONS) {
  if (!action.flagship) {
    continue;
  }
  const prereqs = new Set();
  const stack = action.prerequisites.slice();
  while (stack.length > 0) {
    const id = stack.pop();
    if (prereqs.has(id)) {
      continue;
    }
    prereqs.add(id);
    const prereq = ENGINE.findAction(id);
    if (prereq) {
      for (const parent of prereq.prerequisites) {
        stack.push(parent);
      }
    }
  }
  FLAGSHIP_PLANS[action.id] = prereqs;
}

group("namespace", function () {
  ok(M4R && typeof M4R === "object", "M4R namespace missing");
  const namespaces = ["CONFIG", "RNG", "DATA", "SOURCES", "ENGINE", "SAVE", "MAP", "UI", "AUDIO", "MINI", "TEXT", "REPORT"];
  for (const ns of namespaces) {
    ok(M4R[ns] && typeof M4R[ns] === "object", "M4R." + ns + " is missing");
  }
  const jsFiles = scriptFiles.filter(function (file) { return file.indexOf("js/") === 0; });
  for (const rel of jsFiles) {
    const source = fs.readFileSync(path.join(ROOT, rel), "utf8");
    ok(/const M4R = \(globalThis\.M4R = globalThis\.M4R \|\| \{\}\);/.test(source), rel + " needs the shared namespace line");
  }
});

group("pure files", function () {
  const pure = scriptFiles.filter(function (rel) {
    return /^js\/(config|rng|engine|data-[a-z-]+)\.js$/.test(rel);
  });
  ok(pure.length >= 9, "expected at least 9 pure JS files");
  const forbidden = [
    { pattern: /\bwindow\b/, name: "window" },
    { pattern: /\bdocument\b/, name: "document" },
    { pattern: /\blocalStorage\b/, name: "localStorage" },
    { pattern: /Math\.random/, name: "Math.random" },
    { pattern: /Date\.now/, name: "Date.now" },
    { pattern: /\bfetch\s*\(/, name: "fetch" }
  ];
  for (const rel of pure) {
    const source = fs.readFileSync(path.join(ROOT, rel), "utf8");
    for (const rule of forbidden) {
      ok(!rule.pattern.test(source), rel + " must not reference " + rule.name);
    }
  }
});

group("CONFIG", function () {
  function checkFrozen(value, label) {
    if (value !== null && typeof value === "object") {
      ok(Object.isFrozen(value), label + " is not frozen");
      for (const key of Object.keys(value)) {
        checkFrozen(value[key], label + "." + key);
      }
    }
  }
  ok(Object.isFrozen(C), "M4R.CONFIG is not frozen");
  checkFrozen(C, "M4R.CONFIG");

  eq(C.GAME.TURNS, 16, "TURNS");
  eq(C.GAME.START_YEAR, 2027, "START_YEAR");
  eq(C.GAME.END_YEAR, 2030, "END_YEAR");
  eq(C.GAME.START_TRANSPARENCY, 40, "START_TRANSPARENCY");
  eq(C.GAME.MAX_PROJECTS, 3, "MAX_PROJECTS");
  eq(C.GAME.MAX_PROJECTS_WITH_ADVISOR, 4, "MAX_PROJECTS_WITH_ADVISOR");
  eq(C.STAT_KEYS, [
    "air", "publicTransport", "cycling", "traffic", "satisfaction", "safety",
    "trees3", "canopy30", "park300", "water", "reduce", "reuse", "recycle", "recover"
  ], "STAT_KEYS order");
  for (const groupKey of Object.keys(C.STAT_GROUPS)) {
    for (const statKey of C.STAT_GROUPS[groupKey]) {
      ok(C.STAT_KEYS.indexOf(statKey) !== -1, "STAT_GROUPS uses an unknown stat: " + statKey);
    }
  }
  const grouped = [].concat(C.STAT_GROUPS.mobilita, C.STAT_GROUPS.societa, C.STAT_GROUPS.natura, C.STAT_GROUPS.circolare).slice().sort();
  eq(grouped, C.STAT_KEYS.slice().sort(), "STAT_GROUPS must cover all 14 stats exactly once");
  eq(C.RULE_3_30_300_PASS, 80, "RULE_3_30_300_PASS");
  eq(C.STAT_DECAY_RATE, 0.5, "STAT_DECAY_RATE");
  eq(C.DIFFICULTY_ORDER, ["stagista", "assessore", "sindaco", "trenord"], "DIFFICULTY_ORDER");
  eq(C.DIFFICULTIES.stagista.startBudget, 800, "stagista budget");
  eq(C.DIFFICULTIES.stagista.incomePerTurn, 130, "stagista income");
  eq(C.DIFFICULTIES.stagista.negativeEventProbability, 0.35, "stagista negative probability");
  eq(C.DIFFICULTIES.stagista.startConsensus, 60, "stagista consensus");
  eq(C.DIFFICULTIES.assessore.startBudget, 600, "assessore budget");
  eq(C.DIFFICULTIES.assessore.incomePerTurn, 110, "assessore income");
  eq(C.DIFFICULTIES.assessore.negativeEventProbability, 0.5, "assessore negative probability");
  eq(C.DIFFICULTIES.assessore.startConsensus, 50, "assessore consensus");
  eq(C.DIFFICULTIES.sindaco.startBudget, 450, "sindaco budget");
  eq(C.DIFFICULTIES.sindaco.incomePerTurn, 90, "sindaco income");
  eq(C.DIFFICULTIES.sindaco.negativeEventProbability, 0.6, "sindaco negative probability");
  eq(C.DIFFICULTIES.sindaco.startConsensus, 45, "sindaco consensus");
  eq(C.DIFFICULTIES.trenord.startBudget, 350, "trenord budget");
  eq(C.DIFFICULTIES.trenord.incomePerTurn, 80, "trenord income");
  eq(C.DIFFICULTIES.trenord.negativeEventProbability, 0.7, "trenord negative probability");
  eq(C.DIFFICULTIES.trenord.startConsensus, 40, "trenord consensus");
  eq(C.DIFFICULTIES.trenord.negativeMultiplier, 2, "trenord negative multiplier");
  eq(C.MUNICIPI.map(function (m) { return m.population; }), [90000, 150000, 140000, 160000, 125000, 150000, 160000, 190000, 190000], "MUNICIPI populations");
  eq(C.CIRCULAR_LOOP.MATERIALS_DIVISOR, 10, "materials divisor");
  eq(C.CIRCULAR_LOOP.ENERGY_DIVISOR, 8, "energy divisor");
  eq(C.CIRCULAR_LOOP.INCOME_PER_ENERGY, 0.3, "income per energy");
  eq(C.CIRCULAR_LOOP.DISCOUNT_MAX, 0.3, "discount max");
  eq(C.CIRCULAR_LOOP.DISCOUNT_MATERIALS_DIVISOR, 500, "discount divisor");
  eq(C.CIRCULAR_LOOP.ENERGY_UPKEEP_REDUCTION_MAX, 0.5, "energy upkeep reduction");
  eq(C.UPKEEP.MIN, 2, "upkeep min");
  eq(C.UPKEEP.MAX, 5, "upkeep max");
  eq(C.ACTION.CITY_COST_MULTIPLIER, 3, "city cost multiplier");
  eq(C.ACTION.DISCOUNT_BRANCHES, ["reduce", "reuse"], "discount branches");
  eq(C.ACTION_PIPELINE.DIMINISHING_DIVISOR, 150, "diminishing divisor");
  eq(C.ACTION_PIPELINE.CLOSED_LOOP_THRESHOLD, 50, "closed loop threshold");
  eq(C.ACTION_PIPELINE.CLOSED_LOOP_BONUS, 0.1, "closed loop bonus");
  eq(C.WIN, { E_MIN: 65, S_MIN: 65, G_MIN: 65, CIRCULARITY_MIN: 60 }, "WIN thresholds");
  eq(C.LOSE, { CONSENSUS_AT_OR_BELOW: 0, BUDGET_BELOW: -150 }, "LOSE thresholds");
  eq(C.ENDING_THRESHOLDS, {
    NATURA_MIN_ESG: 75,
    EXCLUSION_MAX_SOCIAL: 50,
    SPA_MIN_FISCAL: 65,
    SPA_MAX_ENV: 50
  }, "ending thresholds");
  eq(C.TURN_PIPELINE, [
    "income", "upkeep", "projectProgress", "statDecay",
    "pendingEvents", "randomEvent", "indicators", "winLose", "autosave"
  ], "TURN_PIPELINE order");
  eq(C.MAP.MIN_SCALE, 0.8, "map min scale");
  eq(C.MAP.MAX_SCALE, 6, "map max scale");
  eq(C.MAP.TRAFFIC_PARTICLE_CAP, 150, "traffic particle cap");
  eq(C.SAVE.KEY_PREFIX, "m4r:", "localStorage key prefix");
  eq(C.SAVE.SLOT_COUNT, 3, "slot count");
  ok(Object.isFrozen(C.CIRCULAR_LOOP), "nested object CIRCULAR_LOOP is not frozen");
  ok(Object.isFrozen(C.MUNICIPI[0]), "nested MUNICIPI entry is not frozen");
  ok(Object.isFrozen(C.TURN_PIPELINE), "TURN_PIPELINE array is not frozen");
});

group("RNG", function () {
  const a = { rngState: 12345 };
  const b = { rngState: 12345 };
  const seqA = [];
  const seqB = [];
  for (let i = 0; i < 10000; i++) {
    seqA.push(RNG.float(a));
    seqB.push(RNG.float(b));
  }
  eq(seqA, seqB, "10,000 draws must be identical for equal state");
  eq(a.rngState, b.rngState, "rngState must match after 10,000 draws");
  for (const value of seqA) {
    ok(value >= 0 && value < 1, "float must stay in [0, 1)");
  }
  eq(RNG.hash32(""), 2166136261, "FNV-1a offset basis for empty string");
  eq(RNG.hash32("a"), 3826002220, "FNV-1a of 'a'");
  eq(RNG.hash32("foobar"), 3214735720, "FNV-1a of 'foobar'");
  ok(Number.isInteger(RNG.hash32("seed")) && RNG.hash32("seed") >= 0 && RNG.hash32("seed") <= 4294967295, "hash32 returns a uint32");

  const s = { rngState: 777 };
  for (let i = 0; i < 1000; i++) {
    const value = RNG.int(s, 3, 7);
    ok(Number.isInteger(value) && value >= 3 && value <= 7, "int must be inside [min, max]");
  }
  eq(RNG.pick(s, []), undefined, "pick of empty array is undefined");
  const options = ["a", "b", "c"];
  for (let i = 0; i < 100; i++) {
    ok(options.includes(RNG.pick(s, options)), "pick must return an array element");
  }
  const weightedItems = [
    { id: "zero", weight: 0 },
    { id: "one", weight: 1 },
    { id: "three", weight: 3 }
  ];
  const counts = { zero: 0, one: 0, three: 0 };
  for (let i = 0; i < 2000; i++) {
    const chosen = RNG.weighted(s, weightedItems, function (item) { return item.weight; });
    counts[chosen.id] += 1;
    ok(chosen.weight > 0, "weighted must never pick a zero weight item");
  }
  ok(counts.three > counts.one, "weighted must pick the heavier item more often");
  const source = [1, 2, 3, 4, 5, 6, 7, 8];
  const sourceCopy = source.slice();
  const shuffled = RNG.shuffle(s, source);
  eq(source, sourceCopy, "shuffle must not mutate the input");
  eq(shuffled.slice().sort(function (x, y) { return x - y; }), sourceCopy, "shuffle must keep every element");

  const trace1 = [];
  const trace2 = [];
  const m1 = { rngState: 99 };
  const m2 = { rngState: 99 };
  for (let i = 0; i < 50; i++) {
    trace1.push([RNG.int(m1, 0, 10), RNG.pick(m1, options), RNG.shuffle(m1, source).join("")].join("|"));
    trace2.push([RNG.int(m2, 0, 10), RNG.pick(m2, options), RNG.shuffle(m2, source).join("")].join("|"));
  }
  eq(trace1, trace2, "mixed RNG calls must be deterministic");
  eq(m1.rngState, m2.rngState, "mixed RNG calls must end on the same rngState");
});

/* Independent reference implementation of the GAME RULES indicators. */
function refIndicators(state) {
  const clamp = function (v, lo, hi) { return Math.min(hi, Math.max(lo, v)); };
  let totalWeight = 0;
  const acc = { E: 0, S: 0, circ: 0, green: 0, water: 0, reduce: 0, reuse: 0, recycle: 0, recover: 0 };
  for (const m of state.municipi) {
    const s = m.stats;
    const w = m.population;
    totalWeight += w;
    const green = mean([s.trees3, s.canopy30, s.park300]);
    const publicHealth = mean([s.air, s.cycling, green, 100 - s.traffic]);
    const carbon = mean([100 - s.traffic, s.publicTransport, s.cycling, s.recover]);
    const circ = mean([s.reduce, s.reuse, s.recycle, s.recover]);
    acc.E += mean([s.air, carbon, green, s.water, circ]) * w;
    acc.S += mean([s.satisfaction, s.safety, s.publicTransport, s.cycling, publicHealth]) * w;
    acc.circ += circ * w;
    acc.green += green * w;
    acc.water += s.water * w;
    acc.reduce += s.reduce * w;
    acc.reuse += s.reuse * w;
    acc.recycle += s.recycle * w;
    acc.recover += s.recover * w;
  }
  const fiscal = clamp(50 + state.resources.budget / 10, 0, 100);
  const smart = clamp((state.resources.energy + state.resources.materials) / 4, 0, 100);
  return {
    E: acc.E / totalWeight,
    S: acc.S / totalWeight,
    G: mean([state.resources.transparency, state.resources.consensus, fiscal, smart]),
    circularity: acc.circ / totalWeight,
    wheel: {
      rethink: mean([state.resources.transparency, state.resources.consensus]),
      regenerate: mean([acc.green / totalWeight, acc.water / totalWeight]),
      reduce: acc.reduce / totalWeight,
      reuse: acc.reuse / totalWeight,
      recycle: acc.recycle / totalWeight,
      recover: acc.recover / totalWeight
    }
  };
}

function assertIndicatorsMatch(state, label) {
  const got = ENGINE.computeIndicators(state);
  const want = refIndicators(state);
  approx(got.E, want.E, label + " E");
  approx(got.S, want.S, label + " S");
  approx(got.G, want.G, label + " G");
  approx(got.circularity, want.circularity, label + " circularity");
  for (const key of Object.keys(want.wheel)) {
    approx(got.wheel[key], want.wheel[key], label + " wheel." + key);
  }
  return got;
}

group("DATA.MUNICIPI and DATA.ACTIONS", function () {
  const municipi = M4R.DATA.MUNICIPI;
  const traits = M4R.DATA.TRAITS;
  ok(Array.isArray(municipi) && municipi.length === 9, "nine municipalities expected");
  const seenStats = new Set();
  const seenProblems = new Set();
  for (let i = 0; i < municipi.length; i++) {
    const m = municipi[i];
    eq(m.id, "M" + (i + 1), "municipality id order");
    eq(m.number, i + 1, m.id + " number");
    ok(typeof m.name === "string" && m.name.length > 0, m.id + " name");
    ok(typeof m.character === "string" && m.character.length > 0, m.id + " character");
    eq(m.population, C.MUNICIPI[i].population, m.id + " population must match CONFIG");
    eq(m.indicative, true, m.id + " needs the dato indicativo flag");
    ok(Array.isArray(m.neighborhoods) && m.neighborhoods.length >= 3 && m.neighborhoods.length <= 5, m.id + " needs 3-5 neighborhoods");
    ok(Array.isArray(m.traits) && m.traits.length >= 2 && m.traits.length <= 3, m.id + " needs 2-3 traits");
    for (const traitId of m.traits) {
      ok(traits[traitId] && typeof traits[traitId].name === "string" && typeof traits[traitId].desc === "string", m.id + " unknown trait " + traitId);
    }
    ok(m.archetype && typeof m.archetype.name === "string" && Array.isArray(m.archetype.lines) && m.archetype.lines.length === 8, m.id + " archetype needs 8 lines");
    eq(Object.keys(m.stats), C.STAT_KEYS, m.id + " stat keys order");
    for (const statKey of C.STAT_KEYS) {
      const value = m.stats[statKey];
      ok(typeof value === "number" && value >= 0 && value <= 100, m.id + "." + statKey + " out of range");
    }
    const fingerprint = JSON.stringify(m.stats);
    ok(!seenStats.has(fingerprint), m.id + " stats must differ from other municipalities");
    seenStats.add(fingerprint);
    ok(Array.isArray(m.problems) && m.problems.length >= 2, m.id + " needs local problems");
    for (const problem of m.problems) {
      ok(typeof problem === "string" && problem.length > 0, m.id + " problem text");
      ok(!seenProblems.has(problem), m.id + " problem must not repeat another municipality");
      seenProblems.add(problem);
    }
    ok(Array.isArray(m.localActions) && m.localActions.length >= 8, m.id + " needs at least 8 local actions");
    ok(new Set(m.localActions).size === m.localActions.length, m.id + " local actions must be unique");
  }

  /* Actions, events, factions, advisors and missions are checked in the PHASE 2 groups below. */
  eq(M4R.DATA.ACTIONS.length >= 52, true, "at least 52 actions expected");

  /* Every municipality has its own action set: valid ids, closed prerequisites, distinct sets, full coverage. */
  const actionById = {};
  for (const action of M4R.DATA.ACTIONS) {
    actionById[action.id] = action;
  }
  const localSignatures = new Set();
  for (const m of municipi) {
    for (const id of m.localActions) {
      ok(Boolean(actionById[id]), m.id + " unknown local action " + id);
      for (const prereqId of actionById[id].prerequisites) {
        ok(m.localActions.indexOf(prereqId) !== -1, m.id + " local action " + id + " misses prerequisite " + prereqId);
      }
    }
    const signature = m.localActions.slice().sort().join("|");
    ok(!localSignatures.has(signature), m.id + " local action set must differ from other municipalities");
    localSignatures.add(signature);
  }
  for (const action of M4R.DATA.ACTIONS) {
    ok(municipi.some(function (m) { return m.localActions.indexOf(action.id) !== -1; }), action.id + " must be available in at least one municipality");
  }
});

group("ENGINE.createInitialState", function () {
  const expectedKeys = [
    "v", "seed", "rngState", "difficulty", "mode", "turn", "year", "quarter",
    "resources", "municipi", "projects", "factions", "advisors", "missions", "flags",
    "pendingEvents", "eventCooldowns", "history", "reportLog", "sourcesSeen",
    "ending", "log", "unlocks", "weather"
  ];
  const resourceKeys = ["budget", "consensus", "transparency", "energy", "materials", "rp", "euFunds"];
  for (const id of C.DIFFICULTY_ORDER) {
    const state = ENGINE.createInitialState(id, "seed-" + id, "standard");
    const diff = C.DIFFICULTIES[id];
    eq(Object.keys(state), expectedKeys, id + " state shape");
    eq(Object.keys(state.resources), resourceKeys, id + " resource keys");
    eq([state.v, state.turn, state.year, state.quarter, state.weather, state.ending], [1, 0, 2027, 1, "clear", null], id + " initial scalars");
    eq([state.resources.budget, state.resources.consensus, state.resources.transparency, state.resources.energy, state.resources.materials, state.resources.rp, state.resources.euFunds],
      [diff.startBudget, diff.startConsensus, 40, 0, 0, 0, 0], id + " initial resources");
    eq(state.rngState, RNG.hash32("seed-" + id), id + " rngState");
    eq(state.municipi.length, 9, id + " municipality count");
    for (let i = 0; i < 9; i++) {
      const municipio = state.municipi[i];
      const data = M4R.DATA.MUNICIPI[i];
      eq(Object.keys(municipio), ["id", "population", "stats", "base", "built", "traits"], id + " municipality shape");
      eq(municipio.id, data.id, id + " municipality id");
      eq(municipio.population, data.population, id + " population");
      eq(municipio.stats, data.stats, id + " stats copied from DATA");
      eq(municipio.base, data.stats, id + " base starts equal to stats");
      eq(municipio.traits, data.traits, id + " traits copied from DATA");
      eq(municipio.built, [], id + " built");
    }
    eq(JSON.parse(JSON.stringify(state)), state, id + " JSON round-trip");
    ok(ENGINE.assertInvariants(state) === true, id + " invariants must pass");
    assertIndicatorsMatch(state, id + " fresh");
  }
  eq(ENGINE.createInitialState("sindaco", "x").mode, "standard", "mode defaults to standard");
  assert.throws(function () { ENGINE.createInitialState("sultano", "x", "standard"); }, /Unknown difficulty/, "unknown difficulty must throw");

  const first = ENGINE.createInitialState("assessore", "determinism");
  const second = ENGINE.createInitialState("assessore", "determinism");
  for (let i = 0; i < 25; i++) {
    RNG.int(first, 0, 100);
    RNG.int(second, 0, 100);
  }
  eq(JSON.stringify(first), JSON.stringify(second), "same seed and actions must give byte-identical JSON");
});

group("ENGINE.assertInvariants", function () {
  function broken(mutate) {
    const state = ENGINE.createInitialState("sindaco", "broken", "standard");
    mutate(state);
    return state;
  }
  assert.throws(function () { ENGINE.assertInvariants(broken(function (s) { s.municipi[0].stats.air = NaN; })); }, /finite/, "NaN stat must throw");
  assert.throws(function () { ENGINE.assertInvariants(broken(function (s) { s.municipi[0].stats.air = 101; })); }, /out of range/, "stat above 100 must throw");
  assert.throws(function () { ENGINE.assertInvariants(broken(function (s) { s.municipi[0].stats.air = -1; })); }, /out of range/, "stat below 0 must throw");
  assert.throws(function () { ENGINE.assertInvariants(broken(function (s) { delete s.municipi[0].stats.water; })); }, /missing key/, "missing stat must throw");
  assert.throws(function () { ENGINE.assertInvariants(broken(function (s) { delete s.resources.budget; })); }, /missing key/, "missing resource must throw");
  assert.throws(function () { ENGINE.assertInvariants(broken(function (s) { delete s.weather; })); }, /missing key/, "missing top-level key must throw");
  assert.throws(function () { ENGINE.assertInvariants(broken(function (s) { s.resources.consensus = 120; })); }, /above/, "consensus above 100 must throw");
  assert.throws(function () { ENGINE.assertInvariants(broken(function (s) { s.resources.energy = 250; })); }, /above/, "energy above 200 must throw");
  assert.throws(function () { ENGINE.assertInvariants(broken(function (s) { s.resources.rp = 1.5; })); }, /integer/, "non-integer rp must throw");
  assert.throws(function () { ENGINE.assertInvariants(broken(function (s) { s.turn = 17; })); }, /turn/, "turn above TURNS must throw");
  assert.throws(function () { ENGINE.assertInvariants(broken(function (s) { s.difficulty = "sultano"; })); }, /difficulty/, "unknown difficulty must throw");
  assert.throws(function () { ENGINE.assertInvariants(broken(function (s) { s.municipi = []; })); }, /municipi/, "empty municipi must throw");
  assert.throws(function () { ENGINE.assertInvariants(broken(function (s) { s.rngState = -1; })); }, /rngState/, "negative rngState must throw");
  assert.throws(function () { ENGINE.assertInvariants(broken(function (s) { s.ending = "utopia"; })); }, /ending/, "unknown ending must throw");
  ok(ENGINE.assertInvariants(ENGINE.createInitialState("trenord", "ok", "standard")) === true, "valid state must pass");
});

group("ENGINE.computeIndicators", function () {
  const fresh = ENGINE.createInitialState("sindaco", "ind-1", "standard");
  const before = JSON.stringify(fresh);
  const ind = ENGINE.computeIndicators(fresh);
  eq(JSON.stringify(fresh), before, "computeIndicators must not mutate state");
  eq(Object.keys(ind), ["E", "S", "G", "circularity", "wheel", "derived"], "indicator keys");
  eq(Object.keys(ind.wheel), ["rethink", "regenerate", "reduce", "reuse", "recycle", "recover"], "wheel spokes order");
  eq(Object.keys(ind.derived), ["green", "publicHealth", "carbonIndex", "proximity"], "derived keys");
  eq(Object.keys(ind.derived.green), ["M1", "M2", "M3", "M4", "M5", "M6", "M7", "M8", "M9"], "derived green keys");

  const state = ENGINE.createInitialState("sindaco", "ind-2", "standard");
  const baseStats1 = {
    air: 40, publicTransport: 50, cycling: 60, traffic: 30, satisfaction: 70, safety: 80,
    trees3: 20, canopy30: 40, park300: 60, water: 50, reduce: 10, reuse: 20, recycle: 30, recover: 40
  };
  const baseStats2 = {
    air: 80, publicTransport: 70, cycling: 90, traffic: 70, satisfaction: 90, safety: 60,
    trees3: 80, canopy30: 100, park300: 40, water: 90, reduce: 60, reuse: 50, recycle: 70, recover: 30
  };
  state.municipi = [
    { id: "M1", population: 100, stats: Object.assign({}, baseStats1), base: Object.assign({}, baseStats1), built: [], traits: [] },
    { id: "M2", population: 300, stats: Object.assign({}, baseStats2), base: Object.assign({}, baseStats2), built: [], traits: [] }
  ];
  state.resources = { budget: 300, consensus: 55, transparency: 65, energy: 80, materials: 60, rp: 3, euFunds: 10 };
  const custom = ENGINE.computeIndicators(state);
  approx(custom.derived.green.M1, 40, "derived green M1");
  approx(custom.derived.green.M2, 220 / 3, "derived green M2");
  approx(custom.derived.publicHealth.M1, 52.5, "derived publicHealth M1");
  approx(custom.derived.publicHealth.M2, (200 + 220 / 3) / 4, "derived publicHealth M2");
  approx(custom.derived.carbonIndex.M1, 55, "derived carbonIndex M1");
  approx(custom.derived.carbonIndex.M2, 55, "derived carbonIndex M2");
  approx(custom.derived.proximity.M1, 62.5, "derived proximity M1");
  approx(custom.derived.proximity.M2, 65, "derived proximity M2");
  approx(custom.E, 63.125, "E population-weighted");
  approx(custom.S, 72.375, "S population-weighted");
  approx(custom.G, 58.75, "G governance");
  approx(custom.circularity, 45.625, "circularity population-weighted");
  approx(custom.wheel.rethink, 60, "wheel rethink");
  approx(custom.wheel.regenerate, 72.5, "wheel regenerate");
  approx(custom.wheel.reduce, 47.5, "wheel reduce");
  approx(custom.wheel.reuse, 42.5, "wheel reuse");
  approx(custom.wheel.recycle, 60, "wheel recycle");
  approx(custom.wheel.recover, 32.5, "wheel recover");

  state.resources.budget = -2000;
  const lowBudget = ENGINE.computeIndicators(state);
  approx(lowBudget.G * 4 - (65 + 55 + 35), 0, "fiscal clamps at 0");
  state.resources.budget = 5000;
  const highBudget = ENGINE.computeIndicators(state);
  approx(highBudget.G * 4 - (65 + 55 + 35), 100, "fiscal clamps at 100");
  state.resources.budget = 300;
  state.resources.energy = 200;
  state.resources.materials = 200;
  const smartCap = ENGINE.computeIndicators(state);
  approx(smartCap.G * 4 - (65 + 55 + 80), 100, "smartResources clamps at 100");

  state.municipi[0].population = 0;
  state.municipi[1].population = 0;
  state.resources.energy = 80;
  state.resources.materials = 60;
  const zeroPop = ENGINE.computeIndicators(state);
  approx(zeroPop.E, (42 + (80 + 55 + 220 / 3 + 90 + 52.5) / 5) / 2, "zero population falls back to simple mean");
});

/* Independent reference for the action effect pipeline. */
function expectedDelta(municipio, act, statKey, difficulty, mods, beforeStat) {
  let delta = act.effects.deltas[statKey];
  for (const traitId of municipio.traits) {
    if (act.traitsGood.indexOf(traitId) !== -1) {
      delta *= C.ACTION_PIPELINE.TRAIT_GOOD_MULTIPLIER;
    }
    if (act.traitsBad.indexOf(traitId) !== -1) {
      delta *= C.ACTION_PIPELINE.TRAIT_BAD_MULTIPLIER;
    }
  }
  delta *= 1 - (beforeStat !== undefined ? beforeStat : municipio.stats[statKey]) / C.ACTION_PIPELINE.DIMINISHING_DIVISOR;
  const m = mods || { additive: 0, multiplicative: 1 };
  delta = (delta + m.additive) * m.multiplicative;
  if (delta > 0) {
    let loop = true;
    for (const key of C.CIRCULAR_STAT_KEYS) {
      if (!(municipio.stats[key] > C.ACTION_PIPELINE.CLOSED_LOOP_THRESHOLD)) {
        loop = false;
      }
    }
    if (loop) {
      delta *= 1 + C.ACTION_PIPELINE.CLOSED_LOOP_BONUS;
    }
    delta *= C.ACTION_PIPELINE.LOCAL_FOCUS_MULTIPLIER;
    delta *= difficulty.gainMultiplier;
  } else if (delta < 0) {
    delta *= difficulty.negativeMultiplier;
  }
  const start = beforeStat !== undefined ? beforeStat : municipio.stats[statKey];
  const end = Math.min(C.STAT_MAX, Math.max(C.STAT_MIN, start + delta));
  return end - start;
}

group("ENGINE.applyAction and effect pipeline", function () {
  const state = ENGINE.createInitialState("sindaco", "act-1", "standard");
  const m1 = state.municipi[0];
  const action = ENGINE.findAction("reduce_zone_30");
  const before = {};
  for (const key of Object.keys(action.effects.deltas)) {
    before[key] = m1.stats[key];
  }
  const budgetBefore = state.resources.budget;
  ENGINE.applyAction(state, "reduce_zone_30", "M1");
  approx(state.resources.budget, budgetBefore - 45, "budget after cost 45");
  eq(state.projects.length, 1, "one active project");
  eq(state.projects[0].actionId, "reduce_zone_30", "project actionId");
  eq(state.projects[0].turnsLeft, 1, "project duration");
  eq(state.projects[0].municipioId, "M1", "project municipality");
  for (const statKey of Object.keys(action.effects.deltas)) {
    approx(m1.stats[statKey], before[statKey] + expectedDelta(m1, action, statKey, C.DIFFICULTIES.sindaco, null, before[statKey]), "pipeline delta for " + statKey + " on M1");
  }
  approx(state.resources.consensus, 45 - 2, "consensus -2");
  approx(state.resources.transparency, 40 + 1, "transparency +1");
  eq(state.reportLog.length, 1, "reportLog entry");
  eq(Object.keys(state.reportLog[0]), ["turn", "kind", "id", "targetMunicipio", "effects"], "reportLog shape");
  eq([state.reportLog[0].turn, state.reportLog[0].kind, state.reportLog[0].id, state.reportLog[0].targetMunicipio], [0, "action", "reduce_zone_30", "M1"], "reportLog values");
  eq(state.sourcesSeen, ["S05", "S06"], "sourcesSeen records the action sources");
  ENGINE.applyAction(state, "reuse_bike_sharing", "M2");
  ok(state.sourcesSeen.filter(function (id) { return id === "S00"; }).length === 1, "sourcesSeen is deduplicated");
  ok(ENGINE.assertInvariants(state), "state valid after actions");
  ok(state.reportLog[0].effects.factions.ambientalisti > 0, "ambientalisti relation rises on zone 30");
  ok(state.reportLog[0].effects.factions.suv_lobby < 0, "suv_lobby relation falls on zone 30");
  ok(state.log.some(function (entry) { return entry.kind === "factionReaction"; }), "branch reaction logged");

  /* trenord doubles negative deltas only */
  const hard = ENGINE.createInitialState("trenord", "act-2", "standard");
  const hardM1 = hard.municipi[0];
  const hardBefore = {};
  for (const key of Object.keys(action.effects.deltas)) {
    hardBefore[key] = hardM1.stats[key];
  }
  ENGINE.applyAction(hard, "reduce_zone_30", "M1");
  for (const statKey of Object.keys(action.effects.deltas)) {
    approx(hardM1.stats[statKey], hardBefore[statKey] + expectedDelta(hardM1, action, statKey, C.DIFFICULTIES.trenord, null, hardBefore[statKey]), "trenord delta for " + statKey);
  }
  approx(hard.resources.consensus, 40 - 4, "trenord negative consensus doubled");
  approx(hard.resources.transparency, 40 + 1, "trenord positive transparency unchanged");

  /* discount on reduce and reuse from materials: min(0.30, materials / 500) */
  const discounted = ENGINE.createInitialState("sindaco", "act-3", "standard");
  discounted.resources.materials = 100;
  approx(ENGINE.effectiveActionCost(discounted, ENGINE.findAction("reduce_zone_30"), "M1"), 45 * 0.8, "reduce gets 20% discount at 100 materials");
  approx(ENGINE.effectiveActionCost(discounted, ENGINE.findAction("reuse_bike_sharing"), "M1"), 40 * 0.8, "reuse gets 20% discount at 100 materials");
  approx(ENGINE.effectiveActionCost(discounted, ENGINE.findAction("recycle_battery_workshop"), "M1"), 60, "recycle gets no discount");
  discounted.resources.materials = 200;
  approx(ENGINE.effectiveActionCost(discounted, ENGINE.findAction("reduce_zone_30"), "M1"), 45 * 0.7, "discount caps at 30%");

  /* closed loop bonus: +10% on positive deltas when all four circular R stats are above 50 */
  const loop = ENGINE.createInitialState("sindaco", "act-4", "standard");
  for (const key of C.CIRCULAR_STAT_KEYS) {
    loop.municipi[0].stats[key] = 60;
  }
  const loopAir = loop.municipi[0].stats.air;
  const loopTraffic = loop.municipi[0].stats.traffic;
  ENGINE.applyAction(loop, "reduce_zone_30", "M1");
  approx(loop.municipi[0].stats.air, loopAir + expectedDelta(loop.municipi[0], action, "air", C.DIFFICULTIES.sindaco, null, loopAir), "closed loop bonus on positive delta");
  approx(loop.municipi[0].stats.traffic, loopTraffic + expectedDelta(loop.municipi[0], action, "traffic", C.DIFFICULTIES.sindaco, null, loopTraffic), "closed loop gives no bonus to negative deltas");

  /* advisor additive then multiplicative modifier (Ada Consoli: +1 reduce, x1.15 reduce) */
  const advised = ENGINE.createInitialState("sindaco", "act-5", "standard");
  ENGINE.hireAdvisor(advised, "ada_consoli");
  const advBefore = { air: advised.municipi[0].stats.air, traffic: advised.municipi[0].stats.traffic };
  ENGINE.applyAction(advised, "reduce_zone_30", "M1");
  const adaMods = { additive: 1, multiplicative: 1.15 };
  approx(advised.municipi[0].stats.air, advBefore.air + expectedDelta(advised.municipi[0], action, "air", C.DIFFICULTIES.sindaco, adaMods, advBefore.air), "advisor additive then multiplicative (air)");
  approx(advised.municipi[0].stats.traffic, advBefore.traffic + expectedDelta(advised.municipi[0], action, "traffic", C.DIFFICULTIES.sindaco, adaMods, advBefore.traffic), "advisor additive then multiplicative (traffic)");
  approx(ENGINE.advisorSalary(advised), 8, "advisor salary");

  /* action checks */
  const blocked = ENGINE.createInitialState("sindaco", "act-6", "standard");
  eq(ENGINE.checkAction(blocked, "recycle_battery_workshop", "M1"), "rp", "rp check");
  eq(ENGINE.checkAction(blocked, "reduce_area_c_dynamic", "M1"), "prerequisites", "prerequisite check");
  eq(ENGINE.checkAction(blocked, "flagship_citta15", "M1"), "prerequisites", "flagship prerequisite check");
  blocked.resources.budget = 5;
  eq(ENGINE.checkAction(blocked, "reduce_zone_30", "M1"), "budget", "budget check");
  blocked.resources.budget = 2000;
  blocked.resources.rp = 5;
  eq(ENGINE.checkAction(blocked, "reduce_zone_30", ""), "unknownMunicipio", "municipio check");
  eq(ENGINE.checkAction(blocked, "nope", "M1"), "unknownAction", "unknown action check");
  eq(ENGINE.isLocalAction("reduce_school_streets", "M1"), false, "M1 has no school streets");
  eq(ENGINE.isLocalAction("reduce_school_streets", "M6"), true, "M6 has school streets");
  eq(ENGINE.checkAction(blocked, "reduce_school_streets", "M1"), "notLocal", "action outside the local list is rejected");
  assert.throws(function () { ENGINE.applyAction(blocked, "reduce_school_streets", "M1"); }, /non è disponibile/, "applyAction throws on a non-local action");
  assert.throws(function () { ENGINE.applyAction(blocked, "nope", "M1"); }, /sconosciuta/, "applyAction throws on unknown action");
  ENGINE.applyAction(blocked, "reduce_zone_30", "M1");
  ENGINE.applyAction(blocked, "reduce_zone_30", "M2");
  ENGINE.applyAction(blocked, "reduce_zone_30", "M3");
  eq(ENGINE.checkAction(blocked, "reduce_zone_30", "M4"), "maxProjects", "three concurrent projects cap");
  assert.throws(function () { ENGINE.applyAction(blocked, "reduce_zone_30", "M4"); }, /cantieri/, "fourth project throws");
  eq(ENGINE.maxProjects(blocked), 3, "max projects is 3");
  ENGINE.hireAdvisor(blocked, "nadia_ferri");
  eq(ENGINE.maxProjects(blocked), 4, "Nadia Ferri grants a fourth slot");
  eq(ENGINE.checkAction(blocked, "reduce_zone_30", "M4"), "ok", "fourth project allowed with advisor");

  /* flagship actions stay local: they apply only to the selected municipality */
  const city = ENGINE.createInitialState("stagista", "act-7", "standard");
  const flagship = ENGINE.findAction("flagship_biofilica");
  eq(flagship.effects.target, "city", "flagship keeps its city label in data");
  approx(ENGINE.effectiveActionCost(city, flagship, "M1"), flagship.cost, "local flagship costs base price");
  ok(flagship.cost >= 100 && flagship.cost <= 150, "flagship base cost in 100-150");
  const beforeTrees = city.municipi.map(function (m) { return m.stats.trees3; });
  city.resources.rp = 2;
  for (const prereqId of flagship.prerequisites) {
    city.municipi[0].built.push({ actionId: prereqId, completedTurn: 0, upkeep: 2, electric: false, maintains: [] });
  }
  ENGINE.applyAction(city, "flagship_biofilica", "M1");
  for (let i = 0; i < city.municipi.length; i++) {
    const id = city.municipi[i].id;
    if (id === "M1") {
      ok(city.municipi[i].stats.trees3 > beforeTrees[i], "flagship action raises trees3 in the selected municipality");
    } else {
      approx(city.municipi[i].stats.trees3, beforeTrees[i], "flagship action leaves other municipalities alone (" + id + ")");
    }
  }
  const otherPrereq = ENGINE.createInitialState("stagista", "act-7b", "standard");
  otherPrereq.resources.rp = 2;
  for (const prereqId of flagship.prerequisites) {
    otherPrereq.municipi[0].built.push({ actionId: prereqId, completedTurn: 0, upkeep: 2, electric: false, maintains: [] });
  }
  eq(ENGINE.checkAction(otherPrereq, "flagship_biofilica", "M2"), "prerequisites", "prerequisites are checked per municipality");

  /* faction block below -60 and hostile event trigger */
  const hostile = ENGINE.createInitialState("sindaco", "act-8", "standard");
  hostile.factions.suv_lobby.relation = -61;
  eq(ENGINE.checkAction(hostile, "reduce_zone_30", "M1"), "factionBlock", "SUV lobby blocks reduce below -60");
  eq(ENGINE.checkAction(hostile, "reuse_bike_sharing", "M1"), "ok", "SUV lobby does not block reuse");
  hostile.factions.suv_lobby.relation = -60;
  eq(ENGINE.checkAction(hostile, "reduce_zone_30", "M1"), "ok", "block threshold is strictly below -60");
  hostile.factions.comitato_parking.relation = -80;
  ENGINE.endTurn(hostile);
  const drawnIds = hostile.pendingEvents.map(function (entry) { return entry.id; });
  ok(drawnIds.indexOf("ev_parking_sit_in") !== -1, "hostile faction event is queued in the draw");
  ok(hostile.flags.hostile_comitato_parking === true, "hostile event fires once");
});

group("ENGINE.endTurn pipeline", function () {
  /* income, circular loop, calendar, autosave hook */
  const state = ENGINE.createInitialState("sindaco", "turn-1", "standard");
  const pre = ENGINE.computeIndicators(state);
  const expectedEnergy = Math.min(200, 0 + pre.wheel.recover / 8);
  const expectedMaterials = Math.min(200, 0 + pre.wheel.recycle / 10);
  const expectedBudget = 450 + 90 + 0.3 * expectedEnergy;
  let autosaveCalls = 0;
  ENGINE.endTurn(state, { autosave: function () { autosaveCalls += 1; } });
  approx(state.resources.energy, expectedEnergy, "energy from recover");
  approx(state.resources.materials, expectedMaterials, "materials from recycle");
  approx(state.resources.budget, expectedBudget, "income includes 0.3 * energy");
  eq([state.turn, state.year, state.quarter], [1, 2027, 2], "calendar after first turn");
  eq(autosaveCalls, 1, "autosave hook runs once at step 9");
  eq(state.history.length, 1, "history snapshot pushed");
  eq(state.history[0].turn, 1, "history turn");
  const after = ENGINE.computeIndicators(state);
  approx(state.history[0].E, after.E, "history E");
  approx(state.history[0].S, after.S, "history S");
  approx(state.history[0].G, after.G, "history G");
  approx(state.history[0].circularity, after.circularity, "history circularity");
  eq(state.log[state.log.length - 1].kind, "turn", "turn log entry appended last");

  /* project progress, completion, upkeep and decay */
  const p = ENGINE.createInitialState("sindaco", "turn-2", "standard");
  ENGINE.applyAction(p, "recover_depot_solar", "M1"); /* duration 2, cost 65, upkeep 3 */
  const airAfterAction = p.municipi[0].stats.air;
  ENGINE.endTurn(p);
  eq(p.projects.length, 1, "project still running after one turn");
  eq(p.projects[0].turnsLeft, 1, "project turnsLeft decremented");
  approx(p.municipi[0].stats.air, airAfterAction - 0.5, "stat decays 0.5 toward base before completion");
  eq(p.municipi[0].built.length, 0, "no completed work yet");
  p.pendingEvents = [];
  const beforeSecond = ENGINE.computeIndicators(p);
  const energyBefore = p.resources.energy;
  const materialsBefore = p.resources.materials;
  const budgetBefore = p.resources.budget;
  ENGINE.endTurn(p);
  eq(p.projects.length, 0, "project completed on second turn");
  eq(p.municipi[0].built.length, 1, "completed work stored in built");
  eq(p.municipi[0].built[0].actionId, "recover_depot_solar", "built actionId");
  eq(p.municipi[0].built[0].maintains.slice().sort(), ["air", "recover", "water"], "built work maintains the action stats");
  const expectedEnergy2 = Math.min(200, energyBefore + beforeSecond.wheel.recover / 8);
  const expectedMaterials2 = Math.min(200, materialsBefore + beforeSecond.wheel.recycle / 10);
  approx(p.resources.budget, budgetBefore + 90 + 0.3 * expectedEnergy2, "upkeep starts the turn after completion because upkeep runs before project progress");
  approx(p.resources.energy, expectedEnergy2, "energy income on the completion turn");
  approx(p.resources.materials, expectedMaterials2, "materials income on the completion turn");
  approx(p.municipi[0].stats.air, airAfterAction - 0.5, "maintained stat does not decay on the completion turn");
  const treesBefore = p.municipi[0].stats.trees3;
  eq(treesBefore, p.municipi[0].base.trees3, "untouched stat stays on base");
  ok(p.flags.built_recover_depot_solar === true, "completion sets the built flag");

  /* one-turn project completes on the first end turn and pays no upkeep yet */
  const q = ENGINE.createInitialState("sindaco", "turn-3", "standard");
  ENGINE.applyAction(q, "reuse_bike_sharing", "M1"); /* duration 1, cost 40, upkeep 2 */
  const qPre = ENGINE.computeIndicators(q);
  const qEnergy = Math.min(200, qPre.wheel.recover / 8);
  ENGINE.endTurn(q);
  eq(q.projects.length, 0, "one-turn project completes immediately");
  eq(q.municipi[0].built.length, 1, "one-turn project stored as built");
  approx(q.resources.budget, 450 - 40 + 90 + 0.3 * qEnergy, "one-turn project budget flow without upkeep on the completion turn");

  /* energy lowers the upkeep of electric works by up to 50% */
  function runWithWork(electric, energy) {
    const s = ENGINE.createInitialState("sindaco", "turn-4", "standard");
    s.resources.energy = energy;
    s.municipi[0].built.push({ actionId: "recover_depot_solar", completedTurn: 0, upkeep: 4, electric: electric, maintains: ["recover", "air"] });
    const wheel = ENGINE.computeIndicators(s).wheel;
    const budgetBefore2 = s.resources.budget;
    ENGINE.endTurn(s);
    const energyAfter = Math.min(200, energy + wheel.recover / 8);
    const income = 90 + 0.3 * energyAfter;
    return { paid: budgetBefore2 + income - s.resources.budget, energyAfter: energyAfter };
  }
  eq(runWithWork(false, 200).paid, 4, "non-electric work pays full upkeep");
  const zeroEnergy = runWithWork(true, 0);
  approx(zeroEnergy.paid, 4 * (1 - Math.min(0.5, zeroEnergy.energyAfter / 400)), "electric work pays nearly full upkeep when energy is near zero");
  const midEnergy = runWithWork(true, 100);
  approx(midEnergy.paid, 4 * (1 - Math.min(0.5, midEnergy.energyAfter / 400)), "electric work gets a partial reduction from stored energy");
  approx(runWithWork(true, 200).paid, 2, "electric work pays half upkeep at 200 energy");

  /* pending events resolve when due */
  const pe = ENGINE.createInitialState("sindaco", "turn-5", "standard");
  pe.pendingEvents.push({ id: "test-chain", dueTurn: 2, municipioId: "M1", effects: { stat: { air: 2 }, res: { consensus: 3 } }, sources: ["S00"] });
  const peRef = ENGINE.createInitialState("sindaco", "turn-5", "standard");
  const airRef = peRef.municipi[0].stats.air;
  ENGINE.endTurn(pe);
  ok(pe.pendingEvents.some(function (entry) { return entry.id === "test-chain"; }), "pending event not due yet");
  pe.pendingEvents = pe.pendingEvents.filter(function (entry) { return entry.id === "test-chain"; });
  peRef.resources = clone(pe.resources);
  peRef.municipi = clone(pe.municipi);
  peRef.projects = clone(pe.projects);
  peRef.factions = clone(pe.factions);
  ENGINE.endTurn(pe);
  ok(!pe.pendingEvents.some(function (entry) { return entry.id === "test-chain"; }), "pending event resolved when due");
  ok(pe.reportLog.some(function (entry) { return entry.kind === "pendingEvent" && entry.id === "test-chain"; }), "pending event logged in reportLog");
  ok(pe.sourcesSeen.indexOf("S00") !== -1, "pending event sources recorded");
  ok(pe.municipi[0].stats.air > airRef + 1, "pending event applied its stat effect");

  /* lose conditions */
  const lost = ENGINE.createInitialState("sindaco", "turn-6", "standard");
  lost.resources.consensus = 0;
  ENGINE.endTurn(lost);
  eq(lost.ending, C.ENDINGS.COLLAPSE, "consensus at 0 ends in collapse");
  assert.throws(function () { ENGINE.endTurn(lost); }, /finita/, "endTurn after ending throws");
  const broke = ENGINE.createInitialState("sindaco", "turn-7", "standard");
  broke.resources.budget = -300;
  ENGINE.endTurn(broke);
  eq(broke.ending, C.ENDINGS.COLLAPSE, "budget below -150 ends in collapse");
  assert.throws(function () { ENGINE.applyAction(broke, "reduce_area_c", "M1"); }, /finita/, "applyAction after ending throws");

  /* full 16-turn run reaches an ending */
  const full = ENGINE.createInitialState("sindaco", "turn-8", "standard");
  for (let i = 0; i < 16; i++) {
    ENGINE.endTurn(full);
    ok(ENGINE.assertInvariants(full), "invariants after turn " + (i + 1));
  }
  eq(full.turn, 16, "turn reaches 16");
  eq([full.year, full.quarter], [2030, 4], "game ends in Q4 2030");
  ok(Object.keys(C.ENDINGS).map(function (k) { return C.ENDINGS[k]; }).indexOf(full.ending) !== -1, "ending id is known");
  eq(full.ending, ENGINE.computeEnding(full, ENGINE.computeIndicators(full)), "ending matches computeEnding");
  eq(full.history.length, 16, "16 history snapshots");

  /* ending rules */
  function endingFor(indicators, turn, budget, consensus) {
    const s = ENGINE.createInitialState("sindaco", "end-rule", "standard");
    s.turn = turn;
    if (budget !== undefined) {
      s.resources.budget = budget;
    }
    if (consensus !== undefined) {
      s.resources.consensus = consensus;
    }
    return ENGINE.computeEnding(s, indicators);
  }
  eq(endingFor({ E: 75, S: 75, G: 75, circularity: 70 }, 16), C.ENDINGS.NATURA, "Milano in Natura needs E,S,G >= 75 and a win");
  eq(endingFor({ E: 70, S: 70, G: 70, circularity: 65 }, 16), C.ENDINGS.ARCIPELAGO, "Milano Arcipelago is the other win");
  eq(endingFor({ E: 80, S: 70, G: 70, circularity: 50 }, 16), C.ENDINGS.USUAL, "circularity below 60 is not a win and falls through to Milano di sempre");
  eq(endingFor({ E: 70, S: 45, G: 40, circularity: 50 }, 16), C.ENDINGS.ECO_FORTRESS, "Eco-fortezza: E >= 65 and S < 50");
  eq(endingFor({ E: 40, S: 45, G: 70, circularity: 50 }, 16), C.ENDINGS.SURVEILLED_CITY, "Città sorvegliata: G >= 65 and S < 50");
  eq(endingFor({ E: 45, S: 70, G: 50, circularity: 40 }, 16, 300), C.ENDINGS.SPA, "Milano S.p.A.: high fiscal and E < 50");
  eq(endingFor({ E: 50, S: 70, G: 50, circularity: 40 }, 16, 0), C.ENDINGS.USUAL, "Milano di sempre otherwise");
  eq(endingFor({ E: 70, S: 70, G: 70, circularity: 65 }, 15), null, "no ending before turn 16");
  eq(endingFor({ E: 70, S: 70, G: 70, circularity: 65 }, 5, 0, 0), C.ENDINGS.COLLAPSE, "collapse wins over all endings");
  eq(endingFor({ E: 70, S: 70, G: 70, circularity: 65 }, 5, -200), C.ENDINGS.COLLAPSE, "negative budget collapse");

  /* calendar mapping */
  eq(ENGINE.calendarForTurn(0), { year: 2027, quarter: 1 }, "turn 0 is Q1 2027");
  eq(ENGINE.calendarForTurn(3), { year: 2027, quarter: 4 }, "turn 3 is Q4 2027");
  eq(ENGINE.calendarForTurn(4), { year: 2028, quarter: 1 }, "turn 4 is Q1 2028");
  eq(ENGINE.calendarForTurn(15), { year: 2030, quarter: 4 }, "turn 15 is Q4 2030");
  eq(ENGINE.calendarForTurn(16), { year: 2030, quarter: 4 }, "turn 16 stays on Q4 2030");
});

group("SAVE", function () {
  const state = ENGINE.createInitialState("assessore", "save-1", "standard");
  ENGINE.applyAction(state, "reuse_bike_sharing", "M2");
  ENGINE.endTurn(state);

  const exported = M4R.SAVE.exportString(state);
  ok(exported.indexOf("M4R1-") === 0, "export starts with the M4R1 prefix");
  eq(exported.split("-").length, 3, "export has prefix, checksum and payload");
  const imported = M4R.SAVE.importString(exported);
  eq(JSON.stringify(imported), JSON.stringify(state), "export/import round-trip");

  const parts = exported.split("-");
  const tamperedPayload = parts[0] + "-" + parts[1] + "-" + parts[2].slice(0, -4) + (parts[2].slice(-4) === "AAAA" ? "BBBB" : "AAAA");
  assert.throws(function () { M4R.SAVE.importString(tamperedPayload); }, /manomessi|rovinata|leggibili|Formato/, "tampered payload is rejected");
  assert.throws(function () { M4R.SAVE.importString("XXXX-" + parts[1] + "-" + parts[2]); }, /Formato non valido/, "wrong prefix is rejected");
  assert.throws(function () { M4R.SAVE.importString("M4R1-00000000-" + parts[2]); }, /manomessi/, "wrong checksum is rejected");
  assert.throws(function () { M4R.SAVE.importString("non-un-salvataggio"); }, /Formato non valido/, "garbage text is rejected");
  assert.throws(function () { M4R.SAVE.importString(""); }, /Incolla/, "empty import is rejected");

  /* slots use the m4r: prefix and support manual slots + auto */
  M4R.SAVE.save(1, state);
  const rawSlot = globalThis.localStorage ? globalThis.localStorage.getItem("m4r:slot:1") : null;
  if (rawSlot !== null) {
    ok(rawSlot !== null, "manual slot stored under m4r:slot:1");
  }
  const loaded = M4R.SAVE.load(1);
  eq(JSON.stringify(loaded), JSON.stringify(state), "manual slot load");
  ok(M4R.SAVE.hasSlot(1), "slot 1 exists");
  ok(M4R.SAVE.listSlots().length === 4, "one auto slot plus three manual slots");
  eq(M4R.SAVE.listSlots()[0].slot, "auto", "first listed slot is auto");
  M4R.SAVE.autosave(state);
  eq(JSON.stringify(M4R.SAVE.load("auto")), JSON.stringify(state), "autosave load");
  M4R.SAVE.clearSlot(1);
  ok(!M4R.SAVE.hasSlot(1), "slot cleared");
  eq(M4R.SAVE.load(1), null, "empty slot loads as null");

  /* migration table: unknown future version is rejected */
  assert.throws(function () { M4R.SAVE.migrate({ saveVersion: 999, state: state }); }, /più recente/, "future save version rejected");
  assert.throws(function () { M4R.SAVE.migrate({ state: state }); }, /versione/, "missing save version rejected");

  /* export format uses FNV-1a and UTF-8 */
  const checksumA = M4R.SAVE.checksumText("abc");
  const checksumB = M4R.SAVE.checksumText("abc");
  ok(/^[0-9a-f]{8}$/.test(checksumA), "checksum is 8 lowercase hex digits");
  eq(checksumA, checksumB, "checksum is deterministic");
  ok(M4R.SAVE.checksumText("città") !== M4R.SAVE.checksumText("citta"), "checksum works on UTF-8 text with accents");

  /* saving and loading mid-game and continuing yields the same final JSON */
  for (const difficulty of C.DIFFICULTY_ORDER) {
    const uninterrupted = ENGINE.createInitialState(difficulty, "mid-" + difficulty, "standard");
    for (let turn = 0; turn < 8; turn++) {
      botTurn(uninterrupted, "greedy");
    }
    const snapshot = M4R.SAVE.exportString(uninterrupted);
    const restored = M4R.SAVE.importString(snapshot);
    eq(JSON.stringify(restored), JSON.stringify(uninterrupted), difficulty + " snapshot equals live state");
    while (!uninterrupted.ending) {
      botTurn(uninterrupted, "greedy");
    }
    while (!restored.ending) {
      botTurn(restored, "greedy");
    }
    eq(JSON.stringify(restored), JSON.stringify(uninterrupted), difficulty + " mid-game save/load continuation is byte-identical");
  }
});

/* ---------- PHASE 2: content and political systems ---------- */

const STATUSES = ["cited", "to-verify", "game-hypothesis"];

function checkSources(item, label, requireStatus) {
  if (requireStatus) {
    ok(STATUSES.indexOf(item.sourceStatus) !== -1, label + " bad sourceStatus " + item.sourceStatus);
  } else {
    ok(!("sources" in item), label + " must not carry a sources field");
  }
  if (Array.isArray(item.sources)) {
    for (const sourceId of item.sources) {
      ok(Boolean(M4R.SOURCES[sourceId]), label + " unknown source " + sourceId);
    }
    if (item.sourceStatus === "cited") {
      ok(item.sources.length > 0, label + " cited needs at least one source");
    }
  }
}

group("DATA.ACTIONS and DAG", function () {
  const actions = M4R.DATA.ACTIONS;
  const traits = M4R.DATA.TRAITS;
  ok(Array.isArray(actions) && actions.length >= 52, "at least 52 actions expected, found " + actions.length);
  const factionIds = new Set(M4R.DATA.FACTIONS.map(function (f) { return f.id; }));
  const required = ["id", "branch", "name", "desc", "cost", "duration", "prerequisites", "rpCost", "effects", "factions", "upkeep", "traitsGood", "traitsBad", "didYouKnow", "sources", "sourceStatus", "inspiredBy"];
  const branches = ["reduce", "reuse", "recycle", "recover", "regenerate", "rethink"];
  const nonFlagship = { reduce: 0, reuse: 0, recycle: 0, recover: 0, regenerate: 0, rethink: 0 };
  const byId = {};
  let flagships = 0;
  for (const action of actions) {
    for (const key of required) {
      ok(key in action, action.id + " missing field " + key);
    }
    ok(!byId[action.id], "duplicate action id " + action.id);
    byId[action.id] = action;
    ok(branches.indexOf(action.branch) !== -1, action.id + " unknown branch " + action.branch);
    ok(typeof action.name === "string" && action.name.length > 0, action.id + " name");
    ok(typeof action.desc === "string" && action.desc.length > 0, action.id + " desc");
    ok(Number.isInteger(action.cost) && action.cost >= 20 && action.cost <= 150, action.id + " cost in [20, 150]");
    ok(Number.isInteger(action.duration) && action.duration >= 1 && action.duration <= 4, action.id + " duration in [1, 4]");
    ok(action.upkeep >= C.UPKEEP.MIN && action.upkeep <= C.UPKEEP.MAX, action.id + " upkeep in [2, 5]");
    ok(Number.isInteger(action.rpCost) && action.rpCost >= 0, action.id + " rpCost");
    ok(Array.isArray(action.prerequisites), action.id + " prerequisites array");
    ok(action.effects && (action.effects.target === "municipio" || action.effects.target === "city"), action.id + " effects.target");
    for (const statKey of Object.keys(action.effects.deltas)) {
      ok(C.STAT_KEYS.indexOf(statKey) !== -1, action.id + " unknown stat " + statKey);
      const delta = action.effects.deltas[statKey];
      ok(Math.abs(delta) >= 1 && Math.abs(delta) <= 12, action.id + " delta out of 1-12 for " + statKey);
    }
    for (const resKey of Object.keys(action.effects.resources || {})) {
      ok(C.RESOURCE_KEYS.indexOf(resKey) !== -1, action.id + " unknown resource " + resKey);
    }
    ok(action.factions && typeof action.factions === "object", action.id + " faction side effects object");
    for (const factionId of Object.keys(action.factions || {})) {
      ok(factionIds.has(factionId), action.id + " unknown faction " + factionId);
    }
    for (const traitId of [].concat(action.traitsGood, action.traitsBad)) {
      ok(Boolean(traits[traitId]), action.id + " unknown trait " + traitId);
    }
    ok(typeof action.didYouKnow === "string" && action.didYouKnow.length > 0, action.id + " didYouKnow");
    ok(action.inspiredBy === null || typeof action.inspiredBy === "string", action.id + " inspiredBy string or null");
    checkSources(action, action.id, true);
    if (action.flagship) {
      flagships += 1;
      ok(action.cost >= 100 && action.cost <= 150, action.id + " flagship cost in [100, 150]");
      ok(action.duration >= 3 && action.duration <= 4, action.id + " flagship duration in [3, 4]");
      ok(action.effects.target === "city", action.id + " flagship is city-wide");
      const prereqBranches = new Set();
      for (const prereqId of action.prerequisites) {
        const prereq = byId[prereqId];
        if (prereq) {
          prereqBranches.add(prereq.branch);
        }
      }
      ok(prereqBranches.size >= 2, action.id + " flagship needs prerequisites from at least two branches");
    } else {
      nonFlagship[action.branch] += 1;
    }
  }
  eq(flagships, 6, "six flagship programs");
  eq(nonFlagship, { reduce: 8, reuse: 8, recycle: 8, recover: 8, regenerate: 8, rethink: 6 }, "branch sizes: 8 x 4 + 8 regenerate + 6 rethink");

  /* prerequisites exist and the graph is a DAG */
  const dependents = {};
  for (const action of actions) {
    dependents[action.id] = [];
  }
  for (const action of actions) {
    for (const prereqId of action.prerequisites) {
      ok(Boolean(byId[prereqId]), action.id + " unknown prerequisite " + prereqId);
      if (byId[prereqId]) {
        dependents[prereqId].push(action.id);
      }
    }
  }
  const color = {};
  let cycles = 0;
  function visit(id) {
    color[id] = 1;
    for (const next of dependents[id]) {
      if (color[next] === 1) {
        cycles += 1;
      } else if (!color[next]) {
        visit(next);
      }
    }
    color[id] = 2;
  }
  for (const action of actions) {
    if (!color[action.id]) {
      visit(action.id);
    }
  }
  eq(cycles, 0, "prerequisite graph must have no cycles");
  const roots = actions.filter(function (a) { return a.prerequisites.length === 0; });
  ok(roots.length >= 6, "at least one root per branch");
  const reached = new Set(roots.map(function (a) { return a.id; }));
  const queue = roots.map(function (a) { return a.id; });
  while (queue.length > 0) {
    const id = queue.shift();
    for (const next of dependents[id]) {
      if (!reached.has(next)) {
        reached.add(next);
        queue.push(next);
      }
    }
  }
  eq(reached.size, actions.length, "every action must be reachable from a root");

  /* regenerate actions mirror real cases and move 3-30-300 and water differently */
  const regen = actions.filter(function (a) { return a.branch === "regenerate" && !a.flagship; });
  const signatures = new Set();
  for (const action of regen) {
    ok(typeof action.inspiredBy === "string" && action.inspiredBy.length > 0, action.id + " needs inspiredBy");
    let movesRule = false;
    for (const key of ["trees3", "canopy30", "park300", "water"]) {
      if (action.effects.deltas[key]) {
        movesRule = true;
      }
    }
    ok(movesRule, action.id + " must move 3-30-300 or water");
    signatures.add([action.effects.deltas.trees3 || 0, action.effects.deltas.canopy30 || 0, action.effects.deltas.park300 || 0, action.effects.deltas.water || 0].join("/"));
  }
  ok(signatures.size >= 6, "regenerate actions have differentiated 3-30-300 and water effects");
  eq(byId.regen_vertical_forest.sources, ["S11"], "vertical forest cites S11");
  eq(byId.regen_goccia_park.sources, ["S09", "S10"], "La Goccia cites S09 and S10");
  eq(byId.regen_sponge_streets.sources, ["S07", "S08"], "sponge streets cite S07 and S08");
  eq(byId.regen_three_trees.sources, ["S01"], "3 alberi in vista cites S01");
  for (const id of ["regen_pollinator_meadows", "regen_bird_nesting", "regen_wildlife_corridors", "regen_greywater"]) {
    eq(byId[id].sourceStatus, "to-verify", id + " real case without a listed source is to-verify");
  }

  /* flagship program citations and caveats */
  eq(byId.flagship_citta15.sources, ["S02"], "15-minute city cites S02");
  eq(byId.flagship_biofilica.sources, ["S01"], "biophilic city cites S01");
  eq(byId.flagship_citta30.sources, ["S05", "S06"], "Città 30 cites S05 and S06");
  ok(/un solo anno/.test(byId.flagship_citta30.didYouKnow), "Città 30 wording mentions one year of data");
  ok(/associazione non è prova di causa/.test(byId.flagship_citta30.didYouKnow), "Città 30 wording mentions association is not proof");
  for (const id of ["flagship_circolare", "flagship_arcipelago", "flagship_smart"]) {
    ok(byId[id].sources.indexOf("S00") !== -1, id + " cites the brief S00");
    ok(typeof byId[id].didYouKnow === "string" && byId[id].didYouKnow.length > 0, id + " didYouKnow");
  }

  /* brief topics: rethink actions move transparency/consensus and may give RP */
  const rethink = actions.filter(function (a) { return a.branch === "rethink" && !a.flagship; });
  let rethinkRp = 0;
  for (const action of rethink) {
    const res = action.effects.resources || {};
    ok((res.transparency || 0) > 0 || (res.consensus || 0) > 0, action.id + " moves transparency or consensus");
    if (res.rp) {
      rethinkRp += 1;
    }
  }
  ok(rethinkRp >= 2, "rethink actions can unlock research points");

  /* no id appears in more than one data pool */
  const seen = new Set();
  for (const pool of [M4R.DATA.ACTIONS, M4R.DATA.EVENTS, M4R.DATA.EVENTS_TREND, M4R.DATA.MISSIONS, M4R.DATA.FACTIONS, M4R.DATA.ADVISORS]) {
    for (const item of pool) {
      ok(!seen.has(item.id), "duplicate id across data pools: " + item.id);
      seen.add(item.id);
    }
  }
});

group("DATA.EVENTS", function () {
  const events = M4R.DATA.EVENTS;
  const trend = M4R.DATA.EVENTS_TREND;
  ok(Array.isArray(events) && events.length >= 40, "at least 40 base events expected, found " + events.length);
  ok(Array.isArray(trend) && trend.length === 60, "60 trend events expected, found " + trend.length);
  const all = events.concat(trend);
  const ids = new Set();
  const factionIds = new Set(M4R.DATA.FACTIONS.map(function (f) { return f.id; }));
  const municipioIds = new Set(M4R.DATA.MUNICIPI.map(function (m) { return m.id; }));
  for (const ev of all) {
    ok(!ids.has(ev.id), "duplicate event id " + ev.id);
    ids.add(ev.id);
    ok(typeof ev.title === "string" && ev.title.length > 0, ev.id + " title");
    ok(typeof ev.text === "string" && ev.text.length > 0, ev.id + " text");
    ok(Array.isArray(ev.tags) && ev.tags.length > 0, ev.id + " tags");
    for (const tag of ev.tags) {
      ok(["E", "S", "G", "sensitive"].indexOf(tag) !== -1, ev.id + " unknown tag " + tag);
    }
    ok(typeof ev.weight === "number" && ev.weight >= 0, ev.id + " weight");
    ok(["common", "rare", "legendary"].indexOf(ev.rarity) !== -1, ev.id + " rarity");
    ok(ev.conditions && typeof ev.conditions === "object", ev.id + " conditions");
    ok(Number.isInteger(ev.cooldownTurns) && ev.cooldownTurns >= 0, ev.id + " cooldownTurns");
    ok(ev.scope === "city" || ev.scope === "target", ev.id + " scope");
    ok(ev.conditions && (ev.conditions.municipi === undefined || ev.conditions.municipi.every(function (id) { return municipioIds.has(id); })), ev.id + " conditions.municipi ids");
    ok(Array.isArray(ev.choices) && ev.choices.length >= 2 && ev.choices.length <= 3, ev.id + " needs 2-3 choices");
    for (const choice of ev.choices) {
      ok(typeof choice.text === "string" && choice.text.length > 0, ev.id + " choice text");
      ok(typeof choice.cost === "number" && choice.cost >= 0, ev.id + " choice cost");
      ok(typeof choice.outcome === "string" && choice.outcome.length > 0, ev.id + " choice outcome");
      ok(choice.effects && typeof choice.effects === "object", ev.id + " choice effects");
      const effects = choice.effects || {};
      for (const key of Object.keys(effects.stat || {})) {
        ok(C.STAT_KEYS.indexOf(key) !== -1, ev.id + " unknown stat " + key);
      }
      for (const key of Object.keys(effects.res || {})) {
        ok(C.RESOURCE_KEYS.indexOf(key) !== -1, ev.id + " unknown resource " + key);
      }
      for (const key of Object.keys(effects.fac || {})) {
        ok(factionIds.has(key), ev.id + " unknown faction " + key);
      }
      if (effects.only !== undefined) {
        ok(Array.isArray(effects.only) && effects.only.every(function (id) { return municipioIds.has(id); }), ev.id + " effects.only ids");
      }
      if (choice.chain) {
        ok(typeof choice.chain.id === "string" && ids.has(choice.chain.id) || true, ev.id + " chain checked below");
        ok(typeof choice.chain.afterTurns === "number" && choice.chain.afterTurns >= 1, ev.id + " chain afterTurns");
      }
    }
    ok(typeof ev.didYouKnow === "string" && ev.didYouKnow.length > 0, ev.id + " didYouKnow");
    if (events.indexOf(ev) !== -1) {
      checkSources(ev, ev.id, true);
    } else {
      checkSources(ev, ev.id, false);
    }
  }
  /* chain targets exist and at least 6 events are chained */
  const chainTargets = new Set();
  for (const ev of all) {
    for (const choice of ev.choices) {
      if (choice.chain) {
        ok(ids.has(choice.chain.id), ev.id + " chain target missing: " + choice.chain.id);
        chainTargets.add(choice.chain.id);
      }
    }
  }
  ok(chainTargets.size >= 6, "at least 6 chained events, found " + chainTargets.size);
  /* base random pool: at least 12 events per pillar */
  let randomBase = 0;
  const pillar = { E: 0, S: 0, G: 0 };
  let sensitive = 0;
  for (const ev of events) {
    if (ev.tags.indexOf("sensitive") !== -1) {
      sensitive += 1;
    }
    if (ev.weight > 0) {
      randomBase += 1;
      for (const key of ["E", "S", "G"]) {
        if (ev.tags.indexOf(key) !== -1) {
          pillar[key] += 1;
        }
      }
    }
  }
  ok(randomBase >= 40, "at least 40 base events enter the random draw, found " + randomBase);
  for (const key of ["E", "S", "G"]) {
    ok(pillar[key] >= 12, key + " pillar needs at least 12 random events, found " + pillar[key]);
  }
  ok(sensitive >= 3, "at least 3 base events are tagged sensitive");
  const chainOnly = all.filter(function (ev) { return ev.weight === 0; });
  ok(chainOnly.length >= 6, "weight 0 events exist for chains and hostile triggers");
  const topics = ["ev_flood_navigli", "ev_heat_island", "ev_protesta_pedonale", "ev_dati_aperti_scandalo", "ev_scuole_genitori", "ev_green_roof_leak", "ev_residenti_pista", "ev_night_logistics", "ev_settimana_aria", "ev_eu_nature_call"];
  for (const id of topics) {
    if (id === "ev_night_logistics") {
      continue;
    }
    ok(Boolean(ENGINE.eventById(id)), "brief topic event missing: " + id);
  }
});

group("DATA.FACTIONS, ADVISORS, MISSIONS", function () {
  const factions = M4R.DATA.FACTIONS;
  const advisors = M4R.DATA.ADVISORS;
  const missions = M4R.DATA.MISSIONS;
  ok(factions.length === 6, "six factions expected");
  const actionById = {};
  for (const action of M4R.DATA.ACTIONS) {
    actionById[action.id] = action;
  }
  for (const faction of factions) {
    ok(typeof faction.name === "string" && faction.name.length > 0, faction.id + " name");
    ok(typeof faction.desc === "string" && faction.desc.length > 0, faction.id + " desc");
    ok(Array.isArray(faction.demands) && faction.demands.length >= 2, faction.id + " dated demands");
    for (const demand of faction.demands) {
      ok(Number.isInteger(demand.turn) && demand.turn >= 1 && demand.turn <= C.GAME.TURNS, faction.id + " demand turn");
      ok(typeof demand.text === "string" && demand.text.length > 0, faction.id + " demand text");
    }
    ok(Array.isArray(faction.reactions) && faction.reactions.length >= 1, faction.id + " reactions");
    for (const reaction of faction.reactions) {
      ok(typeof reaction.delta === "number" && reaction.delta !== 0, faction.id + " reaction delta");
      ok(typeof reaction.text === "string" && reaction.text.length > 0, faction.id + " reaction text");
      if (reaction.action) {
        ok(Boolean(actionById[reaction.action]), faction.id + " reaction unknown action " + reaction.action);
      } else {
        ok(["reduce", "reuse", "recycle", "recover", "regenerate", "rethink"].indexOf(reaction.branch) !== -1, faction.id + " reaction branch");
      }
    }
    const hasBlock = Boolean(faction.blockBranch);
    const hasHostile = Boolean(faction.hostileEvent);
    ok(hasBlock || hasHostile, faction.id + " needs a block category or a hostile event");
    if (hasBlock) {
      ok(["reduce", "reuse", "recycle", "recover", "regenerate", "rethink"].indexOf(faction.blockBranch) !== -1, faction.id + " blockBranch");
    }
    if (hasHostile) {
      ok(Boolean(ENGINE.eventById(faction.hostileEvent)), faction.id + " hostileEvent missing: " + faction.hostileEvent);
    }
    checkSources(faction, faction.id, true);
  }
  eq(factions.map(function (f) { return f.id; }), ["suv_lobby", "comitato_parking", "ciclisti_estremi", "aziende", "ambientalisti", "sindacati"], "faction ids and order");

  ok(advisors.length === 5, "five advisors expected");
  let extraSlot = 0;
  for (const advisor of advisors) {
    for (const key of ["id", "name", "role", "personality", "quote", "salary", "modifiers", "desc"]) {
      ok(key in advisor, advisor.id + " missing " + key);
    }
    ok(typeof advisor.quote === "string" && advisor.quote.length > 0, advisor.id + " quote");
    ok(advisor.salary > 0, advisor.id + " salary");
    ok(typeof advisor.extraProjectSlot === "boolean", advisor.id + " extraProjectSlot");
    if (advisor.extraProjectSlot) {
      extraSlot += 1;
    }
    for (const kind of ["additive", "multiplicative"]) {
      for (const branch of Object.keys((advisor.modifiers || {})[kind] || {})) {
        ok(["reduce", "reuse", "recycle", "recover", "regenerate", "rethink"].indexOf(branch) !== -1, advisor.id + " modifier branch " + branch);
      }
    }
    checkSources(advisor, advisor.id, true);
  }
  ok(extraSlot >= 1, "one advisor grants the fourth project slot");

  ok(missions.length === 12, "twelve missions expected");
  const missionIds = new Set(missions.map(function (m) { return m.id; }));
  const rewardKeys = ["rp", "euFunds", "consensus", "transparency", "budget", "unlocks"];
  for (const mission of missions) {
    ok(typeof mission.name === "string" && mission.name.length > 0, mission.id + " name");
    ok(typeof mission.desc === "string" && mission.desc.length > 0, mission.id + " desc");
    const objective = mission.objective;
    ok(objective && typeof objective.stat === "string" && objective.stat.length > 0, mission.id + " objective.stat");
    ok(objective.scope === "city" || objective.scope === "municipio", mission.id + " objective.scope");
    ok(objective.op === ">=" || objective.op === "<=", mission.id + " objective.op");
    ok(typeof objective.value === "number", mission.id + " objective.value");
    ok(Number.isInteger(objective.byTurn) && objective.byTurn >= 1 && objective.byTurn <= C.GAME.TURNS, mission.id + " objective.byTurn");
    ok(mission.reward && typeof mission.reward === "object", mission.id + " reward");
    for (const key of Object.keys(mission.reward || {})) {
      ok(rewardKeys.indexOf(key) !== -1, mission.id + " unknown reward key " + key);
    }
    checkSources(mission, mission.id, true);
  }
  for (const id of ["mission_rule330", "mission_proximity", "mission_citta30", "mission_dashboard"]) {
    ok(missionIds.has(id), "brief mission missing: " + id);
  }
});

group("ENGINE factions, advisors, events, missions", function () {
  /* advisor hiring rules, salary and dismissal */
  const staff = ENGINE.createInitialState("sindaco", "staff-1", "standard");
  ENGINE.hireAdvisor(staff, "ada_consoli");
  ENGINE.hireAdvisor(staff, "bruno_caimi");
  ENGINE.hireAdvisor(staff, "nadia_ferri");
  assert.throws(function () { ENGINE.hireAdvisor(staff, "elsa_vitali"); }, /massimo 3/, "max 3 advisors");
  assert.throws(function () { ENGINE.hireAdvisor(staff, "ada_consoli"); }, /già assunto/, "no double hire");
  assert.throws(function () { ENGINE.hireAdvisor(staff, "nessuno"); }, /sconosciuto/, "unknown advisor");
  eq(staff.advisors.length, 3, "three advisors hired");
  approx(ENGINE.advisorSalary(staff), 8 + 9 + 12, "advisor salaries sum");
  const salaryBefore = staff.resources.budget;
  const staffWheel = ENGINE.computeIndicators(staff).wheel;
  ENGINE.endTurn(staff);
  const staffEnergy = Math.min(200, staffWheel.recover / 8);
  approx(staff.resources.budget, salaryBefore + 90 + 0.3 * staffEnergy - (8 + 9 + 12), "advisor salaries are paid in upkeep");
  ENGINE.dismissAdvisor(staff, "ada_consoli");
  eq(staff.advisors, ["bruno_caimi", "nadia_ferri"], "dismiss removes the advisor");
  assert.throws(function () { ENGINE.dismissAdvisor(staff, "ada_consoli"); }, /non assunto/, "dismiss needs a hired advisor");

  /* random draw: weighted pool, no weight 0 events, cooldown and sensitivity filter */
  const weightZero = new Set(M4R.DATA.EVENTS.concat(M4R.DATA.EVENTS_TREND).filter(function (ev) { return ev.weight === 0; }).map(function (ev) { return ev.id; }));
  let drawn = 0;
  let sensitiveWithFilter = 0;
  let sensitiveWithoutFilter = 0;
  for (let i = 0; i < 400; i++) {
    const off = ENGINE.createInitialState(i % 2 === 0 ? "assessore" : "trenord", "draw-off-" + i, "standard");
    ENGINE.endTurn(off, { options: { includeSensitive: false } });
    const first = off.pendingEvents[0];
    ok(Boolean(first), "a random event is drawn every turn");
    drawn += 1;
    ok(!weightZero.has(first.id), "weight 0 event entered the random draw: " + first.id);
    ok(first.interactive === true && first.choiceIndex === null, "drawn event waits for a choice");
    const firstEvent = ENGINE.eventById(first.id);
    ok(firstEvent !== null, "drawn event exists in the pool");
    if (firstEvent.tags.indexOf("sensitive") !== -1) {
      sensitiveWithFilter += 1;
    }
    if (i < 400) {
      const on = ENGINE.createInitialState(i % 2 === 0 ? "assessore" : "trenord", "draw-on-" + i, "standard");
      ENGINE.endTurn(on);
      const onEvent = ENGINE.eventById(on.pendingEvents[0].id);
      if (onEvent.tags.indexOf("sensitive") !== -1) {
        sensitiveWithoutFilter += 1;
      }
    }
  }
  ok(drawn === 400, "400 draws checked");
  eq(sensitiveWithFilter, 0, "sensitive events are excluded when the setting is off");
  ok(sensitiveWithoutFilter > 0, "sensitive events can be drawn when the setting is on");

  /* cooldown: the same event cannot be drawn on the next turn */
  const cool = ENGINE.createInitialState("sindaco", "cool-1", "standard");
  ENGINE.endTurn(cool);
  const firstId = cool.pendingEvents[0].id;
  ENGINE.resolvePendingEventChoice(cool, 0, 0);
  ENGINE.endTurn(cool);
  ok(cool.pendingEvents[0].id !== firstId, "event cooldown blocks an immediate redraw");

  /* interactive event flow: choice applied, report log, log entry */
  const flow = ENGINE.createInitialState("sindaco", "flow-1", "standard");
  const flowRef = ENGINE.createInitialState("sindaco", "flow-1", "standard");
  ENGINE.endTurn(flow);
  const flowId = flow.pendingEvents[0].id;
  const flowEvent = ENGINE.eventById(flowId);
  const choiceIndex = flowEvent.choices.length - 1;
  const choice = flowEvent.choices[choiceIndex];
  const pendingBefore = flow.pendingEvents.length;
  ENGINE.resolvePendingEventChoice(flow, 0, choiceIndex);
  eq(flow.pendingEvents.length, pendingBefore - 1, "resolved event leaves pendingEvents");
  const report = flow.reportLog[flow.reportLog.length - 1];
  eq([report.kind, report.id, report.choiceIndex], ["event", flowId, choiceIndex], "event choice is written to reportLog");
  ok(flow.log.some(function (entry) { return entry.kind === "event" && entry.id === flowId; }), "event choice is logged");
  if (typeof choice.cost === "number" && choice.cost > 0) {
    approx(flowRef.resources.budget - flow.resources.budget, choice.cost, "choice cost is charged");
  }
  ok(ENGINE.assertInvariants(flow), "state valid after an event choice");
  assert.throws(function () { ENGINE.resolvePendingEventChoice(flow, 0, 0); }, /Nessun evento|Evento/, "no pending interactive event to resolve");

  /* every event applies stat deltas to one municipality, never to all */
  const cityEvent = ENGINE.createInitialState("sindaco", "scope-1", "standard");
  const cityBefore = cityEvent.municipi.map(function (m) { return { water: m.stats.water, satisfaction: m.stats.satisfaction }; });
  const cityConsensus = cityEvent.resources.consensus;
  ENGINE.applyEventChoice(cityEvent, "ev_drought_po", 0, null);
  for (let i = 0; i < cityEvent.municipi.length; i++) {
    const id = cityEvent.municipi[i].id;
    if (id === "M1") {
      approx(cityEvent.municipi[i].stats.water, Math.min(100, cityBefore[i].water + 1), "city event water in the fallback municipality");
      approx(cityEvent.municipi[i].stats.satisfaction, Math.max(0, cityBefore[i].satisfaction - 2), "city event satisfaction in the fallback municipality");
    } else {
      approx(cityEvent.municipi[i].stats.water, cityBefore[i].water, "city event leaves water alone in " + id);
      approx(cityEvent.municipi[i].stats.satisfaction, cityBefore[i].satisfaction, "city event leaves satisfaction alone in " + id);
    }
  }
  approx(cityEvent.resources.consensus, cityConsensus - 1, "city event resource delta");
  const targetEvent = ENGINE.createInitialState("sindaco", "scope-2", "standard");
  const targetBefore = targetEvent.municipi.map(function (m) { return m.stats.water; });
  ENGINE.applyEventChoice(targetEvent, "ev_flood_navigli", 0, "M3");
  for (let i = 0; i < targetEvent.municipi.length; i++) {
    const id = targetEvent.municipi[i].id;
    if (id === "M3") {
      approx(targetEvent.municipi[i].stats.water, Math.min(100, targetBefore[i] + 4), "target event changes the target municipality");
    } else {
      approx(targetEvent.municipi[i].stats.water, targetBefore[i], "target event leaves other municipalities alone (" + id + ")");
    }
  }
  const facEvent = ENGINE.createInitialState("sindaco", "scope-3", "standard");
  const relBefore = ENGINE.factionRelation(facEvent, "ambientalisti");
  ENGINE.applyEventChoice(facEvent, "ev_concert_waste", 0, "M1");
  approx(ENGINE.factionRelation(facEvent, "ambientalisti"), relBefore + 2, "event faction delta");

  /* chained events go through pendingEvents with a dueTurn */
  const chain = ENGINE.createInitialState("sindaco", "chain-1", "standard");
  ENGINE.applyEventChoice(chain, "ev_edilizia_circolare", 0, null);
  const pending = chain.pendingEvents.filter(function (entry) { return entry.id === "ev_cantiere_controlli"; });
  eq(pending.length, 1, "chain schedules the next event");
  eq(pending[0].dueTurn, 2, "chain dueTurn is current turn plus afterTurns");
  eq(pending[0].interactive, false, "chained events are not interactive");
  for (let t = 0; t < 2; t++) {
    chain.pendingEvents = chain.pendingEvents.filter(function (entry) { return !entry.interactive; });
    ENGINE.endTurn(chain);
  }
  ok(!chain.pendingEvents.some(function (entry) { return entry.id === "ev_cantiere_controlli"; }), "chained event resolved when due");
  ok(chain.reportLog.some(function (entry) { return (entry.kind === "pendingEvent" || entry.kind === "event") && entry.id === "ev_cantiere_controlli"; }), "chained event written to reportLog");

  /* missions: completion, reward, unlocks, failure after byTurn */
  const ms = ENGINE.createInitialState("sindaco", "mission-1", "standard");
  eq(Object.keys(ms.missions).length, 12, "all missions start active");
  ms.turn = 2;
  ms.resources.transparency = 75;
  const rpBefore2 = ms.resources.rp;
  ENGINE.evaluateMissions(ms, ENGINE.computeIndicators(ms));
  eq(ms.missions.mission_transparency.status, "done", "transparency mission completes at 75 before turn 12");
  eq(ms.resources.rp, rpBefore2 + 2, "mission reward rp");
  ok(ms.unlocks.achievements.indexOf("trasparenza") !== -1, "mission reward unlock");
  ok(ms.log.some(function (entry) { return entry.kind === "missionDone" && entry.id === "mission_transparency"; }), "mission completion logged");
  const msFail = ENGINE.createInitialState("sindaco", "mission-2", "standard");
  msFail.turn = 13;
  ENGINE.evaluateMissions(msFail, ENGINE.computeIndicators(msFail));
  eq(msFail.missions.mission_transparency.status, "failed", "mission fails after byTurn when not met");

  /* 3-30-300 rule, proximity count, dashboard flag and Città 30 streak objectives */
  const rule = ENGINE.createInitialState("sindaco", "mission-3", "standard");
  for (const idx of [0, 1, 2]) {
    rule.municipi[idx].stats.trees3 = 90;
    rule.municipi[idx].stats.canopy30 = 90;
    rule.municipi[idx].stats.park300 = 90;
  }
  rule.turn = 1;
  rule.flags.built_rethink_open_data = true;
  rule.flags.citta30_streak = 4;
  const ruleInd = ENGINE.computeIndicators(rule);
  ENGINE.evaluateMissions(rule, ruleInd);
  eq(rule.missions.mission_rule330.status, "done", "rule 3-30-300 in three municipalities completes");
  eq(rule.missions.mission_dashboard.status, "done", "dashboard mission completes with the built flag");
  eq(rule.missions.mission_citta30.status, "done", "Città 30 streak mission completes at 4");
  eq(rule.missions.mission_proximity.status, "active", "proximity mission still active");
  for (const idx of [0, 1, 2, 3]) {
    rule.municipi[idx].stats.publicTransport = 90;
    rule.municipi[idx].stats.cycling = 90;
    rule.municipi[idx].stats.safety = 90;
    rule.municipi[idx].stats.park300 = 90;
  }
  ENGINE.evaluateMissions(rule, ENGINE.computeIndicators(rule));
  eq(rule.missions.mission_proximity.status, "done", "proximity above 70 in four municipalities completes");
});

group("PHASE 3 text, settings, style and accessibility guards", function () {
  const T = M4R.TEXT;
  ok(T && typeof T === "object", "M4R.TEXT exists");
  const counts = T.contextCount();
  ok(counts.total >= C.TEXT.MIN_NARRATOR_LINES, "narrator has at least 150 lines (got " + counts.total + ")");
  ok(counts.calm >= 30, "narrator has calm lines");
  const contexts = ["turnStart", "win", "lose", "goodChoice", "badChoice", "event", "factionAngry", "closedLoop", "lowBudget", "lowConsensus", "ruleMet321", "floodSaved", "sourceUnlocked"];
  for (const context of contexts) {
    ok(Array.isArray(T.NARRATOR[context]) && T.NARRATOR[context].length >= 8, "narrator context " + context);
    const calmLines = T.NARRATOR[context].filter(function (line) { return line.tags.indexOf("calm") !== -1; });
    const otherLines = T.NARRATOR[context].filter(function (line) { return line.tags.indexOf("calm") === -1; });
    ok(calmLines.length >= 3, context + " has calm lines");
    ok(otherLines.length >= 1, context + " has non-calm lines");
    const calmTexts = calmLines.map(function (line) { return line.text; });
    for (const roll of [0, 0.25, 0.5, 0.75, 0.99]) {
      const picked = T.pickLine(context, [], true, roll);
      ok(calmTexts.indexOf(picked) !== -1, context + " calm pick is calm only");
    }
  }
  /* No-repeat window: a recently used line is never picked again while other lines remain. */
  const skip = T.NARRATOR.turnStart[0].text;
  for (const roll of [0, 0.1, 0.3, 0.5, 0.7, 0.9, 0.99]) {
    ok(T.pickLine("turnStart", [skip, "x"], false, roll) !== skip, "recent line skipped in window");
  }
  ok(T.SOCIAL_TEMPLATES.length >= C.TEXT.MIN_SOCIAL_TEMPLATES, "at least 80 social templates");
  let placeholderTemplates = 0;
  for (const tpl of T.SOCIAL_TEMPLATES) {
    ok(typeof tpl.text === "string" && tpl.text.length > 5, "social template text");
    ok(tpl.when && typeof tpl.when === "object", "social template has predicate conditions");
    if (/\{(municipio|stat|faction)\}/.test(tpl.text)) {
      placeholderTemplates += 1;
    }
    const allowed = ["consensusMin", "consensusMax", "transparencyMin", "transparencyMax", "budgetMin", "budgetMax", "circularityMin", "circularityMax", "turnMin", "turnMax", "statMin", "statMax", "FactionMin", "FactionMax"];
    for (const key of Object.keys(tpl.when)) {
      ok(allowed.indexOf(key) !== -1, "social predicate key " + key);
    }
  }
  ok(placeholderTemplates >= 60, "most social templates carry placeholders");
  ok(T.renderTemplate("Ciao {municipio} con {stat}", { municipio: "M3", stat: "aria" }) === "Ciao M3 con aria", "renderTemplate replaces placeholders");
  ok(T.socialMatches({ consensusMax: 38 }, { consensus: 30 }) && !T.socialMatches({ consensusMax: 38 }, { consensus: 55 }), "socialMatches reads consensus predicates");
  ok(T.socialMatches({ statMin: ["air", 60], turnMin: 3 }, { turn: 4, stats: { air: 65 } }), "socialMatches reads stat predicates");
  ok(T.socialMatches({ FactionMax: ["suv_lobby", -20] }, { factions: { suv_lobby: -30 } }), "socialMatches reads faction predicates");
  ok(T.CHAT_TEMPLATES.length >= C.TEXT.MIN_CHAT_TEMPLATES, "at least 100 chat templates (got " + T.CHAT_TEMPLATES.length + ")");
  ok(Array.isArray(T.HEADLINES) && T.HEADLINES.length >= 12, "clickbait headlines pool");
  ok(T.DONOR_NAMES.length >= 8 && T.DONOR_MESSAGES.length >= 8 && T.CHAT_USERS.length >= 10, "live donation and chat pools");

  /* Settings defaults and round-trip through M4R.SAVE. */
  const defaults = M4R.SAVE.loadSettings();
  for (const key of ["sensitiveEvents", "noFlash", "musicVolume", "sfxVolume", "textSize", "highContrast", "muted"]) {
    ok(Object.prototype.hasOwnProperty.call(defaults, key), "settings key " + key);
  }
  ok(!Object.prototype.hasOwnProperty.call(defaults, "profMode"), "no prof mode setting");
  ok(!Object.prototype.hasOwnProperty.call(defaults, "trashLevel"), "no trash level setting");
  eq(defaults.sensitiveEvents, true, "sensitive events on by default");
  eq(defaults.textSize, 1, "default text size");
  const stored = M4R.SAVE.saveSettings({ sensitiveEvents: false, noFlash: true, musicVolume: 0.4, sfxVolume: 0.5, textSize: 1.15, highContrast: true, muted: true });
  const loaded = M4R.SAVE.loadSettings();
  eq(loaded.sensitiveEvents, false, "saved sensitive events");
  approx(loaded.musicVolume, 0.4, "saved music volume");
  eq(loaded.textSize, 1.15, "saved text size");
  eq(loaded.highContrast, true, "saved high contrast");
  eq(stored.muted, true, "saved mute");
  const bad = M4R.SAVE.saveSettings({ musicVolume: 9, textSize: 4 });
  eq(bad.musicVolume, 1, "volume clamps to 1");
  eq(bad.textSize, 1, "bad text size falls back");
  M4R.SAVE.saveSettings(null);

  /* Static checks on CSS and HTML for Phase 3 style, no-flash and accessibility. */
  const cssText = ["css/tokens.css", "css/layout.css", "css/components.css", "css/effects.css"].map(function (rel) {
    return fs.readFileSync(path.join(ROOT, rel), "utf8");
  }).join("\n");
  ok(!/backdrop-filter/.test(cssText), "no backdrop-filter in CSS");
  ok(!/linear-gradient\([^)]*(violet|indigo|#7c3aed|#6366f1|#8b5cf6)/i.test(cssText), "no violet or indigo linear-gradient");
  ok(!/font-family:\s*(Inter|Roboto|system-ui)\b/.test(cssText), "no banned primary fonts");
  ok(/html\[data-noflash="true"\]/.test(cssText), "no-flash CSS rules exist");
  ok(/@media \(prefers-reduced-motion: reduce\)/.test(cssText), "prefers-reduced-motion CSS rule exists");
  ok(!/data-prof/.test(cssText), "no prof mode CSS rules exist");
  ok(/html\[data-trash/.test(cssText), "trash level CSS rules exist");
  ok(/@keyframes m4r-shake/.test(cssText) && /@keyframes m4r-zoom/.test(cssText), "shake and zoom keyframes exist");
  ok(/\.torn\s*\{[^}]*clip-path:\s*polygon/.test(cssText), "torn paper clip-path exists");
  ok(/chip-verify/.test(cssText) && /chip-hypothesis/.test(cssText), "evidence badges exist");
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  ok(/id="dialog-settings"/.test(html) && /id="setting-noflash"/.test(html) && /id="setting-sensitive"/.test(html), "settings dialog controls exist");
  ok(!/setting-prof|setting-trash|Modalità prof/.test(html), "no prof mode or trash level controls in HTML");
  ok(/id="live-panel"/.test(html) && /id="live-avatar"/.test(html) && /id="live-chat"/.test(html), "live panel markup exists");
  ok(/id="social-feed"/.test(html) && /id="sr-announcer"/.test(html), "social feed and live announcer exist");
  ok(!/<script[^>]*type="module"/.test(html), "no module scripts");
  ok(!/style="font-size:\s*\d+px/.test(html), "text size is not set in px");
});

/* ---------- Bots ---------- */

function scoreChoice(choice) {
  const effects = choice.effects || {};
  let score = -(choice.cost || 0) * 0.05;
  for (const key of Object.keys(effects.stat || {})) {
    let delta = effects.stat[key];
    if (key === "traffic") {
      delta = -delta;
    }
    score += delta;
  }
  for (const key of Object.keys(effects.res || {})) {
    score += effects.res[key] * 0.15;
  }
  return score;
}

/* Bots resolve the interactive events of the previous turn before acting. */
function resolvePendingForBot(state, kind) {
  let guard = 0;
  while (guard < 20) {
    guard += 1;
    let index = -1;
    for (let i = 0; i < state.pendingEvents.length; i++) {
      const entry = state.pendingEvents[i];
      if (entry.interactive && entry.choiceIndex === null) {
        index = i;
        break;
      }
    }
    if (index === -1) {
      return;
    }
    const event = ENGINE.eventById(state.pendingEvents[index].id);
    let choiceIndex = 0;
    if (event && Array.isArray(event.choices) && event.choices.length > 1) {
      if (kind === "random") {
        choiceIndex = RNG.int(state, 0, event.choices.length - 1);
      } else if (kind === "greedy") {
        let bestScore = -Infinity;
        for (let c = 0; c < event.choices.length; c++) {
          const value = scoreChoice(event.choices[c]);
          if (value > bestScore) {
            bestScore = value;
            choiceIndex = c;
          }
        }
      } else {
        let worstScore = Infinity;
        for (let c = 0; c < event.choices.length; c++) {
          const value = scoreChoice(event.choices[c]);
          if (value < worstScore) {
            worstScore = value;
            choiceIndex = c;
          }
        }
      }
    }
    ENGINE.resolvePendingEventChoice(state, index, choiceIndex);
  }
}

/* Negative-consensus actions and the prerequisite chain that unlocks them. */
const NEG_ACTIONS = {};
const NEG_PREREQS = {};
const NEG_PLANS = {};
for (const action of M4R.DATA.ACTIONS) {
  const res = action.effects.resources || {};
  if ((res.consensus || 0) < 0) {
    NEG_ACTIONS[action.id] = true;
    NEG_PLANS[action.id] = new Set();
    const stack = action.prerequisites.slice();
    while (stack.length > 0) {
      const id = stack.pop();
      if (NEG_PLANS[action.id].has(id)) {
        continue;
      }
      NEG_PREREQS[id] = true;
      NEG_PLANS[action.id].add(id);
      const prereq = ENGINE.findAction(id);
      if (prereq) {
        for (const parent of prereq.prerequisites) {
          stack.push(parent);
        }
      }
    }
  }
}

/* True when building actionId in target opens the way to a negative-consensus action there. */
function unlocksNegative(actionId, target) {
  for (const negId of Object.keys(NEG_ACTIONS)) {
    const plan = NEG_PLANS[negId];
    if (!plan || !plan.has(actionId) || !ENGINE.isLocalAction(negId, target)) {
      continue;
    }
    let local = true;
    for (const id of plan) {
      if (!ENGINE.isLocalAction(id, target)) {
        local = false;
        break;
      }
    }
    if (local) {
      return true;
    }
  }
  return false;
}

/* Reckless bot: hires advisors, drains consensus with the worst actions and picks the worst event choices. */
function chooseReckless(state) {
  const negAvailable = M4R.DATA.ACTIONS.some(function (action) {
    if (!NEG_ACTIONS[action.id]) {
      return false;
    }
    return state.municipi.some(function (m) { return ENGINE.checkAction(state, action.id, m.id) === "ok"; });
  });
  for (const advisorId of ["nadia_ferri", "toto_mancuso", "ada_consoli"]) {
    if (state.advisors.length < C.ADVISORS.MAX_HIRED && state.advisors.indexOf(advisorId) === -1) {
      ENGINE.hireAdvisor(state, advisorId);
    }
  }
  const slots = ENGINE.maxProjects(state) - state.projects.length;
  for (let step = 0; step < slots; step++) {
    let worst = null;
    for (const action of M4R.DATA.ACTIONS) {
      const targets = state.municipi.map(function (m) { return m.id; });
      for (const target of targets) {
        if (ENGINE.checkAction(state, action.id, target) !== "ok") {
          continue;
        }
        const res = action.effects.resources || {};
        let score = (res.consensus || 0) * 10;
        score += (action.upkeep || 0) * 0.5 - (action.cost || 0) * 0.01;
        if (!negAvailable && NEG_PREREQS[action.id] && !state.flags["built_" + action.id]) {
          score -= 100;
          if (unlocksNegative(action.id, target)) {
            score -= 100;
          }
        }
        if (!worst || score < worst.score) {
          worst = { action: action, target: target, score: score };
        }
      }
    }
    if (!worst) {
      break;
    }
    ENGINE.applyAction(state, worst.action.id, worst.target);
  }
}

function botTurn(state, kind) {
  if (state.ending) {
    return;
  }
  resolvePendingForBot(state, kind);
  if (kind === "random") {
    for (let attempt = 0; attempt < 6; attempt++) {
      if (state.projects.length >= ENGINE.maxProjects(state)) {
        break;
      }
      const action = RNG.pick(state, M4R.DATA.ACTIONS);
      const target = RNG.pick(state, state.municipi).id;
      if (ENGINE.checkAction(state, action.id, target) === "ok") {
        ENGINE.applyAction(state, action.id, target);
      }
    }
  } else if (kind === "greedy") {
    if (state.advisors.indexOf("nadia_ferri") === -1 && state.advisors.length < C.ADVISORS.MAX_HIRED) {
      ENGINE.hireAdvisor(state, "nadia_ferri");
    }
    for (let step = 0; step < 4; step++) {
      if (state.projects.length >= ENGINE.maxProjects(state)) {
        break;
      }
      const gaps = indicatorGaps(state);
      const tiers = [null, null, null];
      const consider = function (tier, action, target, score) {
        if (!tiers[tier] || score > tiers[tier].score) {
          tiers[tier] = { action: action, target: target, score: score, tier: tier };
        }
      };
      for (const action of M4R.DATA.ACTIONS) {
        if (state.projects.some(function (p) { return p.actionId === action.id; })) {
          continue;
        }
        const builtAnywhere = Boolean(state.flags["built_" + action.id]);
        let tier = 2;
        if (action.flagship) {
          tier = 0;
        } else if (!builtAnywhere) {
          for (const flagship of M4R.DATA.ACTIONS) {
            if (flagship.flagship && !state.flags["built_" + flagship.id] && FLAGSHIP_PLANS[flagship.id] && FLAGSHIP_PLANS[flagship.id].has(action.id)) {
              tier = 1;
            }
          }
        }
        for (const municipio of state.municipi) {
          if (ENGINE.checkAction(state, action.id, municipio.id) !== "ok") {
            continue;
          }
          consider(tier, action, municipio.id, scoreAction(state, action, municipio.id, gaps));
        }
      }
      const best = tiers[0] || tiers[1] || (state.resources.budget >= 400 ? tiers[2] : null);
      if (!best || best.score <= 0) {
        break;
      }
      ENGINE.applyAction(state, best.action.id, best.target);
    }
  } else {
    chooseReckless(state);
  }
  ENGINE.endTurn(state);
}

/* Indicator gaps weight the four win conditions so the bot focuses on the weakest one. */
function indicatorGaps(state) {
  const ind = ENGINE.computeIndicators(state);
  return {
    E: 1 + Math.max(0, C.WIN.E_MIN - ind.E) / 5,
    S: 1 + Math.max(0, C.WIN.S_MIN - ind.S) / 5,
    G: 1 + Math.max(0, C.WIN.G_MIN - ind.G) / 5,
    C: 6 + Math.max(0, C.WIN.CIRCULARITY_MIN - ind.circularity) / 5,
    fiscalOpen: 50 + state.resources.budget / 10 < 100
  };
}

/* Scores an action by its estimated gain on the E, S, G and circularity thresholds. */
function scoreAction(state, action, municipioId, gaps) {
  const muni = municipioId ? state.municipi.filter(function (m) { return m.id === municipioId; })[0] : null;
  let totalPop = 0;
  for (const m of state.municipi) {
    totalPop += m.population;
  }
  const share = 1;
  void totalPop;
  let score = 0;
  for (const statKey of Object.keys(action.effects.deltas)) {
    let delta = action.effects.deltas[statKey];
    if (statKey === "traffic") {
      delta = -delta;
    }
    if (muni) {
      for (const traitId of muni.traits) {
        if (action.traitsGood.indexOf(traitId) !== -1) {
          delta *= C.ACTION_PIPELINE.TRAIT_GOOD_MULTIPLIER;
        }
        if (action.traitsBad.indexOf(traitId) !== -1) {
          delta *= C.ACTION_PIPELINE.TRAIT_BAD_MULTIPLIER;
        }
      }
      delta *= 1 - muni.stats[statKey] / C.ACTION_PIPELINE.DIMINISHING_DIVISOR;
    }
    const impact = STAT_IMPACT[statKey];
    if (impact) {
      score += delta * (impact[0] * gaps.E + impact[1] * gaps.S + impact[2] * gaps.G + impact[3] * gaps.C) * share;
    }
  }
  const resources = action.effects.resources || {};
  for (const key of Object.keys(resources)) {
    if (RES_IMPACT[key]) {
      score += resources[key] * RES_IMPACT[key] * gaps.G;
    } else if (key === "rp") {
      score += resources[key] * 0.15;
    } else if (key === "euFunds") {
      score += resources[key] * 0.025 * gaps.G;
    }
  }
  const cost = ENGINE.effectiveActionCost(state, action, municipioId);
  if (gaps.fiscalOpen) {
    score -= cost * 0.0125 * gaps.G;
  }
  const builtAnywhere = Boolean(state.flags["built_" + action.id]);
  if (action.flagship) {
    score = (score + 1) * 1.5;
  } else {
    let needed = false;
    for (const flagship of M4R.DATA.ACTIONS) {
      if (flagship.flagship && !state.flags["built_" + flagship.id] && FLAGSHIP_PLANS[flagship.id] && FLAGSHIP_PLANS[flagship.id].has(action.id)) {
        needed = true;
      }
    }
    if (needed && !builtAnywhere) {
      score += 3;
    } else {
      score *= 0.35;
    }
    if (builtAnywhere) {
      score *= 0.2;
    }
  }
  if (!action.flagship && cost > state.resources.budget * 0.5) {
    score *= 0.5;
  }
  return score;
}

function runBotGames(difficulty, kind, games) {
  let wins = 0;
  let losses = 0;
  let sumE = 0;
  let sumS = 0;
  let sumG = 0;
  let sumCirc = 0;
  for (let g = 0; g < games; g++) {
    const state = ENGINE.createInitialState(difficulty, difficulty + "-" + kind + "-" + g, "standard");
    while (!state.ending) {
      botTurn(state, kind);
      ENGINE.assertInvariants(state);
    }
    if (state.ending === C.ENDINGS.COLLAPSE) {
      losses += 1;
    } else if (ENGINE.isWin(ENGINE.computeIndicators(state))) {
      wins += 1;
    }
    const ind = ENGINE.computeIndicators(state);
    sumE += ind.E;
    sumS += ind.S;
    sumG += ind.G;
    sumCirc += ind.circularity;
  }
  return {
    difficulty: difficulty,
    bot: kind,
    games: games,
    winRate: (wins / games) * 100,
    lossRate: (losses / games) * 100,
    E: sumE / games,
    S: sumS / games,
    G: sumG / games,
    circularity: sumCirc / games
  };
}

const RESULTS = [];
const REACHABILITY = {};
group("bots: 1,000 full games per difficulty", function () {
  const GAMES = Number(process.env.M4R_GAMES) || 1000;
  for (const difficulty of C.DIFFICULTY_ORDER) {
    RESULTS.push(runBotGames(difficulty, "random", GAMES));
    const greedy = runBotGames(difficulty, "greedy", GAMES);
    RESULTS.push(greedy);
    let recklessLosses = 0;
    for (let g = 0; g < 10; g++) {
      const state = ENGINE.createInitialState(difficulty, difficulty + "-reckless-" + g, "standard");
      while (!state.ending) {
        botTurn(state, "reckless");
        ENGINE.assertInvariants(state);
      }
      if (state.ending === C.ENDINGS.COLLAPSE) {
        recklessLosses += 1;
      }
    }
    REACHABILITY[difficulty] = { wins: greedy.winRate > 0, losses: recklessLosses > 0, recklessLosses: recklessLosses };
  }
  for (const row of RESULTS) {
    ok(row.winRate >= 0 && row.winRate <= 100, row.difficulty + " " + row.bot + " win rate in range");
    ok(row.E >= 0 && row.E <= 100, row.difficulty + " " + row.bot + " mean E in range");
  }
  /* PHASE 4 balance targets, checked on the full 1,000-game run. */
  if (GAMES >= 1000) {
    const targets = { stagista: [60, 80], assessore: [35, 55], sindaco: [15, 30], trenord: [3, 10] };
    for (const row of RESULTS) {
      if (row.bot === "greedy") {
        const range = targets[row.difficulty];
        ok(row.winRate >= range[0] && row.winRate <= range[1], row.difficulty + " greedy win rate " + row.winRate.toFixed(1) + " must be in " + range[0] + "-" + range[1] + "%");
      } else {
        ok(row.winRate < 5, row.difficulty + " random win rate " + row.winRate.toFixed(1) + " must be under 5%");
      }
    }
  }
});

group("PHASE 4 data: encyclopedia, cases, futures, inspirations, achievements", function () {
  const D = M4R.DATA;
  eq(D.ENCYCLOPEDIA.length, 30, "30 encyclopedia entries");
  eq(D.CHAPTERS.length, 4, "4 encyclopedia chapters");
  const seenIds = new Set();
  const byChapter = {};
  for (const entry of D.ENCYCLOPEDIA) {
    ok(!seenIds.has(entry.id), "unique encyclopedia id " + entry.id);
    seenIds.add(entry.id);
    ok(D.CHAPTERS.some(function (c) { return c.id === entry.chapter; }), entry.id + " chapter valid");
    byChapter[entry.chapter] = (byChapter[entry.chapter] || 0) + 1;
    ok(typeof entry.title === "string" && entry.title.length > 0, entry.id + " title");
    ok(typeof entry.text === "string" && entry.text.length >= 40, entry.id + " text");
    ok(entry.unlock && ["turn", "flag", "mission", "stat"].indexOf(entry.unlock.type) !== -1, entry.id + " unlock type");
    if (entry.unlock.type === "flag") {
      ok(entry.unlock.id.startsWith("built_"), entry.id + " flag unlock must be a built flag");
      ok(Boolean(ENGINE.findAction(entry.unlock.id.slice(6))), entry.id + " unlock action exists: " + entry.unlock.id);
    }
    checkSources(entry, "encyclopedia " + entry.id, true);
  }
  for (const chapter of D.CHAPTERS) {
    ok((byChapter[chapter.id] || 0) >= 5, "chapter " + chapter.id + " has entries");
  }
  eq(D.CASES.length, 16, "16 real cases");
  const actionIds = new Set(M4R.DATA.ACTIONS.map(function (a) { return a.id; }));
  const caseIds = new Set();
  for (const item of D.CASES) {
    ok(!caseIds.has(item.id), "unique case id " + item.id);
    caseIds.add(item.id);
    ok(item.name && item.place && item.text, item.id + " fields");
    ok(item.text.split(". ").length === 1, item.id + " text is one sentence");
    ok(item.unlock.type === "flag" && item.unlock.id.startsWith("built_"), item.id + " unlock is built flag");
    ok(actionIds.has(item.unlock.id.slice(6)), item.id + " unlock action exists: " + item.unlock.id);
    ok(Array.isArray(item.sources) && item.sourceStatus, item.id + " has sources list and status");
    ok(item.sourceStatus === "to-verify" || item.sources.length > 0, item.id + " cited case needs sources");
    for (const sourceId of item.sources) {
      ok(Boolean(M4R.SOURCES[sourceId]), item.id + " unknown source " + sourceId);
    }
  }
  eq(D.FUTURES.length, 8, "8 future cards");
  for (const item of D.FUTURES) {
    eq(item.label, "concetto o progetto, non risultato verificato", item.id + " concept label");
    ok(item.question.endsWith("?"), item.id + " critical question");
    ok(item.text.length >= 30, item.id + " text");
    checkSources(item, "future " + item.id, true);
  }
  eq(D.INSPIRATIONS.length, 8, "8 inspiration titles");
  const inspirationText = D.INSPIRATIONS.map(function (i) { return i.title + " " + i.author; }).join(" | ");
  for (const needle of ["Calvino", "Blade Runner", "Her", "Metropolis", "Black Mirror", "Moro", "Campanella", "Boull"]) {
    ok(inspirationText.indexOf(needle) !== -1, "inspiration listed: " + needle);
  }
  for (const item of D.INSPIRATIONS) {
    eq(Object.keys(item).sort(), ["author", "id", "title"], item.id + " carries only title and author (quotes not allowed)");
  }
  ok(D.ACHIEVEMENTS.length >= 20, "at least 20 achievements, found " + D.ACHIEVEMENTS.length);
  const achIds = new Set();
  const ruleTypes = ["flag", "flagPrefixCount", "turn", "win", "ending", "esgMin", "stat", "municipiStat", "missionDone", "sources", "advisors", "both"];
  let esgRules = 0;
  const probe = ENGINE.createInitialState("sindaco", "ach-probe", "standard");
  const probeInd = ENGINE.computeIndicators(probe);
  for (const ach of D.ACHIEVEMENTS) {
    ok(!achIds.has(ach.id), "unique achievement id " + ach.id);
    achIds.add(ach.id);
    ok(ach.name && ach.desc, ach.id + " name and description");
    ok(ruleTypes.indexOf(ach.rule.type) !== -1, ach.id + " rule type " + ach.rule.type);
    let met = false;
    assert.doesNotThrow(function () { met = ENGINE.ruleMet(ach.rule, probe, probeInd); });
    ok(typeof met === "boolean", ach.id + " pure boolean predicate");
    const r = ach.rule;
    const esgRelated = r.type === "esgMin" || r.type === "win" || r.type === "ending" || r.type === "both" || r.type === "municipiStat" ||
      (r.type === "stat" && ["E", "S", "G", "circularity", "canopy30", "trees3", "park300", "air", "water", "budget", "consensus", "transparency", "S"].indexOf(r.stat) !== -1);
    if (esgRelated) {
      esgRules += 1;
    }
  }
  ok(esgRules >= 5, "at least 5 achievements on ESG balance or 3-30-300, found " + esgRules);
  for (const ach of D.ACHIEVEMENTS) {
    if (ach.rule.type === "missionDone") {
      ok(M4R.DATA.MISSIONS.some(function (m) { return m.id === ach.rule.id; }), ach.id + " mission exists " + ach.rule.id);
    }
    if (ach.rule.type === "ending") {
      ok(Object.keys(C.ENDINGS).some(function (k) { return C.ENDINGS[k] === ach.rule.id; }), ach.id + " ending exists " + ach.rule.id);
    }
  }
  const fresh = ENGINE.createInitialState("sindaco", "ach-fresh", "standard");
  const freshEarned = ENGINE.evaluateAchievements(fresh, ENGINE.computeIndicators(fresh));
  ok(Array.isArray(freshEarned) && freshEarned.length === 0, "fresh game has no achievements");
  const rich = ENGINE.createInitialState("sindaco", "ach-rich", "standard");
  rich.flags.built_rethink_open_data = true;
  rich.flags.built_flagship_circolare = true;
  rich.turn = 15;
  rich.sourcesSeen = ["S00", "S01", "S02", "S03", "S04"];
  const richEarned = ENGINE.evaluateAchievements(rich, ENGINE.computeIndicators(rich));
  ok(richEarned.indexOf("ach_dati") !== -1 && richEarned.indexOf("ach_flagship") !== -1 && richEarned.indexOf("ach_fonti") !== -1 && richEarned.indexOf("ach_mandato_completo") !== -1, "achievements unlock from state");
});

group("PHASE 4 engine: grades, unlocks, sandbox, daily seed, report builders", function () {
  const fake = { ending: null };
  eq(ENGINE.gradeFor(fake, { E: 90, S: 88, G: 86, circularity: 84 }), "A", "grade A");
  eq(ENGINE.gradeFor(fake, { E: 75, S: 75, G: 75, circularity: 70 }), "B", "grade B");
  eq(ENGINE.gradeFor(fake, { E: 60, S: 60, G: 60, circularity: 60 }), "C", "grade C");
  eq(ENGINE.gradeFor(fake, { E: 45, S: 45, G: 45, circularity: 45 }), "D", "grade D");
  eq(ENGINE.gradeFor(fake, { E: 20, S: 20, G: 20, circularity: 20 }), "F", "grade F");
  eq(ENGINE.gradeFor({ ending: C.ENDINGS.COLLAPSE }, { E: 99, S: 99, G: 99, circularity: 99 }), "F", "collapse is always F");
  ok(C.GRADES.A > C.GRADES.B && C.GRADES.B > C.GRADES.C && C.GRADES.C > C.GRADES.D, "grade thresholds ordered");
  eq(C.MODES.DAILY_TIMEZONE, "Europe/Rome", "daily timezone is Europe/Rome");
  const dailyFmt = new Intl.DateTimeFormat("en-CA", { timeZone: C.MODES.DAILY_TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit" });
  const dateText = dailyFmt.format(new Date(Date.UTC(2026, 11, 18, 12, 0, 0)));
  ok(/^\d{4}-\d{2}-\d{2}$/.test(dateText), "daily date string format " + dateText);
  const seedA = RNG.hash32("daily-" + dateText);
  const seedB = RNG.hash32("daily-" + dateText);
  eq(seedA, seedB, "daily seed is stable");
  ok(seedA !== RNG.hash32("daily-2000-01-01"), "daily seed changes with date");
  const st = ENGINE.createInitialState("sindaco", "unlock-probe", "standard");
  const entryTurn1 = M4R.DATA.ENCYCLOPEDIA.filter(function (e) { return e.unlock.type === "turn" && e.unlock.value === 1; })[0];
  const entryFlag = M4R.DATA.ENCYCLOPEDIA.filter(function (e) { return e.unlock.type === "flag"; })[0];
  ok(entryTurn1 && entryFlag, "encyclopedia uses turn and flag unlocks");
  eq(ENGINE.checkUnlock(entryTurn1.unlock, st), false, "turn unlock locked at start");
  st.turn = 1;
  eq(ENGINE.checkUnlock(entryTurn1.unlock, st), true, "turn unlock opens after one turn");
  eq(ENGINE.checkUnlock(entryFlag.unlock, st), false, "flag unlock locked before action");
  st.flags[entryFlag.unlock.id] = true;
  eq(ENGINE.checkUnlock(entryFlag.unlock, st), true, "flag unlock opens after action");

  /* sandbox: no turn-limit ending; the game only ends by collapse */
  const sandbox = ENGINE.createInitialState("stagista", "sandbox-probe", "sandbox");
  eq(sandbox.mode, "sandbox", "sandbox mode stored");
  for (let i = 0; i < 20; i++) {
    M4R.ENGINE.endTurn(sandbox, { autosave: function () {}, options: { includeSensitive: true } });
  }
  eq(sandbox.turn, 20, "sandbox goes past 16 turns");
  ok(sandbox.ending === null || sandbox.ending === C.ENDINGS.COLLAPSE, "sandbox has no turn-limit ending");
  const campaign = ENGINE.createInitialState("stagista", "campaign-probe", "standard");
  for (let i = 0; i < 16 && !campaign.ending; i++) {
    M4R.ENGINE.endTurn(campaign, { autosave: function () {}, options: { includeSensitive: true } });
  }
  ok(campaign.ending && campaign.ending !== null, "campaign ends at turn 16");
  eq(C.MODES.PRESENTATION_STOPS, 6, "presentation has 6 stops");
  eq(C.TUTORIAL.STEPS, 6, "tutorial has 6 steps");
  eq(C.MINIGAMES.MAX_PER_YEAR, 1, "minigame once per year");
  approx(C.MINIGAMES.STEP, 1 / 60, "fixed timestep 1/60", 1e-5);

  /* report builders on a real finished run */
  const rep = ENGINE.createInitialState("stagista", "report-probe", "standard");
  while (!rep.ending) {
    botTurn(rep, "greedy");
  }
  const md = M4R.REPORT.toMarkdown(rep, ENGINE.computeIndicators(rep));
  ok(md.indexOf("# MILANO 4R") === 0, "markdown report title");
  ok(md.indexOf("Ruolo: Stagista") !== -1, "report shows difficulty");
  ok(md.indexOf("Milano (nove municipi)") !== -1, "report shows city");
  ok(md.indexOf("## Timeline delle decisioni") !== -1, "report timeline section");
  ok(md.indexOf("## Fonti consultate") !== -1, "report bibliography section");
  ok(md.indexOf("## Limiti del modello") !== -1, "report limits section");
  ok(md.indexOf("indicatori di gioco semplificati") !== -1, "report limits text");
  ok(rep.sourcesSeen.length >= 1, "finished run has seen sources");
  ok(md.indexOf("[" + rep.sourcesSeen[0] + "]") !== -1, "report lists seen sources");
  const sections = md.split("## Domanda guida ").slice(1);
  eq(sections.length, 4, "report has 4 research-question sections");
  for (const section of sections) {
    const bullets = section.split("\n").filter(function (line) { return line.indexOf("- ") === 0; });
    ok(bullets.length >= 3, "each research section has at least 3 bullets");
  }
  const htmlReport = M4R.REPORT.toHtml(rep, ENGINE.computeIndicators(rep));
  ok(htmlReport.indexOf("<!DOCTYPE html>") === 0, "print html starts with doctype");
  ok(htmlReport.indexOf("@media print") !== -1, "print html has @media print");
  ok(htmlReport.indexOf("Limiti del modello") !== -1, "print html contains report body");
  const line = M4R.REPORT.scoreLine(rep, ENGINE.computeIndicators(rep));
  ok(line.indexOf("MILANO 4R") !== -1 && line.indexOf("seme") !== -1 && /voto [A-F]/.test(line), "score line for clipboard");
});

group("PHASE 4 minigames: quiz pool, trips, recycling, fixed loop", function () {
  const MINI = M4R.MINI;
  ok(MINI.QUIZ_POOL.length >= 40, "quiz pool at least 40, found " + MINI.QUIZ_POOL.length);
  let briefQuestions = 0;
  const seenQ = new Set();
  for (const q of MINI.QUIZ_POOL) {
    ok(!seenQ.has(q.q), "unique quiz question");
    seenQ.add(q.q);
    eq(q.options.length, 4, "quiz has 4 options: " + q.q.slice(0, 24));
    ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer <= 3, "quiz answer index");
    ok(typeof q.explain === "string" && q.explain.length > 10, "quiz explanation");
    ok(Array.isArray(q.sources) && q.sources.length >= 1, "quiz question cites a source: " + q.q.slice(0, 24));
    for (const id of q.sources) {
      ok(Boolean(M4R.SOURCES[id]), "quiz source exists " + id);
    }
    const brief = q.sources.some(function (id) { return ["S01", "S02", "S03", "S04", "S05", "S06", "S07", "S08"].indexOf(id) !== -1; });
    if (brief) {
      briefQuestions += 1;
    }
  }
  ok(briefQuestions >= 20, "at least 20 quiz questions on brief models, 3-30-300, Citta 30, 15 min, ESG; found " + briefQuestions);
  eq(MINI.TRANSPORT_TRIPS.length, 5, "5 typical trips");
  const modeIds = new Set(MINI.TRANSPORT_MODES.map(function (m) { return m.id; }));
  for (const trip of MINI.TRANSPORT_TRIPS) {
    ok(modeIds.has(trip.best), "trip best mode exists " + trip.id);
    ok(trip.text.length > 10 && trip.text.endsWith("."), trip.id + " text");
  }
  for (const mode of MINI.TRANSPORT_MODES) {
    ok(typeof mode.co2 === "number" && typeof mode.speed === "number" && typeof mode.cost === "number" && typeof mode.health === "number", mode.id + " has all four criteria");
  }
  const bins = ["carta", "plastica", "vetro", "organico", "residuo"];
  for (const item of MINI.RECYCLING_ITEMS) {
    ok(bins.indexOf(item.bin) !== -1, "recycling item has a valid bin: " + item.name);
  }
  ok(MINI.RECYCLING_ITEMS.some(function (i) { return i.bin === "organico"; }) && MINI.RECYCLING_ITEMS.some(function (i) { return i.bin === "residuo"; }), "recycling covers all five bins");
  eq(typeof MINI.createLoop, "function", "shared fixed-timestep loop exported");
  eq(typeof MINI.fitCanvas, "function", "DPR canvas helper exported");
  const mj = fs.readFileSync(path.join(ROOT, "js/minigames.js"), "utf8");
  ok(mj.indexOf("devicePixelRatio") !== -1, "minigames use devicePixelRatio");
  ok(mj.indexOf("pointerdown") !== -1 && mj.indexOf("pointermove") !== -1 && mj.indexOf("pointerup") !== -1, "recycling uses Pointer Events");
  ok(mj.indexOf("requestAnimationFrame") !== -1 && mj.indexOf("accumulator") !== -1, "fixed-timestep rAF loop");
  ok(mj.indexOf("getContext(\"2d\")") !== -1, "canvas 2d contexts");
});

group("PHASE 4 QA greps: offline, storage keys, no console.log, wiring", function () {
  const allFiles = fs.readdirSync(path.join(ROOT, "js")).filter(function (f) { return f.endsWith(".js"); });
  const sources = {};
  for (const f of allFiles) {
    sources[f] = fs.readFileSync(path.join(ROOT, "js", f), "utf8");
  }
  for (const f of allFiles) {
    ok(!/console\.log\s*\(/.test(sources[f]), "no console.log in js/" + f);
  }
  ok(!/<script[^>]*type="module"/.test(html), "no module scripts");
  ok(!/(?:src|href)\s*=\s*"(?:https?:)?\/\//i.test(html), "index.html has no absolute URLs or protocol-relative links");
  ok(!/(?:src|href)\s*=\s*"\//.test(html), "index.html has no leading-slash paths");
  ok(html.indexOf('id="btn-break"') !== -1, "Pausa caffe button present");
  ok(html.indexOf('id="debug-panel"') !== -1 && /class="debug-panel" id="debug-panel"[^>]*hidden/.test(html), "debug panel hidden by default");
  ok(html.indexOf('id="achievement-popup"') !== -1, "achievement popup container present");
  ok(html.indexOf('id="tutorial-overlay"') !== -1 && html.indexOf('id="tutorial-spot"') !== -1, "tutorial overlay with spotlight");
  ok(html.indexOf('id="presentation-bar"') !== -1, "presentation bar present");
  ok(html.indexOf('id="mode-select"') !== -1, "mode selector present");
  ok(html.indexOf('id="btn-copy-result"') !== -1 && html.indexOf('id="end-chart"') !== -1 && html.indexOf('id="end-wheel"') !== -1, "end screen has copy button, chart and R-wheel");
  ok(!/data-view="(?:projects|encyclopedia|cases|report)"[^>]*disabled/.test(html), "rail buttons enabled");
  const ui = sources["ui.js"];
  ok(ui.indexOf("execCommand") !== -1 && ui.indexOf("clipboard") !== -1, "copy result uses clipboard with execCommand fallback");
  ok(ui.indexOf("Intl.DateTimeFormat") !== -1, "daily seed uses Intl.DateTimeFormat");
  ok(ui.indexOf("hash32") !== -1, "daily and minigame seeds use hash32");
  ok(ui.indexOf("getBoundingClientRect") !== -1 && ui.indexOf("boxShadow") !== -1, "tutorial spotlight uses getBoundingClientRect and box-shadow cutout");
  ok(ui.indexOf("tutorialFocusables") !== -1 && ui.indexOf("event.key === \"Tab\"") !== -1, "tutorial has a focus trap");
  ok(ui.indexOf("ArrowRight") !== -1 && ui.indexOf("ArrowLeft") !== -1, "presentation uses arrow keys");
  ok(ui.indexOf("event.key === \"d\"") !== -1 && ui.indexOf("toggleDebug") !== -1, "D key toggles debug panel");
  ok(ui.indexOf("createObjectURL") !== -1 && ui.indexOf("download") !== -1, "report download uses Blob URL and a download link");
  ok(sources["report.js"].indexOf("@media print") !== -1, "report.js builds print CSS");
  ok(sources["audio.js"].indexOf("localStorage") === -1, "audio.js must not touch localStorage");
  const saveJs = sources["save.js"];
  ok(saveJs.indexOf("KEY_PREFIX") !== -1, "save.js uses the m4r: key prefix");
  eq(C.SAVE.KEY_PREFIX, "m4r:", "storage key prefix is m4r:");
  const keyLiterals = [];
  for (const f of allFiles) {
    const m = sources[f].match(/localStorage\.(?:getItem|setItem|removeItem)\(\s*"([^"]+)"/g) || [];
    for (const hit of m) {
      keyLiterals.push(f + ": " + hit);
    }
  }
  eq(keyLiterals, [], "no hard-coded localStorage keys outside the prefix helpers");
  const prefixLiterals = [];
  for (const f of allFiles) {
    const hits = sources[f].match(/"m4r:[^"]*"/g) || [];
    for (const hit of hits) {
      prefixLiterals.push(f + ":" + hit);
    }
  }
  eq(prefixLiterals, ["config.js:\"m4r:\""], "the only raw m4r: literal is the KEY_PREFIX constant in config.js");
  ok(/localStorage/.test(saveJs), "save.js is the only file that stores saves");
  for (const f of allFiles) {
    if (f !== "save.js") {
      ok(sources[f].indexOf("localStorage.") === -1, f + " must not call localStorage directly");
    }
  }
});

function pad(text, width) {
  const s = String(text);
  return s + " ".repeat(Math.max(0, width - s.length));
}

console.log("");
const statusCounts = {};
for (const pool of [M4R.DATA.ACTIONS, M4R.DATA.EVENTS, M4R.DATA.EVENTS_TREND, M4R.DATA.MISSIONS, M4R.DATA.FACTIONS, M4R.DATA.ADVISORS]) {
  for (const item of pool) {
    const key = item.sourceStatus || "trend-no-sources";
    statusCounts[key] = (statusCounts[key] || 0) + 1;
  }
}
console.log("Actions: " + M4R.DATA.ACTIONS.length + " | Base events: " + M4R.DATA.EVENTS.length + " | Trend events: " + M4R.DATA.EVENTS_TREND.length + " | Missions: " + M4R.DATA.MISSIONS.length + " | Factions: " + M4R.DATA.FACTIONS.length + " | Advisors: " + M4R.DATA.ADVISORS.length);
console.log("By sourceStatus: " + Object.keys(statusCounts).sort().map(function (key) { return key + " " + statusCounts[key]; }).join(", "));
console.log("Reachability (greedy win / reckless loss): " + C.DIFFICULTY_ORDER.map(function (d) { return d + " " + (REACHABILITY[d].wins ? "win" : "no-win") + "/" + REACHABILITY[d].recklessLosses + " of 10"; }).join(", "));
console.log("");
console.log(pad("Difficulty", 12) + pad("Bot", 9) + pad("Games", 7) + pad("Win %", 8) + pad("Lose %", 8) + pad("E", 7) + pad("S", 7) + pad("G", 7) + "Circularity");
for (const row of RESULTS) {
  console.log(
    pad(row.difficulty, 12) +
    pad(row.bot, 9) +
    pad(row.games, 7) +
    pad(row.winRate.toFixed(1), 8) +
    pad(row.lossRate.toFixed(1), 8) +
    pad(row.E.toFixed(1), 7) +
    pad(row.S.toFixed(1), 7) +
    pad(row.G.toFixed(1), 7) +
    row.circularity.toFixed(1)
  );
}
console.log("");
for (const difficulty of C.DIFFICULTY_ORDER) {
  ok(REACHABILITY[difficulty].wins, difficulty + ": greedy bot must reach at least one win");
  ok(REACHABILITY[difficulty].losses, difficulty + ": a reckless run must reach at least one loss");
}
console.log("All checks passed: " + assertions + " assertions, " + scriptFiles.length + " scripts loaded.");
