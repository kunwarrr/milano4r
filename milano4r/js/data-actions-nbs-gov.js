/* data-actions-nbs-gov.js - Extends M4R.DATA with REGENERATE actions, RETHINK actions and the six flagship programs. */
(function () {
  "use strict";
  const M4R = (globalThis.M4R = globalThis.M4R || {});
  M4R.DATA = M4R.DATA || {};

  const GAME = "Meccanica inventata per il gioco (ipotesi di gioco).";

  const REGENERATE = [
    {
      id: "regen_vertical_forest", branch: "regenerate", name: "Boschi verticali",
      desc: "Facciate e balconi coperti di alberi, con irrigazione a ciclo chiuso.",
      cost: 70, duration: 2, prerequisites: [], rpCost: 1,
      effects: { target: "municipio", deltas: { trees3: 5, canopy30: 6, air: 2, water: 2, satisfaction: 2 }, resources: { materials: -6, consensus: 1 } },
      factions: { ambientalisti: 4, aziende: 1, comitato_parking: 0, suv_lobby: 0, ciclisti_estremi: 1, sindacati: 1 },
      upkeep: 3, traitsGood: ["uffici_e_turisti", "poche_zone_verdi", "in_espansione"], traitsBad: ["zone_dismesse"],
      didYouKnow: "Il Bosco Verticale di Milano è citato come caso di riferimento (S11). I dati di prestazione non sono tra le fonti del progetto.",
      sources: ["S11"], sourceStatus: "cited", inspiredBy: "Milano, Bosco Verticale"
    },
    {
      id: "regen_goccia_park", branch: "regenerate", name: "Parco alla Goccia di Bovisa",
      desc: "Un grande parco pubblico attorno ai gasometri recuperati.",
      cost: 75, duration: 3, prerequisites: [], rpCost: 0,
      effects: { target: "municipio", deltas: { park300: 8, trees3: 6, canopy30: 5, water: 5, air: 2, satisfaction: 3 }, resources: { materials: -6, consensus: 2 } },
      factions: { ambientalisti: 5, aziende: 1, comitato_parking: -2, suv_lobby: -1, ciclisti_estremi: 1, sindacati: 1 },
      upkeep: 4, traitsGood: ["zone_dismesse", "poche_zone_verdi"], traitsBad: ["tanti_parcheggi"],
      didYouKnow: "La Goccia di Bovisa e i suoi gasometri sono descritti da FAI (S09) e dal Politecnico di Milano (S10) come caso di riuso urbano.",
      sources: ["S09", "S10"], sourceStatus: "cited", inspiredBy: "Milano, La Goccia di Bovisa"
    },
    {
      id: "regen_sponge_streets", branch: "regenerate", name: "Pavé che beve e giardini della pioggia",
      desc: "Pavimentazioni permeabili e aiuole che raccolgono l'acqua dei temporali.",
      cost: 65, duration: 2, prerequisites: [], rpCost: 0,
      effects: { target: "municipio", deltas: { water: 9, air: 2, safety: 2, trees3: 1, park300: 1 }, resources: { materials: -8, consensus: 1 } },
      factions: { ambientalisti: 4, comitato_parking: -2, aziende: 1, suv_lobby: -1, ciclisti_estremi: 1, sindacati: 1 },
      upkeep: 3, traitsGood: ["zone_dismesse", "viali_larghi"], traitsBad: ["tanti_parcheggi"],
      didYouKnow: "Le pavimentazioni permeabili sono una misura della sponge city cinese (S07); il caso di Wuhan è descritto in S08. I numeri non sono riportati qui.",
      sources: ["S07", "S08"], sourceStatus: "cited", inspiredBy: "Wuhan, sponge city"
    },
    {
      id: "regen_pollinator_meadows", branch: "regenerate", name: "Prati per gli impollinatori",
      desc: "Aiuole e spartitraffico seminati a fiori selvatici, con sfalcio tardivo.",
      cost: 35, duration: 2, prerequisites: ["regen_sponge_streets"], rpCost: 0,
      effects: { target: "municipio", deltas: { park300: 5, trees3: 2, canopy30: 2, water: 2, satisfaction: 2 }, resources: { consensus: 1 } },
      factions: { ambientalisti: 4, aziende: 0, comitato_parking: -1, suv_lobby: 0, ciclisti_estremi: 1, sindacati: 0 },
      upkeep: 2, traitsGood: ["poche_zone_verdi", "viali_larghi"], traitsBad: ["tanti_parcheggi"],
      didYouKnow: "Caso citato dal brief (S00) senza una fonte verificata nel progetto: dato indicativo, da verificare.",
      sources: [], sourceStatus: "to-verify", inspiredBy: "Berlino, prati per impollinatori"
    },
    {
      id: "regen_bird_nesting", branch: "regenerate", name: "Nidi per falchi e uccelli",
      desc: "Piattaforme di nidificazione sui tetti alti, seguite da biologi cittadini.",
      cost: 30, duration: 2, prerequisites: ["regen_sponge_streets"], rpCost: 1,
      effects: { target: "municipio", deltas: { park300: 2, trees3: 2, canopy30: 1, water: 1, satisfaction: 2, safety: 1 }, resources: { rp: 1, consensus: 1 } },
      factions: { ambientalisti: 3, aziende: 0, comitato_parking: 0, suv_lobby: 0, ciclisti_estremi: 1, sindacati: 0 },
      upkeep: 2, traitsGood: ["uffici_e_turisti", "stazioni_e_uffici"], traitsBad: [],
      didYouKnow: "Caso citato dal brief (S00) senza una fonte verificata nel progetto: dato indicativo, da verificare.",
      sources: [], sourceStatus: "to-verify", inspiredBy: "Londra, nidi per falchi e uccelli"
    },
    {
      id: "regen_wildlife_corridors", branch: "regenerate", name: "Corridoi verdi-azzurri",
      desc: "Siepi, filari e corsi d'acqua collegati per far muovere la fauna in città.",
      cost: 60, duration: 3, prerequisites: ["regen_pollinator_meadows", "regen_bird_nesting"], rpCost: 0,
      effects: { target: "municipio", deltas: { park300: 6, trees3: 5, canopy30: 4, water: 4, air: 2, safety: 1 }, resources: { euFunds: 3, consensus: 1 } },
      factions: { ambientalisti: 5, aziende: -1, comitato_parking: -2, suv_lobby: -1, ciclisti_estremi: 2, sindacati: 0 },
      upkeep: 3, traitsGood: ["poche_zone_verdi", "zone_dismesse"], traitsBad: ["viali_larghi"],
      didYouKnow: "Caso citato dal brief (S00) senza una fonte verificata nel progetto: dato indicativo, da verificare.",
      sources: [], sourceStatus: "to-verify", inspiredBy: "Edmonton e Sydney, corridoi di fauna"
    },
    {
      id: "regen_greywater", branch: "regenerate", name: "Acque grigie in circolo",
      desc: "Lavandini e docce delle scuole riusano l'acqua per i bagni e per il verde.",
      cost: 55, duration: 2, prerequisites: ["regen_sponge_streets"], rpCost: 1,
      effects: { target: "municipio", deltas: { water: 8, reuse: 3, air: 1, satisfaction: 1 }, resources: { materials: 4, energy: 2 } },
      factions: { ambientalisti: 3, aziende: 2, comitato_parking: 0, suv_lobby: 0, ciclisti_estremi: 0, sindacati: 1 },
      upkeep: 3, electric: true, traitsGood: ["case_popolari", "polo_universitario"], traitsBad: ["uffici_e_turisti"],
      didYouKnow: "Caso citato dal brief (S00) senza una fonte verificata nel progetto: dato indicativo, da verificare.",
      sources: [], sourceStatus: "to-verify", inspiredBy: "Dodoma, riuso delle acque grigie"
    },
    {
      id: "regen_three_trees", branch: "regenerate", name: "3 alberi in vista",
      desc: "Un censimento degli alberi e nuove piantumazioni dove le case non ne vedono tre.",
      cost: 50, duration: 2, prerequisites: ["regen_goccia_park", "regen_pollinator_meadows"], rpCost: 0,
      effects: { target: "municipio", deltas: { trees3: 8, canopy30: 5, park300: 5, air: 2, water: 2, satisfaction: 2 }, resources: { consensus: 2, materials: -4 } },
      factions: { ambientalisti: 4, comitato_parking: -1, aziende: 0, suv_lobby: -1, ciclisti_estremi: 1, sindacati: 0 },
      upkeep: 3, traitsGood: ["poche_zone_verdi", "case_popolari"], traitsBad: ["viali_larghi", "tanti_parcheggi"],
      didYouKnow: "La regola 3-30-300 nasce da Konijnendijk (S01): 3 alberi visibili da ogni casa, il 30% di copertura arborea, un parco di qualità entro 300 metri.",
      sources: ["S01"], sourceStatus: "cited", inspiredBy: "Regola 3-30-300"
    }
  ];

  const RETHINK = [
    {
      id: "rethink_open_data", branch: "rethink", name: "Dashboard aperta dei dati",
      desc: "Un portale pubblico con aria, traffico e cantieri aggiornati ogni settimana.",
      cost: 35, duration: 2, prerequisites: [], rpCost: 0,
      effects: { target: "municipio", deltas: { air: 1, traffic: -1, satisfaction: 1 }, resources: { transparency: 8, rp: 1 } },
      factions: { ambientalisti: 2, aziende: 1, suv_lobby: -2, comitato_parking: -1, ciclisti_estremi: 1, sindacati: 1 },
      upkeep: 2, electric: true, traitsGood: ["uffici_e_turisti", "polo_universitario"], traitsBad: [],
      didYouKnow: "Il monitoraggio aperto è un'ipotesi di gioco ispirata ai criteri di governance del brief (S00).",
      sources: ["S00"], sourceStatus: "game-hypothesis", inspiredBy: null
    },
    {
      id: "rethink_participatory_budget", branch: "rethink", name: "Bilancio partecipativo",
      desc: "Una quota del bilancio comunale decisa dai cittadini con un voto online e in presenza.",
      cost: 45, duration: 2, prerequisites: [], rpCost: 0,
      effects: { target: "municipio", deltas: { satisfaction: 3, safety: 1, park300: 1 }, resources: { transparency: 5, consensus: 7 } },
      factions: { ambientalisti: 2, comitato_parking: -1, suv_lobby: -2, aziende: 1, ciclisti_estremi: 1, sindacati: 1 },
      upkeep: 2, traitsGood: ["case_popolari", "periferia_dormitorio"], traitsBad: ["uffici_e_turisti"],
      didYouKnow: "Il bilancio partecipativo è un meccanismo di partecipazione; i dati locali non sono tra le fonti (ipotesi di gioco).",
      sources: ["S00"], sourceStatus: "game-hypothesis", inspiredBy: null
    },
    {
      id: "rethink_assemblies", branch: "rethink", name: "Assemblee di quartiere",
      desc: "Un'assemblea aperta ogni mese per decidere priorità e conflitti di strada.",
      cost: 40, duration: 2, prerequisites: ["rethink_participatory_budget"], rpCost: 0,
      effects: { target: "municipio", deltas: { satisfaction: 4, safety: 2 }, resources: { consensus: 6, transparency: 4 } },
      factions: { ambientalisti: 2, comitato_parking: -2, suv_lobby: -2, aziende: 0, ciclisti_estremi: 1, sindacati: 1 },
      upkeep: 2, traitsGood: ["case_popolari", "poche_zone_verdi"], traitsBad: ["uffici_e_turisti"],
      didYouKnow: "L'Atlante dei Quartieri è un caso del brief (S00) senza una fonte verificata nel progetto: dato indicativo.",
      sources: [], sourceStatus: "to-verify", inspiredBy: "Atlante dei Quartieri, Milano"
    },
    {
      id: "rethink_sensors", branch: "rethink", name: "Rete di sensori aria e traffico",
      desc: "Sensori a basso costo nelle scuole e alle fermate, con dati pubblici.",
      cost: 55, duration: 2, prerequisites: ["rethink_open_data"], rpCost: 1,
      effects: { target: "municipio", deltas: { air: 3, traffic: -2, safety: 1 }, resources: { transparency: 6, rp: 2 } },
      factions: { ambientalisti: 3, aziende: 1, suv_lobby: -2, comitato_parking: 0, ciclisti_estremi: 1, sindacati: 1 },
      upkeep: 3, electric: true, traitsGood: ["polo_universitario", "in_espansione"], traitsBad: [],
      didYouKnow: "La smart city è uno dei sei modelli del brief (S00): qui è misura e gestione dei dati, non vetrina tecnologica.",
      sources: ["S00"], sourceStatus: "cited", inspiredBy: "Smart city"
    },
    {
      id: "rethink_evidence_unit", branch: "rethink", name: "Unità evidenze e impatto",
      desc: "Un ufficio con il Politecnico valuta ogni progetto prima e dopo i lavori.",
      cost: 60, duration: 3, prerequisites: ["rethink_open_data", "rethink_sensors"], rpCost: 2,
      effects: { target: "municipio", deltas: { air: 2, safety: 2, satisfaction: 1, traffic: -1 }, resources: { transparency: 7, rp: 3, euFunds: 2 } },
      factions: { ambientalisti: 2, aziende: 1, sindacati: 1, suv_lobby: -2, comitato_parking: 0, ciclisti_estremi: 1 },
      upkeep: 3, electric: true, traitsGood: ["polo_universitario", "uffici_e_turisti"], traitsBad: [],
      didYouKnow: "La valutazione basata su evidenze è un'ipotesi di gioco sui criteri di governance del brief (S00).",
      sources: ["S00"], sourceStatus: "game-hypothesis", inspiredBy: null
    },
    {
      id: "rethink_school_science", branch: "rethink", name: "Scienza civica a scuola",
      desc: "Studenti misurano aria e alberi del proprio quartiere e pubblicano i risultati.",
      cost: 35, duration: 2, prerequisites: ["rethink_assemblies", "rethink_open_data"], rpCost: 0,
      effects: { target: "municipio", deltas: { air: 2, trees3: 2, satisfaction: 2, safety: 1 }, resources: { consensus: 5, transparency: 4, rp: 2 } },
      factions: { ambientalisti: 3, comitato_parking: -1, suv_lobby: -1, aziende: 0, ciclisti_estremi: 1, sindacati: 1 },
      upkeep: 2, traitsGood: ["case_popolari", "polo_universitario"], traitsBad: [],
      didYouKnow: "La scienza civica è un'ipotesi di gioco ispirata alla partecipazione del brief (S00).",
      sources: ["S00"], sourceStatus: "game-hypothesis", inspiredBy: null
    }
  ];

  const FLAGSHIPS = [
    {
      id: "flagship_citta15", branch: "rethink", flagship: true, name: "Città dei 15 Minuti",
      desc: "Il programma bandiera: servizi essenziali a 15 minuti a piedi o in bici da ogni casa.",
      cost: 110, duration: 4, prerequisites: ["reuse_bike_sharing", "rethink_participatory_budget"], rpCost: 1,
      effects: { target: "city", deltas: { publicTransport: 10, cycling: 10, park300: 10, safety: 10, satisfaction: 10, traffic: -10, air: 8, water: 7, reduce: 5, reuse: 5 }, resources: { consensus: 6, transparency: 4, energy: 14 } },
      factions: { ambientalisti: 4, ciclisti_estremi: 4, aziende: 2, sindacati: 2, suv_lobby: -6, comitato_parking: -5 },
      upkeep: 5, traitsGood: ["uffici_e_turisti", "polo_universitario", "case_popolari"], traitsBad: ["servizi_lontani", "periferia_dormitorio"],
      didYouKnow: "La città dei 15 minuti è definita da Moreno e colleghi (S02): servizi essenziali raggiungibili a piedi o in bici in un quarto d'ora.",
      sources: ["S02"], sourceStatus: "cited", inspiredBy: "Parigi, città dei 15 minuti"
    },
    {
      id: "flagship_biofilica", branch: "regenerate", flagship: true, name: "Città Biofilica",
      desc: "Il programma bandiera: natura diffusa ovunque, con la regola 3-30-300 come bussola.",
      cost: 100, duration: 4, prerequisites: ["regen_goccia_park", "reduce_zone_30"], rpCost: 1,
      effects: { target: "city", deltas: { trees3: 10, canopy30: 10, park300: 10, water: 10, air: 10, satisfaction: 8, safety: 7, reduce: 5, reuse: 5, recover: 5 }, resources: { consensus: 4, euFunds: 4, energy: 14 } },
      factions: { ambientalisti: 6, comitato_parking: -3, aziende: 1, suv_lobby: -2, ciclisti_estremi: 2, sindacati: 1 },
      upkeep: 5, traitsGood: ["poche_zone_verdi", "case_popolari", "in_espansione"], traitsBad: ["zone_dismesse"],
      didYouKnow: "La regola 3-30-300 di Konijnendijk (S01) guida il verde di prossimità: tre alberi in vista, 30% di copertura, un parco entro 300 metri.",
      sources: ["S01"], sourceStatus: "cited", inspiredBy: "Regola 3-30-300"
    },
    {
      id: "flagship_circolare", branch: "recycle", flagship: true, name: "Città Circolare",
      desc: "Il programma bandiera: ridurre, riusare, riciclare e recuperare diventano sistema.",
      cost: 110, duration: 4, prerequisites: ["recycle_battery_workshop", "reuse_bike_sharing"], rpCost: 1,
      effects: { target: "city", deltas: { reduce: 10, reuse: 10, recycle: 10, recover: 10, water: 7, air: 7, satisfaction: 7, publicTransport: 5 }, resources: { materials: 20, energy: 16, consensus: 4, transparency: 4 } },
      factions: { aziende: 3, ambientalisti: 4, sindacati: 3, suv_lobby: -2, comitato_parking: -1, ciclisti_estremi: 1 },
      upkeep: 5, electric: true, traitsGood: ["zone_dismesse", "stazioni_e_uffici"], traitsBad: ["uffici_e_turisti"],
      didYouKnow: "Il brief (S00) chiede i principi dell'economia circolare: Ridurre, Riusare, Riciclare, Recuperare.",
      sources: ["S00"], sourceStatus: "cited", inspiredBy: null
    },
    {
      id: "flagship_citta30", branch: "reduce", flagship: true, name: "Città 30",
      desc: "Il programma bandiera: tutta la città a 30 km/h, con strade scolastiche e piste protette.",
      cost: 100, duration: 4, prerequisites: ["reduce_zone_30", "reuse_bike_sharing"], rpCost: 1,
      effects: { target: "city", deltas: { safety: 10, air: 10, traffic: -10, cycling: 10, publicTransport: 10, satisfaction: 7, water: 5, reduce: 6, reuse: 5, recover: 3 }, resources: { consensus: 2, transparency: 4, energy: 14, materials: 20 } },
      factions: { ambientalisti: 4, ciclisti_estremi: 4, sindacati: 2, suv_lobby: -8, comitato_parking: -6, aziende: -3 },
      upkeep: 4, traitsGood: ["viali_larghi", "case_popolari"], traitsBad: ["periferia_dormitorio", "tanti_parcheggi"],
      didYouKnow: "Bologna Città 30: il bilancio del primo anno parla di mortalità circa dimezzata e nessun pedone ucciso (S05). Sono dati di un solo anno e un'associazione non è prova di causa; i dati ufficiali sono in S06.",
      sources: ["S05", "S06"], sourceStatus: "cited", inspiredBy: "Bologna, Città 30"
    },
    {
      id: "flagship_arcipelago", branch: "rethink", flagship: true, name: "Milano Arcipelago (Milano policentrica)",
      desc: "Il programma bandiera: tanti centri di quartiere collegati, non una sola città che gira attorno al centro.",
      cost: 100, duration: 4, prerequisites: ["recover_depot_solar", "rethink_participatory_budget"], rpCost: 1,
      effects: { target: "city", deltas: { publicTransport: 10, cycling: 10, park300: 10, safety: 8, satisfaction: 10, traffic: -8, water: 7, reuse: 7, reduce: 5, recover: 5, recycle: 5, air: 3 }, resources: { euFunds: 6, consensus: 4, transparency: 4, energy: 14 } },
      factions: { ambientalisti: 3, aziende: 3, sindacati: 3, ciclisti_estremi: 3, comitato_parking: -3, suv_lobby: -4 },
      upkeep: 5, traitsGood: ["periferia_dormitorio", "servizi_lontani", "zone_dismesse"], traitsBad: ["uffici_e_turisti"],
      didYouKnow: "Il brief (S00) cita il modello policentrico e l'arcipelago urbano tra i sei modelli: i valori di gioco sono indicativi.",
      sources: ["S00"], sourceStatus: "cited", inspiredBy: null
    },
    {
      id: "flagship_smart", branch: "rethink", flagship: true, name: "Smart City",
      desc: "Il programma bandiera: sensori, dati aperti e gestione intelligente di energia e materiali.",
      cost: 105, duration: 3, prerequisites: ["rethink_open_data", "recover_depot_solar"], rpCost: 1,
      effects: { target: "city", deltas: { air: 10, traffic: -10, publicTransport: 10, safety: 8, recover: 8, recycle: 7, reuse: 3, reduce: 3, water: 3, satisfaction: 7, cycling: 7 }, resources: { transparency: 12, energy: 22, rp: 2, consensus: 2 } },
      factions: { aziende: 3, ambientalisti: 2, sindacati: 2, suv_lobby: -3, comitato_parking: -1, ciclisti_estremi: 1 },
      upkeep: 5, electric: true, traitsGood: ["uffici_e_turisti", "in_espansione", "stazioni_e_uffici"], traitsBad: ["periferia_dormitorio"],
      didYouKnow: "La smart city è uno dei sei modelli del brief (S00): qui è gestione dei dati e delle risorse, non vetrina tecnologica.",
      sources: ["S00"], sourceStatus: "cited", inspiredBy: null
    }
  ];

  M4R.DATA.ACTIONS = (M4R.DATA.ACTIONS || []).concat(REGENERATE, RETHINK, FLAGSHIPS);
})();
