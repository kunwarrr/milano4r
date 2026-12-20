/* engine.js - Pure game engine: state, actions, factions, advisors, events, missions, turn pipeline (M4R.ENGINE). */
(function () {
  "use strict";
  const M4R = (globalThis.M4R = globalThis.M4R || {});
  const C = M4R.CONFIG;

  const TOP_LEVEL_KEYS = [
    "v",
    "seed",
    "rngState",
    "difficulty",
    "mode",
    "turn",
    "year",
    "quarter",
    "resources",
    "municipi",
    "projects",
    "factions",
    "advisors",
    "missions",
    "flags",
    "pendingEvents",
    "eventCooldowns",
    "history",
    "reportLog",
    "sourcesSeen",
    "ending",
    "log",
    "unlocks",
    "weather"
  ];

  const ARRAY_KEYS = ["projects", "advisors", "pendingEvents", "history", "reportLog", "sourcesSeen", "log"];
  const OBJECT_KEYS = ["factions", "missions", "flags", "eventCooldowns"];
  const MISSION_STATUSES = ["active", "done", "failed"];
  const DERIVED_KEYS = ["green", "publicHealth", "carbonIndex", "proximity"];
  const INDICATOR_KEYS = ["E", "S", "G", "circularity"];

  /* ---------- Small helpers ---------- */

  function mean(values) {
    let sum = 0;
    for (let i = 0; i < values.length; i++) {
      sum += values[i];
    }
    return values.length > 0 ? sum / values.length : 0;
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function weightedMean(rows) {
    let totalWeight = 0;
    let weightedSum = 0;
    for (let i = 0; i < rows.length; i++) {
      totalWeight += rows[i].weight;
      weightedSum += rows[i].value * rows[i].weight;
    }
    if (totalWeight > 0) {
      return weightedSum / totalWeight;
    }
    return mean(rows.map(function (row) { return row.value; }));
  }

  /* Population-weighted mean of one stat across all municipalities. */
  function cityStatMean(state, key) {
    return weightedMean(state.municipi.map(function (municipio) {
      return { value: municipio.stats[key], weight: municipio.population };
    }));
  }

  function allActions() {
    return Array.isArray(M4R.DATA.ACTIONS) ? M4R.DATA.ACTIONS : [];
  }

  function allEvents() {
    const base = Array.isArray(M4R.DATA.EVENTS) ? M4R.DATA.EVENTS : [];
    const trend = Array.isArray(M4R.DATA.EVENTS_TREND) ? M4R.DATA.EVENTS_TREND : [];
    return base.concat(trend);
  }

  function eventById(eventId) {
    const list = allEvents();
    for (let i = 0; i < list.length; i++) {
      if (list[i].id === eventId) {
        return list[i];
      }
    }
    return null;
  }

  function findAction(actionId) {
    const list = allActions();
    for (let i = 0; i < list.length; i++) {
      if (list[i].id === actionId) {
        return list[i];
      }
    }
    return null;
  }

  function findMunicipio(state, municipioId) {
    for (let i = 0; i < state.municipi.length; i++) {
      if (state.municipi[i].id === municipioId) {
        return state.municipi[i];
      }
    }
    return null;
  }

  function hasTrait(municipio, traitId) {
    return Array.isArray(municipio.traits) && municipio.traits.indexOf(traitId) !== -1;
  }

  /* Local action list of one municipality, or null when the data has none. */
  function localActionsFor(municipioId) {
    const list = Array.isArray(M4R.DATA.MUNICIPI) ? M4R.DATA.MUNICIPI : [];
    for (let i = 0; i < list.length; i++) {
      if (list[i].id === municipioId) {
        return Array.isArray(list[i].localActions) ? list[i].localActions : null;
      }
    }
    return null;
  }

  /* True when the action belongs to the local action list of this municipality. */
  function isLocalAction(actionId, municipioId) {
    const list = localActionsFor(municipioId);
    return list === null || list.indexOf(actionId) !== -1;
  }

  function addSources(state, ids) {
    if (!Array.isArray(ids)) {
      return;
    }
    for (let i = 0; i < ids.length; i++) {
      if (state.sourcesSeen.indexOf(ids[i]) === -1) {
        state.sourcesSeen.push(ids[i]);
      }
    }
  }

  function factionList() {
    return Array.isArray(M4R.DATA.FACTIONS) ? M4R.DATA.FACTIONS : [];
  }

  function advisorList() {
    return Array.isArray(M4R.DATA.ADVISORS) ? M4R.DATA.ADVISORS : [];
  }

  function missionList() {
    return Array.isArray(M4R.DATA.MISSIONS) ? M4R.DATA.MISSIONS : [];
  }

  function findFaction(factionId) {
    const list = factionList();
    for (let i = 0; i < list.length; i++) {
      if (list[i].id === factionId) {
        return list[i];
      }
    }
    return null;
  }

  function findAdvisor(advisorId) {
    const list = advisorList();
    for (let i = 0; i < list.length; i++) {
      if (list[i].id === advisorId) {
        return list[i];
      }
    }
    return null;
  }

  function factionMood(relation) {
    const moods = C.FACTIONS.MOODS;
    for (let i = 0; i < moods.length; i++) {
      if (relation >= moods[i].MIN) {
        return moods[i].LABEL;
      }
    }
    return moods[moods.length - 1].LABEL;
  }

  function factionRelation(state, factionId) {
    const entry = state.factions[factionId];
    return entry && typeof entry.relation === "number" ? entry.relation : 0;
  }

  /* ---------- Calendar ---------- */

  function calendarForTurn(turn) {
    const index = Math.min(turn, C.GAME.TURNS - 1);
    const total = (C.GAME.START_QUARTER - 1) + index;
    return {
      year: C.GAME.START_YEAR + Math.floor(total / C.GAME.QUARTERS_PER_YEAR),
      quarter: (total % C.GAME.QUARTERS_PER_YEAR) + 1
    };
  }

  function syncCalendar(state) {
    const calendar = calendarForTurn(state.turn);
    state.year = calendar.year;
    state.quarter = calendar.quarter;
  }

  /* ---------- Initial state ---------- */

  function createInitialState(difficulty, seed, mode) {
    const diff = C.DIFFICULTIES[difficulty];
    if (!diff) {
      throw new Error("Unknown difficulty: " + difficulty);
    }
    const source = Array.isArray(M4R.DATA.MUNICIPI) && M4R.DATA.MUNICIPI.length > 0 ? M4R.DATA.MUNICIPI : C.MUNICIPI;
    const municipi = source.map(function (entry) {
      const stats = {};
      const base = {};
      for (const key of C.STAT_KEYS) {
        const value = entry.stats && typeof entry.stats[key] === "number" ? entry.stats[key] : C.STAT_MIN;
        stats[key] = value;
        base[key] = value;
      }
      return {
        id: entry.id,
        population: entry.population,
        stats: stats,
        base: base,
        built: [],
        traits: Array.isArray(entry.traits) ? entry.traits.slice() : []
      };
    });
    const factions = {};
    for (const faction of factionList()) {
      factions[faction.id] = { relation: 0 };
    }
    const missions = {};
    for (const mission of missionList()) {
      missions[mission.id] = { status: "active" };
    }
    return {
      v: C.GAME.STATE_VERSION,
      seed: seed,
      rngState: M4R.RNG.hash32(String(seed)),
      difficulty: difficulty,
      mode: mode === undefined || mode === null ? C.GAME.DEFAULT_MODE : mode,
      turn: 0,
      year: C.GAME.START_YEAR,
      quarter: C.GAME.START_QUARTER,
      resources: {
        budget: diff.startBudget,
        consensus: diff.startConsensus,
        transparency: C.GAME.START_TRANSPARENCY,
        energy: C.START_RESOURCES.energy,
        materials: C.START_RESOURCES.materials,
        rp: C.START_RESOURCES.rp,
        euFunds: C.START_RESOURCES.euFunds
      },
      municipi: municipi,
      projects: [],
      factions: factions,
      advisors: [],
      missions: missions,
      flags: {},
      pendingEvents: [],
      eventCooldowns: {},
      history: [],
      reportLog: [],
      sourcesSeen: [],
      ending: null,
      log: [],
      unlocks: { encyclopedia: [], achievements: [] },
      weather: C.GAME.START_WEATHER
    };
  }

  /* ---------- Indicators ---------- */

  /* Computes the four derived values of one municipality from its stats. */
  function deriveMunicipality(stats) {
    const green = mean([stats.trees3, stats.canopy30, stats.park300]);
    const publicHealth = mean([stats.air, stats.cycling, green, C.STAT_MAX - stats.traffic]);
    const carbonIndex = mean([C.STAT_MAX - stats.traffic, stats.publicTransport, stats.cycling, stats.recover]);
    const proximity = mean([stats.publicTransport, stats.cycling, stats.safety, stats.park300]);
    return { green, publicHealth, carbonIndex, proximity };
  }

  function computeIndicators(state) {
    const derived = {
      green: {},
      publicHealth: {},
      carbonIndex: {},
      proximity: {}
    };
    const envRows = [];
    const socialRows = [];
    const circularRows = [];
    const greenRows = [];
    const waterRows = [];
    const reduceRows = [];
    const reuseRows = [];
    const recycleRows = [];
    const recoverRows = [];

    for (const municipio of state.municipi) {
      const stats = municipio.stats;
      const weight = municipio.population;
      const local = deriveMunicipality(stats);
      derived.green[municipio.id] = local.green;
      derived.publicHealth[municipio.id] = local.publicHealth;
      derived.carbonIndex[municipio.id] = local.carbonIndex;
      derived.proximity[municipio.id] = local.proximity;

      const circular = mean([stats.reduce, stats.reuse, stats.recycle, stats.recover]);
      envRows.push({ value: mean([stats.air, local.carbonIndex, local.green, stats.water, circular]), weight: weight });
      socialRows.push({ value: mean([stats.satisfaction, stats.safety, stats.publicTransport, stats.cycling, local.publicHealth]), weight: weight });
      circularRows.push({ value: circular, weight: weight });
      greenRows.push({ value: local.green, weight: weight });
      waterRows.push({ value: stats.water, weight: weight });
      reduceRows.push({ value: stats.reduce, weight: weight });
      reuseRows.push({ value: stats.reuse, weight: weight });
      recycleRows.push({ value: stats.recycle, weight: weight });
      recoverRows.push({ value: stats.recover, weight: weight });
    }

    const transparency = state.resources.transparency;
    const consensus = state.resources.consensus;
    const fiscal = clamp(
      C.INDICATORS.FISCAL_BASE + state.resources.budget / C.INDICATORS.FISCAL_BUDGET_DIVISOR,
      C.INDICATORS.FISCAL_MIN,
      C.INDICATORS.FISCAL_MAX
    );
    const smartResources = clamp(
      (state.resources.energy + state.resources.materials) / C.INDICATORS.SMART_RESOURCES_DIVISOR,
      C.INDICATORS.SMART_RESOURCES_MIN,
      C.INDICATORS.SMART_RESOURCES_MAX
    );

    const greenGlobal = weightedMean(greenRows);
    const waterGlobal = weightedMean(waterRows);

    return {
      E: weightedMean(envRows),
      S: weightedMean(socialRows),
      G: mean([transparency, consensus, fiscal, smartResources]),
      circularity: weightedMean(circularRows),
      wheel: {
        rethink: mean([transparency, consensus]),
        regenerate: mean([greenGlobal, waterGlobal]),
        reduce: weightedMean(reduceRows),
        reuse: weightedMean(reuseRows),
        recycle: weightedMean(recycleRows),
        recover: weightedMean(recoverRows)
      },
      derived: derived
    };
  }

  /* ---------- Action effect pipeline ---------- */

  function isClosedLoop(municipio) {
    for (const key of C.CIRCULAR_STAT_KEYS) {
      if (!(municipio.stats[key] > C.ACTION_PIPELINE.CLOSED_LOOP_THRESHOLD)) {
        return false;
      }
    }
    return true;
  }

  /* Trait multiplier: good traits raise the delta, bad traits lower it. */
  function traitMultiplier(action, municipio) {
    let multiplier = 1;
    for (const traitId of municipio.traits) {
      if (Array.isArray(action.traitsGood) && action.traitsGood.indexOf(traitId) !== -1) {
        multiplier *= C.ACTION_PIPELINE.TRAIT_GOOD_MULTIPLIER;
      }
      if (Array.isArray(action.traitsBad) && action.traitsBad.indexOf(traitId) !== -1) {
        multiplier *= C.ACTION_PIPELINE.TRAIT_BAD_MULTIPLIER;
      }
    }
    return multiplier;
  }

  /* Additive and multiplicative modifiers from hired advisors and faction blocs. */
  function collectModifiers(state, action) {
    let additive = 0;
    let multiplicative = 1;
    const sources = [];
    if (Array.isArray(state.advisors)) {
      for (const entry of state.advisors) {
        const advisor = typeof entry === "string" ? findAdvisor(entry) : entry;
        if (advisor && advisor.modifiers) {
          sources.push(advisor.modifiers);
        }
      }
    }
    if (state.factions && typeof state.factions === "object") {
      for (const factionId of Object.keys(state.factions)) {
        const entry = state.factions[factionId];
        if (entry && entry.modifiers) {
          sources.push(entry.modifiers);
        }
      }
    }
    for (const modifier of sources) {
      if (modifier.additive && typeof modifier.additive[action.branch] === "number") {
        additive += modifier.additive[action.branch];
      }
      if (modifier.multiplicative && typeof modifier.multiplicative[action.branch] === "number") {
        multiplicative *= modifier.multiplicative[action.branch];
      }
    }
    return { additive: additive, multiplicative: multiplicative };
  }

  /* Applies the documented effect pipeline to one stat delta and returns the new stat value. */
  function computeNewStat(state, action, municipio, statKey, baseDelta, difficulty) {
    const current = municipio.stats[statKey];
    let delta = baseDelta;
    delta *= traitMultiplier(action, municipio);
    delta *= 1 - current / C.ACTION_PIPELINE.DIMINISHING_DIVISOR;
    const mods = collectModifiers(state, action);
    delta = (delta + mods.additive) * mods.multiplicative;
    if (delta > 0 && isClosedLoop(municipio)) {
      delta *= 1 + C.ACTION_PIPELINE.CLOSED_LOOP_BONUS;
    }
    if (delta > 0) {
      delta *= C.ACTION_PIPELINE.LOCAL_FOCUS_MULTIPLIER;
      delta *= difficulty.gainMultiplier;
    }
    if (delta < 0) {
      delta *= difficulty.negativeMultiplier;
    }
    return clamp(current + delta, C.STAT_MIN, C.STAT_MAX);
  }

  function applyStatDelta(state, action, municipio, statKey, baseDelta, difficulty) {
    const before = municipio.stats[statKey];
    const after = computeNewStat(state, action, municipio, statKey, baseDelta, difficulty);
    municipio.stats[statKey] = after;
    return after - before;
  }

  /* Applies a resource delta with bounds and the difficulty multiplier on negatives. */
  function applyResourceDelta(state, key, delta, difficulty) {
    if (C.RESOURCE_KEYS.indexOf(key) === -1) {
      throw new Error("Unknown resource key: " + key);
    }
    let value = delta;
    if (value < 0) {
      value *= difficulty.negativeMultiplier;
    }
    let next = state.resources[key] + value;
    const bounds = C.RESOURCE_BOUNDS[key];
    if (bounds) {
      if ("MIN" in bounds) {
        next = Math.max(bounds.MIN, next);
      }
      if ("MAX" in bounds) {
        next = Math.min(bounds.MAX, next);
      }
    }
    if (key === "rp") {
      next = Math.round(next);
    }
    state.resources[key] = next;
    return value;
  }

  /* Applies faction relation deltas and returns the applied changes. */
  function applyFactionDeltas(state, deltas, difficulty) {
    const record = {};
    if (!deltas) {
      return record;
    }
    for (const factionId of Object.keys(deltas)) {
      if (!findFaction(factionId)) {
        continue;
      }
      let delta = deltas[factionId];
      if (delta < 0) {
        delta *= difficulty.negativeMultiplier;
      }
      const before = factionRelation(state, factionId);
      const after = clamp(before + delta, C.FACTIONS.RELATION_MIN, C.FACTIONS.RELATION_MAX);
      if (!state.factions[factionId]) {
        state.factions[factionId] = { relation: 0 };
      }
      state.factions[factionId].relation = after;
      record[factionId] = after - before;
    }
    return record;
  }

  /* ---------- Actions and projects ---------- */

  function maxProjects(state) {
    if (Array.isArray(state.advisors)) {
      for (const entry of state.advisors) {
        const advisor = typeof entry === "string" ? findAdvisor(entry) : entry;
        if (advisor && advisor.extraProjectSlot) {
          return C.GAME.MAX_PROJECTS_WITH_ADVISOR;
        }
      }
    }
    return C.GAME.MAX_PROJECTS;
  }

  function effectiveActionCost(state, action, municipioId) {
    let cost = action.cost;
    if (C.ACTION.DISCOUNT_BRANCHES.indexOf(action.branch) !== -1) {
      const discount = clamp(
        state.resources.materials / C.CIRCULAR_LOOP.DISCOUNT_MATERIALS_DIVISOR,
        C.STAT_MIN,
        C.CIRCULAR_LOOP.DISCOUNT_MAX
      );
      cost *= 1 - discount;
    }
    return cost;
  }

  function isCompleted(state, actionId, municipioId) {
    const municipio = findMunicipio(state, municipioId);
    if (!municipio) {
      return false;
    }
    for (const work of municipio.built) {
      if (work.actionId === actionId) {
        return true;
      }
    }
    return false;
  }

  /* Returns the id of a faction that blocks this action category, or null. */
  function blockingFaction(state, action) {
    const list = factionList();
    for (let i = 0; i < list.length; i++) {
      const faction = list[i];
      if (!faction.blockBranch || faction.blockBranch !== action.branch) {
        continue;
      }
      if (factionRelation(state, faction.id) < C.FACTIONS.BLOCK_THRESHOLD) {
        return faction.id;
      }
    }
    return null;
  }

  /* Returns "ok" or the first blocking reason code for an action. */
  function checkAction(state, actionId, municipioId) {
    if (state.ending) {
      return "ended";
    }
    const action = findAction(actionId);
    if (!action) {
      return "unknownAction";
    }
    if (!findMunicipio(state, municipioId)) {
      return "unknownMunicipio";
    }
    if (!isLocalAction(actionId, municipioId)) {
      return "notLocal";
    }
    if (state.projects.length >= maxProjects(state)) {
      return "maxProjects";
    }
    if (blockingFaction(state, action)) {
      return "factionBlock";
    }
    for (const prerequisite of action.prerequisites) {
      if (!isCompleted(state, prerequisite, municipioId)) {
        return "prerequisites";
      }
    }
    if (state.resources.rp < action.rpCost) {
      return "rp";
    }
    if (state.resources.budget < effectiveActionCost(state, action, municipioId)) {
      return "budget";
    }
    return "ok";
  }

  /* Applies resource, stat, faction and flag blocks that are not part of the action pipeline. */
  function applyEffectsBlock(state, effects, targetId, scope, difficulty) {
    const record = { stats: {}, resources: {}, factions: {}, flags: {} };
    if (!effects) {
      return record;
    }
    const resources = effects.res || effects.resources;
    if (resources) {
      for (const key of Object.keys(resources)) {
        if (C.RESOURCE_KEYS.indexOf(key) !== -1) {
          record.resources[key] = applyResourceDelta(state, key, resources[key], difficulty);
        }
      }
    }
    const stats = effects.stat || effects.deltas;
    if (stats) {
      let targets;
      if (scope === "city") {
        const only = Array.isArray(effects.only) && effects.only.length > 0 ? effects.only : null;
        targets = only ? state.municipi.filter(function (m) { return only.indexOf(m.id) !== -1; }) : state.municipi;
      } else {
        const single = findMunicipio(state, targetId) || state.municipi[0];
        targets = single ? [single] : [];
      }
      for (const municipio of targets) {
        record.stats[municipio.id] = {};
        for (const statKey of Object.keys(stats)) {
          if (C.STAT_KEYS.indexOf(statKey) === -1) {
            continue;
          }
          let delta = stats[statKey];
          if (delta < 0) {
            delta *= difficulty.negativeMultiplier;
          }
          const before = municipio.stats[statKey];
          const after = clamp(before + delta, C.STAT_MIN, C.STAT_MAX);
          municipio.stats[statKey] = after;
          record.stats[municipio.id][statKey] = after - before;
        }
      }
    }
    if (effects.fac) {
      const applied = applyFactionDeltas(state, effects.fac, difficulty);
      for (const factionId of Object.keys(applied)) {
        record.factions[factionId] = applied[factionId];
      }
    }
    if (effects.flags) {
      for (const flagName of Object.keys(effects.flags)) {
        state.flags[flagName] = effects.flags[flagName];
        record.flags[flagName] = effects.flags[flagName];
      }
    }
    return record;
  }

  /* Starts an action on the selected municipality; every effect stays local. */
  function applyAction(state, actionId, municipioId) {
    const code = checkAction(state, actionId, municipioId);
    if (code !== "ok") {
      const messages = {
        ended: "La partita è finita.",
        unknownAction: "Azione sconosciuta: " + actionId,
        unknownMunicipio: "Municipio sconosciuto: " + municipioId,
        notLocal: "Questa azione non è disponibile in questo municipio.",
        maxProjects: "Troppi cantieri aperti: completane uno prima.",
        factionBlock: "Un potere forte blocca questa categoria di azioni.",
        prerequisites: "Manca un'azione prerequisito in questo municipio.",
        rp: "Punti ricerca insufficienti.",
        budget: "Budget insufficiente."
      };
      throw new Error(messages[code]);
    }
    const difficulty = C.DIFFICULTIES[state.difficulty];
    const action = findAction(actionId);
    const targetId = municipioId;
    const cost = effectiveActionCost(state, action, municipioId);
    state.resources.budget -= cost;
    state.resources.rp -= action.rpCost;

    const record = { cost: cost, rpCost: action.rpCost, stats: {}, resources: {}, factions: {} };
    const targets = [findMunicipio(state, municipioId)];
    for (const municipio of targets) {
      record.stats[municipio.id] = {};
      for (const statKey of Object.keys(action.effects.deltas)) {
        record.stats[municipio.id][statKey] = applyStatDelta(state, action, municipio, statKey, action.effects.deltas[statKey], difficulty);
      }
    }
    const resources = action.effects.resources || {};
    for (const key of Object.keys(resources)) {
      if (C.RESOURCE_KEYS.indexOf(key) !== -1) {
        record.resources[key] = applyResourceDelta(state, key, resources[key], difficulty);
      }
    }

    /* Faction side effects of the action, then the automatic branch reactions of each faction. */
    const factionDelta = {};
    if (action.factions) {
      for (const factionId of Object.keys(action.factions)) {
        factionDelta[factionId] = (factionDelta[factionId] || 0) + action.factions[factionId];
      }
    }
    for (const faction of factionList()) {
      if (!Array.isArray(faction.reactions)) {
        continue;
      }
      for (const reaction of faction.reactions) {
        const matchesAction = reaction.action === action.id;
        const matchesBranch = !reaction.action && reaction.branch === action.branch;
        if (matchesAction || matchesBranch) {
          factionDelta[faction.id] = (factionDelta[faction.id] || 0) + reaction.delta;
          state.log.push({
            turn: state.turn,
            kind: "factionReaction",
            factionId: faction.id,
            actionId: action.id,
            delta: reaction.delta,
            text: reaction.text || ""
          });
        }
      }
    }
    const factionRecord = applyFactionDeltas(state, factionDelta, difficulty);
    record.factions = factionRecord;

    const project = {
      id: action.id + "@" + targetId + "@t" + state.turn + "-" + state.reportLog.length,
      actionId: action.id,
      municipioId: targetId,
      startTurn: state.turn,
      turnsLeft: action.duration,
      duration: action.duration,
      upkeep: action.upkeep,
      electric: Boolean(action.electric),
      costPaid: cost
    };
    state.projects.push(project);
    state.reportLog.push({
      turn: state.turn,
      kind: "action",
      id: action.id,
      targetMunicipio: targetId,
      effects: record
    });
    addSources(state, action.sources);
    state.log.push({ turn: state.turn, kind: "action", id: action.id, target: targetId });
    return state;
  }

  /* ---------- Advisors ---------- */

  function advisorSalary(state) {
    let total = 0;
    for (const entry of state.advisors) {
      const advisor = typeof entry === "string" ? findAdvisor(entry) : entry;
      if (advisor && typeof advisor.salary === "number") {
        total += advisor.salary;
      }
    }
    return total;
  }

  function hireAdvisor(state, advisorId) {
    if (state.ending) {
      throw new Error("La partita è finita.");
    }
    const advisor = findAdvisor(advisorId);
    if (!advisor) {
      throw new Error("Consigliere sconosciuto: " + advisorId);
    }
    if (state.advisors.indexOf(advisorId) !== -1) {
      throw new Error("Consigliere già assunto.");
    }
    if (state.advisors.length >= C.ADVISORS.MAX_HIRED) {
      throw new Error("Puoi assumere al massimo " + C.ADVISORS.MAX_HIRED + " consiglieri.");
    }
    state.advisors.push(advisorId);
    state.log.push({ turn: state.turn, kind: "advisorHired", id: advisorId });
    addSources(state, advisor.sources);
    return state;
  }

  function dismissAdvisor(state, advisorId) {
    const index = state.advisors.indexOf(advisorId);
    if (index === -1) {
      throw new Error("Consigliere non assunto: " + advisorId);
    }
    state.advisors.splice(index, 1);
    state.log.push({ turn: state.turn, kind: "advisorDismissed", id: advisorId });
    return state;
  }

  /* ---------- Events ---------- */

  function eventAllowed(state, event, includeSensitive) {
    if (!event || !(event.weight > 0)) {
      return false;
    }
    if (!includeSensitive && Array.isArray(event.tags) && event.tags.indexOf("sensitive") !== -1) {
      return false;
    }
    const cooldownUntil = state.eventCooldowns[event.id];
    if (typeof cooldownUntil === "number" && state.turn < cooldownUntil) {
      return false;
    }
    const conditions = event.conditions || {};
    if (typeof conditions.turnMin === "number" && state.turn < conditions.turnMin) {
      return false;
    }
    if (typeof conditions.turnMax === "number" && state.turn > conditions.turnMax) {
      return false;
    }
    if (Array.isArray(conditions.flagsAll)) {
      for (const flag of conditions.flagsAll) {
        if (!state.flags[flag]) {
          return false;
        }
      }
    }
    if (Array.isArray(conditions.flagsNone)) {
      for (const flag of conditions.flagsNone) {
        if (state.flags[flag]) {
          return false;
        }
      }
    }
    if (conditions.statBelow) {
      for (const statKey of Object.keys(conditions.statBelow)) {
        if (!(cityStatMean(state, statKey) < conditions.statBelow[statKey])) {
          return false;
        }
      }
    }
    if (conditions.statAbove) {
      for (const statKey of Object.keys(conditions.statAbove)) {
        if (!(cityStatMean(state, statKey) > conditions.statAbove[statKey])) {
          return false;
        }
      }
    }
    return true;
  }

  /* Schedules an event that resolves after a number of turns. */
  function schedulePendingEvent(state, entry) {
    state.pendingEvents.push({
      id: entry.id,
      dueTurn: entry.dueTurn,
      municipioId: entry.municipioId || null,
      effects: entry.effects || null,
      sources: Array.isArray(entry.sources) ? entry.sources.slice() : [],
      interactive: false,
      choiceIndex: null
    });
  }

  /* Applies one event (or one of its choices). Used by the draw and by the UI. */
  function applyEvent(state, event, choiceIndex, municipioId) {
    const difficulty = C.DIFFICULTIES[state.difficulty];
    const hasChoices = Array.isArray(event.choices) && event.choices.length > 0;
    const choice = hasChoices ? event.choices[clamp(choiceIndex, 0, event.choices.length - 1)] : null;
    const effects = choice ? choice.effects : event.effects;
    const scope = event.scope || (effects && effects.target) || "city";
    const allowed = event.conditions && Array.isArray(event.conditions.municipi) && event.conditions.municipi.length > 0 ? event.conditions.municipi : null;
    const chosen = municipioId && findMunicipio(state, municipioId) ? municipioId : null;
    const fallback = allowed ? allowed[0] : state.municipi[0].id;
    const targetId = chosen || fallback;
    void scope;
    const record = { stats: {}, resources: {}, factions: {}, flags: {} };
    if (choice && typeof choice.cost === "number" && choice.cost > 0) {
      state.resources.budget -= choice.cost;
      record.cost = choice.cost;
    }
    if (choice && choice.effects && choice.effects.flags) {
      for (const flagName of Object.keys(choice.effects.flags)) {
        state.flags[flagName] = choice.effects.flags[flagName];
      }
    }
    const block = applyEffectsBlock(state, effects, targetId, "target", difficulty);
    record.stats = block.stats;
    record.resources = block.resources;
    record.factions = block.factions;
    record.flags = block.flags;
    if (choice && choice.chain && choice.chain.id) {
      schedulePendingEvent(state, {
        id: choice.chain.id,
        dueTurn: state.turn + (choice.chain.afterTurns || 0),
        municipioId: targetId,
        effects: choice.chain.effects || null,
        sources: choice.chain.sources || []
      });
    }
    state.reportLog.push({
      turn: state.turn,
      kind: "event",
      id: event.id,
      choiceIndex: choiceIndex,
      targetMunicipio: targetId,
      effects: record
    });
    addSources(state, event.sources);
    return record;
  }

  /* Resolves an event from the pool by id and choice index right away. */
  function applyEventChoice(state, eventId, choiceIndex, municipioId) {
    if (state.ending) {
      throw new Error("La partita è finita.");
    }
    const event = eventById(eventId);
    if (!event) {
      throw new Error("Evento sconosciuto: " + eventId);
    }
    applyEvent(state, event, choiceIndex, municipioId);
    state.log.push({ turn: state.turn, kind: "event", id: event.id, target: municipioId || "city", choiceIndex: choiceIndex });
    return state;
  }

  /* Chooses the municipality for a target event from the allowed list. */
  function pickEventTarget(state, event) {
    const conditions = event.conditions || {};
    const allowed = Array.isArray(conditions.municipi) && conditions.municipi.length > 0
      ? state.municipi.filter(function (m) { return conditions.municipi.indexOf(m.id) !== -1; })
      : state.municipi;
    const pool = allowed.length > 0 ? allowed : state.municipi;
    const target = M4R.RNG.pick(state, pool);
    return target ? target.id : null;
  }

  /* Adds a drawn event to pendingEvents and waits for the player's choice. */
  function queueDrawnEvent(state, event) {
    const targetId = pickEventTarget(state, event);
    state.pendingEvents.push({
      id: event.id,
      dueTurn: state.turn,
      municipioId: targetId,
      effects: null,
      sources: [],
      interactive: true,
      choiceIndex: null
    });
    state.log.push({ turn: state.turn, kind: "eventDrawn", id: event.id, target: targetId });
    return event;
  }

  /* Draws the event of this turn. A hostile faction fires its own event first. */
  function drawRandomEvent(state, options) {
    const includeSensitive = !options || options.includeSensitive !== false;
    const difficulty = C.DIFFICULTIES[state.difficulty];
    for (const faction of factionList()) {
      if (!faction.hostileEvent) {
        continue;
      }
      const flagName = "hostile_" + faction.id;
      if (factionRelation(state, faction.id) < C.FACTIONS.BLOCK_THRESHOLD && !state.flags[flagName]) {
        const hostile = eventById(faction.hostileEvent);
        if (hostile) {
          state.flags[flagName] = true;
          queueDrawnEvent(state, hostile);
          return hostile;
        }
      }
    }
    const negative = M4R.RNG.float(state) < difficulty.negativeEventProbability;
    const pool = allEvents().filter(function (event) {
      if (!eventAllowed(state, event, includeSensitive)) {
        return false;
      }
      if (negative) {
        return event.polarity === "negative";
      }
      return event.polarity !== "negative";
    });
    if (pool.length === 0) {
      return null;
    }
    const picked = M4R.RNG.weighted(state, pool, function (event) {
      const rarity = Object.prototype.hasOwnProperty.call(C.EVENTS.RARITY_MULTIPLIER, event.rarity) ? C.EVENTS.RARITY_MULTIPLIER[event.rarity] : 1;
      return event.weight * rarity;
    });
    if (!picked) {
      return null;
    }
    if (picked.cooldownTurns > 0) {
      state.eventCooldowns[picked.id] = state.turn + picked.cooldownTurns;
    }
    return queueDrawnEvent(state, picked);
  }

  /* Resolves an interactive pending event with the player's choice. */
  function resolvePendingEventChoice(state, pendingIndex, choiceIndex) {
    const entry = state.pendingEvents[pendingIndex];
    if (!entry || !entry.interactive) {
      throw new Error("Nessun evento in attesa di scelta.");
    }
    const event = eventById(entry.id);
    if (!event) {
      state.pendingEvents.splice(pendingIndex, 1);
      throw new Error("Evento sconosciuto: " + entry.id);
    }
    const maxIndex = Math.max(0, (event.choices ? event.choices.length : 1) - 1);
    const chosen = clamp(choiceIndex, 0, maxIndex);
    entry.choiceIndex = chosen;
    state.pendingEvents.splice(pendingIndex, 1);
    applyEvent(state, event, chosen, entry.municipioId);
    state.log.push({ turn: state.turn, kind: "event", id: event.id, target: entry.municipioId || "city", choiceIndex: chosen });
    return state;
  }

  function resolvePendingEvents(state) {
    const due = [];
    const keep = [];
    for (const entry of state.pendingEvents) {
      if (entry.dueTurn <= state.turn) {
        due.push(entry);
      } else {
        keep.push(entry);
      }
    }
    state.pendingEvents = keep;
    const difficulty = C.DIFFICULTIES[state.difficulty];
    for (const entry of due) {
      const event = eventById(entry.id);
      if (event && Array.isArray(event.choices) && event.choices.length > 0) {
        const chosen = entry.interactive && typeof entry.choiceIndex === "number" ? entry.choiceIndex : 0;
        applyEvent(state, event, chosen, entry.municipioId);
        state.log.push({ turn: state.turn, kind: "event", id: entry.id, target: entry.municipioId || "city", choiceIndex: chosen, auto: entry.interactive });
        continue;
      }
      const record = { stats: {}, resources: {}, factions: {}, flags: {} };
      let effects = entry.effects;
      if (!effects && event) {
        effects = event.effects || null;
      }
      if (effects) {
        const block = applyEffectsBlock(state, effects, entry.municipioId || state.municipi[0].id, "target", difficulty);
        record.stats = block.stats;
        record.resources = block.resources;
        record.factions = block.factions;
        record.flags = block.flags;
      }
      state.reportLog.push({
        turn: state.turn,
        kind: "pendingEvent",
        id: entry.id,
        targetMunicipio: entry.municipioId || "city",
        effects: record
      });
      addSources(state, entry.sources);
      state.log.push({ turn: state.turn, kind: "pendingEvent", id: entry.id, target: entry.municipioId || "city" });
    }
  }

  /* ---------- Missions ---------- */

  function compare(value, op, target) {
    return op === "<=" ? value <= target : value >= target;
  }

  function cityObjectiveValue(state, indicators, stat) {
    if (stat.indexOf("flag_") === 0) {
      return state.flags[stat.slice(5)] ? 1 : 0;
    }
    if (stat === "municipi_rule330") {
      let count = 0;
      for (const municipio of state.municipi) {
        let meets = true;
        for (const key of C.RULE_3_30_300_KEYS) {
          if (municipio.stats[key] < C.RULE_3_30_300_PASS) {
            meets = false;
          }
        }
        if (meets) {
          count += 1;
        }
      }
      return count;
    }
    if (stat === "municipi_proximity") {
      let count = 0;
      for (const municipio of state.municipi) {
        if (indicators.derived.proximity[municipio.id] >= C.MISSIONS.PROXIMITY_TARGET) {
          count += 1;
        }
      }
      return count;
    }
    if (stat === "citta30_streak") {
      return state.flags.citta30_streak || 0;
    }
    if (C.RESOURCE_KEYS.indexOf(stat) !== -1) {
      return state.resources[stat];
    }
    if (INDICATOR_KEYS.indexOf(stat) !== -1) {
      return indicators[stat];
    }
    if (DERIVED_KEYS.indexOf(stat) !== -1) {
      return weightedMean(state.municipi.map(function (municipio) {
        return { value: indicators.derived[stat][municipio.id], weight: municipio.population };
      }));
    }
    return cityStatMean(state, stat);
  }

  function objectiveMet(state, indicators, objective) {
    if (objective.scope === "municipio") {
      for (const municipio of state.municipi) {
        let value;
        if (DERIVED_KEYS.indexOf(objective.stat) !== -1) {
          value = indicators.derived[objective.stat][municipio.id];
        } else {
          value = municipio.stats[objective.stat];
        }
        if (compare(value, objective.op, objective.value)) {
          return true;
        }
      }
      return false;
    }
    return compare(cityObjectiveValue(state, indicators, objective.stat), objective.op, objective.value);
  }

  /* Applies mission rewards: resources and unlock ids. */
  function applyMissionReward(state, reward) {
    if (!reward) {
      return;
    }
    for (const key of ["rp", "euFunds", "consensus", "transparency", "budget"]) {
      if (typeof reward[key] === "number" && reward[key] !== 0) {
        let next = state.resources[key] + reward[key];
        const bounds = C.RESOURCE_BOUNDS[key];
        if (bounds) {
          if ("MIN" in bounds) {
            next = Math.max(bounds.MIN, next);
          }
          if ("MAX" in bounds) {
            next = Math.min(bounds.MAX, next);
          }
        }
        if (key === "rp") {
          next = Math.round(next);
        }
        state.resources[key] = next;
      }
    }
    if (reward.unlocks) {
      for (const bucket of ["encyclopedia", "achievements"]) {
        const ids = reward.unlocks[bucket];
        if (!Array.isArray(ids)) {
          continue;
        }
        for (const id of ids) {
          if (state.unlocks[bucket].indexOf(id) === -1) {
            state.unlocks[bucket].push(id);
          }
        }
      }
    }
  }

  /* Evaluates secondary missions at the end of a turn. */
  function evaluateMissions(state, indicators) {
    if (!state.missions || typeof state.missions !== "object") {
      state.missions = {};
    }
    for (const mission of missionList()) {
      if (!state.missions[mission.id]) {
        state.missions[mission.id] = { status: "active" };
      }
      const entry = state.missions[mission.id];
      if (entry.status !== "active") {
        continue;
      }
      if (objectiveMet(state, indicators, mission.objective)) {
        entry.status = "done";
        entry.completedTurn = state.turn;
        applyMissionReward(state, mission.reward);
        state.log.push({ turn: state.turn, kind: "missionDone", id: mission.id });
      } else if (state.turn >= mission.objective.byTurn) {
        entry.status = "failed";
        state.log.push({ turn: state.turn, kind: "missionFailed", id: mission.id });
      }
    }
    return state;
  }

  /* ---------- Win, lose, endings ---------- */

  function isLose(state) {
    return state.resources.consensus <= C.LOSE.CONSENSUS_AT_OR_BELOW || state.resources.budget < C.LOSE.BUDGET_BELOW;
  }

  function isWin(indicators) {
    return (
      indicators.E >= C.WIN.E_MIN &&
      indicators.S >= C.WIN.S_MIN &&
      indicators.G >= C.WIN.G_MIN &&
      indicators.circularity >= C.WIN.CIRCULARITY_MIN
    );
  }

  /* Returns the ending id, or null when the game must go on. */
  function computeEnding(state, indicators) {
    if (isLose(state)) {
      return C.ENDINGS.COLLAPSE;
    }
    if (state.turn < C.GAME.TURNS) {
      return null;
    }
    if (isWin(indicators)) {
      if (
        indicators.E >= C.ENDING_THRESHOLDS.NATURA_MIN_ESG &&
        indicators.S >= C.ENDING_THRESHOLDS.NATURA_MIN_ESG &&
        indicators.G >= C.ENDING_THRESHOLDS.NATURA_MIN_ESG
      ) {
        return C.ENDINGS.NATURA;
      }
      return C.ENDINGS.ARCIPELAGO;
    }
    const lowSocial = indicators.S < C.ENDING_THRESHOLDS.EXCLUSION_MAX_SOCIAL;
    if (indicators.E >= C.WIN.E_MIN && lowSocial) {
      return C.ENDINGS.ECO_FORTRESS;
    }
    if (indicators.G >= C.WIN.G_MIN && lowSocial) {
      return C.ENDINGS.SURVEILLED_CITY;
    }
    const fiscal = clamp(
      C.INDICATORS.FISCAL_BASE + state.resources.budget / C.INDICATORS.FISCAL_BUDGET_DIVISOR,
      C.INDICATORS.FISCAL_MIN,
      C.INDICATORS.FISCAL_MAX
    );
    if (fiscal >= C.ENDING_THRESHOLDS.SPA_MIN_FISCAL && indicators.E < C.ENDING_THRESHOLDS.SPA_MAX_ENV) {
      return C.ENDINGS.SPA;
    }
    return C.ENDINGS.USUAL;
  }

  /* ---------- End-turn pipeline ---------- */

  function stepIncome(state, difficulty) {
    const wheel = computeIndicators(state).wheel;
    state.resources.materials = clamp(
      state.resources.materials + wheel.recycle / C.CIRCULAR_LOOP.MATERIALS_DIVISOR,
      C.RESOURCE_BOUNDS.materials.MIN,
      C.RESOURCE_BOUNDS.materials.MAX
    );
    state.resources.energy = clamp(
      state.resources.energy + wheel.recover / C.CIRCULAR_LOOP.ENERGY_DIVISOR,
      C.RESOURCE_BOUNDS.energy.MIN,
      C.RESOURCE_BOUNDS.energy.MAX
    );
    const income = difficulty.incomePerTurn + C.CIRCULAR_LOOP.INCOME_PER_ENERGY * state.resources.energy;
    state.resources.budget += income;
    return income;
  }

  function stepUpkeep(state) {
    let total = 0;
    for (let m = 0; m < state.municipi.length; m++) {
      const municipio = state.municipi[m];
      for (const work of municipio.built) {
        if (work.cityWide && m > 0) {
          continue;
        }
        let upkeep = work.upkeep;
        if (work.electric) {
          const reduction = Math.min(
            C.CIRCULAR_LOOP.ENERGY_UPKEEP_REDUCTION_MAX,
            state.resources.energy / C.CIRCULAR_LOOP.ENERGY_UPKEEP_DIVISOR
          );
          upkeep *= 1 - reduction;
        }
        total += upkeep;
      }
    }
    total += advisorSalary(state);
    state.resources.budget -= total;
    return total;
  }

  function stepProjectProgress(state) {
    const remaining = [];
    const completed = [];
    for (const project of state.projects) {
      project.turnsLeft -= 1;
      if (project.turnsLeft > 0) {
        remaining.push(project);
        continue;
      }
      const action = findAction(project.actionId);
      const maintains = action ? Object.keys(action.effects.deltas) : [];
      const work = {
        actionId: project.actionId,
        completedTurn: state.turn,
        upkeep: project.upkeep,
        electric: Boolean(project.electric),
        maintains: maintains
      };
      let targets;
      if (project.municipioId === "city") {
        targets = state.municipi;
      } else {
        const single = findMunicipio(state, project.municipioId);
        targets = single ? [single] : [];
      }
      for (const municipio of targets) {
        municipio.built.push({
          actionId: work.actionId,
          completedTurn: work.completedTurn,
          upkeep: work.upkeep,
          electric: work.electric,
          cityWide: project.municipioId === "city",
          maintains: work.maintains.slice()
        });
      }
      state.flags["built_" + project.actionId] = true;
      completed.push(project);
      state.log.push({ turn: state.turn, kind: "completion", id: project.actionId, target: project.municipioId });
    }
    state.projects = remaining;
    return completed;
  }

  function stepStatDecay(state) {
    for (const municipio of state.municipi) {
      const maintained = {};
      for (const work of municipio.built) {
        for (const statKey of work.maintains) {
          maintained[statKey] = true;
        }
      }
      for (const statKey of C.STAT_KEYS) {
        if (maintained[statKey]) {
          continue;
        }
        const value = municipio.stats[statKey];
        const base = municipio.base[statKey];
        if (value > base) {
          municipio.stats[statKey] = Math.max(base, value - C.STAT_DECAY_RATE);
        } else if (value < base) {
          municipio.stats[statKey] = Math.min(base, value + C.STAT_DECAY_RATE);
        }
      }
    }
  }

  /* Tracks consecutive turns with a Città 30 program running and no consensus loss. */
  function updateStreaks(state, previousConsensus) {
    let running = false;
    for (const project of state.projects) {
      if (project.actionId === "flagship_citta30") {
        running = true;
      }
    }
    if (!running) {
      for (const municipio of state.municipi) {
        for (const work of municipio.built) {
          if (work.actionId === "flagship_citta30") {
            running = true;
          }
        }
      }
    }
    const streak = state.flags.citta30_streak || 0;
    if (running && state.resources.consensus >= previousConsensus) {
      state.flags.citta30_streak = streak + 1;
    } else {
      state.flags.citta30_streak = 0;
    }
  }

  /* Runs the nine-step end-turn pipeline in the documented order. */
  function endTurn(state, hooks) {
    if (state.ending) {
      throw new Error("La partita è finita.");
    }
    const difficulty = C.DIFFICULTIES[state.difficulty];
    const previousConsensus = state.resources.consensus;
    const options = hooks && hooks.options ? hooks.options : null;
    state.turn += 1;
    syncCalendar(state);

    /* 1. income and circular loop */
    stepIncome(state, difficulty);
    /* 2. upkeep of works and advisor salaries */
    stepUpkeep(state);
    /* 3. project progress */
    stepProjectProgress(state);
    /* 4. stat decay */
    stepStatDecay(state);
    /* 5. pending-event resolution */
    resolvePendingEvents(state);
    /* 6. random event draw */
    drawRandomEvent(state, options);
    /* 7. indicator recomputation, with mission tracking folded in before the history snapshot */
    let indicators = computeIndicators(state);
    updateStreaks(state, previousConsensus);
    if (!isLose(state)) {
      evaluateMissions(state, indicators);
      indicators = computeIndicators(state);
    }
    state.history.push({
      turn: state.turn,
      E: indicators.E,
      S: indicators.S,
      G: indicators.G,
      circularity: indicators.circularity
    });
    /* 8. win/lose check */
    if (state.mode === C.MODES.SANDBOX) {
      state.ending = isLose(state) ? C.ENDINGS.COLLAPSE : null;
    } else {
      state.ending = computeEnding(state, indicators);
    }
    state.log.push({ turn: state.turn, kind: "turn", ending: state.ending });
    /* 9. autosave */
    if (hooks && typeof hooks.autosave === "function") {
      hooks.autosave(state);
    }
    return state;
  }

  /* ---------- Invariants ---------- */

  function fail(message) {
    throw new Error("Invariant failed: " + message);
  }

  function checkFiniteNumber(value, label) {
    if (typeof value !== "number" || !Number.isFinite(value)) {
      fail(label + " must be a finite number");
    }
  }

  function checkStat(value, label) {
    checkFiniteNumber(value, label);
    if (value < C.STAT_MIN || value > C.STAT_MAX) {
      fail(label + " out of range [" + C.STAT_MIN + ", " + C.STAT_MAX + "]");
    }
  }

  function isPlainObject(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }

  function assertInvariants(state) {
    if (!isPlainObject(state)) {
      fail("state must be a plain object");
    }
    for (const key of TOP_LEVEL_KEYS) {
      if (!(key in state)) {
        fail("missing key: " + key);
      }
    }
    if (state.v !== C.GAME.STATE_VERSION) {
      fail("v must be " + C.GAME.STATE_VERSION);
    }
    checkFiniteNumber(state.rngState, "rngState");
    if (!Number.isInteger(state.rngState) || state.rngState < C.GAME.RNG_STATE_MIN || state.rngState > C.GAME.RNG_STATE_MAX) {
      fail("rngState must be a uint32 integer");
    }
    if (!Object.prototype.hasOwnProperty.call(C.DIFFICULTIES, state.difficulty)) {
      fail("unknown difficulty: " + state.difficulty);
    }
    if (typeof state.mode !== "string" || state.mode.length === 0) {
      fail("mode must be a non-empty string");
    }
    checkFiniteNumber(state.year, "year");
    if (!Number.isInteger(state.turn) || state.turn < 0 || state.turn > C.GAME.TURNS) {
      fail("turn must be an integer in [0, " + C.GAME.TURNS + "]");
    }
    if (!Number.isInteger(state.quarter) || state.quarter < C.GAME.START_QUARTER || state.quarter > C.GAME.QUARTERS_PER_YEAR) {
      fail("quarter must be an integer in [1, " + C.GAME.QUARTERS_PER_YEAR + "]");
    }
    if (typeof state.weather !== "string" || state.weather.length === 0) {
      fail("weather must be a non-empty string");
    }
    if (state.ending !== null) {
      const endings = Object.keys(C.ENDINGS).map(function (key) { return C.ENDINGS[key]; });
      if (typeof state.ending !== "string" || endings.indexOf(state.ending) === -1) {
        fail("ending must be null or a known ending id");
      }
    }

    const resources = state.resources;
    if (!isPlainObject(resources)) {
      fail("resources must be an object");
    }
    for (const key of C.RESOURCE_KEYS) {
      if (!(key in resources)) {
        fail("resources missing key: " + key);
      }
      checkFiniteNumber(resources[key], "resources." + key);
    }
    for (const key of Object.keys(C.RESOURCE_BOUNDS)) {
      const bounds = C.RESOURCE_BOUNDS[key];
      if ("MIN" in bounds && resources[key] < bounds.MIN) {
        fail("resources." + key + " below " + bounds.MIN);
      }
      if ("MAX" in bounds && resources[key] > bounds.MAX) {
        fail("resources." + key + " above " + bounds.MAX);
      }
    }
    if (!Number.isInteger(resources.rp)) {
      fail("resources.rp must be an integer");
    }

    if (!Array.isArray(state.municipi) || state.municipi.length === 0) {
      fail("municipi must be a non-empty array");
    }
    for (const municipio of state.municipi) {
      if (!isPlainObject(municipio)) {
        fail("each municipality must be an object");
      }
      if (typeof municipio.id !== "string" || municipio.id.length === 0) {
        fail("municipality id must be a non-empty string");
      }
      const label = "municipality " + municipio.id;
      checkFiniteNumber(municipio.population, label + " population");
      if (municipio.population < 0) {
        fail(label + " population must not be negative");
      }
      if (!isPlainObject(municipio.stats)) {
        fail(label + " stats must be an object");
      }
      if (!isPlainObject(municipio.base)) {
        fail(label + " base must be an object");
      }
      for (const key of C.STAT_KEYS) {
        if (!(key in municipio.stats)) {
          fail(label + " stats missing key: " + key);
        }
        if (!(key in municipio.base)) {
          fail(label + " base missing key: " + key);
        }
        checkStat(municipio.stats[key], label + " stats." + key);
        checkStat(municipio.base[key], label + " base." + key);
      }
      for (const key of Object.keys(municipio.stats)) {
        if (C.STAT_KEYS.indexOf(key) === -1) {
          fail(label + " has unknown stat key: " + key);
        }
      }
      if (!Array.isArray(municipio.built) || !Array.isArray(municipio.traits)) {
        fail(label + " built and traits must be arrays");
      }
      for (const traitId of municipio.traits) {
        if (typeof traitId !== "string") {
          fail(label + " traits must be strings");
        }
      }
      for (const work of municipio.built) {
        if (!isPlainObject(work) || typeof work.actionId !== "string" || !Array.isArray(work.maintains)) {
          fail(label + " built works must have actionId and maintains");
        }
        checkFiniteNumber(work.upkeep, label + " built upkeep");
      }
    }

    for (const key of ARRAY_KEYS) {
      if (!Array.isArray(state[key])) {
        fail(key + " must be an array");
      }
    }
    for (const key of OBJECT_KEYS) {
      if (!isPlainObject(state[key])) {
        fail(key + " must be a plain object");
      }
    }
    for (const factionId of Object.keys(state.factions)) {
      const entry = state.factions[factionId];
      if (!isPlainObject(entry)) {
        fail("factions." + factionId + " must be an object");
      }
      checkFiniteNumber(entry.relation, "factions." + factionId + ".relation");
      if (entry.relation < C.FACTIONS.RELATION_MIN || entry.relation > C.FACTIONS.RELATION_MAX) {
        fail("factions." + factionId + ".relation out of range");
      }
    }
    for (const missionId of Object.keys(state.missions)) {
      const entry = state.missions[missionId];
      if (!isPlainObject(entry) || MISSION_STATUSES.indexOf(entry.status) === -1) {
        fail("missions." + missionId + " needs a status of active, done or failed");
      }
    }
    for (const advisorId of state.advisors) {
      if (typeof advisorId !== "string") {
        fail("advisors must be an array of ids");
      }
    }
    if (state.advisors.length > C.ADVISORS.MAX_HIRED) {
      fail("too many advisors hired");
    }
    for (const entry of state.pendingEvents) {
      if (!isPlainObject(entry) || typeof entry.id !== "string" || typeof entry.dueTurn !== "number") {
        fail("pendingEvents entries need an id and a dueTurn");
      }
    }
    if (!isPlainObject(state.unlocks)) {
      fail("unlocks must be an object");
    }
    if (!Array.isArray(state.unlocks.encyclopedia) || !Array.isArray(state.unlocks.achievements)) {
      fail("unlocks.encyclopedia and unlocks.achievements must be arrays");
    }
    return true;
  }

  /* ---------- Grades, achievements and encyclopedia unlocks (PHASE 4) ---------- */

  /* Letter grade from CONFIG.GRADES over the mean of E, S, G and circularity; collapse is always F. */
  function gradeFor(state, indicators) {
    const ind = indicators || computeIndicators(state);
    if (state && state.ending === C.ENDINGS.COLLAPSE) {
      return "F";
    }
    const score = (ind.E + ind.S + ind.G + ind.circularity) / 4;
    const grades = C.GRADES;
    if (score >= grades.A) {
      return "A";
    }
    if (score >= grades.B) {
      return "B";
    }
    if (score >= grades.C) {
      return "C";
    }
    if (score >= grades.D) {
      return "D";
    }
    return "F";
  }

  /* Looks up a stat-like value: resources, indicators, circularity or population-weighted municipality stat. */
  function statValue(state, indicators, stat) {
    if (stat === "circularity") {
      return indicators.circularity;
    }
    if (stat === "E" || stat === "S" || stat === "G") {
      return indicators[stat];
    }
    if (C.RESOURCE_KEYS.indexOf(stat) !== -1) {
      return state.resources[stat];
    }
    return cityStatMean(state, stat);
  }

  function flagCount(state, prefix) {
    let count = 0;
    for (const key of Object.keys(state.flags)) {
      if (key.indexOf(prefix) === 0 && state.flags[key]) {
        count += 1;
      }
    }
    return count;
  }

  /* Pure predicate evaluating one achievement rule over state and history. */
  function ruleMet(rule, state, indicators) {
    if (!rule) {
      return false;
    }
    if (rule.type === "flag") {
      return Boolean(state.flags[rule.id]);
    }
    if (rule.type === "flagPrefixCount") {
      return flagCount(state, rule.prefix) >= rule.value;
    }
    if (rule.type === "turn") {
      return state.turn >= rule.value;
    }
    if (rule.type === "win") {
      return isWin(indicators);
    }
    if (rule.type === "ending") {
      return state.ending === rule.id;
    }
    if (rule.type === "esgMin") {
      return indicators.E >= rule.value && indicators.S >= rule.value && indicators.G >= rule.value;
    }
    if (rule.type === "stat") {
      return compare(statValue(state, indicators, rule.stat), rule.op, rule.value);
    }
    if (rule.type === "municipiStat") {
      let count = 0;
      for (const municipio of state.municipi) {
        if (municipio.stats[rule.stat] >= rule.value) {
          count += 1;
        }
      }
      return count >= rule.count;
    }
    if (rule.type === "missionDone") {
      return Boolean(state.missions && state.missions[rule.id] && state.missions[rule.id].status === "done");
    }
    if (rule.type === "sources") {
      return state.sourcesSeen.length >= rule.value;
    }
    if (rule.type === "advisors") {
      return state.advisors.length >= rule.value;
    }
    if (rule.type === "both") {
      return rule.rules.every(function (inner) { return ruleMet(inner, state, indicators); });
    }
    return false;
  }

  /* Returns ids of all achievements met in this state, in data order. */
  function evaluateAchievements(state, indicators) {
    const ind = indicators || computeIndicators(state);
    const list = (M4R.DATA && M4R.DATA.ACHIEVEMENTS) || [];
    const earned = [];
    for (const achievement of list) {
      if (ruleMet(achievement.rule, state, ind)) {
        earned.push(achievement.id);
      }
    }
    return earned;
  }

  /* Checks an encyclopedia or case unlock condition. */
  function checkUnlock(unlock, state, indicators) {
    if (!unlock) {
      return true;
    }
    const ind = indicators || computeIndicators(state);
    if (unlock.type === "flag") {
      return Boolean(state.flags[unlock.id]);
    }
    if (unlock.type === "turn") {
      return state.turn >= unlock.value;
    }
    if (unlock.type === "mission") {
      return Boolean(state.missions && state.missions[unlock.id] && state.missions[unlock.id].status === "done");
    }
    if (unlock.type === "stat") {
      return compare(statValue(state, ind, unlock.stat), unlock.op, unlock.value);
    }
    return true;
  }

  M4R.ENGINE = {
    createInitialState: createInitialState,
    computeIndicators: computeIndicators,
    assertInvariants: assertInvariants,
    applyAction: applyAction,
    endTurn: endTurn,
    applyEventChoice: applyEventChoice,
    resolvePendingEventChoice: resolvePendingEventChoice,
    hireAdvisor: hireAdvisor,
    dismissAdvisor: dismissAdvisor,
    evaluateMissions: evaluateMissions,
    objectiveMet: objectiveMet,
    checkAction: checkAction,
    isLocalAction: isLocalAction,
    effectiveActionCost: effectiveActionCost,
    maxProjects: maxProjects,
    isWin: isWin,
    isLose: isLose,
    computeEnding: computeEnding,
    calendarForTurn: calendarForTurn,
    findAction: findAction,
    findAdvisor: findAdvisor,
    findFaction: findFaction,
    eventById: eventById,
    factionMood: factionMood,
    factionRelation: factionRelation,
    advisorSalary: advisorSalary,
    gradeFor: gradeFor,
    ruleMet: ruleMet,
    evaluateAchievements: evaluateAchievements,
    checkUnlock: checkUnlock
  };
})();
