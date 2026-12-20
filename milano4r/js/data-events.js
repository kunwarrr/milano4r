/* data-events.js - Base event pool: at least 40 random events plus chained and hostile events (M4R.DATA.EVENTS). */
(function () {
  "use strict";
  const M4R = (globalThis.M4R = globalThis.M4R || {});
  M4R.DATA = M4R.DATA || {};

  const GAME = "Meccanica inventata per il gioco (ipotesi di gioco).";

  M4R.DATA.EVENTS = [
    /* ---------------- E: environment ---------------- */
    {
      id: "ev_flood_navigli", title: "Temporale lampo sui Navigli",
      text: "In venti minuti l'acqua arriva ai portici e i tombini non tengono. I commercianti guardano il cielo.",
      tags: ["E"], weight: 10, rarity: "common", polarity: "negative", conditions: {}, cooldownTurns: 4, scope: "target",
      choices: [
        { text: "Apri i giardini della pioggia e devia l'acqua", cost: 12, effects: { stat: { water: 4, safety: 2, satisfaction: 3 }, fac: { ambientalisti: 2, comitato_parking: -1 } }, outcome: "L'acqua resta nelle aiuole. Le foto dei portici asciutti girano sui social." },
        { text: "Pompe, transenne e strade chiuse", cost: 20, effects: { stat: { water: 1, satisfaction: -2, traffic: -1 } }, outcome: "Le pompe salvano i negozi, ma il quartiere passa la notte nella coda." }
      ],
      didYouKnow: "Le pavimentazioni permeabili sono una misura della sponge city (S07); il caso di Wuhan è descritto in S08.",
      sources: ["S07", "S08"], sourceStatus: "cited"
    },
    {
      id: "ev_heat_island", title: "Isola di calore a Ferragosto",
      text: "L'asfalto misura temperature da forno e gli anziani restano chiusi in casa. Le strade senza alberi sono le peggiori.",
      tags: ["E"], weight: 10, rarity: "common", polarity: "negative", conditions: {}, cooldownTurns: 3, scope: "target",
      choices: [
        { text: "Ombra, alberi e teli bianchi nelle piazze", cost: 15, effects: { stat: { trees3: 3, canopy30: 2, satisfaction: 1 }, fac: { ambientalisti: 2 } }, outcome: "Le piazze ombreggiate si riempiono di nuovo.", chain: { id: "ev_seconda_ondata_caldo", afterTurns: 2 } },
        { text: "Fontanelle e centri climatizzati", cost: 8, effects: { stat: { satisfaction: 2, water: 1 } }, outcome: "Acqua fresca per tutti, ma l'asfalto resta rovente." }
      ],
      didYouKnow: "La regola 3-30-300 di Konijnendijk (S01) collega alberi in vista, copertura arborea e parchi vicini al benessere in città.",
      sources: ["S01"], sourceStatus: "cited"
    },
    {
      id: "ev_green_roof_leak", title: "Il tetto verde perde",
      text: "Un condominio con giardino pensile segnala infiltrazioni: l'assicurazione non copre e i residenti sono furiosi.",
      tags: ["E", "S"], weight: 9, rarity: "common", polarity: "negative", conditions: {}, cooldownTurns: 3, scope: "target",
      choices: [
        { text: "Riparazione seria con manutenzione programmata", cost: 14, effects: { stat: { water: 2, safety: 1, satisfaction: 1 } }, outcome: "Tetto asciutto e un registro di manutenzione per tutti i tetti verdi." },
        { text: "Una toppa veloce e una stretta di mano", cost: 4, effects: { stat: { water: -1, satisfaction: -2 }, fac: { ambientalisti: -2 } }, outcome: "La toppa regge poco e i residenti diffidano del Comune." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_drought_po", title: "Il Po è in secca",
      text: "Le rive sono larghe e grigie. Il sindaco chiede risparmio idrico e i giardini pubblici sono a rischio.",
      tags: ["E"], weight: 8, rarity: "common", polarity: "negative", conditions: {}, cooldownTurns: 4, scope: "city",
      choices: [
        { text: "Ordinanza di risparmio idrico e controlli", cost: 0, effects: { res: { consensus: -1 }, stat: { water: 1, satisfaction: -2 } }, outcome: "I contatori ringraziano, gli idranti condominiali protestano." },
        { text: "Campagna di riuso dell'acqua piovana", cost: 8, effects: { stat: { water: 2, reuse: 1, satisfaction: -1 } }, outcome: "Le cisterne nei cortili aumentano, i tempi di attuazione anche." }
      ],
      didYouKnow: "Dato indicativo: la siccità è un tema reale, ma non è tra le fonti del progetto con numeri specifici.",
      sources: [], sourceStatus: "to-verify"
    },
    {
      id: "ev_solar_depots", title: "Pannelli solari sui depositi",
      text: "I tetti dei depositi sono pieni di sole e di pannelli appena montati dai tecnici comunali.",
      tags: ["E"], weight: 7, rarity: "rare", polarity: "positive", conditions: {}, cooldownTurns: 5, scope: "city",
      choices: [
        { text: "Sblocca la potenza in eccesso per le ricariche", cost: 10, effects: { res: { energy: 4 }, stat: { recover: 2, air: 1 } }, outcome: "Le colonnine ricaricano di giorno, con energia a km zero." },
        { text: "Vendi l'eccesso e incassa", cost: 0, effects: { res: { euFunds: 3, energy: -1 }, stat: { recover: -1 }, fac: { aziende: 1 } }, outcome: "Entrano euro nelle casse, ma l'energia pulita esce dal deposito." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_eu_nature_call", title: "Concorso europeo per la natura in città",
      text: "Un bando chiede progetti di rinaturazione urbana co-progettati con i cittadini. La scadenza è vicina.",
      tags: ["E", "G"], weight: 5, rarity: "rare", polarity: "positive", conditions: {}, cooldownTurns: 6, scope: "city",
      choices: [
        { text: "Candidatura con i quartieri e i laboratori aperti", cost: 6, effects: { res: { euFunds: 8, transparency: 2, consensus: 1 }, stat: { park300: 1 } }, outcome: "Il dossier convince: soldi europei e quartieri protagonisti.", chain: { id: "ev_eu_audit", afterTurns: 2 } },
        { text: "Candidatura lampo dall'ufficio tecnico", cost: 2, effects: { res: { euFunds: 4, transparency: -1 } }, outcome: "Il progetto passa, la co-progettazione resta una parola nel testo." }
      ],
      didYouKnow: "Dato indicativo: i bandi europei per la natura urbana sono reali, ma le condizioni di questo bando sono inventate per il gioco.",
      sources: [], sourceStatus: "to-verify"
    },
    {
      id: "ev_trees_double", title: "Il verde vale doppio",
      text: "Un vivaio offre piante mature a metà prezzo. I giardinieri comunali aspettano una decisione.",
      tags: ["E"], weight: 8, rarity: "common", polarity: "positive", conditions: {}, cooldownTurns: 4, scope: "target",
      choices: [
        { text: "Pianta subito negli spazi vuoti", cost: 10, effects: { stat: { trees3: 3, canopy30: 1 } }, outcome: "Gli alberi arrivano in strada prima dell'estate." },
        { text: "Studia dove metterli e chiedi un parere", cost: 3, effects: { res: { rp: 1 }, stat: { trees3: 1 } }, outcome: "Una relazione accurata e alberi che aspettano il prossimo autunno." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_bike_path_flood", title: "La pista ciclabile è allagata",
      text: "Sotto il cavalcavia la nuova pista diventa una piscina. I ciclisti tornano in mezzo alle auto.",
      tags: ["E", "S"], weight: 8, rarity: "common", polarity: "negative", conditions: {}, cooldownTurns: 3, scope: "target",
      choices: [
        { text: "Drenaggio e pavimentazione drenante", cost: 9, effects: { stat: { water: 2, cycling: 2, safety: 1 } }, outcome: "La pista si asciuga e il percorso resta protetto." },
        { text: "Asciugare con le pompe e aspettare", cost: 3, effects: { stat: { cycling: -1, satisfaction: -1 } }, outcome: "La piscina resta e i ciclisti cambiano strada." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_concert_waste", title: "Rifiuti dopo il concerto",
      text: "Diecimila bicchieri e tre chilometri di cartacce. Il prato dello stadio sembra un'isola di plastica.",
      tags: ["E"], weight: 8, rarity: "common", polarity: "negative", conditions: {}, cooldownTurns: 3, scope: "target",
      choices: [
        { text: "Differenziata straordinaria con le cooperative", cost: 10, effects: { stat: { recycle: 3, satisfaction: 2 }, fac: { ambientalisti: 2 } }, outcome: "Bicchieri riutilizzabili e una squadra di volontari entusiasta." },
        { text: "Tutto in discarica e si chiude la pratica", cost: 2, effects: { res: { consensus: -1 }, stat: { recycle: -1, satisfaction: -2 }, fac: { ambientalisti: -2 } }, outcome: "Il prato torna verde, la discarica no." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_caldo_bicocca", title: "Caldo record in Bicocca",
      text: "Le aule al piano terra bollono e gli studenti chiedono ombra e acqua. Il rettore chiama il Comune.",
      tags: ["E", "S"], weight: 7, rarity: "common", polarity: "negative", conditions: {}, cooldownTurns: 4, scope: "target",
      choices: [
        { text: "Aule ombreggiate e cortile alberato", cost: 7, effects: { stat: { satisfaction: 2, trees3: 1, water: 1 } }, outcome: "Il cortile diventa il posto più fresco del quartiere." },
        { text: "Aria condizionata a piena potenza", cost: 5, effects: { res: { energy: -2 }, stat: { satisfaction: 1, air: -1 } }, outcome: "Le aule sono fresche, la bolletta e lo smog pure." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_bosco_scuola", title: "Il Bosco Verticale fa scuola",
      text: "Una classe propone di copiare i giardini pensili del Bosco Verticale sui tetti delle scuole del quartiere.",
      tags: ["E"], weight: 6, rarity: "rare", polarity: "positive", conditions: {}, cooldownTurns: 5, scope: "city",
      choices: [
        { text: "Studia il caso e partecipa al progetto didattico", cost: 5, effects: { stat: { trees3: 2, canopy30: 2 }, fac: { ambientalisti: 2 } }, outcome: "Tetti verdi e studenti che spiegano le piante ai genitori." },
        { text: "Organizza un convegno con l'assessore", cost: 8, effects: { res: { transparency: 1 }, stat: { satisfaction: 1 } }, outcome: "Comunicato, foto e nessun tetto piantato." }
      ],
      didYouKnow: "Il Bosco Verticale di Milano è citato come caso di riferimento (S11); i dati di prestazione non sono tra le fonti del progetto.",
      sources: ["S11"], sourceStatus: "cited"
    },
    {
      id: "ev_bacino_laminazione", title: "Bacino di laminazione",
      text: "Un'area abbandonata può diventare una vasca che raccoglie l'acqua dei temporali.",
      tags: ["E"], weight: 7, rarity: "common", polarity: "positive", conditions: {}, cooldownTurns: 4, scope: "target",
      choices: [
        { text: "Costruisci il bacino con parco sopra", cost: 14, effects: { stat: { water: 5, safety: 2, park300: 1 } }, outcome: "Quando piove forte il quartiere non nuota più." },
        { text: "Rimanda e incassa un contributo per altro", cost: 0, effects: { res: { euFunds: 2 }, stat: { water: -1 } }, outcome: "Le casse respirano, il prossimo temporale no." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_acqua_scuole", title: "Acqua non potabile in due scuole",
      text: "Un'analisi trova batteri nelle tubature di due plessi. I genitori chiedono risposte e acqua in bottiglia.",
      tags: ["E", "G", "sensitive"], weight: 6, rarity: "rare", polarity: "negative", conditions: {}, cooldownTurns: 6, scope: "city",
      choices: [
        { text: "Acqua alternativa, analisi e lavori immediati", cost: 12, effects: { res: { transparency: 1, consensus: 1 }, stat: { water: 2, satisfaction: 1 } }, outcome: "Le scuole riaprono con un protocollo di controllo pubblico." },
        { text: "Minimizza e rimanda la conferenza stampa", cost: 0, effects: { res: { transparency: -3, consensus: -2 }, stat: { satisfaction: -2 } }, outcome: "I genitori scoprono il ritardo e la fiducia crolla." }
      ],
      didYouKnow: "Dato indicativo: l'episodio è inventato per il gioco e non deriva da fonti del progetto.",
      sources: [], sourceStatus: "to-verify"
    },
    {
      id: "ev_edilizia_circolare", title: "Incentivo europeo per l'edilizia circolare",
      text: "Un fondo premia i cantieri che riusano materiali e certificano i rifiuti da demolizione.",
      tags: ["E", "G"], weight: 6, rarity: "rare", polarity: "positive", conditions: {}, cooldownTurns: 5, scope: "city",
      choices: [
        { text: "Apri uno sportello comunale per i cantieri", cost: 8, effects: { res: { euFunds: 5, materials: 6 }, stat: { recycle: 2 } }, outcome: "Le imprese scoprono che riciclare conviene.", chain: { id: "ev_cantiere_controlli", afterTurns: 2 } },
        { text: "Lascia fare al mercato", cost: 0, effects: { res: { materials: 2 } }, outcome: "Qualche impresa ci prova da sola, senza sportello." }
      ],
      didYouKnow: "Dato indicativo: il meccanismo europeo è semplificato per il gioco e non cita importi reali.",
      sources: [], sourceStatus: "to-verify"
    },
    /* ---------------- S: social ---------------- */
    {
      id: "ev_protesta_pedonale", title: "Protesta contro la strada pedonalizzata",
      text: "Mezza via è contenta, l'altra metà ha un furgone e un'attività. Il comitato raccoglie firme sotto il portico.",
      tags: ["S", "sensitive"], weight: 10, rarity: "common", polarity: "negative", conditions: {}, cooldownTurns: 4, scope: "target",
      choices: [
        { text: "Assemblea pubblica con i due comitati", cost: 6, effects: { res: { consensus: 3, transparency: 2 }, stat: { satisfaction: 1 } }, outcome: "Dopo due ore di discussione, un accordo su orari e consegne.", chain: { id: "ev_tavolo_quartiere", afterTurns: 1 } },
        { text: "Forzare la mano: la strada resta chiusa", cost: 0, effects: { res: { consensus: -4 }, stat: { satisfaction: -2, safety: 1 }, fac: { comitato_parking: 2, suv_lobby: 2 } }, outcome: "La pedonalizzazione parte tra i fischi e un ricorso annunciato." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_residenti_pista", title: "Residenti contro la pista ciclabile",
      text: "La nuova pista porta ciclisti sotto le finestre e toglie dieci parcheggi. I residenti scrivono al sindaco.",
      tags: ["S"], weight: 9, rarity: "common", polarity: "negative", conditions: {}, cooldownTurns: 3, scope: "target",
      choices: [
        { text: "Senti i residenti e ridisegna il tratto", cost: 4, effects: { res: { consensus: 1 }, stat: { cycling: 2, satisfaction: 1 }, fac: { ciclisti_estremi: -2 } }, outcome: "La pista perde un po' di linearità e guadagna consenso." },
        { text: "Andare avanti: la pista non si tocca", cost: 8, effects: { res: { consensus: -3 }, stat: { cycling: 4, safety: 1 }, fac: { ciclisti_estremi: 3, comitato_parking: -2 } }, outcome: "Pista completa e striscioni ai balconi." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_scuole_genitori", title: "Strade scolastiche: genitori divisi",
      text: "Chi accompagna i figli a piedi è felice. Chi arriva in auto da fuori quartiere non trova più parcheggio.",
      tags: ["S"], weight: 8, rarity: "common", polarity: "neutral", conditions: {}, cooldownTurns: 3, scope: "target",
      choices: [
        { text: "Mediazione con le scuole e percorsi pedonali", cost: 5, effects: { res: { consensus: 2 }, stat: { safety: 2, satisfaction: 1, cycling: 1 } }, outcome: "Pedibus e un accordo firmato da tutti i plessi." },
        { text: "Ordinanza immediata", cost: 0, effects: { res: { consensus: -2 }, stat: { safety: 3, traffic: -1 } }, outcome: "Le auto spariscono, le critiche restano." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_sciopero_tpl", title: "Sciopero dei sindacati del trasporto",
      text: "I sindacati annunciano uno sciopero di 24 ore. I pendolari guardano i portali di notizie con ansia.",
      tags: ["S"], weight: 8, rarity: "common", polarity: "negative", conditions: {}, cooldownTurns: 4, scope: "city",
      choices: [
        { text: "Accordo: assunzioni e turni migliori", cost: 18, effects: { res: { consensus: 2 }, stat: { publicTransport: 2, satisfaction: 1 }, fac: { sindacati: 3, aziende: -1 } }, outcome: "Sciopero revocato, mezzi in strada e casse più leggere." },
        { text: "Rigore: sciopero con servizio minimo", cost: 0, effects: { res: { consensus: -3 }, stat: { satisfaction: -2, publicTransport: -1 }, fac: { sindacati: -4 } }, outcome: "Un giorno di caos e una trattativa che riparte male." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_bambini_corvetto", title: "Bambini senza parco a Corvetto",
      text: "Le famiglie chiedono uno spazio verde dove non c'è. I bambini giocano tra le auto in sosta.",
      tags: ["S"], weight: 8, rarity: "common", polarity: "negative", conditions: {}, cooldownTurns: 4, scope: "target",
      choices: [
        { text: "Parco temporaneo con giochi e panchine", cost: 12, effects: { stat: { park300: 3, satisfaction: 3, safety: 1 }, fac: { ambientalisti: 2 } }, outcome: "Un'area verde in un mese, con i bambini a scegliere gli scivoli." },
        { text: "Nessun fondo, il parco resta un annuncio", cost: 0, effects: { res: { consensus: -2 }, stat: { satisfaction: -2 } }, outcome: "Le famiglie si organizzano in comitato." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_bike_vandal", title: "Bike sharing vandalizzato",
      text: "Ruote storte e selle sparite. Il gestore minaccia di lasciare il quartiere.",
      tags: ["S"], weight: 8, rarity: "common", polarity: "negative", conditions: {}, cooldownTurns: 3, scope: "target",
      choices: [
        { text: "Rastrelliere sorvegliate e manutenzione rapida", cost: 6, effects: { stat: { cycling: 1, safety: 2, satisfaction: 1 } }, outcome: "Le bici tornano in strada e il gestore resta." },
        { text: "Ridurre la flotta e i costi", cost: 0, effects: { res: { materials: 2 }, stat: { cycling: -2, satisfaction: -1 } }, outcome: "Meno bici, meno noie, più auto." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_scuolabus", title: "Lo scuolabus che non passa più",
      text: "La linea del quartiere è stata accorpata. I genitori chiedono una soluzione prima di ottobre.",
      tags: ["S"], weight: 7, rarity: "common", polarity: "negative", conditions: {}, cooldownTurns: 3, scope: "target",
      choices: [
        { text: "Ripristina la linea con un contributo", cost: 9, effects: { res: { consensus: 1 }, stat: { publicTransport: 2, satisfaction: 2 } }, outcome: "Lo scuolabus torna e i genitori smettono di chiamare in municipio." },
        { text: "Servizio a chiamata condiviso", cost: 4, effects: { res: { consensus: -1 }, stat: { publicTransport: 1, satisfaction: -1 } }, outcome: "Funziona, ma i bambini con orari strani restano a casa." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_festa_quartiere", title: "Festa di quartiere riuscita",
      text: "Tavolate in strada, musica e vicini che si parlano per la prima volta. Il quartiere chiede di ripetere.",
      tags: ["S"], weight: 8, rarity: "common", polarity: "positive", conditions: {}, cooldownTurns: 4, scope: "target",
      choices: [
        { text: "Chiudi la strada e finanzia il programma estivo", cost: 4, effects: { res: { consensus: 2 }, stat: { satisfaction: 3, safety: 2 }, fac: { comitato_parking: -1 } }, outcome: "Un'estate di feste di quartiere e una strada più viva." },
        { text: "Festa in piazza con il patrocinio", cost: 2, effects: { res: { consensus: 1 }, stat: { satisfaction: 2 } }, outcome: "Tutto bene, ma la strada resta delle auto." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_nonno_strisce", title: "Pedone investito sulle strisce",
      text: "Un uomo di 78 anni è stato colpito da un furgone in un attraversamento senza semaforo. Il quartiere è scosso.",
      tags: ["S", "sensitive"], weight: 7, rarity: "rare", polarity: "negative", conditions: {}, cooldownTurns: 5, scope: "target",
      choices: [
        { text: "Attraversamenti rialzati e zona 30", cost: 10, effects: { res: { consensus: 1 }, stat: { safety: 4, traffic: -2 } }, outcome: "Le auto rallentano davvero e i cittadini tirano un sospiro." },
        { text: "Solo cartelli e una striscia nuova", cost: 3, effects: { stat: { safety: 1 } }, outcome: "La vernice fresca non ferma i furgoni." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_volontari_darsena", title: "Volontari ripuliscono la Darsena",
      text: "Cento persone con guanti e pinze raccolgono rifiuti lungo la Darsena. Chiedono un patto stabile con il Comune.",
      tags: ["S"], weight: 7, rarity: "common", polarity: "positive", conditions: {}, cooldownTurns: 4, scope: "target",
      choices: [
        { text: "Patto con le associazioni e attrezzi comunali", cost: 4, effects: { res: { consensus: 2 }, stat: { water: 2, satisfaction: 2 } }, outcome: "La Darsena è più pulita e i volontari hanno un magazzino." },
        { text: "Ringraziamenti ufficiali e una foto", cost: 0, effects: { stat: { satisfaction: 1 } }, outcome: "Bei sorrisi, stessi rifiuti la settimana dopo." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_studio_notte", title: "Spazi per chi studia di notte",
      text: "Biblioteche piene fino a sera, studenti fuori sede senza un posto tranquillo. Una proposta arriva dal consiglio studentesco.",
      tags: ["S"], weight: 6, rarity: "rare", polarity: "positive", conditions: {}, cooldownTurns: 4, scope: "target",
      choices: [
        { text: "Apri le biblioteche fino a mezzanotte", cost: 8, effects: { res: { consensus: 2, energy: -2 }, stat: { satisfaction: 3, safety: 1 } }, outcome: "Luci accese fino a tardi e un quartiere più vivo." },
        { text: "Nessuna apertura serale", cost: 0, effects: { stat: { satisfaction: -1 } }, outcome: "Le sale studio restano un miraggio." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_barriere_stazione", title: "Barriere architettoniche in stazione",
      text: "Un ascensore guasto da mesi obbliga chi usa la carrozzina a fare il giro del binario. La protesta è in stazione.",
      tags: ["S"], weight: 8, rarity: "common", polarity: "negative", conditions: {}, cooldownTurns: 4, scope: "target",
      choices: [
        { text: "Lavori immediati e verifiche settimanali", cost: 12, effects: { stat: { publicTransport: 2, satisfaction: 2, safety: 1 } }, outcome: "L'ascensore funziona e la stazione diventa un caso di buone pratiche." },
        { text: "Rinvio al prossimo bilancio", cost: 0, effects: { res: { consensus: -1 }, stat: { satisfaction: -2 } }, outcome: "La stazione resta off-limits per molti." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_genitori_verde", title: "I genitori chiedono più verde",
      text: "Un gruppo di genitori propone di trasformare il vialetto della scuola in un giardino didattico.",
      tags: ["S"], weight: 7, rarity: "common", polarity: "positive", conditions: {}, cooldownTurns: 4, scope: "target",
      choices: [
        { text: "Giardino scolastico con orto e alberi", cost: 8, effects: { res: { consensus: 1 }, stat: { park300: 2, trees3: 2, satisfaction: 2 } }, outcome: "I bambini misurano le piante e il quartiere guarda il vialetto con orgoglio." },
        { text: "Ringrazia e lascia il vialetto com'è", cost: 0, effects: { res: { consensus: -1 } }, outcome: "I genitori si raccolgono in una chat, non in un giardino." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    /* ---------------- G: governance ---------------- */
    {
      id: "ev_dati_aperti_scandalo", title: "Scandalaccio dei dati aperti",
      text: "Un giornalista scopre che i numeri dell'aria pubblicati online sono stati ritoccati prima del report annuale.",
      tags: ["G"], weight: 9, rarity: "common", polarity: "negative", conditions: {}, cooldownTurns: 5, scope: "city",
      choices: [
        { text: "Pubblica tutti i dati e la metodologia", cost: 4, effects: { res: { transparency: 4, consensus: -2 }, fac: { aziende: -2, ambientalisti: 2 } }, outcome: "I numeri veri fanno rumore, ma il portale diventa credibile.", chain: { id: "ev_commissione_dati", afterTurns: 2 } },
        { text: "Insabbiare e smentire con un comunicato", cost: 0, effects: { res: { transparency: -5, consensus: 1 }, fac: { aziende: 2, ambientalisti: -2 } }, outcome: "La notizia sparisce dai giornali. Per ora." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_bilancio_partecipato", title: "Bilancio partecipativo: vincitori e arrabbiati",
      text: "I progetti vincitori sono tutti in centro. I quartieri di bordo chiedono di contare di più.",
      tags: ["G"], weight: 8, rarity: "common", polarity: "neutral", conditions: {}, cooldownTurns: 4, scope: "target",
      choices: [
        { text: "Rendiconto chiaro e pesi per i quartieri di bordo", cost: 3, effects: { res: { transparency: 3, consensus: 2 } }, outcome: "Il prossimo voto tiene conto anche delle periferie." },
        { text: "Premia chi ha votato di più", cost: 0, effects: { res: { consensus: -2, transparency: -1 }, stat: { satisfaction: 1 } }, outcome: "I quartieri di bordo si sentono esclusi e lo fanno sapere." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_sensori_taroccati", title: "Sensori taroccati?",
      text: "Un tecnico sospetta che due centraline dell'aria siano state spostate in un cortile. I dati sembrano troppo belli.",
      tags: ["G"], weight: 8, rarity: "common", polarity: "negative", conditions: {}, cooldownTurns: 4, scope: "target",
      choices: [
        { text: "Verifica indipendente e dati grezzi online", cost: 7, effects: { res: { transparency: 3, rp: 1 }, fac: { ambientalisti: 2 } }, outcome: "Le centraline tornano in strada e i dati sono di tutti." },
        { text: "Spegni le centraline scomode", cost: 0, effects: { res: { transparency: -2 }, stat: { air: -1 } }, outcome: "L'aria non migliora, la misurazione sì." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_rendicontazione_ue", title: "Rendicontazione europea in ritardo",
      text: "Mancano le carte per un fondo già incassato. Bruxelles chiede chiarimenti entro dieci giorni.",
      tags: ["G"], weight: 8, rarity: "common", polarity: "negative", conditions: {}, cooldownTurns: 4, scope: "city",
      choices: [
        { text: "Sistemare i conti con un team straordinario", cost: 10, effects: { res: { euFunds: 4, transparency: 1 } }, outcome: "Pratica chiusa e fondi salvi." },
        { text: "Lasciare scadere il termine", cost: 0, effects: { res: { euFunds: -4, consensus: -1 } }, outcome: "Il contributo sfuma e la notizia finisce sui giornali." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_consiglio_diretta", title: "Consiglio comunale in diretta",
      text: "La diretta streaming del consiglio funziona e i cittadini commentano le delibere in tempo reale.",
      tags: ["G"], weight: 8, rarity: "common", polarity: "positive", conditions: {}, cooldownTurns: 3, scope: "city",
      choices: [
        { text: "Streaming stabile e archivio pubblico delle sedute", cost: 5, effects: { res: { transparency: 4, rp: 1 }, fac: { ambientalisti: 1, aziende: -1 } }, outcome: "Le sedute restano online e qualcuno le guarda davvero." },
        { text: "Solo le sedute importanti in diretta", cost: 0, effects: { res: { transparency: -1 } }, outcome: "Le decisioni importanti tornano a porte chiuse." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_appalto_ricorso", title: "Appalto fermo per ricorso",
      text: "Un'impresa esclusa fa ricorso e il cantiere del parco resta fermo in attesa del giudice.",
      tags: ["G"], weight: 8, rarity: "common", polarity: "negative", conditions: {}, cooldownTurns: 4, scope: "target",
      choices: [
        { text: "Accordo bonario e revisione del bando", cost: 8, effects: { res: { transparency: 1 }, stat: { park300: 1 } }, outcome: "Il cantiere riparte con regole più chiare.", chain: { id: "ev_tribunale_ricorso", afterTurns: 2 } },
        { text: "Andare avanti e difendere il bando in tribunale", cost: 3, effects: { res: { euFunds: -3, transparency: -1 } }, outcome: "Spese legali e un cantiere che resta fermo." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_settimana_aria", title: "Settimana dell'aria pulita",
      text: "Una rete di associazioni propone una settimana di misurazioni aperte e iniziative nelle piazze.",
      tags: ["G", "E"], weight: 7, rarity: "common", polarity: "positive", conditions: {}, cooldownTurns: 4, scope: "city",
      choices: [
        { text: "Dati aperti ogni giorno e laboratori nelle scuole", cost: 4, effects: { res: { transparency: 3, consensus: 1 }, stat: { air: 1 } }, outcome: "Le mappe dell'aria finiscono sui banchi e sui giornali." },
        { text: "Evento spot in piazza con il palco", cost: 6, effects: { res: { consensus: 2 }, stat: { air: 1 } }, outcome: "Bel palco, poche misure." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_unita_evidenze_rapporto", title: "Unità evidenze: un rapporto scomodo",
      text: "La relazione indipendente dice che due progetti non hanno prodotto gli effetti promessi.",
      tags: ["G"], weight: 8, rarity: "common", polarity: "neutral", conditions: {}, cooldownTurns: 4, scope: "city",
      choices: [
        { text: "Pubblica il rapporto e correggi i progetti", cost: 5, effects: { res: { transparency: 4 }, stat: { air: 2, satisfaction: -1 } }, outcome: "Qualcuno si arrabbia, i numeri del trimestre dopo migliorano." },
        { text: "Edulcora le conclusioni", cost: 0, effects: { res: { transparency: -2 }, stat: { satisfaction: 1 } }, outcome: "Il rapporto esce annacquato e l'ufficio si dimette in silenzio." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_bilancio_in_chiaro", title: "Cittadini chiedono il bilancio in chiaro",
      text: "Una petizione con cinquemila firme chiede di capire dove finiscono i soldi dei cantieri.",
      tags: ["G"], weight: 8, rarity: "common", polarity: "positive", conditions: {}, cooldownTurns: 4, scope: "city",
      choices: [
        { text: "Bilancio popolare online, con numeri e mappe", cost: 3, effects: { res: { transparency: 4, consensus: 1 } }, outcome: "Le cifre dei cantieri sono su una mappa consultabile da tutti." },
        { text: "Un opuscolo sintetico in municipio", cost: 2, effects: { res: { transparency: 1, consensus: 1 } }, outcome: "Poche righe e molte domande senza risposta." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_revisore_boccia", title: "Il revisore boccia il bilancio",
      text: "I conti non tornano e il revisore chiede tagli immediati o una deroga motivata.",
      tags: ["G"], weight: 7, rarity: "common", polarity: "negative", conditions: {}, cooldownTurns: 5, scope: "city",
      choices: [
        { text: "Taglia le spese voluttuarie e pubblica i conti", cost: 0, effects: { res: { euFunds: 2, transparency: 1 }, stat: { satisfaction: -1 } }, outcome: "Niente feste e tanti scontrini online." },
        { text: "Chiedi una deroga al consiglio", cost: 0, effects: { res: { transparency: -3 } }, outcome: "Il consiglio concede la deroga e i cittadini storcono la bocca." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_telecamere_smart", title: "Smart city: telecamere in più",
      text: "Il piano smart prevede cento nuove telecamere ai semafori. I cittadini chiedono cosa farne delle immagini.",
      tags: ["G", "S", "sensitive"], weight: 7, rarity: "rare", polarity: "negative", conditions: {}, cooldownTurns: 5, scope: "target",
      choices: [
        { text: "Solo dati anonimi e un garante cittadino", cost: 6, effects: { res: { transparency: 1, consensus: 1 }, stat: { safety: 2, traffic: -1 } }, outcome: "I semafori contano le auto contando dei numeri, non delle targhe." },
        { text: "Videosorveglianza piena", cost: 10, effects: { res: { transparency: -2, consensus: -2 }, stat: { safety: 3, traffic: -1 } }, outcome: "Meno furti e un dibattito sui diritti che non si spegne." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_sala_consiliare", title: "Comitato in sala consiliare",
      text: "Un comitato di quartiere occupa la sala consiliare per chiedere un parco. I consiglieri sono divisi.",
      tags: ["G", "sensitive"], weight: 7, rarity: "rare", polarity: "negative", conditions: {}, cooldownTurns: 5, scope: "city",
      choices: [
        { text: "Ricevi il comitato e convoca un tavolo", cost: 2, effects: { res: { consensus: 2, transparency: 2 } }, outcome: "Il presidio si scioglie e nasce un tavolo con data di scadenza." },
        { text: "Fai sgomberare la sala", cost: 0, effects: { res: { consensus: -4, transparency: -1 }, stat: { satisfaction: -1 }, fac: { comitato_parking: 2, ambientalisti: -2 } }, outcome: "La sala torna vuota e il comitato torna in piazza." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_dati_cantieri", title: "Dati aperti sui cantieri",
      text: "Un portale privato pubblica le mappe dei cantieri comunali. Il Comune può adottarlo o duplicarlo.",
      tags: ["G"], weight: 8, rarity: "common", polarity: "positive", conditions: {}, cooldownTurns: 4, scope: "city",
      choices: [
        { text: "Mappa pubblica dei cantieri, aperta e aggiornata", cost: 4, effects: { res: { transparency: 4 }, stat: { traffic: -1, satisfaction: 1 } }, outcome: "I pendolari evitano i cantieri prima di incapparci." },
        { text: "Un tabellone in municipio", cost: 2, effects: { res: { transparency: 2 } }, outcome: "Chi passa in municipio lo vede, gli altri no." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    /* ---------------- Chained events: weight 0, never drawn at random ---------------- */
    {
      id: "ev_seconda_ondata_caldo", title: "Seconda ondata di calore",
      text: "Dopo giorni di caldo l'aria non cala nemmeno di notte. Il quartiere chiede di nuovo aiuto.",
      tags: ["E", "S"], weight: 0, rarity: "common", polarity: "neutral", conditions: {}, cooldownTurns: 0, scope: "target",
      choices: [
        { text: "Apri i centri climatizzati e le scuole di sera", cost: 8, effects: { res: { consensus: 1 }, stat: { satisfaction: 3, safety: 1 } }, outcome: "I centri restano aperti fino a tarda sera e le vie si svuotano." },
        { text: "Raccomandazioni via social", cost: 0, effects: { stat: { satisfaction: -1 } }, outcome: "I più fragili restano soli nelle case roventi." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_eu_audit", title: "Verifica della Commissione",
      text: "Una delegazione europea arriva per controllare come sono stati spesi i fondi del progetto di rinaturazione.",
      tags: ["E", "G"], weight: 0, rarity: "common", polarity: "neutral", conditions: {}, cooldownTurns: 0, scope: "city",
      choices: [
        { text: "Apri i registri e accompagna i revisori in sopralluogo", cost: 4, effects: { res: { transparency: 3, euFunds: 3 } }, outcome: "La Commissione loda il dossier e salda la seconda tranche." },
        { text: "Documenti parziali e nessun sopralluogo", cost: 0, effects: { res: { transparency: -2, euFunds: -1 } }, outcome: "I revisori prendono appunti e trattengono parte dei fondi." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_tavolo_quartiere", title: "Il tavolo di quartiere",
      text: "Il tavolo convocato dopo la protesta si riunisce per la prima volta. Il comitato vuole regole chiare.",
      tags: ["S", "G"], weight: 0, rarity: "common", polarity: "neutral", conditions: {}, cooldownTurns: 0, scope: "target",
      choices: [
        { text: "Coinvolgi il comitato con un mandato scritto", cost: 5, effects: { res: { consensus: 2, transparency: 1 }, stat: { satisfaction: 1 } }, outcome: "Il comitato firma un accordo di durata annuale." },
        { text: "Decisione segreta in giunta", cost: 0, effects: { res: { transparency: -2, consensus: -1 } }, outcome: "Il tavolo si svuota e il comitato torna con i cartelli." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_cantiere_controlli", title: "Controlli in cantiere",
      text: "I tecnici comunali controllano i cantieri che hanno aderito allo sportello per l'edilizia circolare.",
      tags: ["E", "G"], weight: 0, rarity: "common", polarity: "neutral", conditions: {}, cooldownTurns: 0, scope: "city",
      choices: [
        { text: "Verifiche a campione e certificati pubblici", cost: 4, effects: { res: { transparency: 1 }, stat: { recycle: 2, air: 1 } }, outcome: "I furbetti restano fuori e i materiali riciclati si vedono." },
        { text: "Autocertificazione per tutti", cost: 0, effects: { res: { transparency: -2 }, fac: { aziende: 2 }, stat: { recycle: -1 } }, outcome: "Qualcuno dichiara il falso e il mercato dei materiali si inquina." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_commissione_dati", title: "Commissione sui dati",
      text: "Dopo lo scandalo dei numeri ritoccati, una commissione cittadina chiede accesso ai server e ai fogli di calcolo.",
      tags: ["G"], weight: 0, rarity: "common", polarity: "neutral", conditions: {}, cooldownTurns: 0, scope: "city",
      choices: [
        { text: "Trasparenza totale, sedute pubbliche", cost: 3, effects: { res: { transparency: 3 }, fac: { ambientalisti: 2, aziende: -1 } }, outcome: "La commissione pubblica un rapporto elogiato anche dalle opposizioni." },
        { text: "Seduta riservata con i tecnici", cost: 0, effects: { res: { transparency: -2 }, fac: { aziende: 1 } }, outcome: "Le conclusioni non convincono nessuno." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_tribunale_ricorso", title: "Sentenza sul ricorso",
      text: "Il tribunale amministrativo decide sull'appalto del parco. La sentenza arriva a metà mattina.",
      tags: ["G"], weight: 0, rarity: "common", polarity: "neutral", conditions: {}, cooldownTurns: 0, scope: "target",
      choices: [
        { text: "Rispetta la sentenza e riparti con un bando pulito", cost: 6, effects: { res: { transparency: 2 }, stat: { park300: 1, satisfaction: 1 } }, outcome: "Il cantiere riparte con regole nuove e nessun ricorso." },
        { text: "Appello e nuovo stop dei lavori", cost: 2, effects: { res: { transparency: -1, consensus: -1 }, stat: { park300: -1 } }, outcome: "Il parco resta un progetto sulla carta per un altro anno." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    /* ---------------- Hostile events fired by factions below -60 ---------------- */
    {
      id: "ev_parking_sit_in", title: "Sit-in dei comitati dei parcheggi",
      text: "Cento auto occupano la piazza davanti a Palazzo Marino. Il comitato dei parcheggi urla sotto le finestre.",
      tags: ["S"], weight: 0, rarity: "common", polarity: "negative", conditions: {}, cooldownTurns: 0, scope: "target",
      choices: [
        { text: "Incontra i comitati e rivedi gli stalli", cost: 5, effects: { res: { consensus: 2 }, stat: { traffic: 1 }, fac: { comitato_parking: 8, ambientalisti: -2 } }, outcome: "Il sit-in finisce, con qualche stallo in più e qualche pista in meno." },
        { text: "Andare avanti come previsto", cost: 0, effects: { res: { consensus: -2 }, stat: { traffic: -1 }, fac: { comitato_parking: -5 } }, outcome: "Le auto suonano per un'ora e la pedonalizzazione prosegue." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_ciclisti_blitz", title: "Blitz dei ciclisti estremi",
      text: "All'alba i ciclisti estremi dipingono una pista protetta con la vernice lavabile. La polizia locale li identifica.",
      tags: ["S", "E"], weight: 0, rarity: "common", polarity: "negative", conditions: {}, cooldownTurns: 0, scope: "target",
      choices: [
        { text: "Accogli le richieste e apri una trattativa", cost: 6, effects: { stat: { cycling: 3, safety: 1 }, fac: { ciclisti_estremi: 8, suv_lobby: -2 } }, outcome: "La pista diventa un progetto vero, con i ciclisti al tavolo." },
        { text: "Multa il blitz e rimuovi la vernice", cost: 0, effects: { res: { consensus: -1 }, stat: { cycling: -1 }, fac: { ciclisti_estremi: -6 } }, outcome: "La strada torna grigia e i ciclisti tornano in piazza." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_ambientalisti_occupano", title: "Ambientalisti occupano il cantiere",
      text: "Il collettivo ambientalista si incatena ai cancelli del cantiere dove è stato tagliato un filare di alberi.",
      tags: ["E", "S"], weight: 0, rarity: "common", polarity: "negative", conditions: {}, cooldownTurns: 0, scope: "target",
      choices: [
        { text: "Confronto pubblico e nuove piantumazioni", cost: 4, effects: { res: { transparency: 2, consensus: 1 }, stat: { trees3: 2 }, fac: { ambientalisti: 7, aziende: -1 } }, outcome: "Il collettivo lascia il cantiere e il Comune pianta il doppio degli alberi." },
        { text: "Sgombero e lavori accelerati", cost: 0, effects: { res: { consensus: -2 }, stat: { park300: -1 }, fac: { ambientalisti: -6 } }, outcome: "Il cantiere finisce prima, il collettivo non dimentica." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    /* ---------------- Italian memes and trends: three randomized choices each ---------------- */
    {
      id: "ev_meme_gabbiano", title: "Il gabbiano ruba il panino e va virale",
      text: "Un gabbiano ruba un panino a un turista sul Naviglio. Il video verticale fa il giro della città e tutti chiedono al Comune di 'fare qualcosa'.",
      tags: ["E", "S"], weight: 8, rarity: "common", polarity: "neutral", conditions: {}, cooldownTurns: 3, scope: "target",
      choices: [
        { text: "Cestini chiusi e cartelli contro il disturbo", cost: 5, effects: { stat: { water: 2, satisfaction: 1 }, res: { consensus: 1 } }, outcome: "I gabbiani cercano altrove e i turisti tornano a mangiare in pace." },
        { text: "Giornata del gabbiano con la scuola", cost: 3, effects: { stat: { satisfaction: 2, park300: 1 }, fac: { ambientalisti: 2 } }, outcome: "I bambini disegnano il gabbiano. Il meme diventa un cartellone." },
        { text: "Nessun commento, il Comune non sta sui video verticali", cost: 0, effects: { stat: { satisfaction: -1 }, res: { transparency: -1 } }, outcome: "Il video continua a girare, con la musichetta del silenzio istituzionale." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_meme_apericena", title: "Apericena sostenibile in piazza",
      text: "I bar del quartiere propongono un'apericena con spritz analcolico e bicchieri riutilizzabili. La chat del condominio è divisa tra entusiasmo e polemica.",
      tags: ["S", "E"], weight: 8, rarity: "common", polarity: "positive", conditions: {}, cooldownTurns: 3, scope: "target",
      choices: [
        { text: "Patrocinio e lavastoviglie condivisa", cost: 6, effects: { stat: { recycle: 3, reuse: 2, satisfaction: 2 }, fac: { aziende: 2, ambientalisti: 2 } }, outcome: "Bicchieri riusabili e tavoli pieni fino a tardi." },
        { text: "Tassa sul bicchiere usa e getta", cost: 0, effects: { stat: { recycle: 2, satisfaction: -1 }, res: { consensus: -1 } }, outcome: "Il Comune incassa e i bar protestano con garbo." },
        { text: "Solo un post di incoraggiamento", cost: 1, effects: { stat: { satisfaction: 1 }, res: { transparency: 1 } }, outcome: "Il post piace, i bicchieri di plastica restano." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_meme_buca_piscina", title: "La buca diventa una piscina",
      text: "Dopo un temporale una buca in strada si riempie d'acqua. Un video la chiama 'la spa di quartiere' e partono le prenotazioni finte.",
      tags: ["E", "G"], weight: 8, rarity: "common", polarity: "negative", conditions: {}, cooldownTurns: 3, scope: "target",
      choices: [
        { text: "Sistemala con aiuola drenante", cost: 7, effects: { stat: { water: 3, park300: 1, satisfaction: 1 } }, outcome: "La buca diventa verde e il prossimo temporale non fa notizia." },
        { text: "Asfalto rapido di notte", cost: 4, effects: { stat: { traffic: -1, satisfaction: 1 } }, outcome: "L'asfalto copre il buco e pure il meme." },
        { text: "Cartello ironico: 'piscina chiusa per lavori'", cost: 1, effects: { stat: { satisfaction: 2 }, res: { transparency: -1 } }, outcome: "Il cartello è più famoso della buca. La buca è ancora lì." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_meme_tram_ritardo", title: "Il tram in ritardo diventa un audio di tendenza",
      text: "L'annuncio 'il tram è in ritardo di sette minuti' finisce in un audio virale. I pendolari lo usano per ogni ritardo della giornata.",
      tags: ["S", "E"], weight: 8, rarity: "common", polarity: "negative", conditions: {}, cooldownTurns: 3, scope: "target",
      choices: [
        { text: "Corsia preferenziale e corse più frequenti", cost: 9, effects: { stat: { publicTransport: 3, traffic: -2, air: 1 } }, outcome: "Il tram passa prima dell'audio. I pendolari si commuovono." },
        { text: "Più bici condivise alle fermate", cost: 6, effects: { stat: { cycling: 3, publicTransport: 1 } }, outcome: "Qualcuno arriva prima in bici e il tram lo guarda passare." },
        { text: "Scuse in diretta con tono scherzoso", cost: 0, effects: { res: { consensus: 1, transparency: -1 }, stat: { satisfaction: 1 } }, outcome: "Le scuse piacciono, i ritardi restano." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_meme_cantiere_infinito", title: "Il cantiere infinito è il nuovo meme cittadino",
      text: "Un cantiere aperto da anni ha una pagina di meme dedicata. La domanda più votata è: 'ma la fine dei lavori è un concetto astratto?'.",
      tags: ["G", "S"], weight: 7, rarity: "common", polarity: "negative", conditions: {}, cooldownTurns: 4, scope: "target",
      choices: [
        { text: "Pubblica cronoprogramma e stato lavori ogni mese", cost: 5, effects: { res: { transparency: 3 }, stat: { satisfaction: 1 } }, outcome: "La pagina dei meme si converte in una pagina di aggiornamenti." },
        { text: "Inaugura il cantiere con un nastro simbolico", cost: 3, effects: { stat: { satisfaction: 2 }, res: { transparency: -1 } }, outcome: "Foto, nastro e nessuna ruspa. Il meme si aggiorna da solo." },
        { text: "Penalizza l'impresa e accelera i lavori", cost: 7, effects: { res: { transparency: 2 }, stat: { satisfaction: 1, safety: 1 }, fac: { aziende: -2 } }, outcome: "L'impresa accelera e la pagina dei meme resta senza materiale." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_meme_balletto_sindaco", title: "Il trend del balletto del sindaco",
      text: "Gli studenti lanciano un balletto per la raccolta differenziata e invitano il sindaco a farlo. La chat aspetta la risposta.",
      tags: ["S", "G"], weight: 7, rarity: "common", polarity: "positive", conditions: {}, cooldownTurns: 4, scope: "target",
      choices: [
        { text: "Falloo con i bambini davanti alle scuole", cost: 3, effects: { stat: { recycle: 2, satisfaction: 2, safety: 1 }, res: { consensus: 2 } }, outcome: "Il balletto è goffo, i cassonetti nuovi sono pieni." },
        { text: "Delega ai volontari della differenziata", cost: 2, effects: { stat: { recycle: 2, satisfaction: 1 }, res: { transparency: 1 } }, outcome: "I volontari ballano meglio del sindaco e il quartiere ride." },
        { text: "Ringrazia con un comunicato di tre righe", cost: 0, effects: { res: { transparency: 1 }, stat: { satisfaction: -1 } }, outcome: "Il trend si spegne in un giorno e la chat se ne ricorda." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_meme_semaforo_indeciso", title: "Il semaforo che dice rosso a tutti",
      text: "Un semaforo nuovo resta rosso in tutte le direzioni. Gli automobilisti fanno una gara di pazienza e qualcuno filma.",
      tags: ["E", "S"], weight: 7, rarity: "common", polarity: "negative", conditions: {}, cooldownTurns: 3, scope: "target",
      choices: [
        { text: "Ritaratura intelligente con i sensori", cost: 5, effects: { stat: { traffic: -3, air: 2, safety: 1 } }, outcome: "Il semaforo impara a lasciar passare e la fila si scioglie." },
        { text: "Torna il vecchio semaforo a tempo", cost: 2, effects: { stat: { traffic: -1, safety: 1 } }, outcome: "Un rosso ogni tanto è meglio di un rosso sempre." },
        { text: "Diventa un'attrazione: 'il semaforo zen'", cost: 1, effects: { stat: { satisfaction: 1, traffic: 1 } }, outcome: "I turisti fanno foto, gli automobilisti no." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_meme_cassonetto_smart", title: "Il cassonetto intelligente chiede il codice fiscale",
      text: "Il nuovo cassonetto smart non si apre senza codice. La chat del condominio è una valle di lacrime.",
      tags: ["G", "E"], weight: 7, rarity: "common", polarity: "negative", conditions: {}, cooldownTurns: 3, scope: "target",
      choices: [
        { text: "Semplifica l'app e lascia una modalità senza codice", cost: 5, effects: { stat: { recycle: 2, satisfaction: 2 }, res: { transparency: 1 } }, outcome: "Il cassonetto si apre con un clic e pure il nonno ce la fa." },
        { text: "Educatori di quartiere accanto ai cassonetti", cost: 4, effects: { stat: { recycle: 2, satisfaction: 1, reuse: 1 } }, outcome: "Un pomeriggio di explique e il tasso di errore crolla." },
        { text: "Torna ai cassonetti normali", cost: 2, effects: { stat: { recycle: -1, satisfaction: 1 }, res: { transparency: -1 } }, outcome: "Niente codice fiscale, ma neanche dati utili." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_meme_ponte_25aprile", title: "Ponti di primavera e città vuota",
      text: "Mezza città parte per il ponte e i quartieri si svuotano. L'aria ne approfitta, i negozi un po' meno.",
      tags: ["E", "S"], weight: 7, rarity: "common", polarity: "positive", conditions: {}, cooldownTurns: 4, scope: "target",
      choices: [
        { text: "Pedonalizza le vie del centro e affitta bici", cost: 6, effects: { stat: { air: 2, cycling: 2, traffic: -2, satisfaction: 1 } }, outcome: "Le strade sono vuote e finalmente si cammina." },
        { text: "Usa i giorni vuoti per manutenzione e verde", cost: 5, effects: { stat: { water: 2, trees3: 1, park300: 1 } }, outcome: "Cantieri e piantumazioni finiscono senza code." },
        { text: "Lascia fare al ponte", cost: 0, effects: { res: { consensus: 1 }, stat: { traffic: 1 } }, outcome: "Va bene così, il traffico torna martedì." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_meme_gatto_biblioteca", title: "Il gatto adotta la biblioteca di quartiere",
      text: "Un gatto randagio dorme tra i libri della biblioteca. Qualcuno lo filma e il quartiere lo proclama mascotte ufficiale.",
      tags: ["S", "G"], weight: 7, rarity: "rare", polarity: "positive", conditions: {}, cooldownTurns: 4, scope: "target",
      choices: [
        { text: "Ciotola, cuccia e giornata delle adozioni", cost: 3, effects: { stat: { satisfaction: 3, safety: 1 }, res: { consensus: 1 } }, outcome: "La biblioteca si riempie di bambini e di gatti." },
        { text: "Progetto 'libri e animali' con le scuole", cost: 4, effects: { stat: { satisfaction: 2, reuse: 1 }, res: { transparency: 1 } }, outcome: "I vecchi libri rovinati diventano quaderni per il corso." },
        { text: "Niente animali, solo libri", cost: 0, effects: { stat: { satisfaction: -1 } }, outcome: "Il gatto cambia divano e il quartiere se ne ricorda male." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    },
    {
      id: "ev_meme_pista_vernice", title: "La pista ciclabile dipinta sembra una striscia pedonale",
      text: "La pista nuova è solo vernice fresca tra le auto in sosta. Sui social la chiamano 'la pista sorpresa'.",
      tags: ["S", "E"], weight: 8, rarity: "common", polarity: "negative", conditions: {}, cooldownTurns: 3, scope: "target",
      choices: [
        { text: "Separazione fisica vera, con cordoli", cost: 8, effects: { stat: { cycling: 3, safety: 3, traffic: -2 }, res: { consensus: 1 } }, outcome: "I cordoli arrivano e la pista non è più una sorpresa." },
        { text: "Rifai la segnaletica e basta", cost: 3, effects: { stat: { cycling: 1, safety: 1 } }, outcome: "La vernice è più chiara, il rischio un po' meno." },
        { text: "Lascia la pista e chiamala 'sperimentale'", cost: 0, effects: { stat: { cycling: -1, satisfaction: -1 }, res: { transparency: -1 } }, outcome: "La parola sperimentale copre molte cose, non le auto in sosta." }
      ],
      didYouKnow: GAME, sources: ["S00"], sourceStatus: "game-hypothesis"
    }
  ];
})();
