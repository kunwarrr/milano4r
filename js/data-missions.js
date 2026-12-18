/* data-missions.js - Twelve secondary missions with data-driven objectives and rewards (M4R.DATA.MISSIONS). */
(function () {
  "use strict";
  const M4R = (globalThis.M4R = globalThis.M4R || {});
  M4R.DATA = M4R.DATA || {};

  M4R.DATA.MISSIONS = [
    {
      id: "mission_rule330", name: "Trenta, trenta, trecento",
      desc: "Porta tre municipi sopra la soglia 3-30-300: alberi in vista, copertura arborea, parco vicino.",
      objective: { stat: "municipi_rule330", scope: "city", op: ">=", value: 3, byTurn: 16 },
      reward: { consensus: 3, transparency: 2, unlocks: { achievements: ["rule330"], encyclopedia: ["cap_nbs"] } },
      sources: ["S01"], sourceStatus: "cited"
    },
    {
      id: "mission_proximity", name: "Quartieri a 15 minuti",
      desc: "Quattro municipi con prossimità sopra 70: servizi, piste e parchi a portata di mano.",
      objective: { stat: "municipi_proximity", scope: "city", op: ">=", value: 4, byTurn: 16 },
      reward: { euFunds: 6, consensus: 2, unlocks: { achievements: ["quindici_minuti"], encyclopedia: ["cap_15min"] } },
      sources: ["S02"], sourceStatus: "cited"
    },
    {
      id: "mission_citta30", name: "Città 30 per quattro trimestri",
      desc: "Tieni in piedi il programma Città 30 per quattro turni senza perdere consenso.",
      objective: { stat: "citta30_streak", scope: "city", op: ">=", value: 4, byTurn: 14 },
      reward: { rp: 2, consensus: 3, unlocks: { achievements: ["citta30"] } },
      sources: ["S05"], sourceStatus: "cited"
    },
    {
      id: "mission_dashboard", name: "Dati aperti prima del 2029",
      desc: "Pubblica la dashboard aperta dei dati entro la fine del 2028.",
      objective: { stat: "flag_built_rethink_open_data", scope: "city", op: ">=", value: 1, byTurn: 7 },
      reward: { budget: 150, transparency: 4, rp: 1, unlocks: { achievements: ["open_data"], encyclopedia: ["cap_gov"] } },
      sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "mission_air", name: "Aria più pulita",
      desc: "Porta l'aria media della città sopra 62.",
      objective: { stat: "air", scope: "city", op: ">=", value: 62, byTurn: 16 },
      reward: { consensus: 2, rp: 1, unlocks: { achievements: ["aria"] } },
      sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "mission_transit", name: "Trasporto pubblico d'eccellenza",
      desc: "Porta un municipio sopra 85 di trasporto pubblico.",
      objective: { stat: "publicTransport", scope: "municipio", op: ">=", value: 85, byTurn: 16 },
      reward: { euFunds: 4, consensus: 1, unlocks: { achievements: ["tpl"] } },
      sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "mission_cycling", name: "Ciclabilità da record",
      desc: "Porta un municipio sopra 80 di ciclabilità entro il turno 14.",
      objective: { stat: "cycling", scope: "municipio", op: ">=", value: 80, byTurn: 14 },
      reward: { consensus: 2, rp: 1, unlocks: { achievements: ["bici"] } },
      sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "mission_water", name: "Città spugna",
      desc: "Porta l'acqua e il suolo medi della città sopra 60.",
      objective: { stat: "water", scope: "city", op: ">=", value: 60, byTurn: 16 },
      reward: { budget: 80, euFunds: 5, transparency: 1, unlocks: { achievements: ["spugna"] } },
      sources: ["S07", "S08"], sourceStatus: "cited"
    },
    {
      id: "mission_transparency", name: "Casa di vetro",
      desc: "Porta la trasparenza sopra 70 entro il turno 12.",
      objective: { stat: "transparency", scope: "city", op: ">=", value: 70, byTurn: 12 },
      reward: { rp: 2, consensus: 1, unlocks: { achievements: ["trasparenza"] } },
      sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "mission_circular", name: "Economia circolare",
      desc: "Porta la circolarità media della città sopra 55.",
      objective: { stat: "circularity", scope: "city", op: ">=", value: 55, byTurn: 16 },
      reward: { budget: 120, euFunds: 6, rp: 1, unlocks: { achievements: ["circolare"] } },
      sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "mission_budget", name: "Bilancio in salute",
      desc: "Tieni il budget sopra 300 M€ fino al turno 10.",
      objective: { stat: "budget", scope: "city", op: ">=", value: 300, byTurn: 10 },
      reward: { transparency: 3, unlocks: { achievements: ["bilancio"] } },
      sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "mission_trees", name: "Un albero in vista",
      desc: "Porta un municipio sopra 80 di case con almeno tre alberi in vista.",
      objective: { stat: "trees3", scope: "municipio", op: ">=", value: 80, byTurn: 16 },
      reward: { consensus: 2, rp: 1, unlocks: { achievements: ["trees3"] } },
      sources: ["S01"], sourceStatus: "cited"
    }
  ];
})();
