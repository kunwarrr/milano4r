/* data-factions.js - Six political factions with moods, dated demands, reactions and blocking rules (M4R.DATA.FACTIONS). */
(function () {
  "use strict";
  const M4R = (globalThis.M4R = globalThis.M4R || {});
  M4R.DATA = M4R.DATA || {};

  M4R.DATA.FACTIONS = [
    {
      id: "suv_lobby", name: "Lobby dei SUV",
      desc: "Concessionarie, noleggiatori e automobilisti incalliti. Vivono di pedaggi mancati e posti auto.",
      demands: [
        { turn: 3, text: "Vogliamo più parcheggi in superficie in centro." },
        { turn: 8, text: "Nessun nuovo pedaggio senza una strada alternativa gratuita." },
        { turn: 13, text: "Fate marcia indietro sull'Area C dinamica." }
      ],
      reactions: [
        { branch: "reduce", delta: -1, text: "La lobby dei SUV storce il naso per ogni limite in meno." },
        { branch: "reuse", delta: 1, text: "La lobby dei SUV apprezza il car sharing elettrico." },
        { action: "flagship_citta30", delta: -3, text: "La lobby dei SUV tuona contro Città 30." }
      ],
      blockBranch: "reduce", hostileEvent: null,
      sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "comitato_parking", name: "Comitato \"Non toccate il mio parcheggio\"",
      desc: "Residenti di quartiere che difendono lo stallo sotto casa come un diritto costituzionale.",
      demands: [
        { turn: 2, text: "Un posto auto garantito per ogni famiglia del quartiere." },
        { turn: 7, text: "Ripristinate gli stalli tolti davanti alle scuole." },
        { turn: 12, text: "Referendum su ogni nuova isola pedonale." }
      ],
      reactions: [
        { branch: "reduce", delta: -1, text: "Il comitato dei parcheggi protesta con i volantini." },
        { branch: "regenerate", delta: -1, text: "Il comitato dei parcheggi diffida: quei posti servono." },
        { action: "reduce_pedestrian", delta: -2, text: "Presidio del comitato davanti alla strada chiusa." }
      ],
      blockBranch: null, hostileEvent: "ev_parking_sit_in",
      sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ciclisti_estremi", name: "Ciclisti estremi",
      desc: "Assemblea di ciclisti urbani senza freni. Vogliono piste protette, non strisce di vernice.",
      demands: [
        { turn: 2, text: "Piste protette e continue entro sei mesi." },
        { turn: 8, text: "Nessuna nuova pista senza separazione fisica." },
        { turn: 13, text: "Città 30 totale in tutti i quartieri." }
      ],
      reactions: [
        { branch: "reduce", delta: 1, text: "I ciclisti estremi approvano: finalmente si va piano." },
        { branch: "regenerate", delta: 1, text: "I ciclisti estremi pedalano a vedere il nuovo verde." },
        { action: "reuse_escooters", delta: -2, text: "I ciclisti estremi vedono monopattini ovunque." }
      ],
      blockBranch: null, hostileEvent: "ev_ciclisti_blitz",
      sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "aziende", name: "Associazione delle imprese",
      desc: "Commercianti, artigiani e imprese di logistica. Vogliono strade libere e regole prevedibili.",
      demands: [
        { turn: 4, text: "Fasce di carico e scarico garantite in centro." },
        { turn: 9, text: "Meno bolli e più parcheggi per i furgoni." },
        { turn: 14, text: "Bloccate i cantieri che chiudono le vie commerciali." }
      ],
      reactions: [
        { branch: "reduce", delta: -1, text: "Le imprese lamentano consegne più lente." },
        { branch: "recycle", delta: 1, text: "Le imprese apprezzano i materiali circolari in cantiere." },
        { action: "reduce_area_c_dynamic", delta: -2, text: "Le imprese minacciano di spostare i furgoni fuori città." }
      ],
      blockBranch: "recycle", hostileEvent: null,
      sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ambientalisti", name: "Collettivo ambientalista",
      desc: "Attivisti, genitori e ricercatori. Misurano l'aria davanti alle scuole e non perdonano i rinvii.",
      demands: [
        { turn: 3, text: "Un piano per raggiungere la regola 3-30-300 in tre municipi." },
        { turn: 9, text: "Nessuna colata di cemento nuovo senza verde." },
        { turn: 13, text: "Città Biofilica approvata entro la fine del mandato." }
      ],
      reactions: [
        { branch: "regenerate", delta: 1, text: "Il collettivo ambientalista documenta ogni nuova piantumazione." },
        { branch: "recover", delta: 1, text: "Il collettivo ambientalista applaude il recupero di energia." },
        { action: "regen_vertical_forest", delta: -1, text: "Il collettivo chiede: e gli alberi in strada?" }
      ],
      blockBranch: null, hostileEvent: "ev_ambientalisti_occupano",
      sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "sindacati", name: "Sindacati del trasporto",
      desc: "Macchinisti, autisti e officine. Difendono i turni e il personale pubblico.",
      demands: [
        { turn: 4, text: "Nessun taglio al personale delle officine ATM." },
        { turn: 9, text: "Nuove assunzioni per il servizio notturno." },
        { turn: 14, text: "Il rinnovo del contratto prima dell'estate." }
      ],
      reactions: [
        { branch: "recover", delta: 1, text: "I sindacati vedono nuovo lavoro nelle officine." },
        { branch: "reuse", delta: -1, text: "I sindacati temono esternalizzazioni nei servizi condivisi." },
        { action: "reuse_car_sharing", delta: -1, text: "I sindacati chiedono garanzie sui posti di lavoro." }
      ],
      blockBranch: "reuse", hostileEvent: null,
      sources: ["S00"], sourceStatus: "game-hypothesis"
    }
  ];
})();
