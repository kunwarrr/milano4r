/* data-encyclopedia.js - Encyclopedia chapters, real cases, future concepts, credits and achievements (M4R.DATA). */
(function () {
  "use strict";
  const M4R = (globalThis.M4R = globalThis.M4R || {});
  M4R.DATA = M4R.DATA || {};

  const GAME = "Ipotesi di gioco: il valore serve a spiegare la meccanica, non un dato reale.";

  M4R.DATA.CHAPTERS = [
    { id: 1, title: "Che cos'è la sostenibilità urbana", short: "Sostenibilità urbana" },
    { id: 2, title: "Innovazioni tecnologiche", short: "Innovazioni tecnologiche" },
    { id: 3, title: "Trasformazioni sociali e culturali", short: "Trasformazioni sociali" },
    { id: 4, title: "Mobilità sostenibile e salute pubblica", short: "Mobilità e salute" }
  ];

  /* Thirty unlockable entries, grouped in the four research questions of the brief (S00). */
  M4R.DATA.ENCYCLOPEDIA = [
    /* Chapter 1: urban sustainability */
    {
      id: "cap_sostenibilita", chapter: 1, title: "Sostenibilità urbana in breve",
      text: "Sostenibilità urbana significa tenere insieme ambiente, società e governo nelle stesse scelte: aria più pulita, servizi raggiungibili, conti in ordine. Nel gioco lo misuriamo con E, S, G e circolarità, tre indici semplificati e dichiarati come tali.",
      unlock: { type: "turn", value: 1 }, sources: ["S00"], sourceStatus: "cited"
    },
    {
      id: "cap_esg", chapter: 1, title: "I tre criteri E, S, G",
      text: "E guarda ambiente e risorse: carbonio, biodiversità, acqua, energia pulita. S guarda le persone: inclusione, salute, luoghi di incontro, sicurezza. G guarda il governo della città: trasparenza, partecipazione, gestione dei dati e delle risorse. Gli indici del gioco sono una versione didattica di questi criteri.",
      unlock: { type: "turn", value: 2 }, sources: ["S00"], sourceStatus: "cited"
    },
    {
      id: "cap_r_wheel", chapter: 1, title: "La ruota delle sei R",
      text: "La ruota delle R riassume sei strategie circolari: ripensare, rigenerare, ridurre, riusare, riciclare, recuperare. Il brief cita il quadro circolare; le quattro R storiche del gioco restano ridurre, riusare, riciclare, recuperare.",
      unlock: { type: "stat", stat: "circularity", op: ">=", value: 45 }, sources: ["S00"], sourceStatus: "cited"
    },
    {
      id: "cap_economia_circolare", chapter: 1, title: "Economia circolare",
      text: "Un'economia circolare tiene i materiali in uso il più possibile: si ripara, si condivide, si ricicla, si recupera energia. Nel gioco i materiali e l'energia crescono a fine turno in base al riciclo e al recupero medi della città e danno uno sconto ai cantieri di riduzione e riuso.",
      unlock: { type: "stat", stat: "circularity", op: ">=", value: 50 }, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "cap_limiti_indici", chapter: 1, title: "Indici di gioco, non statistiche",
      text: "E, S, G e circolarità sono indicatori di gioco: medie pesate sulla popolazione dei nove municipi. Non sono dati ufficiali e i dati demografici sono arrotondati e indicativi. Per una ricerca servono fonti dirette, misure sul campo e serie storiche.",
      unlock: { type: "turn", value: 3 }, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "cap_spugna", chapter: 1, title: "La città spugna",
      text: "La città spugna assorbe la pioggia con suoli permeabili, verde e cisterne invece di rilanciarla nei tombini. Il caso di Wuhan è citato come esempio di progetto spugna; nel gioco la statistica acqua misura assorbimento e riuso dell'acqua.",
      unlock: { type: "flag", id: "built_regen_sponge_streets" }, sources: ["S07", "S08"], sourceStatus: "cited"
    },
    {
      id: "cap_verde_clima", chapter: 1, title: "Alberi e isole di calore",
      text: "Gli alberi ombreggiano e traspirano: per questo il verde è una misura contro il caldo estivo. La regola 3-30-300 li rende un obiettivo verificabile con tre soglie, senza promettere numeri che non sono misurati in questo progetto.",
      unlock: { type: "flag", id: "built_regen_three_trees" }, sources: ["S01"], sourceStatus: "cited"
    },
    {
      id: "cap_bilancio_verde", chapter: 1, title: "Ambiente e conti pubblici",
      text: "Un Comune non può fare tutto: ogni opera ha un costo di avvio e una manutenzione annua. Se il bilancio scende sotto i -150 M€ la partita finisce in sfiducia. Chiudere la filiera circolare aiuta i conti, perché materiali ed energia locali riducono le spese.",
      unlock: { type: "stat", stat: "budget", op: "<=", value: 0 }, sources: ["S00"], sourceStatus: "game-hypothesis"
    },

    /* Chapter 2: technological innovations */
    {
      id: "cap_dati_aperti", chapter: 2, title: "Dati aperti e trasparenza",
      text: "Un portale pubblico di dati su aria, traffico e cantieri permette a cittadini e giornali di controllare. Nel gioco la dashboard aperta alza la trasparenza, che pesa sul criterio G. L'ipotesi didattica è che l'apertura dei dati faccia parte del governo della città.",
      unlock: { type: "flag", id: "built_rethink_open_data" }, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "cap_sensori", chapter: 2, title: "Sensori e gestione intelligente",
      text: "Sensori di aria e traffico, semafori adattivi e manutenzione su dati sono la parte utile della smart city. Il brief elenca la smart city tra i sei modelli: qui la intendiamo come gestione delle risorse e dei dati, non come vetrina tecnologica.",
      unlock: { type: "flag", id: "built_rethink_sensors" }, sources: ["S00"], sourceStatus: "cited"
    },
    {
      id: "cap_smart_city", chapter: 2, title: "Smart city senza vetrina",
      text: "La parola smart nasce spesso dal marketing urbano. Una smart city utile misura i problemi e li corregge, senza raccogliere dati inutili. Nel gioco il programma bandiera Smart City aumenta la trasparenza e l'energia recuperata, ma richiede prerequisiti tecnici.",
      unlock: { type: "flag", id: "built_flagship_smart" }, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "cap_retrofit_edifici", chapter: 2, title: "Edifici, pannelli e recuperi",
      text: "Tetti fotovoltaici, pompe di calore e recupero del calore sono tecnologie mature. Nel gioco i depositi solari e la geotermia aumentano l'energia locale: il recupero dell'energia aumenta le entrate annue e sconta la manutenzione delle opere elettriche.",
      unlock: { type: "flag", id: "built_recover_depot_solar" }, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "cap_mobilita_dati", chapter: 2, title: "Dati sulla mobilità",
      text: "Contare passaggi di auto, bus e bici serve a scegliere dove intervenire. Un dato senza metodo resta un'opinione. Nel gioco il traffico è una statistica 0-100 dove i valori alti sono peggiori, e pesa in negativo sull'indice carbonio.",
      unlock: { type: "flag", id: "built_rethink_sensors" }, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "cap_eu_fondi", chapter: 2, title: "Fondi europei e progetti",
      text: "Bandi e programmi europei chiedono progetti misurabili, cantierabili e con una parte di cofinanziamento. Nel gioco i fondi UE sono una risorsa separata dal budget: arrivano da missioni e bandi, e sono un'ipotesi didattica, non la realtà dei finanziamenti.",
      unlock: { type: "flag", id: "built_rethink_evidence_unit" }, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "cap_tecnologia_servi", chapter: 2, title: "La tecnologia serve o decide?",
      text: "La stessa tecnologia può essere uno strumento di partecipazione o di controllo, tutto dipende da chi decide come usarla. Se il Governo sale e la Società crolla, il finale è Città sorvegliata. La domanda guida del brief \"innovazioni tecnologiche\" serve a chiederlo sempre.",
      unlock: { type: "flag", id: "built_flagship_smart" }, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "cap_cantiere", chapter: 2, title: "Cantiere aperto e trasparente",
      text: "Un cartello in cantiere con tempi, costi e responsabilità è il primo dato aperto. Nel gioco i progetti aperti durano più turni e occupano un cantiere; il massimo è tre, quattro con il consigliere giusto. Sui cantieri si può perdere il consenso o guadagnarlo.",
      unlock: { type: "turn", value: 4 }, sources: ["S00"], sourceStatus: "game-hypothesis"
    },

    /* Chapter 3: social and cultural transformations */
    {
      id: "cap_partecipazione", chapter: 3, title: "Partecipazione e bilancio",
      text: "I bilanci partecipativi chiedono ai cittadini di scegliere una parte delle spese. La partecipazione non elimina i conflitti: li rende visibili. Nel gioco il bilanciamento partecipativo alza consenso e trasparenza e sblocca programmi cittadini.",
      unlock: { type: "flag", id: "built_rethink_participatory_budget" }, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "cap_quartieri", chapter: 3, title: "Quartieri, non solo centro",
      text: "Milano è nove municipi diverse: il centro con uffici e turisti, la periferia con case popolari e servizi lontani. Ogni municipio ha due tratti locali che cambiano l'effetto delle azioni. Governare bene significa usare le azioni giuste nel quartiere giusto.",
      unlock: { type: "turn", value: 2 }, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "cap_conflitto", chapter: 3, title: "Il conflitto urbano è normale",
      text: "Ogni cambiamento dello spazio pubblico crea chi perde e chi vince: un posto auto in meno, una corsia in più. Nel gioco i sei poteri forti hanno richieste, umori e reazioni. Sotto una soglia di relazione ostile possono bloccare una categoria di azioni o scatenare un evento ostile.",
      unlock: { type: "turn", value: 3 }, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "cap_bilanciamento", chapter: 3, title: "E-S-G in equilibrio",
      text: "Una città verde ma disuguale è una eco-fortezza; una città efficiente ma controllata è una città sorvegliata. I finali distopici del gioco esistono per ricordare che la sostenibilità senza giustizia non basta. L'obiettivo è tenere E, S e G almeno a 65 e la circolarità a 60.",
      unlock: { type: "stat", stat: "E", op: ">=", value: 62 }, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "cap_consenso", chapter: 3, title: "Il consenso è una risorsa",
      text: "Il consenso misura la fiducia dei cittadini e nel gioco parte tra 40 e 60. Scelte impopolari lo abbassano, la partecipazione lo alza. Se arriva a zero il Consiglio sfiducia il sindaco. I dati sono di gioco, ma il principio vale anche nella realtà.",
      unlock: { type: "stat", stat: "consensus", op: ">=", value: 60 }, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "cap_scuole", chapter: 3, title: "Scuole e strade scolastiche",
      text: "Chiudere il traffico davanti alle scuole negli orari di ingresso è una misura semplice, molto discussa e molto visibile. Sposta il conflitto tra pedoni e auto proprio dove ci sono i bambini. Il dissenso di parte è normale: la domanda è come si gestisce.",
      unlock: { type: "flag", id: "built_reduce_school_streets" }, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "cap_futuri", chapter: 3, title: "Utopie e distopie",
      text: "Le città invisibili, le utopie classiche e la fantascienza raccontano modelli urbani: a volte come sogno, a volte come incubo. Nel gioco si citano come titoli e suggestioni, senza virgolette di testo. La sezione \"Futuri possibili\" presenta progetti come concetti o progetti, non come risultati verificati.",
      unlock: { type: "turn", value: 6 }, sources: ["S00"], sourceStatus: "cited"
    },

    /* Chapter 4: sustainable mobility and public health */
    {
      id: "cap_citta_30", chapter: 4, title: "Città 30",
      text: "Un limite a 30 km/h quasi ovunque riduce l'energia degli urti e rende le strade meno ostili. Il caso di Bologna è citato con i dati del primo anno (S05) e con l'avvertenza: un anno è poco e un'associazione non è prova di causa. I dati ufficiali sono in S06.",
      unlock: { type: "flag", id: "built_reduce_zone_30" }, sources: ["S05", "S06"], sourceStatus: "cited"
    },
    {
      id: "cap_15min", chapter: 4, title: "La città dei 15 minuti",
      text: "La città dei 15 minuti (S02) immagina servizi essenziali raggiungibili a piedi o in bici in un quarto d'ora. Nel gioco la prossimità combina trasporto pubblico, ciclabilità, sicurezza e parchi vicini: un quartiere con tutti e quattro alti è un quartiere a 15 minuti.",
      unlock: { type: "stat", stat: "proximity", op: ">=", value: 65 }, sources: ["S02"], sourceStatus: "cited"
    },
    {
      id: "cap_piste", chapter: 4, title: "Piste protette o vernice?",
      text: "Una pista ciclabile vera è continua e separata fisicamente dal traffico; una striscia di vernice tra le auto in sosta è un'altra cosa. Nel gioco le piste protette danno più ciclabilità, sicurezza e aria pulita, ma tolgono spazio alle auto e creano conflitto.",
      unlock: { type: "flag", id: "built_reuse_cycle_lanes" }, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "cap_superblocks", chapter: 4, title: "Superisolati",
      text: "Il modello di Barcellona riorganizza gli isolati per togliere spazio alle auto e restituirlo a pedoni e verde. Lo studio di Mueller e colleghi (S03) stima benefici per la salute con un modello, quindi sono stime e non risultati osservati. L'ufficio stampa ISGlobal (S04) parla di circa 700 morti premature evitabili l'anno nel piano originale: è una stima modellata.",
      unlock: { type: "flag", id: "built_reduce_pedestrian" }, sources: ["S03", "S04"], sourceStatus: "cited"
    },
    {
      id: "cap_salute", chapter: 4, title: "Muoversi fa bene",
      text: "Camminare e pedalare aumentano l'attività fisica e riducono l'inquinamento: due vantaggi per la salute pubblica. Nel gioco la salute pubblica combina aria, ciclabilità, verde e 100 meno traffico. Le barre del gioco sono un indice didattico, non una misura sanitaria.",
      unlock: { type: "turn", value: 3 }, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "cap_area_bc", chapter: 4, title: "Aree B e C",
      text: "Le zone a traffico limitato di Milano regolano l'ingresso delle auto in parti della città. Nel gioco sono un'ipotesi: Area B allargata e tariffazione dinamica riducono traffico e migliorano l'aria, ma il prezzo politico è alto con lobby e comitati.",
      unlock: { type: "flag", id: "built_reduce_area_b" }, sources: [], sourceStatus: "to-verify"
    },
    {
      id: "cap_trasporto_pubblico", chapter: 4, title: "Trasporto pubblico e lavoro",
      text: "Un bus che non passa è un incentivo a prendere l'auto. Rimettere in strada mezzi accantonati, integrare la tariffa e regolare i monopattini sono azioni di sistema. Nel gioco il trasporto pubblico è una statistica per municipio e pesa su Società, carbonio e prossimità.",
      unlock: { type: "flag", id: "built_reuse_atm_vehicles" }, sources: ["S00"], sourceStatus: "game-hypothesis"
    }
  ];

  /* Sixteen real-case cards from the brief, each unlocked by a matching built action. */
  M4R.DATA.CASES = [
    {
      id: "caso_bosco_goccia", name: "Milano: Bosco Verticale e La Goccia di Bovisa", place: "Milano",
      text: "Due luoghi milanesi di verde e rigenerazione: le torri con alberi del Bosco Verticale e l'area dei gasometri della Goccia di Bovisa, studiate per nuovi usi.",
      unlock: { type: "flag", id: "built_regen_vertical_forest" }, sources: ["S11", "S09", "S10"], sourceStatus: "cited"
    },
    {
      id: "caso_wuhan", name: "Wuhan, città spugna", place: "Wuhan, Cina",
      text: "La città spugna di Wuhan è citata come caso di gestione delle acque meteoriche con suoli permeabili e spazi verdi.",
      unlock: { type: "flag", id: "built_regen_sponge_streets" }, sources: ["S08"], sourceStatus: "cited"
    },
    {
      id: "caso_berlino", name: "Berlino, spazi verdi di quartiere", place: "Berlino, Germania",
      text: "Berlino compare nelle liste del brief tra i casi di verde urbano e spazio pubblico di quartiere.",
      unlock: { type: "flag", id: "built_regen_goccia_park" }, sources: ["S00"], sourceStatus: "to-verify"
    },
    {
      id: "caso_londra_falchi", name: "Londra, i falchi delle torri", place: "Londra, Regno Unito",
      text: "A Londra i falchi pellegrini nidificano in città e mostrano come il verde urbano richiami fauna selvatica.",
      unlock: { type: "flag", id: "built_regen_bird_nesting" }, sources: ["S00"], sourceStatus: "to-verify"
    },
    {
      id: "caso_dodoma", name: "Dodoma, verde urbano in Africa", place: "Dodoma, Tanzania",
      text: "Dodoma è citata dal brief tra gli esempi di pianificazione con spazi verdi e suoli permeabili.",
      unlock: { type: "flag", id: "built_regen_pollinator_meadows" }, sources: ["S00"], sourceStatus: "to-verify"
    },
    {
      id: "caso_edmonton_sydney", name: "Edmonton e Sydney, città e natura", place: "Canada e Australia",
      text: "Il brief cita Edmonton e Sydney tra i casi di integrazione tra città e natura per biodiversità e vivibilità.",
      unlock: { type: "flag", id: "built_regen_wildlife_corridors" }, sources: ["S00"], sourceStatus: "to-verify"
    },
    {
      id: "caso_paris_senna", name: "Parigi, la Senna e le rive", place: "Parigi, Francia",
      text: "Il progetto delle rive della Senna riporta lo spazio vicino al fiume a pedoni, verde e attività, riducendo il traffico superiore.",
      unlock: { type: "flag", id: "built_reduce_pedestrian" }, sources: ["S00"], sourceStatus: "to-verify"
    },
    {
      id: "caso_barcellona", name: "Barcellona, superisolati", place: "Barcellona, Spagna",
      text: "Il modello dei superisolati toglie spazio alle auto in alcune strade e lo restituisce a pedoni e verde: rumore, tempo e aria cambiano.",
      unlock: { type: "flag", id: "built_reduce_area_b" }, sources: ["S03", "S04"], sourceStatus: "cited"
    },
    {
      id: "caso_viikki", name: "Helsinki, Eco-Viikki", place: "Helsinki, Finlandia",
      text: "Eco-Viikki è un quartiere residenziale progettato con criteri ecologici e spazi naturali vicini.",
      unlock: { type: "flag", id: "built_regen_three_trees" }, sources: ["S00"], sourceStatus: "to-verify"
    },
    {
      id: "caso_officine_reggiane", name: "Reggio Emilia, Officine Reggiane", place: "Reggio Emilia, Italia",
      text: "Le Officine Reggiane sono un ex complesso industriale rigenerato come polo di ricerca e servizi.",
      unlock: { type: "flag", id: "built_recover_brownfield" }, sources: ["S00"], sourceStatus: "to-verify"
    },
    {
      id: "caso_battersea", name: "Londra, Battersea Power Station", place: "Londra, Regno Unito",
      text: "La centrale di Battersea, ex impianto a carbone, è diventata un quartiere misto di negozi, uffici e residenze.",
      unlock: { type: "flag", id: "built_recover_rail_yards" }, sources: ["S00"], sourceStatus: "to-verify"
    },
    {
      id: "caso_azabudai", name: "Tokyo, Azabudai Hills", place: "Tokyo, Giappone",
      text: "Azabudai Hills è un distretto urbano ad alta densità con spazi verdi e servizi integrati.",
      unlock: { type: "flag", id: "built_flagship_citta15" }, sources: ["S00"], sourceStatus: "to-verify"
    },
    {
      id: "caso_siemensstadt", name: "Siemensstadt Square, Berlino", place: "Berlino, Germania",
      text: "Siemensstadt Square è un progetto di riqualificazione di un'area industriale in quartiere produttivo e residenziale.",
      unlock: { type: "flag", id: "built_flagship_circolare" }, sources: ["S00"], sourceStatus: "to-verify"
    },
    {
      id: "caso_porto_vecchio", name: "Porto Vecchio, Trieste", place: "Trieste, Italia",
      text: "Il Porto Vecchio di Trieste è un'area portuale storica oggetto di progetti di recupero e riuso.",
      unlock: { type: "flag", id: "built_reuse_depots" }, sources: ["S00"], sourceStatus: "to-verify"
    },
    {
      id: "caso_park_rise", name: "Park Rise, Atene", place: "Atene, Grecia",
      text: "Park Rise è un progetto di edifici e spazi verdi pensato per abitare vicino al parco.",
      unlock: { type: "flag", id: "built_flagship_biofilica" }, sources: ["S00"], sourceStatus: "to-verify"
    },
    {
      id: "caso_atlante", name: "Atlante dei Quartieri di Milano", place: "Milano, Italia",
      text: "L'Atlante dei quartieri di Milano raccoglie dati e mappe per leggere le differenze tra le zone della città.",
      unlock: { type: "flag", id: "built_rethink_open_data" }, sources: ["S00"], sourceStatus: "to-verify"
    }
  ];

  /* Eight futuristic concepts and projects: always labelled as concepts or projects, not verified results. */
  M4R.DATA.FUTURES = [
    {
      id: "fur_arcosanti", name: "Arcosanti", question: "Chi vive in un progetto nato per resistere al tempo?",
      text: "Arcosanti è un progetto di città laboratorio in Arizona, costruito seguendo i principi dell'arcologia.",
      label: "concetto o progetto, non risultato verificato", sources: ["S00"], sourceStatus: "to-verify"
    },
    {
      id: "fur_venus", name: "The Venus Project", question: "Chi decide le regole di una città progettata per il benessere di tutti?",
      text: "Il Venus Project propone città circolari e un'economia basata sulle risorse, mai realizzate come modello completo.",
      label: "concetto o progetto, non risultato verificato", sources: ["S00"], sourceStatus: "to-verify"
    },
    {
      id: "fur_woven", name: "Woven City", question: "Chi possiede i dati che la città raccoglie ogni giorno?",
      text: "Woven City è un progetto di città test per mobilità e tecnologie connesse alla periferia di Tokyo.",
      label: "concetto o progetto, non risultato verificato", sources: ["S00"], sourceStatus: "to-verify"
    },
    {
      id: "fur_neom", name: "NEOM The Line", question: "Chi può permettersi di abitarci?",
      text: "The Line è il progetto di una città lineare nel deserto dell'Arabia Saudita, presentata come modello sostenibile ma ancora in costruzione.",
      label: "concetto o progetto, non risultato verificato", sources: ["S00"], sourceStatus: "to-verify"
    },
    {
      id: "fur_cancun", name: "Cancún Smart Forest City", question: "Chi paga il conto di una città nata dal nulla?",
      text: "Il progetto Smart Forest City di Cancún immagina una città-foresta completamente autosufficiente, oggi solo su carta.",
      label: "concetto o progetto, non risultato verificato", sources: ["S00"], sourceStatus: "to-verify"
    },
    {
      id: "fur_telosa", name: "Telosa", question: "Chi decide chi entra in una città fondata da privati?",
      text: "Telosa è un progetto di città utopica negli Stati Uniti, finanziato e promosso da investitori privati.",
      label: "concetto o progetto, non risultato verificato", sources: ["S00"], sourceStatus: "to-verify"
    },
    {
      id: "fur_nuwa", name: "Nüwa City", question: "Chi vive in una città pensata per difendersi dall'ambiente che la circonda?",
      text: "Nüwa è un concetto di città su Marte progettato per resistere a radiazioni e ambiente estremo.",
      label: "concetto o progetto, non risultato verificato", sources: ["S00"], sourceStatus: "to-verify"
    },
    {
      id: "fur_singapore", name: "Singapore 2100", question: "Chi decide le priorità di una città che deve difendersi dall'acqua?",
      text: "Le visioni per Singapore al 2100 immaginano una città più verde e resiliente all'innalzamento del mare.",
      label: "concetto o progetto, non risultato verificato", sources: ["S00"], sourceStatus: "to-verify"
    }
  ];

  /* Cross-media inspirations as titles only (B10). */
  M4R.DATA.INSPIRATIONS = [
    { id: "isp_calvino", title: "Le città invisibili", author: "Italo Calvino" },
    { id: "isp_bladerunner", title: "Blade Runner", author: "film" },
    { id: "isp_her", title: "Her", author: "film" },
    { id: "isp_metropolis", title: "Metropolis", author: "film" },
    { id: "isp_blackmirror", title: "Black Mirror", author: "serie" },
    { id: "isp_moro", title: "Utopia", author: "Tommaso Moro" },
    { id: "isp_campanella", title: "La città del sole", author: "Tommaso Campanella" },
    { id: "isp_boullee", title: "Étienne-Louis Boullée, architettura delle utopie", author: "architetto" }
  ];

  /* Achievements: declarative pure predicates evaluated over state and history. */
  M4R.DATA.ACHIEVEMENTS = [
    { id: "ach_primo_cantiere", name: "Primo colpo di piccone", desc: "Completa la prima opera in un municipio.", rule: { type: "flagPrefixCount", prefix: "built_", value: 1 } },
    { id: "ach_builder", name: "Dieci cantieri chiusi", desc: "Completa almeno dieci opere diverse.", rule: { type: "flagPrefixCount", prefix: "built_", value: 10 } },
    { id: "ach_mandato_completo", name: "Sedici trimestri", desc: "Arriva all'ultimo trimestre del mandato.", rule: { type: "turn", value: 15 } },
    { id: "ach_patto_esg", name: "Patto E-S-G", desc: "Porta E, S e G tutti ad almeno 65 con circolarità almeno 60.", rule: { type: "win" } },
    { id: "ach_equilibrio_esg", name: "Equilibrio E-S-G", desc: "Porta E, S e G tutti ad almeno 60 insieme.", rule: { type: "esgMin", value: 60 } },
    { id: "ach_natura", name: "Milano in Natura", desc: "Chiudi il mandato con E, S e G almeno a 75.", rule: { type: "ending", id: "milano-in-natura" } },
    { id: "ach_arcipelago", name: "Milano Arcipelago", desc: "Chiudi il mandato con un finale utopico.", rule: { type: "ending", id: "milano-arcipelago" } },
    { id: "ach_sfiduciato", name: "Sfiduciato", desc: "Perdi il mandato per consenso o bilancio.", rule: { type: "ending", id: "collapse" } },
    { id: "ach_330", name: "Tre, trenta, trecento", desc: "Rispetta la regola 3-30-300 in tre municipi.", rule: { type: "municipiStat", stat: "trees3", value: 80, count: 3 } },
    { id: "ach_330_uno", name: "Tre alberi in vista", desc: "Rispetta la regola 3-30-300 in un municipio.", rule: { type: "municipiStat", stat: "trees3", value: 80, count: 1 } },
    { id: "ach_canopy", name: "Sotto le chiome", desc: "Porta la copertura arborea media sopra 55.", rule: { type: "stat", stat: "canopy30", op: ">=", value: 55 } },
    { id: "ach_circolare", name: "Città circolare", desc: "Porta la circolarità media almeno a 55.", rule: { type: "stat", stat: "circularity", op: ">=", value: 55 } },
    { id: "ach_sociale", name: "Milano più giusta", desc: "Porta l'indice S almeno a 70.", rule: { type: "stat", stat: "S", op: ">=", value: 70 } },
    { id: "ach_governance", name: "Casa di vetro", desc: "Porta trasparenza e consenso almeno a 65 insieme.", rule: { type: "both", rules: [{ type: "stat", stat: "transparency", op: ">=", value: 65 }, { type: "stat", stat: "consensus", op: ">=", value: 65 }] } },
    { id: "ach_aria", name: "Aria pulita", desc: "Porta l'aria media della città sopra 60.", rule: { type: "stat", stat: "air", op: ">=", value: 60 } },
    { id: "ach_dati", name: "Dati aperti", desc: "Pubblica la dashboard aperta dei dati.", rule: { type: "flag", id: "built_rethink_open_data" } },
    { id: "ach_flagship", name: "Programma bandiera", desc: "Realizza un programma bandiera cittadino.", rule: { type: "flagPrefixCount", prefix: "built_flagship_", value: 1 } },
    { id: "ach_flagship_tre", name: "Tre bandiere", desc: "Realizza almeno tre programmi bandiera.", rule: { type: "flagPrefixCount", prefix: "built_flagship_", value: 3 } },
    { id: "ach_miss_330", name: "Missione 3-30-300", desc: "Completa la missione Trenta, trenta, trecento.", rule: { type: "missionDone", id: "mission_rule330" } },
    { id: "ach_miss_15", name: "Quartieri a 15 minuti", desc: "Completa la missione Quartieri a 15 minuti.", rule: { type: "missionDone", id: "mission_proximity" } },
    { id: "ach_fonti", name: "Bibliografia", desc: "Raccogli almeno cinque fonti diverse nel dossier.", rule: { type: "sources", value: 5 } },
    { id: "ach_consiglieri", name: "Squadra di governo", desc: "Assumi almeno due consiglieri.", rule: { type: "advisors", value: 2 } }
  ];
})();
