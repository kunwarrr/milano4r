/* data-advisors.js - Five hireable advisors with passive modifiers (M4R.DATA.ADVISORS). */
(function () {
  "use strict";
  const M4R = (globalThis.M4R = globalThis.M4R || {});
  M4R.DATA = M4R.DATA || {};

  M4R.DATA.ADVISORS = [
    {
      id: "ada_consoli", name: "Ada Consoli", role: "Ex assessora alla mobilità",
      personality: "Pragmatica, parla per numeri e non ama le inaugurazioni.", quote: "Se non lo misuri, non è successo.",
      salary: 8, extraProjectSlot: false,
      modifiers: { additive: { reduce: 1, reuse: 1 }, multiplicative: { reduce: 1.15 } },
      desc: "Dà più peso alle azioni che tolgono auto dalla strada.",
      sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "nadia_ferri", name: "Nadia Ferri", role: "Capo di gabinetto",
      personality: "Ossessionata dalle scadenze, ha sempre una checklist in tasca.", quote: "Tre cantieri? Ne gestisco quattro.",
      salary: 12, extraProjectSlot: true,
      modifiers: { additive: {}, multiplicative: {} },
      desc: "Sblocca un quarto cantiere simultaneo.",
      sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "bruno_caimi", name: "Bruno Caimi", role: "Sindacalista in pensione",
      personality: "Sospettoso con i dirigenti, leale con chi si sporca le mani.", quote: "Prima i turni, poi i comunicati.",
      salary: 9, extraProjectSlot: false,
      modifiers: { additive: { recover: 1.5 }, multiplicative: { recover: 1.1 } },
      desc: "Dà più peso alle azioni di recupero di energia e materiali.",
      sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "elsa_vitali", name: "Elsa Vitali", role: "Forestale prestata all'urbanistica",
      personality: "Calma, ostinata, conta gli alberi a memoria.", quote: "Un albero in vista vale più di un rendering.",
      salary: 8, extraProjectSlot: false,
      modifiers: { additive: { regenerate: 1.5 }, multiplicative: { regenerate: 1.1 } },
      desc: "Dà più peso alle azioni di rinaturazione.",
      sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "toto_mancuso", name: "Totò Mancuso", role: "Commercialista con la faccia tosta",
      personality: "Sorridente, spietato con i bilanci altrui.", quote: "Il consenso si misura in euro.",
      salary: 10, extraProjectSlot: false,
      modifiers: { additive: { recycle: 1, recover: 1 }, multiplicative: { recycle: 1.1, reduce: 1.1 } },
      desc: "Dà più peso alle azioni circolari e ai tagli.",
      sources: ["S00"], sourceStatus: "game-hypothesis"
    }
  ];
})();
