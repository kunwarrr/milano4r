/* config.js - Balance numbers for MILANO 4R, deep-frozen as M4R.CONFIG. */
(function () {
  "use strict";
  const M4R = (globalThis.M4R = globalThis.M4R || {});

  /* Freezes a value and every nested object or array. */
  function deepFreeze(value) {
    if (value === null || typeof value !== "object" || Object.isFrozen(value)) {
      return value;
    }
    Object.freeze(value);
    for (const key of Object.keys(value)) {
      deepFreeze(value[key]);
    }
    return value;
  }

  M4R.CONFIG = deepFreeze({
    GAME: {
      TITLE: "MILANO 4R: Sindaco per Sbaglio",
      STATE_VERSION: 1,
      SAVE_VERSION: 1,
      START_YEAR: 2027,
      START_QUARTER: 1,
      END_YEAR: 2030,
      END_QUARTER: 4,
      TURNS: 16,
      QUARTERS_PER_YEAR: 4,
      START_TRANSPARENCY: 40,
      START_WEATHER: "clear",
      DEFAULT_MODE: "standard",
      MAX_PROJECTS: 3,
      MAX_PROJECTS_WITH_ADVISOR: 4,
      RNG_STATE_MIN: 0,
      RNG_STATE_MAX: 4294967295
    },
    STAT_KEYS: [
      "air",
      "publicTransport",
      "cycling",
      "traffic",
      "satisfaction",
      "safety",
      "trees3",
      "canopy30",
      "park300",
      "water",
      "reduce",
      "reuse",
      "recycle",
      "recover"
    ],
    STAT_GROUPS: {
      mobilita: ["publicTransport", "cycling", "traffic"],
      societa: ["air", "satisfaction", "safety"],
      natura: ["trees3", "canopy30", "park300", "water"],
      circolare: ["reduce", "reuse", "recycle", "recover"]
    },
    STAT_LABELS: {
      air: "Aria",
      publicTransport: "Trasporto pubblico",
      cycling: "Ciclabilità",
      traffic: "Traffico",
      satisfaction: "Soddisfazione",
      safety: "Sicurezza",
      trees3: "3 alberi in vista",
      canopy30: "Copertura arborea",
      park300: "Parco entro 300 m",
      water: "Acqua e suolo",
      reduce: "Ridurre",
      reuse: "Riusare",
      recycle: "Riciclare",
      recover: "Recuperare"
    },
    STAT_MIN: 0,
    STAT_MAX: 100,
    STAT_DECAY_RATE: 0.5,
    RULE_3_30_300_PASS: 80,
    RULE_3_30_300_KEYS: ["trees3", "canopy30", "park300"],
    CIRCULAR_STAT_KEYS: ["reduce", "reuse", "recycle", "recover"],
    RESOURCE_KEYS: [
      "budget",
      "consensus",
      "transparency",
      "energy",
      "materials",
      "rp",
      "euFunds"
    ],
    RESOURCE_LABELS: {
      budget: "Budget",
      consensus: "Consenso",
      transparency: "Trasparenza",
      energy: "Energia",
      materials: "Materiali",
      rp: "RP",
      euFunds: "Fondi UE"
    },
    RESOURCE_BOUNDS: {
      consensus: { MIN: 0, MAX: 100 },
      transparency: { MIN: 0, MAX: 100 },
      energy: { MIN: 0, MAX: 200 },
      materials: { MIN: 0, MAX: 200 },
      rp: { MIN: 0 },
      euFunds: { MIN: 0 }
    },
    START_RESOURCES: {
      energy: 0,
      materials: 0,
      rp: 0,
      euFunds: 0
    },
    DIFFICULTY_ORDER: ["stagista", "assessore", "sindaco", "trenord"],
    DIFFICULTIES: {
      stagista: {
        id: "stagista",
        label: "Stagista",
        startBudget: 800,
        incomePerTurn: 130,
        negativeEventProbability: 0.35,
        startConsensus: 60,
        negativeMultiplier: 1,
        gainMultiplier: 0.62
      },
      assessore: {
        id: "assessore",
        label: "Assessore",
        startBudget: 600,
        incomePerTurn: 110,
        negativeEventProbability: 0.5,
        startConsensus: 50,
        negativeMultiplier: 1,
        gainMultiplier: 0.77
      },
      sindaco: {
        id: "sindaco",
        label: "Sindaco",
        startBudget: 450,
        incomePerTurn: 90,
        negativeEventProbability: 0.6,
        startConsensus: 45,
        negativeMultiplier: 1,
        gainMultiplier: 1
      },
      trenord: {
        id: "trenord",
        label: "Trenord in ritardo",
        startBudget: 350,
        incomePerTurn: 80,
        negativeEventProbability: 0.7,
        startConsensus: 40,
        negativeMultiplier: 2,
        gainMultiplier: 1.18
      }
    },
    MUNICIPI: [
      { id: "M1", population: 90000 },
      { id: "M2", population: 150000 },
      { id: "M3", population: 140000 },
      { id: "M4", population: 160000 },
      { id: "M5", population: 125000 },
      { id: "M6", population: 150000 },
      { id: "M7", population: 160000 },
      { id: "M8", population: 190000 },
      { id: "M9", population: 190000 }
    ],
    UPKEEP: {
      MIN: 2,
      MAX: 5
    },
    CIRCULAR_LOOP: {
      MATERIALS_DIVISOR: 10,
      ENERGY_DIVISOR: 8,
      INCOME_PER_ENERGY: 0.3,
      DISCOUNT_MAX: 0.3,
      DISCOUNT_MATERIALS_DIVISOR: 500,
      ENERGY_UPKEEP_REDUCTION_MAX: 0.5,
      ENERGY_UPKEEP_DIVISOR: 400
    },
    ACTION: {
      CITY_COST_MULTIPLIER: 3,
      DISCOUNT_BRANCHES: ["reduce", "reuse"]
    },
    ACTION_PIPELINE: {
      DIMINISHING_DIVISOR: 150,
      CLOSED_LOOP_THRESHOLD: 50,
      CLOSED_LOOP_BONUS: 0.1,
      TRAIT_GOOD_MULTIPLIER: 1.25,
      TRAIT_BAD_MULTIPLIER: 0.75
    },
    TURN_PIPELINE: [
      "income",
      "upkeep",
      "projectProgress",
      "statDecay",
      "pendingEvents",
      "randomEvent",
      "indicators",
      "winLose",
      "autosave"
    ],
    FACTIONS: {
      RELATION_MIN: -100,
      RELATION_MAX: 100,
      BLOCK_THRESHOLD: -60,
      MOODS: [
        { MIN: 40, LABEL: "Alleata" },
        { MIN: 10, LABEL: "Amichevole" },
        { MIN: -20, LABEL: "Neutra" },
        { MIN: -60, LABEL: "Irritata" },
        { MIN: -100, LABEL: "Ostile" }
      ]
    },
    ADVISORS: {
      MAX_HIRED: 3
    },
    MISSIONS: {
      PROXIMITY_TARGET: 70
    },
    EVENTS: {
      RARITY_MULTIPLIER: { common: 1, rare: 0.35, legendary: 0.08 }
    },
    INDICATORS: {
      MIN: 0,
      MAX: 100,
      FISCAL_BASE: 50,
      FISCAL_BUDGET_DIVISOR: 10,
      FISCAL_MIN: 0,
      FISCAL_MAX: 100,
      SMART_RESOURCES_DIVISOR: 4,
      SMART_RESOURCES_MIN: 0,
      SMART_RESOURCES_MAX: 100
    },
    WIN: {
      E_MIN: 65,
      S_MIN: 65,
      G_MIN: 65,
      CIRCULARITY_MIN: 60
    },
    LOSE: {
      CONSENSUS_AT_OR_BELOW: 0,
      BUDGET_BELOW: -150
    },
    ENDING_THRESHOLDS: {
      NATURA_MIN_ESG: 75,
      EXCLUSION_MAX_SOCIAL: 50,
      SPA_MIN_FISCAL: 65,
      SPA_MAX_ENV: 50
    },
    ENDINGS: {
      COLLAPSE: "collapse",
      NATURA: "milano-in-natura",
      ARCIPELAGO: "milano-arcipelago",
      ECO_FORTRESS: "eco-fortezza",
      SURVEILLED_CITY: "citta-sorvegliata",
      SPA: "milano-spa",
      USUAL: "milano-di-sempre"
    },
    MAP: {
      MIN_SCALE: 0.8,
      MAX_SCALE: 6,
      DRAG_THRESHOLD: 5,
      TRAFFIC_PARTICLE_CAP: 150,
      TRAFFIC_PARTICLE_SPEED: 0.06,
      COMMUTER_DOTS_PER_LINE: 3,
      COMMUTER_SPEED: 0.045,
      PARTICLES_PER_TRAFFIC_STAT: 1.5,
      HEAT_RAMP_STOPS: 9
    },
    TEXT: {
      NO_REPEAT_WINDOW: 10,
      MIN_NARRATOR_LINES: 150,
      MIN_SOCIAL_TEMPLATES: 80,
      MIN_CHAT_TEMPLATES: 100,
      CHAT_DOM_CAP: 60,
      CHAT_JITTER_MIN_MS: 800,
      CHAT_JITTER_MAX_MS: 2500,
      SOCIAL_FEED_MAX: 10,
      HEADLINE_COUNT: 1,
      TRASH_LEVELS: ["soft", "medium", "maximum"],
      TRASH_DENSITY: { soft: 0.35, medium: 0.7, maximum: 1 },
      TEXT_SIZES: [0.9, 1, 1.15],
      DEFAULT_TEXT_SIZE: 1,
      ROOT_FONT_MIN_REM: 1,
      ROOT_FONT_PREFERRED_REM: 0.75,
      ROOT_FONT_VW: 0.4,
      ROOT_FONT_MAX_REM: 1.375
    },
    LIVE: {
      VIEWER_BASE: 340,
      VIEWER_PER_CONSENSUS: 26,
      DONATION_CHANCE_PER_TICK: 0.06,
      DONATION_MIN_GAP_MS: 14000,
      DONATION_AMOUNTS: [2, 3, 5, 7, 10, 15],
      AVATAR_STATES: ["happy", "screaming", "despair", "smug"],
      ANNOUNCE_THROTTLE_MS: 1000
    },
    AUDIO: {
      SCHEDULER_INTERVAL_MS: 25,
      LOOKAHEAD_MS: 100,
      TEMPO_BPM: 140,
      STEPS_PER_BEAT: 4,
      MASTER_GAIN: 0.8,
      MUSIC_GAIN: 0.32,
      SFX_GAIN: 0.8,
      DEFAULT_MUSIC_VOLUME: 0.6,
      DEFAULT_SFX_VOLUME: 0.8,
      COMPRESSOR_THRESHOLD: -18,
      COMPRESSOR_RATIO: 4
    },
    GRADES: {
      A: 85,
      B: 72,
      C: 58,
      D: 42
    },
    MODES: {
      CAMPAIGN: "standard",
      SANDBOX: "sandbox",
      DAILY: "daily",
      TUTORIAL: "tutorial",
      PRESENTATION: "presentation",
      SANDBOX_BUDGET_DEFAULT: 1000,
      SANDBOX_BUDGET_MIN: 300,
      SANDBOX_BUDGET_MAX: 2000,
      DAILY_TIMEZONE: "Europe/Rome",
      PRESENTATION_SEED: "presentazione-2030",
      PRESENTATION_STOPS: 6
    },
    TUTORIAL: {
      STEPS: 6
    },
    MINIGAMES: {
      RECYCLING_SECONDS: 30,
      RECYCLING_ITEM_INTERVAL: 0.85,
      RECYCLING_FALL_SPEED: 1.1,
      QUIZ_QUESTIONS: 3,
      QUIZ_POOL_MIN: 40,
      QUIZ_OPTIONS: 4,
      QUIZ_RP_PER_CORRECT: 1,
      TRANSPORT_TRIPS: 5,
      TRANSPORT_CONSENSUS: 2,
      MAX_PER_YEAR: 1,
      STEP: 0.0166667
    },
    ACHIEVEMENTS: {
      POPUP_MS: 3800
    },
    SAVE: {
      KEY_PREFIX: "m4r:",
      AUTO_KEY: "auto",
      SETTINGS_KEY: "settings",
      DEFAULT_SETTINGS: {
        sensitiveEvents: true,
        profMode: false,
        trashLevel: "medium",
        noFlash: false,
        musicVolume: 0.6,
        sfxVolume: 0.8,
        textSize: 1,
        highContrast: false,
        muted: false
      },
      SLOT_COUNT: 3,
      EXPORT_PREFIX: "M4R1",
      CHECKSUM_LENGTH: 8
    }
  });
})();
