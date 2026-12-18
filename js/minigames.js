/* minigames.js - Canvas minigames with DPI-aware backing stores and one fixed-timestep loop (M4R.MINI). */
(function () {
  "use strict";
  const M4R = (globalThis.M4R = globalThis.M4R || {});
  const C = M4R.CONFIG;

  /* ---------- Shared fixed-timestep loop ---------- */

  function createLoop(update, render) {
    const step = C.MINIGAMES.STEP;
    let accumulator = 0;
    let last = 0;
    let handle = 0;
    let running = false;
    function frame(now) {
      if (!running) {
        return;
      }
      const delta = Math.min(0.25, Math.max(0, (now - last) / 1000));
      last = now;
      accumulator += delta;
      while (accumulator >= step) {
        update(step);
        accumulator -= step;
      }
      render();
      handle = globalThis.requestAnimationFrame(frame);
    }
    return {
      start: function () {
        if (running) {
          return;
        }
        running = true;
        last = globalThis.performance.now();
        accumulator = 0;
        handle = globalThis.requestAnimationFrame(frame);
      },
      stop: function () {
        running = false;
        if (handle) {
          globalThis.cancelAnimationFrame(handle);
          handle = 0;
        }
      },
      isRunning: function () {
        return running;
      }
    };
  }

  /* Sets the backing store to CSS size times devicePixelRatio (L6) and returns a scaled 2D context. */
  function fitCanvas(canvas) {
    const dpr = globalThis.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const cssW = rect.width > 0 ? rect.width : 640;
    const cssH = rect.height > 0 ? rect.height : 400;
    const width = Math.round(cssW * dpr);
    const height = Math.round(cssH * dpr);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, width: cssW, height: cssH };
  }

  /* Re-runs fitCanvas when the size or DPR changes. */
  function watchCanvas(canvas, onResize) {
    if (typeof globalThis.ResizeObserver === "function") {
      const observer = new globalThis.ResizeObserver(function () {
        onResize();
      });
      observer.observe(canvas);
    }
    if (typeof globalThis.matchMedia === "function") {
      const arm = function () {
        const dpr = globalThis.devicePixelRatio || 1;
        const query = globalThis.matchMedia("(resolution: " + dpr + "dppx)");
        const onChange = function () {
          onResize();
          arm();
        };
        if (query.addEventListener) {
          query.addEventListener("change", onChange, { once: true });
        }
      };
      arm();
    }
  }

  /* ---------- a) Differenziata Rush ---------- */

  const RECYCLING_ITEMS = [
    { name: "Giornale", bin: "carta" }, { name: "Scatola di cereali", bin: "carta" }, { name: "Sacchetto di carta", bin: "carta" },
    { name: "Bottiglia d'acqua", bin: "plastica" }, { name: "Vasetto di yogurt", bin: "plastica" }, { name: "Tappo di plastica", bin: "plastica" },
    { name: "Barattolo di vetro", bin: "vetro" }, { name: "Bottiglia di succo", bin: "vetro" }, { name: "Vasetto di marmellata", bin: "vetro" },
    { name: "Buccia di banana", bin: "organico" }, { name: "Fondi di caffè", bin: "organico" }, { name: "Avanzi di insalata", bin: "organico" },
    { name: "Mozzicone di sigaretta", bin: "residuo" }, { name: "Pannolino", bin: "residuo" }, { name: "Spazzolino vecchio", bin: "residuo" }
  ];
  const BINS = [
    { id: "carta", label: "Carta" }, { id: "plastica", label: "Plastica" }, { id: "vetro", label: "Vetro" },
    { id: "organico", label: "Organico" }, { id: "residuo", label: "Residuo" }
  ];

  function recyclingGame(container, finish) {
    container.innerHTML = "";
    const canvas = globalThis.document.createElement("canvas");
    canvas.className = "mini-canvas";
    canvas.setAttribute("aria-label", "Differenziata Rush: trascina i rifiuti nel cesto giusto");
    container.appendChild(canvas);
    const hud = globalThis.document.createElement("p");
    hud.className = "mini-hud";
    container.appendChild(hud);

    const state = {
      items: [],
      dragging: null,
      score: 0,
      misses: 0,
      timeLeft: C.MINIGAMES.RECYCLING_SECONDS,
      spawnTimer: 0,
      done: false,
      cssW: 640,
      cssH: 380
    };
    let canvasInfo = null;
    function toLocal(event) {
      const rect = canvas.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    }
    function binRects() {
      const count = BINS.length;
      const gap = 8;
      const binW = (state.cssW - gap * (count + 1)) / count;
      return BINS.map(function (bin, index) {
        return { id: bin.id, label: bin.label, x: gap + index * (binW + gap), y: state.cssH - 78, w: binW, h: 70 };
      });
    }
    function spawnItem() {
      const item = RECYCLING_ITEMS[Math.floor(Math.random() * RECYCLING_ITEMS.length)];
      const x = 20 + Math.random() * Math.max(20, state.cssW - 140);
      state.items.push({ name: item.name, bin: item.bin, x: x, y: -30, w: 110, h: 34, vy: C.MINIGAMES.RECYCLING_FALL_SPEED });
    }
    function overlap(a, b) {
      return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    }
    function update(dt) {
      if (state.done) {
        return;
      }
      state.timeLeft -= dt;
      state.spawnTimer -= dt;
      if (state.spawnTimer <= 0 && state.timeLeft > 1) {
        spawnItem();
        state.spawnTimer = C.MINIGAMES.RECYCLING_ITEM_INTERVAL;
      }
      for (const item of state.items) {
        if (state.dragging !== item) {
          item.y += item.vy * dt * 60;
        }
      }
      const bins = binRects();
      const kept = [];
      for (const item of state.items) {
        if (item.y + item.h >= state.cssH) {
          state.misses += 1;
          state.dragging = null;
          continue;
        }
        kept.push(item);
      }
      state.items = kept;
      if (state.timeLeft <= 0) {
        state.done = true;
        finish({ materials: state.score * 2, score: state.score, misses: state.misses });
      }
      hud.textContent = "Tempo " + Math.max(0, Math.ceil(state.timeLeft)) + "s · Punti " + state.score + " · Errori " + state.misses + " · Materiali +" + state.score * 2;
    }
    function render() {
      const info = fitCanvas(canvas);
      canvasInfo = info;
      state.cssW = info.width;
      state.cssH = info.height;
      const ctx = info.ctx;
      ctx.clearRect(0, 0, info.width, info.height);
      ctx.fillStyle = "#f3ead3";
      ctx.fillRect(0, 0, info.width, info.height);
      const bins = binRects();
      ctx.font = "700 13px 'Space Mono', monospace";
      ctx.textAlign = "center";
      for (const bin of bins) {
        ctx.fillStyle = "#16130f";
        ctx.fillRect(bin.x, bin.y, bin.w, bin.h);
        ctx.fillStyle = "#ffe23a";
        ctx.fillRect(bin.x + 4, bin.y + 4, bin.w - 8, bin.h - 8);
        ctx.fillStyle = "#16130f";
        ctx.fillText(bin.label, bin.x + bin.w / 2, bin.y + bin.h / 2 + 5);
      }
      ctx.textAlign = "left";
      for (const item of state.items) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(item.x, item.y, item.w, item.h);
        ctx.strokeStyle = "#16130f";
        ctx.lineWidth = 2;
        ctx.strokeRect(item.x, item.y, item.w, item.h);
        ctx.fillStyle = "#16130f";
        ctx.font = "12px 'Space Mono', monospace";
        ctx.fillText(item.name, item.x + 6, item.y + 21);
      }
    }
    canvas.addEventListener("pointerdown", function (event) {
      const point = toLocal(event);
      for (let i = state.items.length - 1; i >= 0; i--) {
        const item = state.items[i];
        if (overlap({ x: point.x, y: point.y, w: 1, h: 1 }, item)) {
          state.dragging = item;
          if (canvas.setPointerCapture) {
            canvas.setPointerCapture(event.pointerId);
          }
          break;
        }
      }
    });
    canvas.addEventListener("pointermove", function (event) {
      if (!state.dragging) {
        return;
      }
      const point = toLocal(event);
      state.dragging.x = point.x - state.dragging.w / 2;
      state.dragging.y = point.y - state.dragging.h / 2;
    });
    function drop() {
      const item = state.dragging;
      state.dragging = null;
      if (!item) {
        return;
      }
      const bins = binRects();
      for (const bin of bins) {
        if (overlap(item, bin)) {
          if (bin.id === item.bin) {
            state.score += 1;
          } else {
            state.misses += 1;
          }
          state.items = state.items.filter(function (other) { return other !== item; });
          return;
        }
      }
    }
    canvas.addEventListener("pointerup", drop);
    canvas.addEventListener("pointercancel", drop);
    watchCanvas(canvas, render);
    const loop = createLoop(update, render);
    loop.start();
    return loop;
  }

  /* ---------- b) Quiz fra gli anni ---------- */

  const QUIZ_POOL = [
    { q: "Nella regola 3-30-300, che cosa indica il primo numero?", options: ["Almeno tre alberi visibili da ogni casa", "Tre fermate della metro", "Tre piani massimi degli edifici", "Tre giorni di pioggia al mese"], answer: 0, explain: "Il primo 3 della regola 3-30-300 chiede almeno tre alberi in vista da ogni abitazione.", sources: ["S01"] },
    { q: "Nella regola 3-30-300, a che cosa corrisponde il 30?", options: ["30 metri di distanza dal parco", "Copertura arborea del 30%", "30 alberi per ettaro", "30 minuti a piedi dal centro"], answer: 1, explain: "Il 30 indica una copertura arborea del 30% del quartiere.", sources: ["S01"] },
    { q: "Nella regola 3-30-300, che cosa indica il 300?", options: ["300 metri di altezza massima", "300 abitanti per edificio", "Un parco di qualità entro 300 metri", "300 giorni di verde all'anno"], answer: 2, explain: "Il 300 indica un parco di qualità entro 300 metri da casa.", sources: ["S01"] },
    { q: "Chi ha proposto la regola 3-30-300?", options: ["Konijnendijk", "Moreno", "Mueller", "Calvino"], answer: 0, explain: "La regola 3-30-300 viene da Konijnendijk (S01).", sources: ["S01"] },
    { q: "La città dei 15 minuti è un'idea di:", options: ["Un gruppo di ciclisti milanesi", "Carlos Moreno e colleghi", "La Commissione europea", "Un'azienda di monopattini"], answer: 1, explain: "Il riferimento è Moreno e colleghi (S02).", sources: ["S02"] },
    { q: "Che cosa promette la città dei 15 minuti?", options: ["Servizi essenziali a 15 minuti a piedi o in bici", "Quindici linee della metro", "Quindici minuti di parcheggio gratuito", "Quindici nuovi grattacieli"], answer: 0, explain: "La città dei 15 minuti avvicina i servizi essenziali a piedi o in bici.", sources: ["S02"] },
    { q: "Il modello dei superisolati nasce a:", options: ["Bologna", "Barcellona", "Londra", "Wuhan"], answer: 1, explain: "Il superisolato è il modello di Barcellona, studiato da Mueller e colleghi.", sources: ["S03"] },
    { q: "Lo studio sui superisolati di Mueller e colleghi è:", options: ["Una misurazione sul campo", "Uno studio di modellizzazione", "Un'inchiesta giornalistica", "Un progetto dell'ONU"], answer: 1, explain: "È uno studio di modellizzazione: i benefici sono stime, non risultati osservati.", sources: ["S03"] },
    { q: "La stima di circa 700 morti premature evitabili a Barcellona si riferisce a:", options: ["Il piano originale dei superisolati, secondo un modello", "Un dato ufficiale del Comune", "Il numero di auto tolte dal centro", "I passeggeri della metro"], answer: 0, explain: "È una stima modellata del piano originale, riportata in un comunicato ISGlobal.", sources: ["S04"] },
    { q: "Bologna Città 30: che cosa dicono i giornali del primo anno?", options: ["Incidenti aumentati", "Mortalità circa dimezzata e nessun pedone ucciso", "Nessun cambiamento", "Divieto di circolazione notturna"], answer: 1, explain: "Il Fatto Quotidiano riporta un bilancio del primo anno con mortalità circa dimezzata e nessun pedone ucciso.", sources: ["S05"] },
    { q: "Che cautela serve per il bilancio del primo anno di Bologna Città 30?", options: ["Nessuna: è un dato ufficiale definitivo", "Un anno è poco e un'associazione non è prova di causa", "Vale solo per il centro storico", "Misura solo le multe"], answer: 1, explain: "Un anno è un periodo breve e i dati di un'associazione non provano un rapporto di causa.", sources: ["S05"] },
    { q: "Dove si trovano dati ufficiali sull'incidentalità di Bologna per verificare il caso Città 30?", options: ["Nel rapporto della Città metropolitana (S06)", "Nel sito di un'azienda di monopattini", "Nel comunicato della polizia locale", "In un post virale"], answer: 0, explain: "Il Rapporto incidentalità della Città metropolitana di Bologna (S06) serve a controllare S05.", sources: ["S06"] },
    { q: "Che cosa studia il caso della città spugna di Wuhan?", options: ["Gestione delle acque meteoriche e resilienza climatica", "Nuove linee ferroviarie", "Turismo monumentale", "Miniere di sale"], answer: 0, explain: "Wuhan è citata come esempio di progetto spugna per acque e resilienza.", sources: ["S08"] },
    { q: "Le pavimentazioni permeabili servono a:", options: ["Aumentare i posti auto", "Infiltrarsi e assorbire l'acqua piovana", "Raffreddare i server", "Rendere le strade più rumorose"], answer: 1, explain: "Le pavimentazioni permeabili aiutano l'infiltrazione dell'acqua piovana.", sources: ["S07"] },
    { q: "La Goccia di Bovisa si trova vicino a:", options: ["I gasometri di Bovisa", "Il Duomo", "L'aeroporto di Linate", "San Siro"], answer: 0, explain: "La Goccia di Bovisa è l'area dei gasometri, descritta dal FAI.", sources: ["S09"] },
    { q: "Il Campus dei Gasometri a Bovisa è un progetto di:", options: ["Riqualificazione dell'area dei gasometri", "Un parcheggio multipiano", "Un centro commerciale", "Un impianto di incenerimento"], answer: 0, explain: "Il Politecnico di Milano descrive il riuso dell'area dei gasometri.", sources: ["S10"] },
    { q: "Il Bosco Verticale è:", options: ["Un parco giochi", "Due torri residenziali a Milano con alberi sui balconi", "Un bosco in Brianza", "Una riserva naturale"], answer: 1, explain: "Il Bosco Verticale è un progetto di torri con verde in facciata a Milano.", sources: ["S11"] },
    { q: "Nella sigla ESG, la E indica:", options: ["Economia", "Energia", "Ambiente", "Edilizia"], answer: 2, explain: "E sta per ambiente, con carbonio, biodiversità, acqua ed energia pulita.", sources: ["S00"] },
    { q: "Nella sigla ESG, la S indica:", options: ["Sicurezza stradale", "Società", "Sarto", "Spesa pubblica"], answer: 1, explain: "S sta per società: inclusione, salute, luoghi di incontro, sicurezza.", sources: ["S00"] },
    { q: "Nella sigla ESG, la G indica:", options: ["Giardino", "Gestione del traffico", "Governo della città", "Giornate di sole"], answer: 2, explain: "G sta per governo: trasparenza, partecipazione, gestione delle risorse.", sources: ["S00"] },
    { q: "Nel gioco, che cosa misura l'indice E?", options: ["La media di aria, indice carbonio, verde, acqua e circolarità", "Il numero di auto in sosta", "Le entrate del Comune", "I cellulari dei cittadini"], answer: 0, explain: "E è la media di aria, indice carbonio, verde 3-30-300, acqua e circolarità.", sources: ["S00"] },
    { q: "Nel gioco, che cosa misura l'indice G?", options: ["La media di trasparenza, consenso, equilibrio di bilancio e gestione di energia e materiali", "Solo il bilancio", "Il traffico in Area C", "La soddisfazione dei turisti"], answer: 0, explain: "G combina trasparenza, consenso, salute del bilancio e gestione delle risorse.", sources: ["S00"] },
    { q: "I sei modelli urbani del brief comprendono:", options: ["Città dei 15 minuti, città biofilica, città circolare, Città 30, città arcipelago, smart city", "Città verticale, città liquida, città chiusa", "Solo cinque modelli", "Metropoli, sobborgo, villaggio"], answer: 0, explain: "Il brief elenca quei sei modelli come programmi bandiera.", sources: ["S00"] },
    { q: "Le quattro R storiche del gioco per l'economia circolare sono:", options: ["Ridurre, riusare, riciclare, recuperare", "Riparare, rivendere, rompere, riciclare", "Rinascere, ripensare, rifiutare, ridere", "Ridurre, rifare, riusare, ritornare"], answer: 0, explain: "Il brief cita i principi dell'economia circolare: ridurre, riusare, riciclare, recuperare.", sources: ["S00"] },
    { q: "Nel gioco la regola 3-30-300 si considera rispettata quando:", options: ["I tre valori sono almeno 80 su 100", "Basta un albero per strada", "Il sindaco dichiara di averla rispettata", "C'è un parco in tutta la città"], answer: 0, explain: "La soglia di gioco per il criterio 3-30-300 è 80 su 100.", sources: ["S00"] },
    { q: "Che cosa misura la statistica water nel gioco?", options: ["Il consumo di acqua nei bar", "Assorbimento dell'acqua piovana e riuso", "Il numero di fontanelle", "Le bollette del Comune"], answer: 1, explain: "Water misura assorbimento dell'acqua piovana e riuso, la capacità di città spugna.", sources: ["S00"] },
    { q: "Nel gioco la statistica traffic è migliore quando:", options: ["È alta", "È bassa", "È pari a 50", "È sempre 0"], answer: 1, explain: "Per il traffico i valori alti sono peggiori: un valore basso indica meno traffico.", sources: ["S00"] },
    { q: "Due modi per rendere una strada più vivibile secondo il brief sono:", options: ["Allargare la carreggiata e aumentare i parcheggi", "Piste ciclabili e aree pedonali", "Più auto e meno bus", "Più semafori e più corsie"], answer: 1, explain: "Piste ciclabili e aree pedonali riducono il traffico e migliorano lo spazio pubblico.", sources: ["S00"] },
    { q: "A che velocità si limita la circolazione nelle Zone 30?", options: ["30 km/h", "30 miglia orarie", "30 metri al secondo", "30 minuti di sosta"], answer: 0, explain: "Le Zone 30 impongono un limite di 30 km/h nelle strade residenziali.", sources: ["S05"] },
    { q: "Un'ipotesi di gioco si mostra con il badge:", options: ["Citato", "Da verificare", "Ipotesi di gioco", "Ufficiale"], answer: 2, explain: "Le meccaniche inventate per il gioco si mostrano con il badge ipotesi di gioco.", sources: ["S00"] },
    { q: "Un'affermazione senza una fonte verificata si mostra con il badge:", options: ["Da verificare", "Certificato", "Ipotesi di gioco", "Verità assoluta"], answer: 0, explain: "Le affermazioni sul mondo reale senza fonte verificata si segnano da verificare.", sources: ["S00"] },
    { q: "La micro-economia circolare nel gioco fa crescere:", options: ["Materiali ed energia a fine turno", "Solo i parcheggi", "Il traffico", "Il numero di abitanti"], answer: 0, explain: "Il riciclo fa crescere i materiali e il recupero fa crescere l'energia a fine turno.", sources: ["S00"] },
    { q: "Nel gioco che cosa alza il consenso?", options: ["Solo le multe", "Scelte apprezzate dai cittadini e partecipazione", "Alzare il limite di velocità", "Chiudere i parchi"], answer: 1, explain: "Il consenso cresce con scelte apprezzate e per la partecipazione; cala con decisioni impopolari.", sources: ["S00"] },
    { q: "Che cosa succede nel gioco se il consenso arriva a zero?", options: ["Si vince subito", "Il Consiglio sfiducia il sindaco e la partita finisce", "Non succede nulla", "Si prende un premio"], answer: 1, explain: "Consenso a zero (o budget sotto -150 M€) porta alla sfiducia.", sources: ["S00"] },
    { q: "Nel gioco il bilancio (budget) può andare negativo?", options: ["No, mai", "Sì, ma sotto -150 M€ si perde", "Sì, senza conseguenze", "Solo in modalità Sandbox"], answer: 1, explain: "Il budget può essere negativo, ma sotto -150 M€ la partita finisce.", sources: ["S00"] },
    { q: "Qual è l'obiettivo di vittoria del gioco?", options: ["E, S, G almeno 65 e circolarità almeno 60", "Budget massimo", "Tutti gli indici a 100", "Consenso a 50"], answer: 0, explain: "Si vince con E, S e G almeno 65 e circolarità almeno 60.", sources: ["S00"] },
    { q: "Che cosa indica la trasparenza nel gioco?", options: ["Quanto il Comune rende visibili dati e decisioni", "Il numero di vetrate del Comune", "La velocità della fibra", "I riflessi degli specchietti"], answer: 0, explain: "La trasparenza misura la pubblicità di dati e decisioni.", sources: ["S00"] },
    { q: "Che cosa rappresenta l'indice publicHealth nel gioco?", options: ["La media di aria, ciclabilità, verde e 100 meno traffico", "La media dei posti negli ospedali", "Il numero di medici di base", "La pressione sanguigna del sindaco"], answer: 0, explain: "La salute pubblica combina aria, ciclabilità, verde e meno traffico.", sources: ["S00"] },
    { q: "Che cosa indica la prossimità nel gioco?", options: ["La distanza dal Duomo", "La media di trasporto pubblico, ciclabilità, sicurezza e parchi vicini", "La lunghezza delle code in posta", "I minuti di attesa al bar"], answer: 1, explain: "La prossimità combina trasporto pubblico, ciclabilità, sicurezza e parchi entro 300 metri.", sources: ["S00"] },
    { q: "Perché nel gioco il verde non basta da solo a vincere?", options: ["Perché servono anche Società e Governo", "Perché il verde non conta nulla", "Perché conta solo il traffico", "Perché lo dice la lobby dei SUV"], answer: 0, explain: "Senza equilibrio tra E, S e G si finisce in finali distopici come Eco-fortezza.", sources: ["S00"] },
    { q: "Che cosa vuole garantire la regola 3-30-300, secondo Konijnendijk?", options: ["Quartieri più verdi, sani e resilienti", "Più parcheggi vicino ai negozi", "Più centri commerciali", "Più semafori intelligenti"], answer: 0, explain: "Konijnendijk presenta la regola 3-30-300 come linea guida per quartieri più verdi, sani e resilienti.", sources: ["S01"] },
    { q: "In quale dibattito nasce la città dei 15 minuti di Moreno e colleghi?", options: ["Città post-pandemiche, sostenibilità e resilienza", "Guerra fredda", "Riforma delle banche", "Candidatura olimpica"], answer: 0, explain: "L'articolo discute la città dei 15 minuti per città post-pandemiche, sostenibili e resilienti.", sources: ["S02"] },
    { q: "Che tipo di studio è quello di Mueller e colleghi sui superisolati di Barcellona?", options: ["Uno studio di modellizzazione sugli effetti sulla salute", "Un censimento della popolazione", "Un referendum cittadino", "Un progetto di legge"], answer: 0, explain: "È uno studio di modellizzazione: i benefici per la salute sono stime, non risultati osservati.", sources: ["S03"] },
    { q: "Il comunicato ISGlobal sui superisolati parla di circa 700 morti premature evitabili:", options: ["Nel piano originale, secondo una stima modellata", "Nel 2024 a Milano", "Chiudendo tutte le strade della città", "In tutta la Spagna"], answer: 0, explain: "È una stima modellata per il piano originale, non quello che è successo davvero.", sources: ["S04"] },
    { q: "Perché il Rapporto incidentalità della Città metropolitana di Bologna è utile nel caso Città 30?", options: ["Offre statistiche ufficiali sugli incidenti per controllare le notizie", "È un comunicato della polizia locale", "Contiene ricette per la mensa", "È un post virale sui social"], answer: 0, explain: "Il rapporto (S06) porta statistiche ufficiali sugli incidenti stradali e serve a verificare S05.", sources: ["S06"] },
    { q: "Che cosa mostra lo studio del 2024 sulle pavimentazioni permeabili?", options: ["Che sono una misura della città spugna per mitigare le alluvioni", "Che aumentano il traffico", "Che non funzionano affatto", "Che servono solo per i parcheggi"], answer: 0, explain: "Lo studio in Frontiers in Water (S07) tratta le pavimentazioni permeabili come misura di mitigazione delle alluvioni nella città spugna.", sources: ["S07"] },
    { q: "Il caso di Wuhan è citato come esempio di:", options: ["Città spugna per la resilienza climatica e la sicurezza idrica", "Metropoli senza parchi", "Città solo automobilistica", "Città sotterranea"], answer: 0, explain: "Wuhan è il caso di città spugna per resilienza climatica e sicurezza idrica descritto in S08.", sources: ["S08"] }
  ];

  function shuffled(list, seed) {
    const copy = list.slice();
    let s = (seed >>> 0) || 1;
    for (let i = copy.length - 1; i > 0; i--) {
      s = (s * 1664525 + 1013904223) >>> 0;
      const j = s % (i + 1);
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function quizGame(container, finish, options) {
    const seed = options && options.seed ? options.seed : 2027;
    const chosen = shuffled(QUIZ_POOL, seed).slice(0, Math.min(C.MINIGAMES.QUIZ_QUESTIONS, QUIZ_POOL.length));
    let index = 0;
    let correct = 0;
    container.innerHTML = "";
    function show() {
      container.innerHTML = "";
      const card = globalThis.document.createElement("div");
      card.className = "mini-quiz";
      if (index >= chosen.length) {
        card.appendChild(makeText("p", "mini-result", "Risposta esatta a " + correct + " domande su " + chosen.length + ". Punti ricerca +" + correct * C.MINIGAMES.QUIZ_RP_PER_CORRECT + "."));
        const again = globalThis.document.createElement("button");
        again.type = "button";
        again.className = "btn btn-small";
        again.textContent = "Chiudi";
        again.addEventListener("click", function () {
          finish({ rp: correct * C.MINIGAMES.QUIZ_RP_PER_CORRECT });
        });
        card.appendChild(again);
        container.appendChild(card);
        return;
      }
      const question = chosen[index];
      const kicker = makeText("p", "mini-kicker", "Domanda " + (index + 1) + " di " + chosen.length);
      card.appendChild(kicker);
      card.appendChild(makeText("h3", "mini-question", question.q));
      const list = globalThis.document.createElement("div");
      list.className = "mini-options";
      question.options.forEach(function (label, optIndex) {
        const button = globalThis.document.createElement("button");
        button.type = "button";
        button.className = "btn btn-small";
        button.textContent = label;
        button.addEventListener("click", function () {
          const right = optIndex === question.answer;
          if (right) {
            correct += 1;
          }
          const explain = makeText("p", "mini-explain", (right ? "Esatto. ": "Risposta sbagliata. ") + question.explain);
          card.appendChild(explain);
          list.remove();
          const next = globalThis.document.createElement("button");
          next.type = "button";
          next.className = "btn btn-primary btn-small";
          next.textContent = index + 1 >= chosen.length ? "Vedi risultato" : "Prossima domanda";
          next.addEventListener("click", function () {
            index += 1;
            show();
          });
          card.appendChild(next);
        });
        list.appendChild(button);
      });
      card.appendChild(list);
      container.appendChild(card);
    }
    function makeText(tag, className, text) {
      const node = globalThis.document.createElement(tag);
      node.className = className;
      node.textContent = text;
      return node;
    }
    show();
  }

  /* ---------- c) Incastra i mezzi ---------- */

  const TRANSPORT_MODES = [
    { id: "a_piedi", label: "A piedi", co2: 0, speed: 5, cost: 0, health: 5 },
    { id: "bici", label: "Bici", co2: 0, speed: 15, cost: 0, health: 5 },
    { id: "metro", label: "Metro", co2: 2, speed: 30, cost: 2, health: 2 },
    { id: "bus", label: "Bus", co2: 3, speed: 15, cost: 2, health: 1 },
    { id: "auto", label: "Auto", co2: 9, speed: 25, cost: 8, health: -2 },
    { id: "scooter", label: "Monopattino", co2: 1, speed: 14, cost: 1, health: 1 }
  ];

  const TRANSPORT_TRIPS = [
    { id: "trip_bovisa", text: "Da Bovisa al centro uffici: 6 km, senza bagagli, giornata di sole.", best: "bici" },
    { id: "trip_spesa", text: "Spesa pesante sotto casa: 400 metri dal portone.", best: "a_piedi" },
    { id: "trip_pendolare", text: "Da casa in periferia all'ufficio in centro: 12 km, tutti i giorni.", best: "metro" },
    { id: "trip_scuola", text: "Portare due bambini a scuola: 1,5 km, orari stretti.", best: "bus" },
    { id: "trip_trasloco", text: "Traslocare scatole pesanti da un quartiere all'altro: 9 km.", best: "auto" }
  ];

  function transportGame(container, finish) {
    let index = 0;
    let good = 0;
    container.innerHTML = "";
    function show() {
      container.innerHTML = "";
      const card = globalThis.document.createElement("div");
      card.className = "mini-quiz";
      if (index >= TRANSPORT_TRIPS.length) {
        card.appendChild(makeText("p", "mini-quiz-text", "Scelte convincenti: " + good + " su " + TRANSPORT_TRIPS.length + ". Consenso +" + good * C.MINIGAMES.TRANSPORT_CONSENSUS + "."));
        const done = globalThis.document.createElement("button");
        done.type = "button";
        done.className = "btn btn-small";
        done.textContent = "Chiudi";
        done.addEventListener("click", function () {
          finish({ consensus: good * C.MINIGAMES.TRANSPORT_CONSENSUS });
        });
        card.appendChild(done);
        container.appendChild(card);
        return;
      }
      const trip = TRANSPORT_TRIPS[index];
      card.appendChild(makeText("p", "mini-kicker", "Tragitto " + (index + 1) + " di " + TRANSPORT_TRIPS.length));
      card.appendChild(makeText("h3", "mini-question", trip.text));
      const list = globalThis.document.createElement("div");
      list.className = "mini-options";
      TRANSPORT_MODES.forEach(function (mode) {
        const button = globalThis.document.createElement("button");
        button.type = "button";
        button.className = "btn btn-small";
        button.textContent = mode.label + " (CO2 " + mode.co2 + ", velocità " + mode.speed + " km/h, costo " + mode.cost + ", salute " + (mode.health > 0 ? "+" : "") + mode.health + ")";
        button.addEventListener("click", function () {
          if (mode.id === trip.best) {
            good += 1;
            card.appendChild(makeText("p", "mini-explain", "Buona scelta: " + mode.label + " sta bene con questo tragitto."));
          } else {
            const bestMode = TRANSPORT_MODES.filter(function (item) { return item.id === trip.best; })[0];
            card.appendChild(makeText("p", "mini-explain", "Si può fare meglio: per questo tragitto la scelta più adatta è " + (bestMode ? bestMode.label : trip.best) + "."));
          }
          list.remove();
          const next = globalThis.document.createElement("button");
          next.type = "button";
          next.className = "btn btn-primary btn-small";
          next.textContent = index + 1 >= TRANSPORT_TRIPS.length ? "Vedi risultato" : "Prossimo tragitto";
          next.addEventListener("click", function () {
            index += 1;
            show();
          });
          card.appendChild(next);
        });
        list.appendChild(button);
      });
      card.appendChild(list);
      container.appendChild(card);
    }
    function makeText(tag, className, text) {
      const node = globalThis.document.createElement(tag);
      node.className = className;
      node.textContent = text;
      return node;
    }
    show();
  }

  let activeLoop = null;

  /* Opens the minigame overlay dialog; the caller grants the reward through onFinish. */
  function open(kind, options) {
    const doc = globalThis.document;
    const dialog = doc.getElementById("dialog-mini");
    const body = doc.getElementById("mini-body");
    const title = doc.getElementById("mini-title");
    if (!dialog || !body || !title) {
      return;
    }
    if (activeLoop && activeLoop.stop) {
      activeLoop.stop();
      activeLoop = null;
    }
    const titles = { recycling: "Differenziata Rush", quiz: "Quiz fra gli anni", transport: "Incastra i mezzi" };
    title.textContent = titles[kind] || "Pausa caffè";
    body.innerHTML = "";
    const finish = function (reward) {
      close();
      if (options && typeof options.onFinish === "function") {
        options.onFinish(reward);
      }
    };
    if (kind === "recycling") {
      activeLoop = recyclingGame(body, finish);
    } else if (kind === "transport") {
      transportGame(body, finish);
    } else {
      quizGame(body, finish, options);
    }
    if (!dialog.open && dialog.showModal) {
      dialog.showModal();
    }
  }

  function close() {
    if (activeLoop && activeLoop.stop) {
      activeLoop.stop();
      activeLoop = null;
    }
    const dialog = globalThis.document.getElementById("dialog-mini");
    if (dialog && dialog.open) {
      dialog.close();
    }
  }

  M4R.MINI = {
    open: open,
    close: close,
    createLoop: createLoop,
    fitCanvas: fitCanvas,
    QUIZ_POOL: QUIZ_POOL,
    TRANSPORT_TRIPS: TRANSPORT_TRIPS,
    TRANSPORT_MODES: TRANSPORT_MODES,
    RECYCLING_ITEMS: RECYCLING_ITEMS
  };
})();
