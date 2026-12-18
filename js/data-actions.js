/* data-actions.js - Actions of the four circular branches REDUCE, REUSE, RECYCLE, RECOVER (M4R.DATA.ACTIONS). */
(function () {
  "use strict";
  const M4R = (globalThis.M4R = globalThis.M4R || {});
  M4R.DATA = M4R.DATA || {};

  const GAME = "Meccanica inventata per il gioco (ipotesi di gioco).";

  M4R.DATA.ACTIONS = [
    /* ---------------- REDUCE ---------------- */
    {
      id: "reduce_zone_30", branch: "reduce", name: "Zone 30 di quartiere",
      desc: "Abbassa il limite a 30 km/h nelle strade residenziali e misura gli effetti.",
      cost: 45, duration: 1, prerequisites: [], rpCost: 0,
      effects: { target: "municipio", deltas: { traffic: -5, safety: 5, air: 3, cycling: 2, satisfaction: -1 }, resources: { consensus: -2, transparency: 1 } },
      factions: { suv_lobby: -5, comitato_parking: -4, ambientalisti: 3, ciclisti_estremi: 2, aziende: -1, sindacati: 1 },
      upkeep: 2, traitsGood: ["viali_larghi", "poche_zone_verdi"], traitsBad: ["periferia_dormitorio", "tanti_parcheggi"],
      didYouKnow: "Bologna ha pubblicato il bilancio del primo anno di Città 30 (S05). La cautela vale sempre: un anno è poco e un'associazione non è una prova di causa. I dati ufficiali sono in S06.",
      sources: ["S05", "S06"], sourceStatus: "cited", inspiredBy: "Bologna, Città 30"
    },
    {
      id: "reduce_area_b", branch: "reduce", name: "Area B allargata",
      desc: "Estende la zona a traffico limitato ai quartieri di bordo.",
      cost: 70, duration: 2, prerequisites: ["reduce_zone_30"], rpCost: 0,
      effects: { target: "municipio", deltas: { traffic: -6, air: 4, publicTransport: 2, satisfaction: -2, cycling: 1 }, resources: { consensus: -3, transparency: 1 } },
      factions: { suv_lobby: -6, comitato_parking: -5, aziende: -2, ambientalisti: 4, ciclisti_estremi: 1, sindacati: 1 },
      upkeep: 3, traitsGood: ["uffici_e_turisti", "viali_larghi"], traitsBad: ["tanti_parcheggi", "servizi_lontani"],
      didYouKnow: "Dato indicativo: l'effetto di un allargamento dell'Area B non è tra le fonti del progetto e va verificato.",
      sources: [], sourceStatus: "to-verify", inspiredBy: "Milano, Area B"
    },
    {
      id: "reduce_remote_work", branch: "reduce", name: "Lavoro agile negli uffici pubblici",
      desc: "Due giorni di lavoro da casa a settimana per il personale comunale.",
      cost: 30, duration: 1, prerequisites: [], rpCost: 0,
      effects: { target: "municipio", deltas: { traffic: -4, air: 2, satisfaction: 1, water: 1 }, resources: { transparency: 1, energy: -2 } },
      factions: { aziende: -2, sindacati: 2, suv_lobby: -3, ambientalisti: 2, comitato_parking: -1, ciclisti_estremi: 0 },
      upkeep: 2, traitsGood: ["uffici_e_turisti", "stazioni_e_uffici"], traitsBad: ["case_popolari"],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis", inspiredBy: null
    },
    {
      id: "reduce_park_ride", branch: "reduce", name: "Parcheggi scambiatori",
      desc: "Parcheggi custoditi accanto ai capolinea della metro, con navetta gratuita.",
      cost: 55, duration: 2, prerequisites: ["reduce_remote_work"], rpCost: 0,
      effects: { target: "municipio", deltas: { publicTransport: 4, traffic: -4, air: 2, satisfaction: 1, water: -1 }, resources: { materials: -4, consensus: 1 } },
      factions: { comitato_parking: 3, suv_lobby: 2, ambientalisti: -2, ciclisti_estremi: -2, aziende: 1, sindacati: 1 },
      upkeep: 3, traitsGood: ["servizi_lontani", "stazioni_e_uffici"], traitsBad: ["poche_zone_verdi"],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis", inspiredBy: null
    },
    {
      id: "reduce_pedestrian", branch: "reduce", name: "Isole pedonali",
      desc: "Chiude al traffico alcune vie commerciali e le riempie di panchine e tavolini.",
      cost: 60, duration: 2, prerequisites: ["reduce_zone_30"], rpCost: 0,
      effects: { target: "municipio", deltas: { traffic: -4, air: 3, safety: 4, satisfaction: 2, cycling: 3, water: 2 }, resources: { consensus: 1, transparency: 1 } },
      factions: { suv_lobby: -5, comitato_parking: -4, aziende: -3, ambientalisti: 3, ciclisti_estremi: 2, sindacati: 1 },
      upkeep: 3, traitsGood: ["uffici_e_turisti", "viali_larghi"], traitsBad: ["tanti_parcheggi", "periferia_dormitorio"],
      didYouKnow: "Le isole pedonali sono un modello noto: la valutazione degli effetti dipende dai dati locali, qui non citati (ipotesi di gioco).",
      sources: ["S00"], sourceStatus: "game-hypothesis", inspiredBy: null
    },
    {
      id: "reduce_area_c_dynamic", branch: "reduce", name: "Area C a prezzo dinamico",
      desc: "Il pedaggio di ingresso sale quando l'aria è peggiore e scende di notte.",
      cost: 75, duration: 2, prerequisites: ["reduce_area_b", "reduce_pedestrian"], rpCost: 1,
      effects: { target: "municipio", deltas: { traffic: -7, air: 4, publicTransport: 3, satisfaction: -2 }, resources: { euFunds: 4, consensus: -3, transparency: 1 } },
      factions: { suv_lobby: -6, comitato_parking: -5, aziende: -4, ambientalisti: 4, ciclisti_estremi: 2, sindacati: 2 },
      upkeep: 3, traitsGood: ["uffici_e_turisti", "stazioni_e_uffici"], traitsBad: ["tanti_parcheggi", "servizi_lontani"],
      didYouKnow: "Dato indicativo: la tariffazione dinamica è un'ipotesi di gioco, non un dato di Area C.",
      sources: [], sourceStatus: "to-verify", inspiredBy: "Milano, Area C"
    },
    {
      id: "reduce_school_streets", branch: "reduce", name: "Strade scolastiche",
      desc: "Davanti alle scuole il traffico si ferma negli orari di entrata e uscita.",
      cost: 45, duration: 2, prerequisites: ["reduce_zone_30", "reduce_pedestrian"], rpCost: 0,
      effects: { target: "municipio", deltas: { safety: 6, air: 2, traffic: -3, satisfaction: 3, cycling: 2 }, resources: { consensus: 2 } },
      factions: { ambientalisti: 3, suv_lobby: -2, comitato_parking: -3, aziende: -1, ciclisti_estremi: 2, sindacati: 1 },
      upkeep: 2, traitsGood: ["case_popolari", "periferia_dormitorio"], traitsBad: ["tanti_parcheggi"],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis", inspiredBy: null
    },
    {
      id: "reduce_night_logistics", branch: "reduce", name: "Logistica notturna regolata",
      desc: "Fasce orarie e mezzi silenziosi per le consegne nel centro.",
      cost: 65, duration: 3, prerequisites: ["reduce_area_b", "reduce_remote_work"], rpCost: 1,
      effects: { target: "municipio", deltas: { traffic: -5, air: 3, safety: 2, satisfaction: -1 }, resources: { consensus: -2, transparency: 1, materials: 3 } },
      factions: { aziende: -3, sindacati: -4, comitato_parking: 2, suv_lobby: 2, ambientalisti: 2, ciclisti_estremi: 1 },
      upkeep: 3, traitsGood: ["uffici_e_turisti", "stazioni_e_uffici"], traitsBad: ["case_popolari"],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis", inspiredBy: null
    },

    /* ---------------- REUSE ---------------- */
    {
      id: "reuse_bike_sharing", branch: "reuse", name: "Bike sharing di quartiere",
      desc: "Rastrelliere e bici condivise accanto a ogni fermata della metro.",
      cost: 40, duration: 1, prerequisites: [], rpCost: 0,
      effects: { target: "municipio", deltas: { cycling: 6, publicTransport: 3, traffic: -2, air: 2, safety: 1 }, resources: { consensus: 2, materials: -5 } },
      factions: { ciclisti_estremi: 5, ambientalisti: 2, suv_lobby: -2, comitato_parking: -2, aziende: 1, sindacati: 1 },
      upkeep: 2, traitsGood: ["polo_universitario", "in_espansione"], traitsBad: ["servizi_lontani", "periferia_dormitorio"],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis", inspiredBy: null
    },
    {
      id: "reuse_car_sharing", branch: "reuse", name: "Car sharing elettrico",
      desc: "Auto condivise elettriche nei posti auto già esistenti, prenotabili dal telefono.",
      cost: 55, duration: 2, prerequisites: ["reuse_bike_sharing"], rpCost: 0,
      effects: { target: "municipio", deltas: { traffic: -4, air: 3, publicTransport: 2, satisfaction: 1 }, resources: { energy: -5, consensus: 1 } },
      factions: { suv_lobby: -3, aziende: 1, ambientalisti: 3, sindacati: 1, comitato_parking: -2, ciclisti_estremi: 1 },
      upkeep: 3, electric: true, traitsGood: ["uffici_e_turisti", "in_espansione"], traitsBad: ["servizi_lontani"],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis", inspiredBy: null
    },
    {
      id: "reuse_atm_vehicles", branch: "reuse", name: "Bus ritirati rimessi in strada",
      desc: "Revisione e revamping dei mezzi accantonati invece dell'acquisto di bus nuovi.",
      cost: 50, duration: 2, prerequisites: ["reuse_bike_sharing"], rpCost: 1,
      effects: { target: "municipio", deltas: { publicTransport: 5, air: 2, traffic: -2, recover: 3 }, resources: { materials: 5 } },
      factions: { sindacati: 4, ambientalisti: 2, aziende: 1, suv_lobby: -1, comitato_parking: 0, ciclisti_estremi: 0 },
      upkeep: 3, traitsGood: ["stazioni_e_uffici", "servizi_lontani"], traitsBad: ["uffici_e_turisti"],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis", inspiredBy: null
    },
    {
      id: "reuse_refurb_bikes", branch: "reuse", name: "Biciclette rigenerate",
      desc: "Le bici dimenticate nei depositi tornano in strada dopo una revisione.",
      cost: 35, duration: 1, prerequisites: ["reuse_bike_sharing"], rpCost: 0,
      effects: { target: "municipio", deltas: { cycling: 5, reuse: 5, satisfaction: 2, air: 1 }, resources: { materials: -3, consensus: 1 } },
      factions: { ciclisti_estremi: 4, ambientalisti: 2, aziende: -1, suv_lobby: -1, comitato_parking: 0, sindacati: 1 },
      upkeep: 2, traitsGood: ["polo_universitario", "case_popolari"], traitsBad: ["viali_larghi"],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis", inspiredBy: null
    },
    {
      id: "reuse_cycle_lanes", branch: "reuse", name: "Piste ciclabili vere",
      desc: "Corsie protette e continue, non strisce di vernice tra le auto in sosta.",
      cost: 65, duration: 2, prerequisites: ["reuse_refurb_bikes", "reuse_bike_sharing"], rpCost: 0,
      effects: { target: "municipio", deltas: { cycling: 7, safety: 3, traffic: -3, air: 2, publicTransport: 1 }, resources: { consensus: 1, materials: -5 } },
      factions: { ciclisti_estremi: 6, ambientalisti: 3, suv_lobby: -4, comitato_parking: -3, aziende: -1, sindacati: 1 },
      upkeep: 3, traitsGood: ["viali_larghi", "in_espansione", "polo_universitario"], traitsBad: ["periferia_dormitorio", "tanti_parcheggi"],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis", inspiredBy: null
    },
    {
      id: "reuse_escooters", branch: "reuse", name: "Monopattini regolati",
      desc: "Flotta autorizzata, velox limitati e divieto di sosta sui marciapiedi.",
      cost: 25, duration: 1, prerequisites: ["reuse_bike_sharing"], rpCost: 0,
      effects: { target: "municipio", deltas: { cycling: 3, traffic: -2, safety: 1, air: 1 }, resources: { consensus: -2, transparency: 1 } },
      factions: { ciclisti_estremi: -2, ambientalisti: 1, suv_lobby: -1, comitato_parking: 1, aziende: 1, sindacati: 0 },
      upkeep: 2, traitsGood: ["uffici_e_turisti", "polo_universitario"], traitsBad: ["case_popolari"],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis", inspiredBy: null
    },
    {
      id: "reuse_integrated_fare", branch: "reuse", name: "Tariffa unica integrata",
      desc: "Un solo biglietto per metro, bus e treni suburbani dentro la città.",
      cost: 50, duration: 2, prerequisites: ["reuse_atm_vehicles", "reuse_escooters"], rpCost: 1,
      effects: { target: "municipio", deltas: { publicTransport: 6, satisfaction: 4, traffic: -2, air: 1 }, resources: { euFunds: 3, consensus: 2 } },
      factions: { sindacati: 3, aziende: 2, ambientalisti: 1, suv_lobby: -2, comitato_parking: -1, ciclisti_estremi: 1 },
      upkeep: 3, traitsGood: ["stazioni_e_uffici", "servizi_lontani"], traitsBad: ["uffici_e_turisti"],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis", inspiredBy: null
    },
    {
      id: "reuse_depots", branch: "reuse", name: "Depositi condivisi di quartiere",
      desc: "Un magazzino comunale dove gli attrezzi si prestano e i materiali si riusano.",
      cost: 45, duration: 2, prerequisites: ["reuse_refurb_bikes"], rpCost: 0,
      effects: { target: "municipio", deltas: { satisfaction: 3, traffic: -3, reuse: 6, air: 2 }, resources: { consensus: 2, materials: -6 } },
      factions: { aziende: 1, comitato_parking: -2, ambientalisti: 2, ciclisti_estremi: 1, sindacati: 1, suv_lobby: -1 },
      upkeep: 2, traitsGood: ["case_popolari", "periferia_dormitorio"], traitsBad: ["uffici_e_turisti"],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis", inspiredBy: null
    },

    /* ---------------- RECYCLE ---------------- */
    {
      id: "recycle_battery_workshop", branch: "recycle", name: "Officina batterie e bus",
      desc: "Recupero delle batterie dei bus elettrici a fine vita, con un laboratorio in città.",
      cost: 60, duration: 2, prerequisites: [], rpCost: 1,
      effects: { target: "municipio", deltas: { recycle: 8, recover: 3, air: 2, water: 1 }, resources: { materials: 10, rp: 1 } },
      factions: { sindacati: 3, aziende: 2, ambientalisti: 2, suv_lobby: 0, comitato_parking: 0, ciclisti_estremi: 0 },
      upkeep: 3, traitsGood: ["stazioni_e_uffici", "zone_dismesse"], traitsBad: ["uffici_e_turisti"],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis", inspiredBy: null
    },
    {
      id: "recycle_construction_materials", branch: "recycle", name: "Banca dei materiali edili",
      desc: "Travi, mattoni e infissi dei cantieri smontati tornano in circolo.",
      cost: 45, duration: 2, prerequisites: [], rpCost: 0,
      effects: { target: "municipio", deltas: { recycle: 6, reuse: 3, traffic: -1, air: 1 }, resources: { materials: 12, consensus: 1 } },
      factions: { aziende: 3, ambientalisti: 2, sindacati: 1, suv_lobby: 0, comitato_parking: 0, ciclisti_estremi: 0 },
      upkeep: 2, traitsGood: ["zone_dismesse", "in_espansione"], traitsBad: ["poche_zone_verdi"],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis", inspiredBy: null
    },
    {
      id: "recycle_atm_workshop", branch: "recycle", name: "Officina circolare ATM",
      desc: "Un'officina interna che ripara componenti dei mezzi e recupera i ricambi.",
      cost: 70, duration: 3, prerequisites: ["recycle_battery_workshop"], rpCost: 1,
      effects: { target: "municipio", deltas: { recycle: 8, recover: 4, publicTransport: 3, air: 1 }, resources: { materials: 12, rp: 1 } },
      factions: { sindacati: 5, aziende: 2, ambientalisti: 2, suv_lobby: 0, comitato_parking: 0, ciclisti_estremi: 0 },
      upkeep: 4, electric: true, traitsGood: ["zone_dismesse", "stazioni_e_uffici"], traitsBad: ["uffici_e_turisti"],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis", inspiredBy: null
    },
    {
      id: "recycle_depot_sorting", branch: "recycle", name: "Differenziata nei depositi",
      desc: "Isola ecologica interna ai depositi del trasporto pubblico.",
      cost: 35, duration: 1, prerequisites: ["recycle_construction_materials"], rpCost: 0,
      effects: { target: "municipio", deltas: { recycle: 6, reduce: 2, water: 1, satisfaction: 2 }, resources: { materials: 6, consensus: 1 } },
      factions: { ambientalisti: 3, sindacati: 2, aziende: 1, suv_lobby: 0, comitato_parking: 0, ciclisti_estremi: 0 },
      upkeep: 2, traitsGood: ["stazioni_e_uffici", "case_popolari"], traitsBad: ["uffici_e_turisti"],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis", inspiredBy: null
    },
    {
      id: "recycle_tires", branch: "recycle", name: "Pneumatici fuori uso",
      desc: "Il consorzio raccoglie gli pneumatici e li trasforma in asfalto silenzioso.",
      cost: 55, duration: 2, prerequisites: ["recycle_depot_sorting"], rpCost: 1,
      effects: { target: "municipio", deltas: { recycle: 6, water: 2, air: 2, safety: 1 }, resources: { materials: 9 } },
      factions: { aziende: 2, ambientalisti: 3, sindacati: 1, suv_lobby: 0, comitato_parking: 0, ciclisti_estremi: 0 },
      upkeep: 3, traitsGood: ["zone_dismesse", "viali_larghi"], traitsBad: ["uffici_e_turisti"],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis", inspiredBy: null
    },
    {
      id: "recycle_asphalt", branch: "recycle", name: "Asfalto riciclato",
      desc: "Fresato e riusato in cantiere per strade nuove, con meno scavi e meno polveri.",
      cost: 60, duration: 2, prerequisites: ["recycle_construction_materials", "recycle_tires"], rpCost: 0,
      effects: { target: "municipio", deltas: { recycle: 7, air: 2, traffic: -1, safety: 2 }, resources: { materials: 8, consensus: 1 } },
      factions: { aziende: 3, comitato_parking: 1, ambientalisti: 2, suv_lobby: 1, ciclisti_estremi: 0, sindacati: 1 },
      upkeep: 3, traitsGood: ["viali_larghi", "periferia_dormitorio"], traitsBad: ["poche_zone_verdi"],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis", inspiredBy: null
    },
    {
      id: "recycle_seat_fabric", branch: "recycle", name: "Tessuti dei sedili",
      desc: "I rivestimenti dei sedili dismessi diventano borse, divise e isolanti.",
      cost: 40, duration: 2, prerequisites: ["recycle_atm_workshop"], rpCost: 0,
      effects: { target: "municipio", deltas: { recycle: 6, reuse: 3, satisfaction: 1, air: 1 }, resources: { materials: 7 } },
      factions: { sindacati: 2, aziende: 2, ambientalisti: 2, suv_lobby: 0, comitato_parking: 0, ciclisti_estremi: 0 },
      upkeep: 2, traitsGood: ["zone_dismesse", "polo_universitario"], traitsBad: [],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis", inspiredBy: null
    },
    {
      id: "recycle_research_center", branch: "recycle", name: "Centro ricerche materie prime seconde",
      desc: "Un centro con il Politecnico studia come sostituire le materie prime vergini.",
      cost: 85, duration: 3, prerequisites: ["recycle_atm_workshop", "recycle_asphalt"], rpCost: 2,
      effects: { target: "municipio", deltas: { recycle: 9, recover: 3, water: 2, air: 1 }, resources: { rp: 2, euFunds: 5, materials: 10 } },
      factions: { aziende: 3, ambientalisti: 3, sindacati: 1, suv_lobby: 0, comitato_parking: 0, ciclisti_estremi: 0 },
      upkeep: 4, electric: true, traitsGood: ["polo_universitario", "zone_dismesse"], traitsBad: ["periferia_dormitorio"],
      didYouKnow: "La ricerca sulle materie prime seconde è un tema europeo; i fondi FC4R non sono tra le fonti del progetto (ipotesi di gioco).",
      sources: [], sourceStatus: "game-hypothesis", inspiredBy: null
    },

    /* ---------------- RECOVER ---------------- */
    {
      id: "recover_braking_energy", branch: "recover", name: "Energia dai freni della metro",
      desc: "Il freno rigenerativo delle linee M1 e M2 rimanda corrente in rete.",
      cost: 80, duration: 3, prerequisites: [], rpCost: 1,
      effects: { target: "municipio", deltas: { recover: 8, air: 2, water: 1 }, resources: { energy: 8, transparency: 1 } },
      factions: { sindacati: 2, aziende: 1, ambientalisti: 2, suv_lobby: 0, comitato_parking: 0, ciclisti_estremi: 0 },
      upkeep: 4, electric: true, traitsGood: ["stazioni_e_uffici", "zone_dismesse"], traitsBad: ["periferia_dormitorio"],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis", inspiredBy: null
    },
    {
      id: "recover_depot_solar", branch: "recover", name: "Solar sui depositi",
      desc: "Tetti dei depositi coperti di pannelli per alimentare officine e ricariche.",
      cost: 65, duration: 2, prerequisites: [], rpCost: 0,
      effects: { target: "municipio", deltas: { recover: 6, air: 3, water: 1 }, resources: { energy: 10 } },
      factions: { aziende: 2, ambientalisti: 2, sindacati: 1, suv_lobby: 0, comitato_parking: 0, ciclisti_estremi: 0 },
      upkeep: 3, electric: true, traitsGood: ["zone_dismesse", "in_espansione"], traitsBad: ["uffici_e_turisti"],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis", inspiredBy: null
    },
    {
      id: "recover_rail_yards", branch: "recover", name: "Scali ferroviari dismessi",
      desc: "Gli scali abbandonati diventano parchi e quartieri aperti alla città.",
      cost: 75, duration: 3, prerequisites: ["recover_depot_solar"], rpCost: 0,
      effects: { target: "municipio", deltas: { recover: 6, park300: 5, water: 4, satisfaction: 3, air: 2, trees3: 2 }, resources: { materials: 8, consensus: 2 } },
      factions: { ambientalisti: 4, aziende: 1, comitato_parking: -2, suv_lobby: -1, ciclisti_estremi: 2, sindacati: 1 },
      upkeep: 4, traitsGood: ["zone_dismesse", "poche_zone_verdi"], traitsBad: ["uffici_e_turisti", "tanti_parcheggi"],
      didYouKnow: "Gli scali ferroviari di Milano sono un caso reale; i dati di progetto non sono tra le fonti (dato indicativo).",
      sources: [], sourceStatus: "to-verify", inspiredBy: "Milano, scali ferroviari"
    },
    {
      id: "recover_waste_heat", branch: "recover", name: "Calore dai data center",
      desc: "Il calore dei server scalda piscine comunali e case popolari vicine.",
      cost: 70, duration: 2, prerequisites: ["recover_braking_energy"], rpCost: 1,
      effects: { target: "municipio", deltas: { recover: 7, air: 2, water: 2, satisfaction: 1 }, resources: { energy: 6, transparency: 1 } },
      factions: { aziende: 2, ambientalisti: 2, sindacati: 1, suv_lobby: 0, comitato_parking: 0, ciclisti_estremi: 0 },
      upkeep: 3, electric: true, traitsGood: ["uffici_e_turisti", "zone_dismesse"], traitsBad: ["periferia_dormitorio"],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis", inspiredBy: null
    },
    {
      id: "recover_biomethane", branch: "recover", name: "Biometano per i bus",
      desc: "La frazione organica dei rifiuti diventa carburante per i mezzi pubblici.",
      cost: 70, duration: 3, prerequisites: ["recover_waste_heat"], rpCost: 0,
      effects: { target: "municipio", deltas: { recover: 7, publicTransport: 3, air: 3, traffic: -1 }, resources: { energy: 5, materials: 5 } },
      factions: { sindacati: 4, aziende: 1, ambientalisti: 2, suv_lobby: -1, comitato_parking: 0, ciclisti_estremi: 1 },
      upkeep: 4, electric: true, traitsGood: ["stazioni_e_uffici", "zone_dismesse"], traitsBad: ["uffici_e_turisti"],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis", inspiredBy: null
    },
    {
      id: "recover_brownfield", branch: "recover", name: "Ex aree industriali",
      desc: "Bonifica e riuso delle aree industriali abbandonate, con verde e servizi.",
      cost: 80, duration: 3, prerequisites: ["recover_rail_yards", "recover_depot_solar"], rpCost: 0,
      effects: { target: "municipio", deltas: { recover: 6, reuse: 4, trees3: 4, water: 4, satisfaction: 2, park300: 3 }, resources: { euFunds: 4, materials: 6 } },
      factions: { aziende: 2, ambientalisti: 4, comitato_parking: -1, suv_lobby: -1, ciclisti_estremi: 1, sindacati: 1 },
      upkeep: 4, traitsGood: ["zone_dismesse", "poche_zone_verdi"], traitsBad: ["uffici_e_turisti"],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis", inspiredBy: null
    },
    {
      id: "recover_geothermal", branch: "recover", name: "Teleriscaldamento da falda",
      desc: "Pompe di calore e reti di teleriscaldamento sull'acqua sotterranea.",
      cost: 90, duration: 3, prerequisites: ["recover_waste_heat", "recover_brownfield"], rpCost: 2,
      effects: { target: "municipio", deltas: { recover: 8, air: 4, water: 3, satisfaction: 2 }, resources: { energy: 12, euFunds: 4 } },
      factions: { aziende: 2, ambientalisti: 3, sindacati: 1, suv_lobby: 0, comitato_parking: 0, ciclisti_estremi: 0 },
      upkeep: 5, electric: true, traitsGood: ["in_espansione", "zone_dismesse"], traitsBad: ["periferia_dormitorio"],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis", inspiredBy: null
    },
    {
      id: "recover_underpass_gardens", branch: "recover", name: "Giardini sotto i cavalcavia",
      desc: "Gli spazi residuali sotto i viadotti diventano giardini della pioggia.",
      cost: 50, duration: 2, prerequisites: ["recover_rail_yards"], rpCost: 0,
      effects: { target: "municipio", deltas: { park300: 6, trees3: 4, water: 4, safety: 2, satisfaction: 2, recover: 2 }, resources: { consensus: 2, materials: -4 } },
      factions: { ambientalisti: 3, comitato_parking: -2, aziende: 0, suv_lobby: -1, ciclisti_estremi: 1, sindacati: 0 },
      upkeep: 3, traitsGood: ["periferia_dormitorio", "zone_dismesse"], traitsBad: ["tanti_parcheggi"],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis", inspiredBy: null
    }
  ];
})();
