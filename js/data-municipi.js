/* data-municipi.js - Seed data for the nine municipi of Milan (M4R.DATA). */
(function () {
  "use strict";
  const M4R = (globalThis.M4R = globalThis.M4R || {});
  M4R.DATA = M4R.DATA || {};

  /* Trait catalogue: traits change how an action's deltas apply in a municipality. */
  M4R.DATA.TRAITS = {
    ztl_forte: {
      id: "ztl_forte",
      name: "ZTL forte",
      desc: "Area C e Area B sono già attive: chi toglie spazio alle auto parte avvantaggiato."
    },
    uffici_e_turisti: {
      id: "uffici_e_turisti",
      name: "Uffici e turisti",
      desc: "Di giorno la popolazione raddoppia. I cantieri danno fastidio a molti."
    },
    poche_zone_verdi: {
      id: "poche_zone_verdi",
      name: "Poche zone verdi",
      desc: "Cortili chiusi e poco verde pubblico: ogni nuovo albero si nota subito."
    },
    stazioni_e_uffici: {
      id: "stazioni_e_uffici",
      name: "Stazioni e uffici",
      desc: "Tre stazioni ferroviarie e grandi uffici: il traffico passa e si lamenta."
    },
    viali_larghi: {
      id: "viali_larghi",
      name: "Viali larghi",
      desc: "Strade ampie e dritte: lo spazio c'è, basta volerlo ridisegnare."
    },
    tanti_pendolari: {
      id: "tanti_pendolari",
      name: "Tanti pendolari",
      desc: "Ogni mattina la città si riempie di pendolari: il trasporto pubblico pesa molto sul consenso."
    },
    polo_universitario: {
      id: "polo_universitario",
      name: "Polo universitario",
      desc: "Studenti e ricercatori: le idee circolano e le sperimentazioni trovano volontari."
    },
    zone_dismesse: {
      id: "zone_dismesse",
      name: "Zone dismesse",
      desc: "Ex fabbriche, depositi e scali ferroviari: spazi da riusare e da recuperare."
    },
    tanti_parcheggi: {
      id: "tanti_parcheggi",
      name: "Tanti parcheggi",
      desc: "Posti auto ovunque: ogni restrizione si scontra con gli automobilisti."
    },
    servizi_lontani: {
      id: "servizi_lontani",
      name: "Servizi lontani",
      desc: "Negozi e servizi sono distanti: senza mezzi si resta a casa."
    },
    periferia_dormitorio: {
      id: "periferia_dormitorio",
      name: "Periferia dormitorio",
      desc: "Si esce la mattina e si torna la sera: la vita di quartiere va ricostruita."
    },
    case_popolari: {
      id: "case_popolari",
      name: "Case popolari e corti",
      desc: "Palazzi popolari con corti grandi: lo spazio comune c'è, manca la cura."
    },
    parchi_e_campagna: {
      id: "parchi_e_campagna",
      name: "Parchi e campagna",
      desc: "Parchi grandi e terra agricola: la natura c'è, ma è poco connessa."
    },
    grandi_eventi: {
      id: "grandi_eventi",
      name: "Grandi eventi",
      desc: "Stadi e concerti portano folla e rifiuti: i materiali si possono recuperare."
    },
    in_espansione: {
      id: "in_espansione",
      name: "Quartieri in espansione",
      desc: "Nuovi cantieri e nuove regole: facile costruire bene fin dall'inizio."
    }
  };

  M4R.DATA.MUNICIPI = [
    {
      id: "M1",
      number: 1,
      name: "Municipio 1",
      character: "centro storico",
      population: 90000,
      indicative: true,
      neighborhoods: ["Duomo", "Brera", "Navigli", "Sarpi"],
      traits: ["ztl_forte", "uffici_e_turisti", "poche_zone_verdi"],
      problems: [
        "Copertura arborea al 18%: il centro storico è di pietra e vetro.",
        "Aria a 45 e traffico a 55 tra Duomo, Brera e Navigli.",
        "Turisti e uffici riempiono le strade: i rifiuti del centro non stanno al passo."
      ],
      localActions: ["regen_vertical_forest", "regen_goccia_park", "reduce_zone_30", "flagship_biofilica", "reuse_bike_sharing", "rethink_participatory_budget", "flagship_citta15", "rethink_open_data", "recover_depot_solar", "flagship_smart", "recover_braking_energy", "recover_waste_heat", "reduce_area_b", "reduce_pedestrian", "reduce_area_c_dynamic", "reduce_remote_work", "reduce_night_logistics", "regen_sponge_streets", "regen_bird_nesting", "regen_pollinator_meadows", "regen_three_trees", "regen_wildlife_corridors", "recycle_battery_workshop", "reuse_car_sharing"],
      archetype: {
        name: "Il Milanese del centro",
        lines: [
          "Abitare in centro costa tanto. Almeno l'aperitivo sui Navigli è a portata di piedi.",
          "L'Area C l'ho votata. Però mia sorella abita fuori e la macchina le serve.",
          "Alberi? Sì, quelli in vaso davanti al bar.",
          "La metro è comoda. Il problema sono i turisti che si fermano sulle scale.",
          "Se chiudi una via al traffico, giuro che i negozi falliscono tutti. Forse.",
          "In cortile vorrei un orto. Il regolamento del condominio dice no.",
          "La bici ce l'ho. La uso due domeniche l'anno, e va bene così.",
          "Il sindaco faccia presto, ma non tocchi il mio posto sotto casa."
        ]
      },
      stats: {
        air: 45, publicTransport: 78, cycling: 62, traffic: 55, satisfaction: 60, safety: 68,
        trees3: 35, canopy30: 18, park300: 55, water: 30,
        reduce: 48, reuse: 44, recycle: 52, recover: 35
      }
    },
    {
      id: "M2",
      number: 2,
      name: "Municipio 2",
      character: "quartiere degli affari e delle stazioni",
      population: 150000,
      indicative: true,
      neighborhoods: ["Centrale", "Martesana", "Crescenzago", "Gorla"],
      traits: ["stazioni_e_uffici", "viali_larghi", "poche_zone_verdi"],
      problems: [
        "Pendolari e uffici: aria a 42 e traffico a 60 intorno a Centrale.",
        "Solo il 15% di copertura arborea tra grattacieli, viali e stazioni.",
        "Di sera i quartieri degli uffici si svuotano e non c'è vita di strada."
      ],
      localActions: ["reduce_zone_30", "regen_sponge_streets", "regen_pollinator_meadows", "regen_goccia_park", "flagship_biofilica", "recycle_battery_workshop", "reuse_bike_sharing", "flagship_circolare", "flagship_citta30", "rethink_open_data", "recover_depot_solar", "flagship_smart", "recover_braking_energy", "recover_waste_heat", "recover_biomethane", "recover_rail_yards", "recover_brownfield", "recycle_atm_workshop", "recycle_construction_materials", "recycle_depot_sorting", "recycle_tires", "reduce_area_b", "reduce_pedestrian", "reduce_area_c_dynamic"],
      archetype: {
        name: "La pendolare di Centrale",
        lines: [
          "Treno delle 7:12. Se salta, la riunione delle 9 la faccio in videochiamata.",
          "In viale c'è sempre traffico. In ufficio ci arrivo prima a piedi che in taxi.",
          "Piste ciclabili sì, ma separate dai camion.",
          "Un albero in vista? Dalla mia finestra vedo solo aria condizionata.",
          "Il parcheggio aziendale è gratis. Indovina perché nessuno prende il bus.",
          "Se allarghi i marciapiedi, dove metto il furgone delle consegne?",
          "Bici elettrica presa. Ora litigo solo per il posto in rastrelliera.",
          "Milano di giorno è uffici, di sera è un deserto. Servirebbero spazi per tutti."
        ]
      },
      stats: {
        air: 42, publicTransport: 80, cycling: 58, traffic: 60, satisfaction: 52, safety: 60,
        trees3: 30, canopy30: 15, park300: 45, water: 25,
        reduce: 50, reuse: 46, recycle: 54, recover: 38
      }
    },
    {
      id: "M3",
      number: 3,
      name: "Municipio 3",
      character: "polo universitario",
      population: 140000,
      indicative: true,
      neighborhoods: ["Città Studi", "Lambrate", "Ortica", "Acquabella"],
      traits: ["polo_universitario", "zone_dismesse", "tanti_pendolari"],
      problems: [
        "Tram pieni dopo le 21: i pendolari restano a piedi.",
        "Capannoni dismessi a Lambrate e Ortica ancora senza una nuova vita.",
        "Smog d'inverno e copertura arborea ferma al 22%."
      ],
      localActions: ["recycle_battery_workshop", "recycle_atm_workshop", "recycle_construction_materials", "recycle_depot_sorting", "recycle_tires", "recycle_asphalt", "recycle_research_center", "recycle_seat_fabric", "recover_depot_solar", "rethink_participatory_budget", "flagship_arcipelago", "reuse_bike_sharing", "flagship_circolare", "flagship_citta15", "recover_braking_energy", "recover_waste_heat", "recover_biomethane", "recover_rail_yards", "recover_brownfield", "recover_geothermal", "recover_underpass_gardens", "reduce_zone_30"],
      archetype: {
        name: "Lo studente fuorisede",
        lines: [
          "In Città Studi la bici è più veloce del tram. Il problema è legarla.",
          "Il mio ex capannone a Lambrate? Ora ci fanno un coworking con le piante.",
          "Mensa, biblioteca, aperitivo: tutto a 15 minuti. Se trovi casa.",
          "D'inverno lo smog si sente. In laboratorio lo misuriamo pure.",
          "L'affitto costa come un monolocale a Milano. Cioè, è un monolocale.",
          "Se mettono una rastrelliera in più, smetto di portare la bici in camera.",
          "I pendolari siamo noi. Più corse dopo le 21, per favore.",
          "Un orto urbano tra i padiglioni? Ci iscriviamo in venti."
        ]
      },
      stats: {
        air: 50, publicTransport: 65, cycling: 70, traffic: 50, satisfaction: 58, safety: 58,
        trees3: 40, canopy30: 22, park300: 52, water: 32,
        reduce: 45, reuse: 48, recycle: 55, recover: 36
      }
    },
    {
      id: "M4",
      number: 4,
      name: "Municipio 4",
      character: "quartiere in trasformazione",
      population: 160000,
      indicative: true,
      neighborhoods: ["Porta Vittoria", "Corvetto", "Forlanini", "Rogoredo"],
      traits: ["zone_dismesse", "tanti_parcheggi", "servizi_lontani"],
      problems: [
        "Corvetto e Rogoredo: servizi lontani e autobus che spariscono la sera.",
        "La piazza si allaga a ogni temporale (acqua a 40).",
        "Tanti parcheggi e pochi spazi pubblici per chi ci abita."
      ],
      localActions: ["recover_depot_solar", "rethink_participatory_budget", "flagship_arcipelago", "recycle_battery_workshop", "reuse_bike_sharing", "flagship_circolare", "recover_braking_energy", "recover_waste_heat", "recover_biomethane", "recover_rail_yards", "recover_brownfield", "recover_geothermal", "recycle_atm_workshop", "recycle_construction_materials", "recycle_depot_sorting", "recycle_tires", "recycle_asphalt", "recycle_research_center", "recycle_seat_fabric", "reduce_remote_work", "reduce_park_ride", "regen_sponge_streets", "regen_pollinator_meadows", "regen_bird_nesting", "regen_wildlife_corridors", "reduce_zone_30"],
      archetype: {
        name: "Il residente di Corvetto",
        lines: [
          "Gli hangar dismessi sono l'occasione della vita. O un altro parcheggio.",
          "La metro c'è, ma dopo le 23 gli autobus spariscono.",
          "Al parco ci vado, se attraversi due tangenziali senza finire sotto.",
          "In piazza si allaga sempre. Ogni temporale, stessa storia.",
          "Un bike sharing? Sì, se le bici non finiscono nel canale.",
          "I bei palazzi nuovi sono per altri. Noi restiamo dove siamo.",
          "Le scuole sono lontane. A piedi ci vuole mezz'ora.",
          "Riqualificare va bene. Prima però chiedete a chi ci abita."
        ]
      },
      stats: {
        air: 52, publicTransport: 62, cycling: 55, traffic: 52, satisfaction: 48, safety: 52,
        trees3: 42, canopy30: 24, park300: 50, water: 40,
        reduce: 38, reuse: 36, recycle: 44, recover: 34
      }
    },
    {
      id: "M5",
      number: 5,
      name: "Municipio 5",
      character: "periferia verde e dispersa",
      population: 125000,
      indicative: true,
      neighborhoods: ["Vigentino", "Gratosoglio", "Chiaravalle", "Stadera"],
      traits: ["parchi_e_campagna", "tanti_parcheggi", "servizi_lontani"],
      problems: [
        "Un bus ogni venti minuti e una metro che non arriva (trasporto a 48).",
        "Campi e rogge da difendere dalla cementificazione.",
        "Rifiuti e riciclo sotto la media (riciclo a 38)."
      ],
      localActions: ["recover_depot_solar", "rethink_participatory_budget", "flagship_arcipelago", "reduce_remote_work", "reduce_park_ride", "reuse_bike_sharing", "reuse_atm_vehicles", "reuse_escooters", "reuse_integrated_fare", "reduce_zone_30", "regen_sponge_streets", "regen_pollinator_meadows", "regen_bird_nesting", "regen_wildlife_corridors", "regen_goccia_park", "regen_greywater", "recover_rail_yards", "recover_brownfield"],
      archetype: {
        name: "La signora di Chiaravalle",
        lines: [
          "L'abbazia, i campi, il silenzio. Poi arriva il camion della discarica.",
          "L'orto ce l'ho. È l'unico modo per mangiare pomodori veri.",
          "La metropolitana la sogno. Intanto c'è il bus ogni venti minuti.",
          "Se piove forte, la roggia si gonfia e l'acqua entra nei cortili.",
          "I campi li vogliono cementare. No, grazie.",
          "Bici sì, ma le strade di campagna non sono illuminate.",
          "Il centro? Ci vado una volta al mese. È un'altra città.",
          "Con l'auto ci metto dieci minuti, col bus quaranta. Indovinate cosa scelgo."
        ]
      },
      stats: {
        air: 58, publicTransport: 48, cycling: 42, traffic: 48, satisfaction: 46, safety: 50,
        trees3: 55, canopy30: 34, park300: 68, water: 52,
        reduce: 32, reuse: 30, recycle: 38, recover: 40
      }
    },
    {
      id: "M6",
      number: 6,
      name: "Municipio 6",
      character: "periferia popolare",
      population: 150000,
      indicative: true,
      neighborhoods: ["Lorenteggio", "Giambellino", "Barona", "Ronchetto"],
      traits: ["case_popolari", "zone_dismesse", "poche_zone_verdi"],
      problems: [
        "Corti delle case popolari senza ombra: copertura arborea al 20%.",
        "Via Lorenteggio va sott'acqua a ogni acquazzone.",
        "Pochi spazi pubblici e sicurezza a 46."
      ],
      localActions: ["recover_depot_solar", "recover_rail_yards", "recover_brownfield", "regen_goccia_park", "regen_sponge_streets", "regen_pollinator_meadows", "regen_three_trees", "regen_bird_nesting", "regen_wildlife_corridors", "rethink_participatory_budget", "rethink_assemblies", "flagship_arcipelago", "recycle_battery_workshop", "reuse_bike_sharing", "flagship_circolare", "flagship_citta15", "reduce_zone_30", "flagship_citta30", "recover_braking_energy", "recover_waste_heat", "recover_biomethane", "recover_geothermal", "recover_underpass_gardens", "reduce_pedestrian", "reduce_school_streets"],
      archetype: {
        name: "Il ragazzo del Giambellino",
        lines: [
          "Le case popolari hanno corti enormi. Peccato che nessuno le sistemi.",
          "Il tram c'è. Quando passa.",
          "Un campo da basket nuovo? Sarebbe già un miracolo.",
          "D'estate in cortile si cuoce. Un albero farebbe la differenza.",
          "L'acqua alta in via Lorenteggio è un classico. Ogni anno.",
          "I centri sociali fanno più del Comune, e lo dico senza polemica.",
          "Il bike sharing è arrivato. Le bici sono sparite in due giorni.",
          "Un parco pulito sarebbe già un buon programma elettorale."
        ]
      },
      stats: {
        air: 55, publicTransport: 55, cycling: 48, traffic: 56, satisfaction: 44, safety: 46,
        trees3: 38, canopy30: 20, park300: 44, water: 38,
        reduce: 34, reuse: 32, recycle: 40, recover: 36
      }
    },
    {
      id: "M7",
      number: 7,
      name: "Municipio 7",
      character: "periferia dormitorio",
      population: 160000,
      indicative: true,
      neighborhoods: ["San Siro", "Baggio", "De Angeli", "Trenno"],
      traits: ["periferia_dormitorio", "grandi_eventi", "tanti_parcheggi"],
      problems: [
        "La sera non c'è niente: pochi servizi e vita di quartiere da ricostruire.",
        "Giorno di partita: traffico e rifiuti davanti allo stadio.",
        "Piste ciclabili poco sicure e marciapiedi stretti."
      ],
      localActions: ["recover_depot_solar", "rethink_participatory_budget", "flagship_arcipelago", "recycle_construction_materials", "recycle_depot_sorting", "recycle_tires", "recycle_asphalt", "reuse_bike_sharing", "reuse_refurb_bikes", "reuse_depots", "reduce_zone_30", "reduce_pedestrian", "reduce_school_streets", "reduce_remote_work", "recover_rail_yards", "recover_brownfield", "recover_underpass_gardens", "recycle_battery_workshop", "recycle_atm_workshop", "recycle_seat_fabric"],
      archetype: {
        name: "Il tifoso di Baggio",
        lines: [
          "Giorno di partita: due ore per tornare a casa. Anche se abito a due fermate.",
          "Il parcheggio sotto casa è sacro. Il prato, meno.",
          "Un parco nuovo? Sì, ma con i bagni aperti dopo le sette.",
          "La bici la uso in mezzo al parco. In strada ho paura.",
          "La sera non c'è niente. Nemmeno un cinema.",
          "Le strisce pedonali davanti alla scuola sono una richiesta di sopravvivenza.",
          "I rifiuti dopo i concerti? Un mare di bicchieri. Si potrebbero riciclare tutti.",
          "Il Comune si ricorda di noi solo quando costruisce uno stadio nuovo."
        ]
      },
      stats: {
        air: 56, publicTransport: 50, cycling: 45, traffic: 54, satisfaction: 45, safety: 50,
        trees3: 44, canopy30: 26, park300: 56, water: 42,
        reduce: 34, reuse: 32, recycle: 40, recover: 38
      }
    },
    {
      id: "M8",
      number: 8,
      name: "Municipio 8",
      character: "zona industriale riconvertibile",
      population: 190000,
      indicative: true,
      neighborhoods: ["Bovisa", "Quarto Oggiaro", "Certosa", "Musocco"],
      traits: ["zone_dismesse", "polo_universitario", "poche_zone_verdi"],
      problems: [
        "Gasometri e capannoni dismessi da riconvertire a Bovisa.",
        "Cortili tutti asfalto: l'acqua piovana non sa dove andare (acqua a 36).",
        "Quarto Oggiaro: bus lenti e pochi alberi."
      ],
      localActions: ["recover_depot_solar", "recover_rail_yards", "recover_brownfield", "recycle_battery_workshop", "recycle_atm_workshop", "recycle_construction_materials", "recycle_depot_sorting", "recycle_tires", "recycle_asphalt", "recycle_research_center", "recycle_seat_fabric", "regen_goccia_park", "regen_sponge_streets", "regen_pollinator_meadows", "regen_bird_nesting", "regen_wildlife_corridors", "rethink_participatory_budget", "flagship_arcipelago", "reuse_bike_sharing", "flagship_circolare", "flagship_citta15", "recover_braking_energy", "recover_waste_heat", "recover_biomethane", "recover_geothermal", "recover_underpass_gardens", "reduce_zone_30"],
      archetype: {
        name: "La ricercatrice di Bovisa",
        lines: [
          "I gasometri sono bellissimi. Chissà quando ci sarà un parco vero.",
          "In Bovisa tra università e fabbriche dismesse c'è di tutto da inventare.",
          "Il passante è comodo. Il bus per Quarto Oggiaro, meno.",
          "Se riconverti i capannoni, non farci l'ennesimo supermercato.",
          "Un albero in vista dalla finestra? Sì, quello del cortile. Uno.",
          "L'acqua piovana non sa dove andare. I cortili sono tutti asfalto.",
          "Bici sì: da Bovisa a Cadorna in dodici minuti, se piove no.",
          "Le vecchie officine potrebbero essere il nostro laboratorio a cielo aperto."
        ]
      },
      stats: {
        air: 52, publicTransport: 58, cycling: 52, traffic: 50, satisfaction: 47, safety: 48,
        trees3: 40, canopy30: 22, park300: 48, water: 36,
        reduce: 36, reuse: 34, recycle: 44, recover: 40
      }
    },
    {
      id: "M9",
      number: 9,
      name: "Municipio 9",
      character: "quartieri in espansione",
      population: 190000,
      indicative: true,
      neighborhoods: ["Bicocca", "Parco Nord", "Niguarda", "Affori"],
      traits: ["polo_universitario", "in_espansione", "parchi_e_campagna"],
      problems: [
        "Bicocca cresce, ma le piste ciclabili sono ancora poche.",
        "Case vecchie con amianto e tetti verdi solo sui palazzi nuovi.",
        "Rifiuti: il cassonetto giusto è un indovinello (riciclo a 48)."
      ],
      localActions: ["rethink_open_data", "rethink_sensors", "reuse_bike_sharing", "reuse_refurb_bikes", "reuse_cycle_lanes", "regen_goccia_park", "reduce_zone_30", "flagship_biofilica", "rethink_participatory_budget", "flagship_citta15", "recover_depot_solar", "flagship_smart", "recover_braking_energy", "recover_waste_heat", "recover_rail_yards", "recover_brownfield", "recover_geothermal", "recycle_construction_materials", "recycle_battery_workshop", "recycle_atm_workshop", "recycle_depot_sorting", "recycle_tires", "recycle_asphalt", "recycle_research_center", "recycle_seat_fabric", "regen_sponge_streets", "regen_greywater", "regen_vertical_forest", "rethink_evidence_unit", "rethink_assemblies", "rethink_school_science"],
      archetype: {
        name: "Il papà del Parco Nord",
        lines: [
          "Il Parco Nord è il nostro polmone. Basta che non lo taglino per un parcheggio.",
          "Bicocca è cresciuta bene. Ora servirebbe una pista ciclabile seria.",
          "In auto al lavoro ci metto venti minuti. In tram trentacinque, se va bene.",
          "I nuovi palazzi hanno il tetto verde. Le case vecchie, l'amianto.",
          "Un depuratore che riusa l'acqua? Sì, ma spiegatelo ai comitati.",
          "Con il superbonus ho messo i pannelli. Ora mi dicono che serve altro.",
          "I rifiuti? Nel cassonetto giusto ci vuole un master.",
          "Qui si costruisce il futuro. Dateci i servizi prima delle gru."
        ]
      },
      stats: {
        air: 62, publicTransport: 60, cycling: 60, traffic: 44, satisfaction: 56, safety: 56,
        trees3: 52, canopy30: 30, park300: 64, water: 48,
        reduce: 42, reuse: 40, recycle: 48, recover: 44
      }
    }
  ];
})();
