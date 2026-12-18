/* data-text.js - Narrator lines, social templates, live chat and headlines (M4R.TEXT). */
(function () {
  "use strict";
  const M4R = (globalThis.M4R = globalThis.M4R || {});
  M4R.TEXT = M4R.TEXT || {};

  /* Line helper: calm lines are the only ones shown in Modalità prof. */
  function L(text, calm) {
    return { text: text, tags: calm ? ["calm"] : [] };
  }

  const CONTEXT_LABELS = {
    turnStart: "Inizio turno",
    win: "Vittoria",
    lose: "Sfiducia",
    goodChoice: "Scelta azzeccata",
    badChoice: "Scelta sbagliata",
    event: "Evento",
    factionAngry: "Potere forte arrabbiato",
    closedLoop: "Filiera chiusa",
    lowBudget: "Casse vuote",
    lowConsensus: "Consenso basso",
    ruleMet321: "Regola 3-30-300",
    floodSaved: "Acqua gestita",
    sourceUnlocked: "Fonte sbloccata"
  };

  /* At least 150 original narrator lines grouped by context; each context has calm lines for Modalità prof. */
  const NARRATOR = {
    turnStart: [
      L("Un altro trimestre comincia. I cantieri aspettano ordini e la città aspetta fatti.", true),
      L("La sala consiliare è pronta, il caffè è tiepido. Si riparte.", true),
      L("Le delegazioni sono in fila. Ognuna vuole qualcosa prima di pranzo.", true),
      L("Nuovo trimestre: i conti sono sul tavolo e il consenso va guadagnato.", true),
      L("Milano si sveglia con il tram in ritardo e il sindaco già in ritardo di più."),
      L("I cartelloni dei cantieri sono nuovi, l'odore di polvere no."),
      L("Le mail dei comitati riempiono la casella. Tutte urgenti, nessuna paziente."),
      L("Il meteo dice pioggia, i cronisti dicono polemica: una giornata normale."),
      L("Sui Navigli si parla del prossimo piano. Al Cadorna si parla degli ritardi."),
      L("I giornali locali aprono con il traffico. Almeno restano sul tema."),
      L("La bacheca del Municipio ha un avviso nuovo e una vecchia protesta."),
      L("Bussano alla porta: prima il comitato dei parcheggi, poi i ciclisti."),
      L("In Corso Buenos Aires la fila dei bus racconta più di una relazione."),
      L("L'agenda è piena: elemosina di consenso e conti da non far piangere."),
      L("Il quartiere si è svegliato con una gru in più e una lamentela in più.", true),
      L("Le commissioni sono convocate. Qualcuno arriverà con i cartelli.")
    ],
    win: [
      L("Mandato chiuso con i conti e gli obiettivi in ordine. Milano ha cambiato passo.", true),
      L("Gli indici sorridono, i quartieri pure. Il lavoro fatto regge.", true),
      L("Tre anni e mezzo di cantieri danno i loro frutti. Il bilancio parla chiaro.", true),
      L("La città è più verde, più vicina e più trasparente. Il mandato finisce bene.", true),
      L("I cronisti cercano il difetto. Per una volta trovano solo i dati."),
      L("Anche il comitato più sospettoso ammette: qualcosa è cambiato davvero."),
      L("Le piste sono piene, i parchi pure. L'aria, per una volta, non è un titolo."),
      L("I risultati arrivano prima dei fuochi d'artificio. Meglio così."),
      L("Al taglio del nastro manca la forbice: la usano per un'altra pista."),
      L("I numeri di fine mandato sono il migliore discorso possibile."),
      L("Il mandato si chiude con una città diversa da quella trovata.", true),
      L("Anche il meteo, per una volta, sembra d'accordo.")
    ],
    lose: [
      L("Il Consiglio ti sfiducia. Gli scatoloni in ufficio sono già pronti.", true),
      L("Consenso a zero o bilancio fuori controllo: il mandato finisce prima del tempo.", true),
      L("Il voto di sfiducia passa. Milano tornerà alle urne con i suoi cantieri fermi.", true),
      L("Le chiavi del Comune cambiano mano. Il progetto resta a metà.", true),
      L("I giornali titolano 'fine corsa'. Le tue riforme, per ora, sono appunti."),
      L("I poteri forti brindano, i quartieri guardano. Il conto lo paghi tu."),
      L("La fiducia si può perdere in un turno o in sedici. Qui è finita."),
      L("La poltrona torna libera e il bilancio resta un problema di chi arriva."),
      L("Almeno i manifesti erano belli. Peccato per il resto."),
      L("Passi la porta, il bidello ti saluta. Il prossimo sindaco farà di meglio."),
      L("La fiducia è un bene raro: una volta persa, non torna in un turno.", true),
      L("I volantini di domani racconteranno questa giornata in modo poco gentile.")
    ],
    goodChoice: [
      L("Scelta azzeccata: i numeri salgono e i quartieri lo notano.", true),
      L("La mossa funziona. I cittadini non lo diranno, ma lo pensano.", true),
      L("Risultato concreto. Anche chi protestava ieri oggi guarda con più interesse.", true),
      L("Colpo ben piazzato: il consenso segue, i conflitti calano.", true),
      L("I dati danno ragione al Comune, e stavolta nessuno contesta le fonti."),
      L("I social si accendono di commenti quasi gentili. Miracolo milanese."),
      L("Il gabinetto prepara il comunicato. Il comunicato, per una volta, è vero."),
      L("Passa una settimana e nessuno protesta. Sospetto, ma va bene."),
      L("Le opposizioni cercano il cavillo. Il cavillo non c'è."),
      L("La scelta paga. I conti restano in piedi e la gente lo vede."),
      L("I dati del quartiere confermano la direzione presa.", true),
      L("Qualche critico resta, ma abbassa la voce.")
    ],
    badChoice: [
      L("Scelta infelice: il numero scende e qualcuno sta già preparando un volantino.", true),
      L("La mossa non paga. Il consiglio comunale se ne accorge prima dei giornali.", true),
      L("Risultato debole e polemiche forti. Servirà una contromossa.", true),
      L("I cittadini se ne accorgono prima dei tuoi consiglieri.", true),
      L("Le opposizioni esultano. Non è un buon segnale."),
      L("I social non perdonano: tre minuti e la decisione è già un meme."),
      L("I comitati raccolgono firme con entusiasmo. Contro di te."),
      L("Il tuo comunicato dice 'ascolto'. I volantini dicono un'altra cosa."),
      L("La bacheca del quartiere ha un nuovo avviso: 'cittadini delusi'."),
      L("La scelta non convince. In bocca al lupo per il prossimo turno."),
      L("Il problema è sul tavolo e la soluzione è ancora di là da venire.", true),
      L("Il gabinetto prepara una nota di chiarimento. Servirà a poco.")
    ],
    event: [
      L("Un fatto nuovo irrompe nell'agenda. C'è da decidere, e in fretta.", true),
      L("Arriva una notizia che sposta le priorità. Il tavolo delle decisioni si riapre.", true),
      L("Succede qualcosa in città. Le fonti sono pronte, la decisione spetta a te.", true),
      L("Un evento chiede attenzione subito. Nessuno resterà inerte.", true),
      L("Oggi la città non sta ferma: un caso arriva sul tavolo del sindaco."),
      L("Il telefono di gabinetto squilla. È una di quelle chiamate."),
      L("La notizia gira più veloce della nave. Bisogna rispondere."),
      L("La conferenza stampa è già convocata. Manca solo la tua posizione."),
      L("Un imprevisto bussa alla porta e non accetta di aspettare fuori."),
      L("Tra un cantiere e l'altro, la cronaca ci mette lo zampino."),
      L("Una notizia inattesa chiede una risposta: le opzioni sono sul tavolo.", true),
      L("I giornalisti aspettano sotto il portone. Hanno già la domanda pronta.")
    ],
    factionAngry: [
      L("Un potere forte è furioso. Quando si arrabbia, chiude portoni o blocca uffici.", true),
      L("La relazione con un gruppo di pressione è andata sotto la soglia di guardia.", true),
      L("Occhio: il gruppo con cui hai litigato può passare dalle parole ai fatti.", true),
      L("Un potente si sente tradito. Le sue reazioni non saranno gentili.", true),
      L("Il telefono squilla: è il gruppo che non vuoi sentire."),
      L("Le facce in consiglio sono più tese del solito. Qualcuno medita vendetta."),
      L("I comunicati stampa del gruppo iniziano tutti con 'profonda indignazione'."),
      L("Non serve un avvocato, serve un accordo. E serve in fretta."),
      L("Un potere forte si sente escluso dalle decisioni. Grazie per la segnalazione."),
      L("Chi si arrabbia oggi farà rumore domani. Tieniti pronto."),
      L("Un gruppo di pressione si sente tradito: valuta bene le prossime mosse.", true),
      L("Le dichiarazioni del gruppo sono brevi, dure e già pronte per i social.")
    ],
    closedLoop: [
      L("La filiera circolare si chiude: materiali e energia restano in città.", true),
      L("Ridurre, riusare, riciclare e recuperare lavorano insieme. Il circuito tiene.", true),
      L("Energia e materiali tornano utili invece di finire in discarica.", true),
      L("Un quartiere entra nel circolo: meno rifiuti, più risorse.", true),
      L("I camion della spazzatura hanno meno da fare e le bollette lo sanno."),
      L("Il magazzino comunale ringrazia: il riuso conviene più del nuovo."),
      L("Rifiuti di ieri, materie prime di oggi. Il quartiere ci prende gusto."),
      L("La filiera corta funziona. Anche i contabili, a modo loro, sorridono."),
      L("Tornano materiali e si accende l'energia: un giro completo."),
      L("Meno sprechi, più risorse. Il circolo si sta chiudendo davvero."),
      L("Materiali ed energia restano nel giro: il quartiere ci guadagna.", true),
      L("I rifiuti di ieri sono la materia prima di domani.")
    ],
    lowBudget: [
      L("Le casse sono quasi vuote. Senza soldi anche le buone idee restano nei cassetti.", true),
      L("Budget in rosso: il ragioniere ti guarda con aria di rimprovero.", true),
      L("I conti non tornano. Prima o poi i creditori busseranno alla porta.", true),
      L("Bilancio sotto controllo? No: il bilancio controlla te.", true),
      L("Il commercialista telefona ogni ora. E non porta buone notizie."),
      L("Le spese correnti mangiano tutto: le entrate arrivano più lente dei cantieri."),
      L("Il tesoriere ha cambiato password e non te la dice. Segnale preoccupante."),
      L("Meno fondi, più debiti. I fornitori chiedono il pagamento anticipato."),
      L("Le casse comunali chiedono pietà. Le manutenzioni costano ogni turno."),
      L("Budget in picchiata: le priorità ora sono i fornitori, non i programmi.")
    ],
    lowConsensus: [
      L("Il consenso è basso. I quartieri non si fidano più di Palazzo Marino.", true),
      L("La fiducia dei cittadini scivola verso il basso. Osserva le barre.", true),
      L("Consenso in caduta: con questo ritmo il mandato finisce prima del 2030.", true),
      L("I cittadini mormorano. Il consenso sotto zero chiude la partita.", true),
      L("I manifesti del Comune vengono coperti da quelli di protesta."),
      L("Le interviste sotto i portici sono tutte contro. Tutte."),
      L("I consiglieri di maggioranza iniziano a non rispondere ai messaggi."),
      L("I quartieri si organizzano. Le assemblee sono affollate e critiche."),
      L("Il consenso scende e i social non aiutano di certo."),
      L("Basso consenso: il prossimo turno potrebbe essere l'ultimo.")
    ],
    ruleMet321: [
      L("Regola 3-30-300 rispettata: tre alberi in vista, 30% di copertura, un parco vicino.", true),
      L("Un municipio entra nella soglia 3-30-300: verde nel raggio di una passeggiata.", true),
      L("Tre alberi in vista e un parco entro 300 metri: la regola prende forma.", true),
      L("La copertura arborea cresce e la regola 3-30-300 si avvicina.", true),
      L("I residenti contano gli alberi dalla finestra. Adesso sono almeno tre."),
      L("Dal balcone si vede il parco, dalla strada si vede il verde. Bene."),
      L("Il censimento degli alberi non è più un documento vuoto."),
      L("Una classe elementare ha disegnato il parco. Il disegno ha più alberi di prima."),
      L("La regola 3-30-300 fa scuola e apre una pagina di enciclopedia."),
      L("Verde diffuso: un'ombra in più per ogni strada che prima scottava.")
    ],
    floodSaved: [
      L("La pioggia trova suolo pronto: l'acqua viene assorbita invece di allagare.", true),
      L("Il nubifragio non trasforma le vie in canali. Le soluzioni spugna tengono.", true),
      L("Acqua gestita bene nel quartiere: strade asciutte dopo il temporale.", true),
      L("I pavimenti permeabili fanno il loro lavoro: meno allagamenti in città.", true),
      L("I cittadini guardano il temporale dalla finestra e non dalle ginocchia."),
      L("I tombini non fanno più notizia. Un piccolo grande risultato."),
      L("L'acqua resta dove serve: nei giardini e nelle cisterne, non nei sottopassi."),
      L("Dopo il nubifragio i Navigli sono pieni e le strade asciutte."),
      L("La città spugna assorbe la pioggia e restituisce quartieri asciutti."),
      L("Temporale annunciato, strade percorribili: il piano acqua ha funzionato.")
    ],
    sourceUnlocked: [
      L("Una nuova fonte entra nel dossier: dati e studi a supporto delle decisioni.", true),
      L("La bibliografia cresce: ora hai una fonte in più da citare alla presentazione.", true),
      L("Le fonti si accumulano. Ogni scelta sbocca in una citazione.", true),
      L("Nuovo studio nella bibliografia: la trasparenza inizia dai riferimenti.", true),
      L("I ricercatori ringraziano: qualcuno legge i loro rapporti."),
      L("La biblioteca comunale chiede una copia delle fonti. Le avrai."),
      L("Una fonte in più nella libreria: attento a citarla bene."),
      L("Gli esperti segnalano un riferimento utile. La dashboard si aggiorna."),
      L("Nel dossier entra un dato nuovo, con autore, anno e link."),
      L("Le fonti non si inventano: si raccolgono. E tu ne hai appena trovata una.")
    ]
  };

  /* Social feed post templates with placeholders {municipio}, {stat}, {faction} and predicates. */
  const SOCIAL_TEMPLATES = [
    { text: "A {municipio} il valore di {stat} oggi fa discutere. #MilanoQuotidiana", when: {} },
    { text: "Nessuno parla di {stat} a {municipio}, poi arriva il solito grafico.", when: {} },
    { text: "Il comitato {faction} ha pubblicato un volantino: 'ridateci il quartiere'.", when: {} },
    { text: "Sondaggio del bar sotto casa: {municipio} promosso o bocciato?", when: {} },
    { text: "Le buche di {municipio} chiedono lo status di monumento storico.", when: {} },
    { text: "C'è chi misura {stat} con il righello e chi con il telefonino.", when: {} },
    { text: "Presa di posizione di {faction}: 'il sindaco ascolti i cittadini'.", when: {} },
    { text: "Foto dal balcone di {municipio}: il verde c'è, ma sta annaffiando.", when: {} },
    { text: "Cosa vuol dire davvero {stat}? Risposta breve: dipende dalla strada.", when: {} },
    { text: "Moda del mese a {municipio}: contare gli alberi dalla finestra.", when: {} },
    { text: "Gruppo di quartiere di {municipio}: 'vogliamo più ombra e meno asfalto'.", when: { turnMin: 2 } },
    { text: "Il consenso è basso e i meme su Palazzo Marino volano.", when: { consensusMax: 45 } },
    { text: "Con questa fiducia, il Consiglio comunale è un campo minato.", when: { consensusMax: 38 } },
    { text: "I cittadini si fidano: a {municipio} spuntano cartelli 'grazie Comune' in bacheca.", when: { consensusMin: 65 } },
    { text: "Sondaggio lampo: oltre sei cittadini su dieci promuovono il sindaco.", when: { consensusMin: 70 } },
    { text: "La trasparenza sale e qualcuno ringrazia. Sospetto, ma prendiamo.", when: { transparencyMin: 60 } },
    { text: "Dati aperti in ritardo: i cronisti locali chiedono la dashboard.", when: { transparencyMax: 45 } },
    { text: "Con il budget che piange, gli appalti sono un capitolo triste.", when: { budgetMax: 150 } },
    { text: "Casse piene e cantieri aperti: l'opposizione cerca altro da dire.", when: { budgetMin: 500 } },
    { text: "La circolarità cresce: a {municipio} i rifiuti tornano risorse.", when: { circularityMin: 55 } },
    { text: "Raccolta differenziata promossa a metà. I dubbi restano.", when: { circularityMax: 42 } },
    { text: "L'aria a {municipio} migliora e i pediatri quasi sorridono.", when: { statMin: ["air", 60], turnMin: 3 } },
    { text: "Polveri sottili ancora sopra la media a {municipio}. Mascherine in strada.", when: { statMax: ["air", 45] } },
    { text: "Traffico a {municipio}: il rosso ai semafori è la nuova normalità.", when: { statMin: ["traffic", 70] } },
    { text: "Rinuncia all'auto a {municipio}? 'Solo se c'è il bus, e non c'è.'", when: { statMax: ["publicTransport", 45] } },
    { text: "Bus più puntuali a {municipio}: passano e qualcuno applaude.", when: { statMin: ["publicTransport", 65] } },
    { text: "Piste ciclabili a {municipio}: servono strisce o corsie vere?", when: { statMin: ["cycling", 55] } },
    { text: "I ciclisti a {municipio} chiedono separazione fisica. Sempre.", when: { statMax: ["cycling", 45] } },
    { text: "I bambini di {municipio} chiedono più ombra e più parchi gioco.", when: { statMin: ["satisfaction", 60] } },
    { text: "Soddisfazione a {municipio} sotto il livello del caffè.", when: { statMax: ["satisfaction", 45] } },
    { text: "Sicurezza a {municipio}: più luci in strada, la sera cambia faccia.", when: { statMin: ["safety", 62] } },
    { text: "Bambini chiedono strade scolastiche a {municipio}. Anche i genitori.", when: { statMax: ["safety", 48] } },
    { text: "Tre alberi in vista da ogni casa? A {municipio} si comincia.", when: { statMin: ["trees3", 60] } },
    { text: "A {municipio} le finestre guardano asfalto e cemento.", when: { statMax: ["trees3", 40] } },
    { text: "La copertura arborea di {municipio} cresce, dicono i dati.", when: { statMin: ["canopy30", 55] } },
    { text: "Il parco più vicino a {municipio}? 'Forse entro tre fermate.'", when: { statMax: ["park300", 45] } },
    { text: "Acqua a {municipio}: dopo il temporale si cammina a piedi asciutti.", when: { statMin: ["water", 58] } },
    { text: "Nubifragi a {municipio}: tombini in tilt e polemiche.", when: { statMax: ["water", 42] } },
    { text: "Le botteghe di {municipio} sperano nei cantieri. E nei clienti.", when: { FactionMin: ["aziende", 10] } },
    { text: "Imprese furiose: 'così i furgoni non passano più'.", when: { FactionMax: ["aziende", -20] } },
    { text: "La lobby dei SUV è su tutte le furie: {municipio} non la pensa come loro.", when: { FactionMax: ["suv_lobby", -20] } },
    { text: "Parcheggi sì, parcheggi no: il comitato {faction} non molla.", when: { FactionMax: ["comitato_parking", -15] } },
    { text: "I ciclisti estremi adottano una rotonda a {municipio}.", when: { FactionMin: ["ciclisti_estremi", 25] } },
    { text: "Gli ambientalisti a {municipio} chiedono più verde, non più cemento.", when: { FactionMin: ["ambientalisti", 20] } },
    { text: "Ambientalisti infuriati a {municipio}: 'i fatti, non i rendering'.", when: { FactionMax: ["ambientalisti", -20] } },
    { text: "I sindacati del trasporto chiedono turnover e turni decenti.", when: { FactionMax: ["sindacati", -15] } },
    { text: "Officine e macchinisti ringraziano: turni e manutenzioni in ordine.", when: { FactionMin: ["sindacati", 15] } },
    { text: "Al {stat} di {municipio} manca solo un cartello con la scritta 'prima'.", when: { turnMin: 3 } },
    { text: "I più giovani a {municipio} usano la bici, i meno giovani il taxi.", when: { statMin: ["cycling", 50], turnMin: 4 } },
    { text: "Il bar di {municipio} intitola un aperitivo a {stat}.", when: { turnMin: 5 } },
    { text: "Nuovo record di {stat} a {municipio}: qualcuno festeggia in piazza.", when: { turnMin: 6, statMin: ["satisfaction", 55] } },
    { text: "Le strade di {municipio} sono un puzzle di cantieri. Il premio: citta migliore.", when: { turnMin: 4 } },
    { text: "Dibattito: i monopattini sono mezzi di trasporto o ostacoli?", when: { turnMin: 3 } },
    { text: "Forum a {municipio}: 'chi decide cosa? Noi o il municipio?'", when: { transparencyMin: 55 } },
    { text: "Un murales dedicato a {stat} a {municipio}. È già diventato un selfie.", when: { turnMin: 6 } },
    { text: "Il consiglio di quartiere di {municipio} chiede un incontro con il sindaco.", when: { consensusMin: 50 } },
    { text: "Il comitato {faction} organizza un presidio con panini e striscioni.", when: { FactionMax: ["comitato_parking", -10] } },
    { text: "Le scuole di {municipio} studiano {stat} in classe. Compiti sul verde.", when: { statMin: ["trees3", 55], turnMin: 4 } },
    { text: "Un'inchiesta locale: 'quanto costa davvero {stat}?'", when: { budgetMin: 300 } },
    { text: "L'ultimo turno di campagna elettorale si gioca su {stat} a {municipio}.", when: { turnMin: 12 } },
    { text: "Il sindaco promette meno traffico a {municipio}. I cittadini prendono nota.", when: { turnMin: 2 } },
    { text: "Turisti a {municipio}: 'che bella Milano, peccato per il {stat}'.", when: {} },
    { text: "Un podcast racconta la vita a {municipio}, puntata uno: il parcheggio.", when: {} },
    { text: "Cittadini di {municipio} offrono caffè ai volontari che piantano alberi.", when: { FactionMin: ["ambientalisti", 15] } },
    { text: "Il mercato di {municipio} aggiunge un banco dedicato al riuso.", when: { circularityMin: 48 } },
    { text: "La pista ciclabile di {municipio} ha più selfie che automobilisti.", when: { statMin: ["cycling", 58] } },
    { text: "Cronaca locale: un gatto dorme su una bici condivisa a {municipio}.", when: {} },
    { text: "Interrogazione in Consiglio: 'quanto è costato {stat} a {municipio}?'", when: { turnMin: 3 } },
    { text: "A {municipio} nasce il gruppo 'amici del parco giochi'.", when: { statMin: ["park300", 58] } },
    { text: "Manifestazione degli studenti di {municipio}: 'vogliamo aria pulita'.", when: { turnMin: 2, FactionMin: ["ambientalisti", 0] } },
    { text: "Il caldo di luglio a {municipio} divide chi ha l'ombra e chi no.", when: { turnMin: 2 } },
    { text: "Un video da {municipio}: il bus arriva in orario. Nessuno ci crede.", when: { statMin: ["publicTransport", 60] } },
    { text: "La lobby dei SUV cambia slogan: 'le auto sono cultura'.", when: { FactionMin: ["suv_lobby", 10] } },
    { text: "Tavolo tecnico a {municipio} su {stat}: invitati tutti, nessuno contento.", when: { transparencyMin: 50 } },
    { text: "Le associazioni di {municipio} chiedono dati aperti su {stat}.", when: { transparencyMax: 50 } },
    { text: "Classifica dei quartieri più verdi: {municipio} sale in graduatoria.", when: { statMin: ["canopy30", 58] } },
    { text: "Polemica sul nuovo arredo urbano di {municipio}: 'panchine di design, ma piove dentro'.", when: { turnMin: 5 } },
    { text: "I commercianti di {municipio} chiedono sosta breve e più clienti.", when: { FactionMax: ["aziende", -10] } },
    { text: "Un grafico condiviso mostra {stat} a {municipio} in crescita. Repost.", when: { turnMin: 4 } },
    { text: "La chat del condominio di {municipio} discute il colore dei nuovi cassonetti.", when: { circularityMin: 45 } },
    { text:     "Sette ricorsi e una chat di condominio in fiamme per un posto auto in meno a {municipio}.", when: { statMin: ["traffic", 68], turnMin: 3 } },
    { text: "Il sindaco in tour a {municipio}: bagno di folla e due domande scomode.", when: { turnMin: 6 } },
    { text: "Le fonti del Comune sono online: cronisti a caccia di cifre da riportare.", when: { transparencyMin: 58 } },
    { text: "Dossier: le dieci cose da sapere su {stat} a {municipio}.", when: {} },
    { text: "Un pensionato di {municipio} misura l'aria con il naso. 'Peggiorata', dice.", when: {} },
    { text: "I runner di {municipio} cambiano percorso: prima in mezzo alle auto.", when: { statMin: ["cycling", 55] } },
    { text: "Il gruppo {faction} chiede un referendum su ogni nuovo cantiere.", when: { FactionMax: ["comitato_parking", -25] } }
  ];

  /* Clickbait headlines for the social feed, one per turn. */
  const HEADLINES = [
    "SHOCK: a {municipio} il valore di {stat} cambia e nessuno se ne era accorto",
    "Non immagini cosa succede a {municipio} quando {stat} sale: il finale ti sorprende",
    "Il segreto di {municipio} per cambiare {stat} in un trimestre: i cittadini si dividono",
    "Tutti parlano di {stat} a {municipio} tranne chi decide davvero",
    "Ecco perché a {municipio} il {stat} è il vero tema della settimana",
    "{faction} contro tutti: quello che non vi dicono su {municipio}",
    "Allarme a {municipio}: {stat} fuori controllo secondo un gruppo di cittadini",
    "La verità su {stat} a {municipio} che nessun telegiornale racconta",
    "18 cose che forse non sai su {stat} a {municipio} (la numero 7 è ovvia)",
    "{municipio} non sarà più la stessa dopo questa decisione su {stat}",
    "Il Comune svela il piano segreto per {stat}: a {municipio} già si discute",
    "Perché a {municipio} tutti ora hanno un'opinione su {stat}",
    "Crisi a {municipio}: il {stat} fa litigare maggioranza e quartieri",
    "Il grafico di {stat} a {municipio} che sta facendo impazzire il web locale",
    "{faction} insorge: le parole del Comune su {municipio} non convincono",
    "Sondaggio esclusivo: cosa pensano davvero i cittadini di {municipio} sul {stat}",
    "Cambia il volto di {municipio}: nuovi cantieri e nuove polemiche sul {stat}",
    "Il metodo milanese per migliorare {stat} a {municipio} (funziona davvero?)",
    "Un quartiere contro il Comune: la storia di {stat} a {municipio}",
    "Tutto quello che devi sapere su {stat} a {municipio} in 90 secondi",
    "Il dato che spaventa palazzo Marino: {stat} a {municipio} sotto esame",
    "{faction} lancia l'allarme su {municipio}: 'così non va'",
    "Il sindaco risponde alle critiche su {municipio}: i fatti diranno l'ultima parola",
    "Milano cambia: la classifica dei quartieri dove {stat} cresce di più"
  ];

  /* Chat message templates for the parody live panel, at least 100. */
  const CHAT_TEMPLATES = [
    "Ciao a tutti dal {municipio}!", "Ma quanto è bella la mappa stasera", "Io ci sono solo per i commenti",
    "{municipio} rappresenta, come sempre", "qualcuno mi spiega il {stat}?", "primo", "secondo", "terzo",
    "il sindaco legge la chat?", "se legge la chat siamo rovinati", "da {municipio} con furore", "pista ciclabile SUBITO",
    "più alberi meno asfalto", "i parcheggi non si toccano", "io sono del comitato {faction}", "la lobby dei SUV dove è finita?",
    "dove si firma per la zona 30?", "a me il {stat} va benissimo così", "nessuno pensa ai bambini", "i bambini ringraziano",
    "il traffico è un'opinione?", "non capisco niente ma sostengo", "IL SINDACO RISOLVA", "ci sono più bus o più promesse?",
    "battete un colpo se siete di {municipio}", "saluti dalla coda in tangenziale", "io prendo il monopattino e volo",
    "dove posso trovare i dati veri?", "fonte o non fonte?", "la trasparenza è una finzione", "ma i conti chi li paga?",
    "sempre meglio di prima dai", "peggio del previsto", "dipende dal quartiere", "Viva Milano sul divano",
    "sono qui per il gelato", "ma il {stat} quanto vale davvero?", "i dati sono tutti inventati?", "dato indicativo, come il mio ottimismo",
    "la regola 3-30-300 la voglio pure a casa mia", "30 km/h sono troppi pochi", "30 km/h sono ancora troppi",
    "al {municipio} serve un parco", "al {municipio} serve un parcheggio", "al {municipio} serve tutto", "chi si arrabbia perde",
    "il comitato {faction} alza la voce", "lo diceva già mia nonna", "non è alcol, è passione civile",
    "il consiglio comunale faccia il suo lavoro", "il mio avvocato è pronto", "uno screenshot e vi rovino",
    "dove sono i vigili quando serve?", "dove sono le bici quando servono?", "fate presto che è tardi",
    "io guardo solo la ruota delle R", "la ruota gira per me", "il flusso circolare mi ha cambiato la vita",
    "quant'è il budget? nessuno lo dice", "il budget è finito, come il mio gelato", "vado a lavorare, buon live",
    "torno tra cinque minuti", "ci sono più commenti che cittadini", "il sondaggio del bar mi dà ragione",
    "le buche sono il vero tema", "la questione del {stat} mi tocca", "io sto con il {municipio}", "cittadino modello presente",
    "mi raccomando il prossimo evento", "gli eventi a volte sono assurdi", "non si finisce mai di imparare", "share per il mio quartiere",
    "qualcuno doni dei soldi al Comune", "la donazione non fa vincere", "i like sono il nuovo consenso", "ecco, appunto",
    "chi l'ha detto che era facile?", "la città non si cambia in un turno", "la città non si cambia neanche in sedici",
    "io abito vicino a quel cantiere", "quel cantiere mi sveglia alle sette", "i cantieri portano lavoro", "il mio negozio ringrazia",
    "il mio negozio chiude, ringrazia poco", "l'aria è la stessa di ieri", "almeno non piove", "almeno piove per i prati",
    "la città spugna fa il suo lavoro", "la prossima alluvione la vedremo", "i tombini ringraziano", "il verde fa bene alla salute",
    "chi pianta gli alberi?", "quando tocca al {municipio}?", "fate presto, mi raccomando", "io sto con i ciclisti",
    "io sto con i pedoni", "io sto con gli automobilisti", "io sto con chi non ha l'auto", "voto per chi ascolta",
    "il sindaco è in ritardo pure stasera", "giù le mani dal {municipio}", "le fonti son sempre le stesse?",
    "nuovo studio, nuove polemiche", "la scienza dice forse", "un gelato al mare basta", "il problema è l'asfalto",
    "la soluzione è nel prato", "sindaco, io ti credo", "sindaco, io non ti credo", "sindaco, fai mezza cosa",
    "questa chat è meglio del consiglio", "consiglio comunale in diretta, che ansia", "calma e sangue freddo", "diamo tempo al tempo"
  ];

  const DONOR_NAMES = [
    "Parcheggiatore Libero", "Signora con il Cagnolino", "Amico del Bus", "Re del Monopattino", "Comitato del Balcone",
    "Bar della Piazzetta", "Cugino del Sindaco", "Turista Disorientato", "Runner con la Felpa", "Pensionato Misuratore",
    "Commesso del Corso", "Mamma con Passeggino", "Ciclista con la Bici", "Tassista Filosofo", "Zia con la Borsa",
    "Studente Fuoricorso"
  ];

  const DONOR_MESSAGES = [
    "Per una pista in più!", "Compratevi un bus nuovo", "Serve un parco in {municipio}", "Per il prato di via mia",
    "Da parte del comitato {faction}", "Uso ufficiale: caffè per tutti", "Per l'aria pulita", "Per il {stat} di casa mia",
    "Non mi chiedete altro", "Serve una palestra di quartiere", "Per gli alberi in strada", "Dono per scaramanzia"
  ];

  const CHAT_USERS = [
    "citofono78", "milanista_in_bici", "parcheggio_libero", "signor_bus", "prato_vivo", "gatto_di_bovisa", "luisa.dal_baluardo",
    "tram_linea_3", "runner_veloce", "cassa_in_comune", "osservatore_civico", "anonimo_del_q3", "marco_dal_bar", "cittadina_in_camicia",
    "sindacato_di_base", "retropanino", "cronista_locale", "mamma_di_luca", "tizio_della_corte", "amico_del_verde"
  ];

  /* Picks a narrator line for a context, skipping the last few used lines; calmOnly keeps only calm lines. */
  function pickLine(context, recent, calmOnly, roll) {
    const span = M4R.CONFIG && M4R.CONFIG.TEXT ? M4R.CONFIG.TEXT.NO_REPEAT_WINDOW : 10;
    const seen = Array.isArray(recent) ? recent.slice(-span) : [];
    let pool = (NARRATOR[context] || []).slice();
    if (calmOnly) {
      pool = pool.filter(function (line) { return line.tags.indexOf("calm") !== -1; });
    }
    let fresh = pool.filter(function (line) { return seen.indexOf(line.text) === -1; });
    if (fresh.length === 0) {
      fresh = pool.length > 0 ? pool : [{ text: "", tags: [] }];
    }
    const value = typeof roll === "number" && isFinite(roll) ? roll : 0;
    let index = Math.floor(value * fresh.length);
    if (index < 0) {
      index = 0;
    }
    if (index >= fresh.length) {
      index = fresh.length - 1;
    }
    return fresh[index].text;
  }

  /* Counts narrator lines, total and calm only. */
  function contextCount() {
    let total = 0;
    let calm = 0;
    for (const key of Object.keys(NARRATOR)) {
      total += NARRATOR[key].length;
      calm += NARRATOR[key].filter(function (line) { return line.tags.indexOf("calm") !== -1; }).length;
    }
    return { total: total, calm: calm };
  }

  /* Replaces {municipio}, {stat}, {faction}, {user} and {n} placeholders with plain text. */
  function renderTemplate(text, vars) {
    const values = vars || {};
    return String(text).replace(/\{([a-z]+)\}/g, function (match, key) {
      return Object.prototype.hasOwnProperty.call(values, key) && values[key] !== undefined && values[key] !== null ? String(values[key]) : match;
    });
  }

  /* Evaluates the predicate of a social template against plain facts. */
  function socialMatches(when, facts) {
    const w = when || {};
    const f = facts || {};
    function atLeast(value, limit) {
      return typeof limit !== "number" || (typeof value === "number" && value >= limit);
    }
    function atMost(value, limit) {
      return typeof limit !== "number" || (typeof value === "number" && value <= limit);
    }
    if (!atLeast(f.consensus, w.consensusMin) || !atMost(f.consensus, w.consensusMax)) {
      return false;
    }
    if (!atLeast(f.transparency, w.transparencyMin) || !atMost(f.transparency, w.transparencyMax)) {
      return false;
    }
    if (!atLeast(f.budget, w.budgetMin) || !atMost(f.budget, w.budgetMax)) {
      return false;
    }
    if (!atLeast(f.circularity, w.circularityMin) || !atMost(f.circularity, w.circularityMax)) {
      return false;
    }
    if (!atLeast(f.turn, w.turnMin) || !atMost(f.turn, w.turnMax)) {
      return false;
    }
    const factions = f.factions || {};
    const statMin = w.statMin;
    if (statMin && !atLeast((f.stats || {})[statMin[0]], statMin[1])) {
      return false;
    }
    const statMax = w.statMax;
    if (statMax && !atMost((f.stats || {})[statMax[0]], statMax[1])) {
      return false;
    }
    const factionMin = w.FactionMin;
    if (factionMin && !atLeast(factions[factionMin[0]], factionMin[1])) {
      return false;
    }
    const factionMax = w.FactionMax;
    if (factionMax && !atMost(factions[factionMax[0]], factionMax[1])) {
      return false;
    }
    return true;
  }

  M4R.TEXT = {
    CONTEXT_LABELS: CONTEXT_LABELS,
    NARRATOR: NARRATOR,
    SOCIAL_TEMPLATES: SOCIAL_TEMPLATES,
    HEADLINES: HEADLINES,
    CHAT_TEMPLATES: CHAT_TEMPLATES,
    DONOR_NAMES: DONOR_NAMES,
    DONOR_MESSAGES: DONOR_MESSAGES,
    CHAT_USERS: CHAT_USERS,
    pickLine: pickLine,
    contextCount: contextCount,
    renderTemplate: renderTemplate,
    socialMatches: socialMatches
  };
})();
