/* ui.js - DOM rendering, screens, dialogs and input handling (M4R.UI). */
(function () {
  "use strict";
  const M4R = (globalThis.M4R = globalThis.M4R || {});
  const C = M4R.CONFIG;
  const SVG_NS = "http://www.w3.org/2000/svg";

  const BRANCH_LABELS = {
    reduce: "Ridurre",
    reuse: "Riusare",
    recycle: "Riciclare",
    recover: "Recuperare",
    regenerate: "Rigenerare",
    rethink: "Ripensare"
  };
  const GROUP_LABELS = { mobilita: "Mobilità", societa: "Società", natura: "Natura", circolare: "Circolare" };
  const REASON_LABELS = {
    ended: "Partita finita",
    unknownAction: "Azione sconosciuta",
    unknownMunicipio: "Scegli un municipio",
    notLocal: "Azione non disponibile qui",
    maxProjects: "Troppi cantieri aperti",
    prerequisites: "Manca un prerequisito",
    factionBlock: "Un potere forte blocca la categoria",
    rp: "RP insufficienti",
    budget: "Budget insufficiente"
  };
  const STATUS_BADGES = {
    cited: "",
    "to-verify": "Da verificare",
    "game-hypothesis": "Ipotesi di gioco"
  };
  const ENDING_TITLES = {
    collapse: "Sfiduciato: il mandato finisce qui",
    "milano-in-natura": "Milano in Natura",
    "milano-arcipelago": "Milano Arcipelago",
    "eco-fortezza": "Eco-fortezza",
    "citta-sorvegliata": "Città sorvegliata",
    "milano-spa": "Milano S.p.A.",
    "milano-di-sempre": "Milano di sempre"
  };
  const ENDING_TEXTS = {
    collapse: "Consenso a zero o bilancio sotto i -150 M€: il Consiglio ti sfiducia prima della fine del mandato.",
    "milano-in-natura": "E, S e G sono tutti almeno 75 e la circolarità tiene. Una città che respira, con quartieri che contano e conti in ordine. Finale utopico.",
    "milano-arcipelago": "Obiettivi ESG raggiunti: E, S e G almeno 65 e circolarità almeno 60. Milano diventa una costellazione di quartieri a 15 minuti. Finale utopico.",
    "eco-fortezza": "E almeno 65 ma S sotto 50: verde, efficiente e chiusa. La sostenibilità senza inclusione. Finale distopico.",
    "citta-sorvegliata": "G almeno 65 ma S sotto 50: tutto funziona e tutto si controlla. Poco spazio per decidere insieme. Finale distopico.",
    "milano-spa": "Bilancio in ordine, E sotto 50: la città come azienda, il verde come voce di costo. Finale distopico.",
    "milano-di-sempre": "Il mandato finisce senza rivoluzioni: Milano resta quella di prima, tra luci e cantieri rinviati."
  };
  const DIFFICULTY_NOTES = {
    stagista: "Budget largo, eventi negativi rari, consenso iniziale alto.",
    assessore: "Il ruolo del compromesso: numeri intermedi.",
    sindaco: "Risorse più strette e consenso da conquistare.",
    trenord: "Budget minimo, eventi negativi frequenti e ogni delta negativo vale doppio."
  };
  const WHEEL_SPOKES = [
    { key: "rethink", label: "Rethink" },
    { key: "regenerate", label: "Regenerate" },
    { key: "reduce", label: "Reduce" },
    { key: "reuse", label: "Reuse" },
    { key: "recycle", label: "Recycle" },
    { key: "recover", label: "Recover" }
  ];
  const WHEEL = { center: 130, radius: 86, labelRadius: 108, topY: 18, bottomY: 252 };
  const BRANCH_ORDER = ["reduce", "reuse", "recycle", "recover", "regenerate", "rethink"];
  const FLOW = {
    left: [
      { key: "reduce", label: "Ridurre", y: 8, h: 34 },
      { key: "reuse", label: "Riusare", y: 48, h: 34 },
      { key: "recycle", label: "Riciclare", y: 88, h: 34 },
      { key: "recover", label: "Recuperare", y: 128, h: 34 }
    ],
    middle: [
      { key: "materiali", label: "Materiali", y: 10, h: 58 },
      { key: "energia", label: "Energia", y: 78, h: 58 },
      { key: "risparmio", label: "Risparmio", y: 146, h: 38 }
    ],
    right: [{ key: "budget", label: "Budget", y: 60, h: 68 }],
    leftX: 4, leftW: 18, labelX: 22, middleX: 146, middleW: 20, rightX: 288, rightW: 24
  };

  const app = {
    state: null,
    indicators: null,
    selectedId: null,
    booted: false,
    wheelLayout: [],
    settings: { sensitiveEvents: true },
    eventDismissedKey: null,
    treeBuilt: false,
    treeResizeBound: false,
    narratorRecent: [],
    narratorLastLogLen: 0,
    feed: [],
    headline: "",
    chatCount: 0,
    chatTimer: null,
    liveRunning: false,
    lastDonationAt: 0,
    breakTimer: null,
    sponsorTimer: null,
    sponsorIndex: 0,
    lastAnnounceAt: 0,
    announceTimer: null,
    popupTimer: null,
    dialogReturnFocus: null,
    avatarState: "happy",
    tutorialStep: -1,
    tutorialSeenMemory: false,
    guideTarget: null,
    guideHideTimer: null,
    presentationActive: false,
    presentationStop: 0,
    achQueue: [],
    achShowing: false,
    debugReady: false,
    encyclopediaChapter: 1
  };

  const SPONSORS = [
    { name: "Pista Ciclabile Premium", note: "Sponsor inventato del quartiere" },
    { name: "Integratore Anti-Traffico", note: "Due pastiglie e l'Area C sparisce" },
    { name: "Parcheggio Aromatizzato", note: "Profumo di asfalto in ogni stallo" },
    { name: "Smartphone del Sindaco", note: "Batteria al 3%, promesse al 99%" },
    { name: "Aria Condizionata Etica", note: "Butta fuori il caldo, dentro il dubbio" },
    { name: "Spritz Analcolico Sostenibile", note: "Aperitivo con bilancio in pareggio" },
    { name: "Buca di Quartiere Doc", note: "Percorso turistico tra le voragini" },
    { name: "Gabbiano con Panino", note: "Testimonial ufficiale del verde pubblico" },
    { name: "Monopattino Turbo", note: "Parcheggio creativo incluso" },
    { name: "Caffè del Consiglio", note: "Tiepido come un ordine del giorno" }
  ];
  const FEED_USERS = [
    "MilanoQuotidiana", "Voce del Municipio", "Il Graffio", "Cronaca in Bici", "Tram 14 Live", "Comitato del Balcone",
    "Il Pungolo Milanese", "Bacheca di Quartiere", "Navigli Today", "Sportello Cittadino"
  ];
  const STAT_LABELS_SHORT = {
    air: "aria", publicTransport: "trasporto pubblico", cycling: "ciclabilità", traffic: "traffico", satisfaction: "soddisfazione",
    safety: "sicurezza", trees3: "alberi in vista", canopy30: "copertura arborea", park300: "parchi vicini", water: "acqua",
    reduce: "riduzione", reuse: "riuso", recycle: "riciclo", recover: "recupero"
  };
  const STAT_KEYS_LIST = ["air", "publicTransport", "cycling", "traffic", "satisfaction", "safety", "trees3", "canopy30", "park300", "water", "reduce", "reuse", "recycle", "recover"];

  function byId(id) {
    return globalThis.document.getElementById(id);
  }

  function clear(node) {
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  function make(tag, className, text) {
    const node = globalThis.document.createElement(tag);
    if (className) {
      node.className = className;
    }
    if (text !== undefined) {
      node.textContent = text;
    }
    return node;
  }

  function round1(value) {
    return Math.round(value * 10) / 10;
  }

  function numberText(value) {
    return String(round1(value)).replace(".", ",");
  }

  function formatResource(key, value) {
    if (key === "budget" || key === "euFunds") {
      return numberText(value) + " M€";
    }
    if (key === "rp") {
      return String(Math.round(value));
    }
    return numberText(value);
  }

  function findDataMunicipio(id) {
    const list = M4R.DATA.MUNICIPI || [];
    for (let i = 0; i < list.length; i++) {
      if (list[i].id === id) {
        return list[i];
      }
    }
    return null;
  }

  function findStateMunicipio(id) {
    if (!app.state) {
      return null;
    }
    for (let i = 0; i < app.state.municipi.length; i++) {
      if (app.state.municipi[i].id === id) {
        return app.state.municipi[i];
      }
    }
    return null;
  }

  function municipioLabel(id) {
    if (id === "city") {
      return "tutta la città";
    }
    const data = findDataMunicipio(id);
    return data ? data.name + " (" + id + ")" : id;
  }

  function actionName(id) {
    const action = M4R.ENGINE.findAction(id);
    return action ? action.name : id;
  }

  function focusableNodes(container) {
    const selector = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])";
    return Array.prototype.slice.call(container.querySelectorAll(selector)).filter(function (node) {
      return !node.hidden && node.getAttribute("aria-hidden") !== "true";
    });
  }

  function trapDialogFocus(event) {
    if (event.key !== "Tab") {
      return;
    }
    const dialog = event.currentTarget;
    const nodes = focusableNodes(dialog);
    if (nodes.length === 0) {
      event.preventDefault();
      return;
    }
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    const active = globalThis.document.activeElement;
    if (event.shiftKey && (active === first || !dialog.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function restoreDialogFocus() {
    const target = app.dialogReturnFocus;
    app.dialogReturnFocus = null;
    if (target && typeof target.focus === "function" && globalThis.document.contains(target)) {
      target.focus();
    }
  }

  function showDialog(id) {
    const dialog = byId(id);
    if (dialog && !dialog.open && dialog.showModal) {
      app.dialogReturnFocus = globalThis.document.activeElement;
      dialog.showModal();
    }
  }

  function closeDialog(id) {
    const dialog = byId(id);
    if (dialog && dialog.open) {
      dialog.close();
    }
  }

  /* ---------- Difficulty picker ---------- */

  function buildDifficultyList() {
    const list = byId("difficulty-list");
    if (!list) {
      return;
    }
    clear(list);
    for (const id of C.DIFFICULTY_ORDER) {
      const diff = C.DIFFICULTIES[id];
      const button = make("button", "difficulty-btn");
      button.type = "button";
      const name = make("span", "difficulty-name", diff.label);
      const numbers = make(
        "span",
        "difficulty-numbers",
        "Budget " + diff.startBudget + " M€ · Entrate " + diff.incomePerTurn + " M€/turno · Consenso " + diff.startConsensus +
          " · Eventi negativi " + Math.round(diff.negativeEventProbability * 100) + "%"
      );
      const note = make("span", "difficulty-note", DIFFICULTY_NOTES[id] || "");
      button.appendChild(name);
      button.appendChild(numbers);
      button.appendChild(note);
      button.addEventListener("click", function () {
        const input = byId("seed-input");
        startGame(id, input ? input.value : "milano-2027", selectedMode(), { budget: sandboxBudgetValue() });
      });
      list.appendChild(button);
    }
    if (M4R.SAVE.hasSlot(C.SAVE.AUTO_KEY)) {
      const resume = make("button", "btn btn-small difficulty-resume", "Continua dall'autosave");
      resume.type = "button";
      resume.addEventListener("click", function () {
        try {
          const loaded = M4R.SAVE.load(C.SAVE.AUTO_KEY);
          if (loaded) {
            adoptState(loaded);
            closeDialog("dialog-difficulty");
          }
        } catch (error) {
          const note = make("p", "dialog-error", error.message);
          list.appendChild(note);
        }
      });
      list.appendChild(resume);
    }
  }

  /* ---------- Game lifecycle ---------- */

  function resetSessionPanels() {
    app.indicators = null;
    app.narratorRecent = [];
    app.narratorLastLogLen = 0;
    app.feed = [];
    app.headline = "";
    app.chatCount = 0;
    const memeCaption = byId("meme-caption");
    if (memeCaption) {
      memeCaption.textContent = "Il meme del turno arriva qui.";
    }
    const liveInput = byId("live-input");
    if (liveInput) {
      liveInput.value = "";
    }
    const list = byId("live-chat");
    if (list) {
      clear(list);
    }
    const donation = byId("live-donation");
    if (donation) {
      donation.hidden = true;
    }
  }

  function startGame(difficulty, seed, mode, options) {
    const modeId = mode || C.MODES.CAMPAIGN;
    let seedText = String(seed || "").trim() || "milano-2027";
    if (modeId === C.MODES.DAILY) {
      seedText = dailySeedText();
    }
    if (modeId === C.MODES.PRESENTATION) {
      seedText = C.MODES.PRESENTATION_SEED;
    }
    const state = M4R.ENGINE.createInitialState(difficulty, seedText, modeId);
    if (modeId === C.MODES.SANDBOX) {
      const requested = options && typeof options.budget === "number" ? options.budget : C.MODES.SANDBOX_BUDGET_DEFAULT;
      state.resources.budget = Math.min(C.MODES.SANDBOX_BUDGET_MAX, Math.max(C.MODES.SANDBOX_BUDGET_MIN, requested));
    }
    state.log.push({ turn: 0, kind: "start", id: difficulty, mode: modeId });
    app.state = state;
    app.selectedId = state.municipi[0].id;
    closeDialog("dialog-difficulty");
    closeTutorial();
    exitPresentation();
    M4R.SAVE.autosave(app.state);
    app.eventDismissedKey = null;
    resetSessionPanels();
    hideGuideHint();
    updateFeedForTurn(state);
    refresh();
    setNarrator("turnStart");
    M4R.MAP.setSelected(app.selectedId);
    const diffLabel = C.DIFFICULTIES[difficulty] ? C.DIFFICULTIES[difficulty].label : difficulty;
    announce("Partita iniziata: " + diffLabel + " · " + MODE_LABELS[modeId]);
    syncLiveLoop();
    if (modeId === C.MODES.TUTORIAL) {
      openTutorial();
    } else if (modeId === C.MODES.CAMPAIGN && !tutorialSeen()) {
      /* First Campaign game: launch the tutorial until the player finishes or skips it. */
      openTutorial();
    }
    if (modeId === C.MODES.PRESENTATION) {
      startPresentation();
    }
  }

  function adoptState(state) {
    app.state = state;
    app.selectedId = state.municipi[0].id;
    app.eventDismissedKey = null;
    resetSessionPanels();
    hideGuideHint();
    updateFeedForTurn(state);
    refresh();
    setNarrator("turnStart");
    M4R.MAP.setSelected(app.selectedId);
    syncLiveLoop();
    if (state.ending) {
      openEndDialog();
    } else {
      maybeShowEventDialog();
    }
  }

  /* ---------- On-demand guide: the Aiuto button explains the game and shows the next step ---------- */

  function clearGuideTarget() {
    if (app.guideTarget && app.guideTarget.classList) {
      app.guideTarget.classList.remove("guide-target");
    }
    app.guideTarget = null;
  }

  function setGuideTarget(node) {
    if (app.guideTarget === node) {
      return;
    }
    clearGuideTarget();
    if (node && node.classList) {
      node.classList.add("guide-target");
      app.guideTarget = node;
    }
  }

  function actionsTakenThisTurn(state) {
    for (let i = state.log.length - 1; i >= 0; i--) {
      const entry = state.log[i];
      if (entry.turn === state.turn && entry.kind === "action") {
        return true;
      }
    }
    return false;
  }

  /* Returns the suggested next step and the id of the control to highlight for the current game state. */
  function guideForState() {
    const state = app.state;
    if (!state) {
      return { text: "Scegli un ruolo per iniziare la partita.", targetId: "" };
    }
    if (state.ending) {
      return { text: "Mandato concluso: apri il Report o inizia una nuova partita.", targetId: "rail-report" };
    }
    if (pendingInteractiveIndex() !== -1) {
      return { text: "C'è un evento in sospeso: aprilo e scegli una risposta.", targetId: "btn-pending-event" };
    }
    if (!actionsTakenThisTurn(state)) {
      return { text: "Scegli un municipio sulla mappa, poi apri l'albero delle azioni e avvia un intervento.", targetId: "btn-tech-tree" };
    }
    return { text: "Turno pronto: premi Fine turno per vedere gli effetti delle tue scelte.", targetId: "btn-end-turn" };
  }

  /* Opens the help dialog with a short how-to-play list and the contextual next step. */
  function openHelp() {
    const next = byId("help-next");
    if (next) {
      next.textContent = "Prossimo passo: " + guideForState().text;
    }
    showDialog("dialog-help");
  }

  function hideGuideHint() {
    if (app.guideHideTimer !== null) {
      globalThis.clearTimeout(app.guideHideTimer);
      app.guideHideTimer = null;
    }
    const box = byId("guide-box");
    if (box) {
      box.hidden = true;
    }
    clearGuideTarget();
  }

  /* Shows the compact guide box and highlights the next control for 15 seconds. */
  function showGuideHint() {
    const guide = guideForState();
    const box = byId("guide-box");
    const text = byId("guide-text");
    if (!box || !text) {
      return;
    }
    text.textContent = guide.text;
    box.hidden = false;
    setGuideTarget(guide.targetId ? byId(guide.targetId) : null);
    if (app.guideHideTimer !== null) {
      globalThis.clearTimeout(app.guideHideTimer);
    }
    app.guideHideTimer = globalThis.setTimeout(function () {
      app.guideHideTimer = null;
      const current = byId("guide-box");
      if (current) {
        current.hidden = true;
      }
      clearGuideTarget();
    }, 15000);
  }

  /* Scrolls only the panel to a section, so the HUD and the rail never move or hide. */
  function scrollPanelTo(anchor) {
    const panel = byId("panel");
    const shell = byId("app");
    if (shell) {
      shell.scrollTop = 0;
      shell.scrollLeft = 0;
    }
    if (!panel || !anchor) {
      return;
    }
    const top = anchor.getBoundingClientRect().top - panel.getBoundingClientRect().top + panel.scrollTop - 8;
    if (typeof panel.scrollTo === "function") {
      panel.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    } else {
      panel.scrollTop = Math.max(0, top);
    }
  }

  function refresh() {
    if (!app.state) {
      return;
    }
    app.indicators = M4R.ENGINE.computeIndicators(app.state);
    renderHud();
    renderWheel();
    renderCircularFlow();
    renderMunicipio();
    renderActions();
    renderProjects();
    renderMissions();
    renderFactions();
    renderAdvisors();
    renderLog();
    renderFeed();
    renderLive();
    M4R.MAP.render(app.state, app.indicators);
    updateProgress();
  }

  function onSelectMunicipio(id) {
    app.selectedId = id;
    if (app.state) {
      refresh();
    }
  }

  /* ---------- PHASE 3: settings, effects, narrator, feed, live panel ---------- */

  function reducedMotionOn() {
    return typeof globalThis.matchMedia === "function" && globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /* Trash level is always maximum: the game always runs in its standard, loud mode. */
  function effectiveTrash() {
    return "maximum";
  }

  function noFlashOn() {
    return Boolean(app.settings.noFlash || reducedMotionOn());
  }

  /* Applies settings as document attributes and root font clamp; no pixel font sizes. */
  function applyDocumentSettings() {
    const doc = globalThis.document;
    if (!doc || !doc.documentElement) {
      return;
    }
    const root = doc.documentElement;
    root.setAttribute("data-trash", effectiveTrash());
    root.setAttribute("data-noflash", noFlashOn() ? "true" : "false");
    if (app.settings.highContrast) {
      root.setAttribute("data-contrast", "high");
    } else {
      root.removeAttribute("data-contrast");
    }
    const size = app.settings.textSize || C.TEXT.DEFAULT_TEXT_SIZE;
    root.style.fontSize =
      "clamp(" + (C.TEXT.ROOT_FONT_MIN_REM * size).toFixed(3) + "rem, " +
      (C.TEXT.ROOT_FONT_PREFERRED_REM * size).toFixed(3) + "rem + " +
      (C.TEXT.ROOT_FONT_VW * size).toFixed(3) + "vw, " +
      (C.TEXT.ROOT_FONT_MAX_REM * size).toFixed(3) + "rem)";
  }

  function playSfx(name) {
    if (M4R.AUDIO && typeof M4R.AUDIO.play === "function") {
      M4R.AUDIO.play(name);
    }
  }

  /* Key-moment effect: shake, zoom or a single soft flash; disabled by no-flash and reduced motion. */
  function playFx(kind) {
    if (noFlashOn()) {
      return;
    }
    const hud = byId("hud");
    if (hud) {
      hud.classList.remove("fx-shake", "fx-zoom");
      void hud.offsetWidth;
      hud.classList.add(kind === "shake" ? "fx-shake" : "fx-zoom");
      globalThis.setTimeout(function () { hud.classList.remove("fx-shake", "fx-zoom"); }, 450);
    }
    if (kind === "zoom") {
      const flash = byId("stage-flash");
      if (flash) {
        flash.hidden = false;
        globalThis.setTimeout(function () { flash.hidden = true; }, 460);
      }
    }
  }

  /* Throttles polite live-region announcements to one per second. */
  function announce(text) {
    const node = byId("sr-announcer");
    if (!node) {
      return;
    }
    const now = Date.now();
    const wait = C.LIVE.ANNOUNCE_THROTTLE_MS;
    if (now - app.lastAnnounceAt >= wait) {
      app.lastAnnounceAt = now;
      node.textContent = text;
      return;
    }
    if (app.announceTimer !== null) {
      globalThis.clearTimeout(app.announceTimer);
    }
    app.announceTimer = globalThis.setTimeout(function () {
      app.announceTimer = null;
      app.lastAnnounceAt = Date.now();
      const target = byId("sr-announcer");
      if (target) {
        target.textContent = text;
      }
    }, wait);
  }

  function pickRandom(list) {
    if (!list || list.length === 0) {
      return null;
    }
    return list[Math.floor(Math.random() * list.length) % list.length];
  }

  function factionName(id) {
    const list = (M4R.DATA && M4R.DATA.FACTIONS) || [];
    for (let i = 0; i < list.length; i++) {
      if (list[i].id === id) {
        return list[i].name;
      }
    }
    return id;
  }

  function municipalityLabel(id) {
    return "Municipio " + String(id).replace("M", "");
  }

  function socialVars(state) {
    const muni = pickRandom(state.municipi) || { id: "M1" };
    const statKey = pickRandom(STAT_KEYS_LIST) || "air";
    const faction = pickRandom((M4R.DATA && M4R.DATA.FACTIONS) || []) || { id: "comitato_parking", name: "Comitato del parcheggio" };
    return {
      municipio: municipalityLabel(muni.id),
      stat: STAT_LABELS_SHORT[statKey] || statKey,
      faction: faction.name
    };
  }

  function socialFacts(state, ind) {
    const factions = {};
    const factionList = (M4R.DATA && M4R.DATA.FACTIONS) || [];
    for (const faction of factionList) {
      factions[faction.id] = M4R.ENGINE.factionRelation(state, faction.id);
    }
    const stats = {};
    let totalPop = 0;
    for (const muni of state.municipi) {
      totalPop += muni.population;
    }
    for (const key of STAT_KEYS_LIST) {
      let sum = 0;
      for (const muni of state.municipi) {
        sum += muni.stats[key] * (totalPop > 0 ? muni.population / totalPop : 1 / state.municipi.length);
      }
      stats[key] = sum;
    }
    return {
      consensus: state.resources.consensus,
      transparency: state.resources.transparency,
      budget: state.resources.budget,
      circularity: ind.circularity,
      turn: state.turn,
      factions: factions,
      stats: stats
    };
  }

  function makePost(state, facts) {
    const pool = (M4R.TEXT && M4R.TEXT.SOCIAL_TEMPLATES) || [];
    const matching = pool.filter(function (tpl) { return M4R.TEXT.socialMatches(tpl.when, facts); });
    const tpl = pickRandom(matching.length > 0 ? matching : pool);
    if (!tpl) {
      return null;
    }
    const vars = socialVars(state);
    const likes = Math.floor(Math.random() * 240);
    const dislikes = Math.floor(Math.random() * 60);
    const shares = Math.floor(Math.random() * 40);
    return {
      id: "post-" + (state.turn + 1) + "-" + Math.floor(Math.random() * 100000),
      user: pickRandom(FEED_USERS) || "MilanoQuotidiana",
      text: M4R.TEXT.renderTemplate(tpl.text, vars),
      likes: likes,
      dislikes: dislikes,
      shares: shares,
      fresh: true
    };
  }

  function refreshHeadline(state, ind) {
    const templates = (M4R.TEXT && M4R.TEXT.HEADLINES) || [];
    if (templates.length === 0) {
      return;
    }
    const tpl = templates[Math.floor(Math.random() * templates.length) % templates.length];
    app.headline = M4R.TEXT.renderTemplate(tpl, socialVars(state));
    void ind;
  }

  /* Picks a random template from a text pool and fills the placeholders. */
  function renderRandomTemplate(pool, state) {
    if (!Array.isArray(pool) || pool.length === 0 || !state) {
      return "";
    }
    const tpl = pool[Math.floor(Math.random() * pool.length) % pool.length];
    return M4R.TEXT.renderTemplate(tpl, socialVars(state));
  }

  /* Re-rolls the meme of the turn: a small, funny interaction in the Social panel. */
  function generateMeme() {
    const caption = byId("meme-caption");
    if (!caption || !app.state) {
      return;
    }
    const pool = M4R.TEXT && M4R.TEXT.MEME_TEMPLATES ? M4R.TEXT.MEME_TEMPLATES : [];
    caption.textContent = renderRandomTemplate(pool, app.state);
    caption.classList.remove("is-new");
    void caption.offsetWidth;
    caption.classList.add("is-new");
    announce("Meme del turno aggiornato.");
  }

  /* Adds fresh posts and a new clickbait headline for the turn. */
  function updateFeedForTurn(state) {
    const ind = app.indicators || M4R.ENGINE.computeIndicators(state);
    const facts = socialFacts(state, ind);
    refreshHeadline(state, ind);
    const memeCaption = byId("meme-caption");
    if (memeCaption && M4R.TEXT && M4R.TEXT.MEME_TEMPLATES) {
      memeCaption.textContent = renderRandomTemplate(M4R.TEXT.MEME_TEMPLATES, state);
    }
    const count = 1 + (Math.random() < C.TEXT.TRASH_DENSITY[effectiveTrash()] ? 2 : 0);
    for (let i = 0; i < count; i++) {
      const post = makePost(state, facts);
      if (post) {
        app.feed.unshift(post);
      }
    }
    if (app.feed.length > C.TEXT.SOCIAL_FEED_MAX) {
      app.feed.length = C.TEXT.SOCIAL_FEED_MAX;
    }
  }

  function renderFeed() {
    const headline = byId("social-headline");
    const list = byId("social-feed");
    if (!headline || !list) {
      return;
    }
    headline.textContent = app.headline || "Cronaca in diretta dai nove municipi.";
    clear(list);
    for (const post of app.feed) {
      const item = make("li", "social-post" + (post.fresh ? " is-new" : ""));
      const head = make("div", "social-post-head");
      head.appendChild(make("span", "social-post-user", "@" + post.user));
      head.appendChild(make("span", "", "adesso"));
      item.appendChild(head);
      item.appendChild(make("p", "social-post-text", post.text));
      const actions = make("div", "social-post-actions");
      const like = make("button", "social-metric social-btn", "Mi piace " + post.likes);
      like.type = "button";
      like.setAttribute("aria-pressed", "false");
      globalThis.setTimeout(function () { like.textContent = "Mi piace " + (post.likes + Math.floor(Math.random() * 9)); }, 900);
      const dislike = make("button", "social-metric social-btn", "Non mi piace " + post.dislikes);
      dislike.type = "button";
      dislike.setAttribute("aria-pressed", "false");
      globalThis.setTimeout(function () { dislike.textContent = "Non mi piace " + (post.dislikes + Math.floor(Math.random() * 5)); }, 1300);
      const share = make("button", "social-metric social-btn", "Condividi " + post.shares);
      share.type = "button";
      globalThis.setTimeout(function () { share.textContent = "Condividi " + (post.shares + Math.floor(Math.random() * 4)); }, 1700);
      like.addEventListener("click", function () {
        const pressed = like.getAttribute("aria-pressed") === "true";
        like.setAttribute("aria-pressed", pressed ? "false" : "true");
        like.classList.toggle("is-active", !pressed);
        post.likes += pressed ? -1 : 1;
        like.textContent = "Mi piace " + post.likes;
        if (!pressed) {
          announce("Mi piace aggiunto. Il quartiere se ne ricorderà.");
        }
      });
      dislike.addEventListener("click", function () {
        const pressed = dislike.getAttribute("aria-pressed") === "true";
        dislike.setAttribute("aria-pressed", pressed ? "false" : "true");
        dislike.classList.toggle("is-active", !pressed);
        post.dislikes += pressed ? -1 : 1;
        dislike.textContent = "Non mi piace " + post.dislikes;
      });
      share.addEventListener("click", function () {
        post.shares += 1;
        share.textContent = "Condividi " + post.shares;
        share.classList.add("is-active");
        announce("Post condiviso. Il meme corre più veloce del tram.");
      });
      actions.appendChild(like);
      actions.appendChild(dislike);
      actions.appendChild(share);
      item.appendChild(actions);
      list.appendChild(item);
      post.fresh = false;
    }
  }

  /* Emoji-free SVG avatar with four expressions: happy, screaming, despair, smug. */
  function avatarMarkup(stateName) {
    const eyes = stateName === "smug" ? "<path d='M18 26l6 6M24 26l-6 6M36 28h8' fill='none' stroke='#16130f' stroke-width='3' stroke-linecap='round'/>" :
      stateName === "screaming" ? "<circle cx='22' cy='26' r='4' fill='#16130f'/><circle cx='42' cy='26' r='4' fill='#16130f'/>" :
      stateName === "despair" ? "<path d='M17 24l8 6M25 24l-8 6M37 24l8 6M45 24l-8 6' fill='none' stroke='#16130f' stroke-width='3' stroke-linecap='round'/>" :
      "<path d='M18 28c2-4 6-4 8 0M36 28c2-4 6-4 8 0' fill='none' stroke='#16130f' stroke-width='3' stroke-linecap='round'/>";
    const mouth = stateName === "screaming" ? "<ellipse cx='32' cy='46' rx='8' ry='9' fill='#d6281e' stroke='#16130f' stroke-width='3'/>" :
      stateName === "despair" ? "<path d='M22 48c6-6 14-6 20 0' fill='none' stroke='#16130f' stroke-width='3' stroke-linecap='round'/>" :
      stateName === "smug" ? "<path d='M24 44c5 5 12 5 17-1' fill='none' stroke='#16130f' stroke-width='3' stroke-linecap='round'/>" :
      "<path d='M22 42c5 6 15 6 20 0' fill='none' stroke='#16130f' stroke-width='3' stroke-linecap='round'/>";
    const brow = stateName === "screaming" ? "<path d='M15 17l10 3M49 17l-10 3' stroke='#16130f' stroke-width='3' stroke-linecap='round'/>" :
      stateName === "smug" ? "<path d='M15 19l9-3M49 19l-9-3' stroke='#16130f' stroke-width='3' stroke-linecap='round'/>" : "";
    return "<svg viewBox='0 0 64 64' role='presentation'><rect width='64' height='64' fill='#ffe23a'/><rect x='6' y='6' width='52' height='52' fill='none' stroke='#16130f' stroke-width='3'/><ellipse cx='32' cy='34' rx='18' ry='17' fill='#f3ead3' stroke='#16130f' stroke-width='3'/><path d='M12 26c5-13 35-13 40 0-7-5-13-7-20-7s-13 2-20 7z' fill='#16130f'/>" + eyes + brow + mouth + "</svg>";
  }

  function avatarStateFor(state) {
    const consensus = state.resources.consensus;
    if (consensus <= 20) {
      return "despair";
    }
    if (consensus <= 42) {
      return "screaming";
    }
    if (state.resources.transparency < 45 && consensus > 60) {
      return "smug";
    }
    return "happy";
  }

  function renderLive() {
    const state = app.state;
    const viewers = byId("live-viewers");
    const avatar = byId("live-avatar");
    const caption = byId("live-avatar-caption");
    if (!state) {
      return;
    }
    const count = Math.max(0, Math.round(C.LIVE.VIEWER_BASE + state.resources.consensus * C.LIVE.VIEWER_PER_CONSENSUS));
    if (viewers) {
      viewers.textContent = count + (count === 1 ? " spettatore" : " spettatori");
    }
    const astate = avatarStateFor(state);
    app.avatarState = astate;
    if (avatar) {
      avatar.innerHTML = avatarMarkup(astate);
      avatar.setAttribute("aria-label", "Avatar del sindaco in diretta: " + astate);
    }
    if (caption) {
      const labels = { happy: "Collegamento stabile, sorriso di ordinanza.", screaming: "Audio disturbato e urla in diretta.", despair: "Il sindaco cerca conforto in chat.", smug: "Sguardo soddisfatto. Dati non proprio limpidissimi." };
      caption.textContent = labels[astate] || "Webcam del sindaco";
    }
  }

  /* Adds a player message to the live chat and triggers a funny auto-reply. */
  function sendLiveMessage() {
    const input = byId("live-input");
    const list = byId("live-chat");
    if (!input || !list || !app.state) {
      return;
    }
    const text = String(input.value || "").trim().slice(0, 80);
    if (!text) {
      return;
    }
    const mine = make("li", "live-msg is-mine");
    mine.appendChild(make("span", "live-msg-user", "Sindaco"));
    mine.appendChild(globalThis.document.createTextNode(text));
    list.appendChild(mine);
    input.value = "";
    while (list.children.length > C.TEXT.CHAT_DOM_CAP) {
      list.removeChild(list.firstChild);
    }
    list.scrollTop = list.scrollHeight;
    globalThis.setTimeout(function () {
      const current = byId("live-chat");
      if (!current || !app.state) {
        return;
      }
      const pool = M4R.TEXT && M4R.TEXT.LIVE_REPLIES ? M4R.TEXT.LIVE_REPLIES : [];
      const reply = renderRandomTemplate(pool, app.state);
      if (!reply) {
        return;
      }
      const vars = liveVars();
      const item = make("li", "live-msg");
      item.appendChild(make("span", "live-msg-user", vars.user));
      item.appendChild(globalThis.document.createTextNode(reply));
      current.appendChild(item);
      while (current.children.length > C.TEXT.CHAT_DOM_CAP) {
        current.removeChild(current.firstChild);
      }
      current.scrollTop = current.scrollHeight;
    }, 650);
    announce("Messaggio inviato in chat.");
  }

  function liveVars() {
    if (!app.state) {
      return { municipio: "Municipio 4", stat: "aria", faction: "comitato del parcheggio", user: "cittadino", n: 1 };
    }
    const vars = socialVars(app.state);
    vars.user = pickRandom(M4R.TEXT.CHAT_USERS) || "cittadino";
    vars.n = app.chatCount;
    return vars;
  }

  function pushChatLine() {
    const list = byId("live-chat");
    const templates = (M4R.TEXT && M4R.TEXT.CHAT_TEMPLATES) || [];
    if (!list || templates.length === 0) {
      return;
    }
    const vars = liveVars();
    vars.user = pickRandom(M4R.TEXT.CHAT_USERS) || "cittadino";
    const text = M4R.TEXT.renderTemplate(templates[Math.floor(Math.random() * templates.length) % templates.length], vars);
    const item = make("li", "live-msg");
    item.appendChild(make("span", "live-msg-user", vars.user));
    item.appendChild(globalThis.document.createTextNode(text));
    list.appendChild(item);
    app.chatCount += 1;
    while (list.children.length > C.TEXT.CHAT_DOM_CAP) {
      list.removeChild(list.firstChild);
    }
    list.scrollTop = list.scrollHeight;
  }

  function maybeDonation() {
    const now = Date.now();
    if (now - app.lastDonationAt < C.LIVE.DONATION_MIN_GAP_MS) {
      return;
    }
    if (Math.random() >= C.LIVE.DONATION_CHANCE_PER_TICK) {
      return;
    }
    const node = byId("live-donation");
    if (!node || !app.state) {
      return;
    }
    app.lastDonationAt = now;
    const names = M4R.TEXT.DONOR_NAMES || ["Cittadino Anonimo"];
    const messages = M4R.TEXT.DONOR_MESSAGES || ["Per la città!"];
    const amounts = C.LIVE.DONATION_AMOUNTS || [5];
    const donor = names[Math.floor(Math.random() * names.length) % names.length];
    const amount = amounts[Math.floor(Math.random() * amounts.length) % amounts.length];
    const message = M4R.TEXT.renderTemplate(messages[Math.floor(Math.random() * messages.length) % messages.length], liveVars());
    node.textContent = "";
    node.appendChild(globalThis.document.createTextNode(donor + " dona "));
    node.appendChild(make("strong", "", amount + " €"));
    node.appendChild(globalThis.document.createTextNode(": " + message));
    node.hidden = false;
    playSfx("donation");
    globalThis.setTimeout(function () {
      const target = byId("live-donation");
      if (target) {
        target.hidden = true;
      }
    }, 5000);
  }

  function liveShouldRun() {
    return Boolean(app.state && !app.state.ending);
  }

  function scheduleChatTick() {
    if (app.chatTimer !== null) {
      globalThis.clearTimeout(app.chatTimer);
      app.chatTimer = null;
    }
    if (!liveShouldRun()) {
      app.liveRunning = false;
      return;
    }
    app.liveRunning = true;
    const span = C.TEXT.CHAT_JITTER_MAX_MS - C.TEXT.CHAT_JITTER_MIN_MS;
    const delay = C.TEXT.CHAT_JITTER_MIN_MS + Math.floor(Math.random() * (span + 1));
    app.chatTimer = globalThis.setTimeout(function () {
      app.chatTimer = null;
      if (!liveShouldRun()) {
        app.liveRunning = false;
        return;
      }
      pushChatLine();
      maybeDonation();
      scheduleChatTick();
    }, delay);
  }

  function syncLiveLoop() {
    if (liveShouldRun()) {
      if (!app.liveRunning && app.chatTimer === null) {
        scheduleChatTick();
      }
    } else if (app.chatTimer !== null) {
      globalThis.clearTimeout(app.chatTimer);
      app.chatTimer = null;
      app.liveRunning = false;
    }
  }

  /* Picks the narrator context after a turn, based on new log entries and city state. */
  function updateNarratorAfterTurn(beforeLog, beforeSources) {
    const state = app.state;
    const slice = state.log.slice(beforeLog);
    let context = "turnStart";
    const hasEvent = slice.some(function (entry) { return entry.kind === "event" || entry.kind === "pendingEvent"; });
    const hasDone = slice.some(function (entry) { return entry.kind === "completion" || entry.kind === "missionDone"; });
    const ruleDone = slice.some(function (entry) { return entry.kind === "missionDone" && entry.id === "mission_rule330"; });
    const floodEvent = slice.some(function (entry) { return entry.kind === "event" && entry.id === "ev_flood_navigli"; });
    const angry = slice.some(function (entry) { return entry.kind === "factionReaction" && entry.delta < 0; });
    const sourceNew = state.sourcesSeen.length > beforeSources;
    if (ruleDone) {
      context = "ruleMet321";
    } else if (floodEvent) {
      context = "floodSaved";
    } else if (state.resources.budget < 0) {
      context = "lowBudget";
    } else if (state.resources.consensus < 35) {
      context = "lowConsensus";
    } else if (angry) {
      context = "factionAngry";
    } else if (hasEvent) {
      context = "event";
    } else if (sourceNew) {
      context = "sourceUnlocked";
    } else if (hasDone) {
      context = "goodChoice";
    }
    setNarrator(context);
  }

  function setNarrator(context) {
    const bubble = byId("narrator-bubble");
    const text = M4R.TEXT && typeof M4R.TEXT.pickLine === "function"
      ? M4R.TEXT.pickLine(context, app.narratorRecent, false, Math.random())
      : "";
    if (!bubble || !text) {
      return;
    }
    app.narratorRecent.push(text);
    if (app.narratorRecent.length > C.TEXT.NO_REPEAT_WINDOW) {
      app.narratorRecent.shift();
    }
    clear(bubble);
    bubble.appendChild(globalThis.document.createTextNode(text));
    bubble.classList.remove("is-new");
    void bubble.offsetWidth;
    bubble.classList.add("is-new");
    bubble.setAttribute("data-context", context);
    const face = byId("narrator-face");
    if (face) {
      face.setAttribute("aria-hidden", "true");
    }
  }

  function showBreaking(text) {
    const banner = byId("breaking-banner");
    const label = byId("breaking-text");
    if (!banner || !label) {
      return;
    }
    label.textContent = text;
    banner.hidden = false;
    if (app.breakTimer !== null) {
      globalThis.clearTimeout(app.breakTimer);
    }
    app.breakTimer = globalThis.setTimeout(function () {
      app.breakTimer = null;
      const target = byId("breaking-banner");
      if (target) {
        target.hidden = true;
      }
    }, 6500);
  }

  function cycleSponsor() {
    const banner = byId("sponsor-banner");
    if (!banner) {
      return;
    }
    app.sponsorIndex = (app.sponsorIndex + 1) % SPONSORS.length;
    const sponsor = SPONSORS[app.sponsorIndex];
    clear(banner);
    banner.appendChild(globalThis.document.createTextNode(sponsor.name));
    banner.appendChild(make("small", "", sponsor.note));
  }

  function maybeFakePopup() {
    const popup = byId("fake-popup");
    const text = byId("popup-text");
    if (!popup || !text || !app.state) {
      return;
    }
    const density = C.TEXT.TRASH_DENSITY[effectiveTrash()] || 0.5;
    if (Math.random() > 0.22 * density) {
      return;
    }
    const popupPool = M4R.TEXT && M4R.TEXT.POPUP_TEMPLATES ? M4R.TEXT.POPUP_TEMPLATES : [];
    const popupText = renderRandomTemplate(popupPool, app.state);
    text.textContent = popupText || "Un cittadino di " + socialVars(app.state).municipio + " ha appena scoperto " + socialVars(app.state).stat + ". Vuole saperne di più.";
    popup.hidden = false;
    if (app.popupTimer !== null) {
      globalThis.clearTimeout(app.popupTimer);
    }
    app.popupTimer = globalThis.setTimeout(function () {
      app.popupTimer = null;
      const target = byId("fake-popup");
      if (target) {
        target.hidden = true;
      }
    }, 7000);
  }

  /* ---------- HUD ---------- */

  function renderHud() {
    const state = app.state;
    const ind = app.indicators;
    byId("hud-turn").textContent = state.mode === C.MODES.SANDBOX ? (state.turn + 1) + " / ∞" : Math.min(state.turn + 1, C.GAME.TURNS) + " / " + C.GAME.TURNS;
    byId("hud-date").textContent = "Q" + state.quarter + " " + state.year;
    for (const key of C.RESOURCE_KEYS) {
      const node = byId("res-" + key.toLowerCase());
      if (node) {
        node.textContent = formatResource(key, state.resources[key]);
      }
    }
    byId("hud-e-value").textContent = numberText(ind.E);
    byId("hud-s-value").textContent = numberText(ind.S);
    byId("hud-g-value").textContent = numberText(ind.G);
    byId("hud-circ-value").textContent = numberText(ind.circularity);
    const e = byId("hud-e");
    const s = byId("hud-s");
    const g = byId("hud-g");
    if (e) {
      e.setAttribute("aria-label", "Ambiente (E) " + numberText(ind.E) + ". Indice di gioco semplificato");
    }
    if (s) {
      s.setAttribute("aria-label", "Società (S) " + numberText(ind.S) + ". Indice di gioco semplificato");
    }
    if (g) {
      g.setAttribute("aria-label", "Governo (G) " + numberText(ind.G) + ". Indice di gioco semplificato");
    }
    const endButton = byId("btn-end-turn");
    if (endButton) {
      endButton.disabled = Boolean(state.ending);
    }
  }

  /* ---------- R-wheel ---------- */

  function wheelPoint(index, radius) {
    const angle = (Math.PI * 2 * index) / WHEEL_SPOKES.length - Math.PI / 2;
    return { x: WHEEL.center + Math.cos(angle) * radius, y: WHEEL.center + Math.sin(angle) * radius };
  }

  function buildWheel() {
    const svg = byId("r-wheel");
    if (!svg) {
      return;
    }
    while (svg.firstChild) {
      svg.removeChild(svg.firstChild);
    }
    const svgEl = function (name, attrs, text) {
      const node = globalThis.document.createElementNS(SVG_NS, name);
      for (const key of Object.keys(attrs)) {
        node.setAttribute(key, attrs[key]);
      }
      if (text !== undefined) {
        node.textContent = text;
      }
      svg.appendChild(node);
      return node;
    };
    for (const fraction of [0.25, 0.5, 0.75, 1]) {
      svgEl("circle", {
        class: "wheel-ring",
        cx: WHEEL.center,
        cy: WHEEL.center,
        r: WHEEL.radius * fraction,
        fill: "none"
      });
    }
    for (let i = 0; i < WHEEL_SPOKES.length; i++) {
      const tip = wheelPoint(i, WHEEL.radius);
      svgEl("line", {
        class: "wheel-axis",
        x1: WHEEL.center,
        y1: WHEEL.center,
        x2: tip.x,
        y2: tip.y
      });
    }
    svgEl("polygon", { class: "wheel-area", id: "wheel-area", points: "" });
    app.wheelLayout = [];
    for (let i = 0; i < WHEEL_SPOKES.length; i++) {
      const spoke = WHEEL_SPOKES[i];
      const anchorPoint = wheelPoint(i, WHEEL.labelRadius);
      let labelX = anchorPoint.x;
      let labelY = anchorPoint.y + 4;
      let valueY = labelY + 14;
      let anchor = "middle";
      if (i === 0) {
        labelY = WHEEL.topY;
        valueY = WHEEL.topY + 14;
      } else if (i === 3) {
        labelY = WHEEL.bottomY;
        valueY = WHEEL.bottomY - 14;
      } else if (Math.cos((Math.PI * 2 * i) / WHEEL_SPOKES.length - Math.PI / 2) > 0) {
        anchor = "start";
        labelX = anchorPoint.x + 2;
      } else {
        anchor = "end";
        labelX = anchorPoint.x - 2;
      }
      svgEl("text", { class: "wheel-label", x: labelX, y: labelY, "text-anchor": anchor }, spoke.label);
      const valueText = svgEl("text", { class: "wheel-value", x: labelX, y: valueY, "text-anchor": anchor }, "0");
      app.wheelLayout.push({ valueNode: valueText });
    }
    for (let i = 0; i < WHEEL_SPOKES.length; i++) {
      const dot = svgEl("circle", { class: "wheel-dot", r: 5, cx: WHEEL.center, cy: WHEEL.center });
      app.wheelLayout[i].dot = dot;
    }
  }

  function renderWheel() {
    const ind = app.indicators;
    const area = byId("wheel-area");
    if (!area || app.wheelLayout.length !== WHEEL_SPOKES.length) {
      return;
    }
    const points = [];
    const summary = [];
    for (let i = 0; i < WHEEL_SPOKES.length; i++) {
      const spoke = WHEEL_SPOKES[i];
      const value = Math.min(C.STAT_MAX, Math.max(0, ind.wheel[spoke.key]));
      const point = wheelPoint(i, (WHEEL.radius * value) / C.STAT_MAX);
      points.push(point.x.toFixed(1) + "," + point.y.toFixed(1));
      const entry = app.wheelLayout[i];
      entry.valueNode.textContent = numberText(value);
      entry.dot.setAttribute("cx", point.x.toFixed(1));
      entry.dot.setAttribute("cy", point.y.toFixed(1));
      summary.push(spoke.label + " " + numberText(value));
    }
    area.setAttribute("points", points.join(" "));
    const svg = byId("r-wheel");
    if (svg) {
      svg.setAttribute("aria-label", "Ruota delle R: " + summary.join(", "));
    }
  }

  /* ---------- Selected municipality panel ---------- */

  function renderMunicipio() {
    const detail = byId("municipio-detail");
    const empty = byId("municipio-empty");
    const municipio = findStateMunicipio(app.selectedId);
    const data = findDataMunicipio(app.selectedId);
    if (!municipio || !data) {
      detail.hidden = true;
      empty.hidden = false;
      return;
    }
    detail.hidden = false;
    empty.hidden = true;
    byId("municipio-name").textContent = data.name + " · " + data.character;
    byId("municipio-meta").textContent =
      "Popolazione " + Math.round(data.population / 1000) + "k (dato indicativo) · " + data.neighborhoods.join(", ");

    const problemsBox = byId("municipio-problems");
    if (problemsBox) {
      clear(problemsBox);
      const problems = Array.isArray(data.problems) ? data.problems : [];
      if (problems.length > 0) {
        problemsBox.appendChild(make("h4", "stat-group-title", "Problemi di questo municipio"));
        const problemsList = make("ul", "municipio-problem-list");
        for (const text of problems) {
          problemsList.appendChild(make("li", "municipio-problem", text));
        }
        problemsBox.appendChild(problemsList);
      }
    }

    const groups = byId("stat-groups");
    clear(groups);
    for (const groupKey of Object.keys(C.STAT_GROUPS)) {
      const section = make("section", "stat-group");
      section.appendChild(make("h4", "stat-group-title", GROUP_LABELS[groupKey] || groupKey));
      for (const statKey of C.STAT_GROUPS[groupKey]) {
        const value = municipio.stats[statKey];
        const row = make("div", "stat-row");
        row.appendChild(make("span", "stat-row-label", C.STAT_LABELS[statKey] || statKey));
        const bar = make("span", "stat-bar");
        const fill = make("span", "stat-bar-fill");
        fill.style.width = Math.min(C.STAT_MAX, Math.max(0, value)) + "%";
        if (statKey === "traffic") {
          fill.classList.add("is-inverted");
        }
        bar.appendChild(fill);
        row.appendChild(bar);
        const shown = make("span", "stat-row-value", String(Math.round(value)));
        if (C.RULE_3_30_300_KEYS.indexOf(statKey) !== -1 && value >= C.RULE_3_30_300_PASS) {
          shown.classList.add("is-pass");
        }
        row.appendChild(shown);
        section.appendChild(row);
      }
      groups.appendChild(section);
    }

    const rule = byId("rule-330");
    clear(rule);
    rule.appendChild(make("h4", "stat-group-title", "Regola 3-30-300"));
    const ruleLabels = { trees3: "3 alberi in vista", canopy30: "Copertura arborea (30%)", park300: "Parco entro 300 m" };
    for (const statKey of C.RULE_3_30_300_KEYS) {
      const value = municipio.stats[statKey];
      const passed = value >= C.RULE_3_30_300_PASS;
      const item = make("div", "rule-item " + (passed ? "is-pass" : "is-fail"));
      const head = make("div", "rule-head");
      head.appendChild(make("span", "rule-name", ruleLabels[statKey] || statKey));
      head.appendChild(make("span", "rule-status", passed ? "soglia raggiunta" : "sotto soglia"));
      item.appendChild(head);
      const meter = make("div", "rule-meter");
      const fill = make("span", "rule-fill");
      fill.style.width = Math.min(C.STAT_MAX, Math.max(0, value)) + "%";
      meter.appendChild(fill);
      const threshold = make("span", "rule-threshold");
      threshold.style.left = C.RULE_3_30_300_PASS + "%";
      meter.appendChild(threshold);
      item.appendChild(meter);
      item.appendChild(make("span", "rule-value", String(Math.round(value)) + " / soglia " + C.RULE_3_30_300_PASS));
      rule.appendChild(item);
    }
    const ruleNote = make("p", "panel-note", "Definizione della regola 3-30-300: ");
    const ruleSource = make("button", "chip chip-source", "Fonte S01");
    ruleSource.type = "button";
    ruleSource.setAttribute("data-source", "S01");
    ruleNote.appendChild(ruleSource);
    rule.appendChild(ruleNote);

    const meta = findDataMunicipio(app.selectedId);
    const archetype = meta && meta.archetype;
    const quote = byId("archetype-quote");
    clear(quote);
    if (archetype && archetype.lines && archetype.lines.length > 0) {
      const index = (app.state.turn + meta.number + app.state.history.length) % archetype.lines.length;
      quote.appendChild(make("p", "quote-text", "\u201C" + archetype.lines[index] + "\u201D"));
      quote.appendChild(make("footer", "quote-author", archetype.name + " · personaggio di fantasia, dato indicativo"));
      quote.hidden = false;
    } else {
      quote.hidden = true;
    }
  }

  /* ---------- Actions ---------- */

  function startAction(actionId) {
    try {
      M4R.ENGINE.applyAction(app.state, actionId, app.selectedId);
      M4R.SAVE.autosave(app.state);
      hideGuideHint();
      refresh();
      refreshTreeIfOpen();
    } catch (error) {
      const target = byId("actions-target");
      if (target) {
        target.textContent = error.message;
      }
    }
  }

  function renderActions() {
    const list = byId("action-list");
    const targetText = byId("actions-target");
    if (!list || !targetText) {
      return;
    }
    clear(list);
    if (app.selectedId) {
      targetText.textContent = "Municipio scelto: " + municipioLabel(app.selectedId) + ". Qui trovi solo le azioni previste per questo municipio.";
    } else {
      targetText.textContent = "Seleziona un municipio sulla mappa. Ogni municipio ha problemi e azioni proprie.";
    }
    const pendingButton = byId("btn-pending-event");
    if (pendingButton) {
      pendingButton.hidden = pendingInteractiveIndex() === -1;
    }
    const allActions = M4R.DATA.ACTIONS || [];
    const available = allActions.filter(function (action) {
      return M4R.ENGINE.checkAction(app.state, action.id, app.selectedId) === "ok";
    });
    const shown = available.slice(0, 6);
    if (shown.length === 0) {
      list.appendChild(make("p", "panel-empty", "Nessuna azione disponibile ora. I fondi arrivano a fine turno; oppure apri l'albero e cambia municipio."));
    } else {
      list.appendChild(make("p", "panel-note", "Azioni pronte per questo municipio: " + available.length + ". Cerca le altre nell'albero."));
    }
    for (const action of shown) {
      const isCity = action.effects.target === "city";
      const card = make("article", "action-card");

      const head = make("div", "action-head");
      head.appendChild(make("h3", "action-name", action.name));
      head.appendChild(make("span", "chip chip-branch", BRANCH_LABELS[action.branch] || action.branch));
      card.appendChild(head);

      card.appendChild(make("p", "action-desc", action.desc));

      const cost = M4R.ENGINE.effectiveActionCost(app.state, action, app.selectedId);
      const metaParts = [];
      metaParts.push("Costo " + numberText(cost) + " M€");
      metaParts.push("Durata " + action.duration + (action.duration === 1 ? " turno" : " turni"));
      metaParts.push("Manutenzione " + numberText(action.upkeep) + " M€/turno");
      if (action.rpCost > 0) {
        metaParts.push("RP " + action.rpCost);
      }
      if (action.electric) {
        metaParts.push("elettrico");
      }
      card.appendChild(make("p", "action-meta", metaParts.join(" · ")));
      if (action.inspiredBy) {
        card.appendChild(make("p", "action-inspired", "Ispirata a: " + action.inspiredBy));
      }

      const code = M4R.ENGINE.checkAction(app.state, action.id, app.selectedId);
      const footer = make("div", "action-footer");
      const sourceButton = make("button", "chip chip-source", "Fonte");
      sourceButton.type = "button";
      sourceButton.setAttribute("data-source", action.sources && action.sources.length > 0 ? action.sources[0] : "S00");
      sourceButton.setAttribute("aria-label", "Fonte di " + action.name);
      footer.appendChild(sourceButton);
      const badgeText = STATUS_BADGES[action.sourceStatus];
      if (badgeText) {
        footer.appendChild(make("span", "chip " + (action.sourceStatus === "to-verify" ? "chip-verify" : "chip-hypothesis"), badgeText));
      }
      const startButton = make("button", "btn btn-small", "Avvia nel municipio");
      startButton.type = "button";
      startButton.disabled = code !== "ok";
      if (code !== "ok") {
        footer.appendChild(make("span", "action-reason", REASON_LABELS[code] || code));
      }
      startButton.addEventListener("click", function () {
        startAction(action.id);
      });
      footer.appendChild(startButton);
      card.appendChild(footer);
      list.appendChild(card);
    }
  }

  /* ---------- Projects ---------- */

  function renderProjects() {
    const list = byId("project-list");
    const empty = byId("projects-empty");
    if (!list || !empty) {
      return;
    }
    clear(list);
    const projects = app.state.projects;
    empty.hidden = projects.length > 0;
    for (const project of projects) {
      const item = make("li", "project-item");
      item.appendChild(make("span", "project-name", actionName(project.actionId)));
      item.appendChild(make(
        "span",
        "project-meta",
        municipioLabel(project.municipioId) + " · ancora " + project.turnsLeft + " su " + project.duration + " turni · manutenzione " + numberText(project.upkeep) + " M€"
      ));
      list.appendChild(item);
    }
  }

  /* ---------- Log ---------- */

  function describeLog(entry) {
    const state = app.state;
    if (entry.kind === "start") {
      return "Q" + C.GAME.START_QUARTER + " " + C.GAME.START_YEAR + ": inizia il mandato (" + entry.id + ").";
    }
    if (entry.kind === "action") {
      return "Azione avviata: " + actionName(entry.id) + " su " + municipioLabel(entry.target) + ".";
    }
    if (entry.kind === "completion") {
      return "Cantiere concluso: " + actionName(entry.id) + " (" + municipioLabel(entry.target) + ").";
    }
    if (entry.kind === "eventDrawn") {
      const drawn = M4R.ENGINE.eventById(entry.id);
      return "Evento: " + (drawn ? drawn.title : entry.id) + " (" + municipioLabel(entry.target) + ").";
    }
    if (entry.kind === "event") {
      const ev = M4R.ENGINE.eventById(entry.id);
      const choice = ev && Array.isArray(ev.choices) ? ev.choices[entry.choiceIndex] : null;
      let text = "Evento: " + (ev ? ev.title : entry.id) + " (" + municipioLabel(entry.target) + ").";
      if (choice) {
        text += " Scelta: " + choice.text + ". " + (choice.outcome || "");
      }
      return text;
    }
    if (entry.kind === "pendingEvent") {
      const pending = M4R.ENGINE.eventById(entry.id);
      return "Evento collegato: " + (pending ? pending.title : entry.id) + " (" + municipioLabel(entry.target) + ").";
    }
    if (entry.kind === "minigame") {
      const reward = entry.reward || {};
      const parts = Object.keys(reward).map(function (key) {
        return (C.RESOURCE_LABELS[key] || key) + " +" + reward[key];
      });
      return "Pausa caffè: " + (parts.length > 0 ? parts.join(", ") : "nessun premio") + ".";
    }
    if (entry.kind === "factionReaction") {
      const faction = M4R.ENGINE.findFaction(entry.factionId);
      return (entry.text || "Reazione di " + (faction ? faction.name : entry.factionId)) + " (" + (entry.delta > 0 ? "+" : "") + numberText(entry.delta) + ")";
    }
    if (entry.kind === "missionDone" || entry.kind === "missionFailed") {
      const mission = findDataById(M4R.DATA.MISSIONS, entry.id);
      return (entry.kind === "missionDone" ? "Missione completata: " : "Missione fallita: ") + (mission ? mission.name : entry.id) + ".";
    }
    if (entry.kind === "advisorHired" || entry.kind === "advisorDismissed") {
      const advisor = M4R.ENGINE.findAdvisor(entry.id);
      return (entry.kind === "advisorHired" ? "Consigliere assunto: " : "Consigliere congedato: ") + (advisor ? advisor.name : entry.id) + ".";
    }
    if (entry.kind === "turn") {
      const snapshot = state.history.length > 0 ? state.history[state.history.length - 1] : null;
      let text = "Fine turno " + entry.turn;
      if (snapshot && snapshot.turn === entry.turn) {
        text += ": E " + numberText(snapshot.E) + " · S " + numberText(snapshot.S) + " · G " + numberText(snapshot.G) + " · Circolarità " + numberText(snapshot.circularity);
      }
      if (entry.ending) {
        text += " · " + (ENDING_TITLES[entry.ending] || entry.ending);
      }
      return text + ".";
    }
    return "";
  }

  function renderLog() {
    const list = byId("log-list");
    if (!list) {
      return;
    }
    clear(list);
    const entries = app.state.log;
    const start = Math.max(0, entries.length - 30);
    for (let i = entries.length - 1; i >= start; i--) {
      const text = describeLog(entries[i]);
      if (text) {
        list.appendChild(make("li", "log-item", text));
      }
    }
  }

  /* ---------- Sources dialog ---------- */

  function openSource(id) {
    const source = M4R.SOURCES[id];
    const body = byId("source-body");
    if (!body) {
      return;
    }
    clear(body);
    if (!source) {
      body.appendChild(make("p", "dialog-text", "Fonte non trovata: " + id));
    } else {
      const list = make("dl", "source-list");
      const rows = [
        ["Citazione", source.citation],
        ["Link", source.url || "nessun link"],
        ["Cosa sostiene", source.supports || "—"],
        ["Attenzione", source.caution || "nessuna avvertenza"],
        ["Stato", source.status]
      ];
      for (const row of rows) {
        list.appendChild(make("dt", "source-term", row[0]));
        const dd = make("dd", "source-def");
        if (row[0] === "Link" && source.url) {
          const link = make("a", "source-link", source.url);
          link.href = source.url;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          dd.appendChild(link);
        } else {
          dd.textContent = row[1];
        }
        list.appendChild(dd);
      }
      body.appendChild(list);
    }
    showDialog("dialog-source");
  }

  /* ---------- End turn and end screen ---------- */

  function includeSensitiveEvents() {
    return app.settings.sensitiveEvents;
  }

  function endTurn() {
    if (!app.state || app.state.ending) {
      return;
    }
    const beforeLog = app.state.log.length;
    const beforeSources = app.state.sourcesSeen.length;
    M4R.ENGINE.endTurn(app.state, {
      autosave: function (state) {
        M4R.SAVE.autosave(state);
      },
      options: { includeSensitive: includeSensitiveEvents() }
    });
    app.eventDismissedKey = null;
    app.narratorLastLogLen = beforeLog;
    app.indicators = M4R.ENGINE.computeIndicators(app.state);
    const ended = Boolean(app.state.ending);
    const won = ended && M4R.ENGINE.isWin(app.indicators);
    updateFeedForTurn(app.state);
    if (ended) {
      setNarrator(app.state.ending === C.ENDINGS.COLLAPSE ? "lose" : (won ? "win" : "turnStart"));
      playSfx(app.state.ending === C.ENDINGS.COLLAPSE ? "failure" : "success");
      playFx(app.state.ending === C.ENDINGS.COLLAPSE ? "shake" : "zoom");
      showBreaking(ENDING_TITLES[app.state.ending] || "");
      announce("Fine partita: " + (ENDING_TITLES[app.state.ending] || app.state.ending));
    } else {
      updateNarratorAfterTurn(beforeLog, beforeSources);
      playSfx("success");
      showBreaking(app.headline);
      announce("Turno concluso. " + app.headline);
    }
    refresh();
    refreshTreeIfOpen();
    if (ended) {
      openEndDialog();
    } else {
      hideGuideHint();
      maybeShowEventDialog();
      maybeFakePopup();
    }
    syncLiveLoop();
  }

  function openEndDialog() {
    const state = app.state;
    const ind = app.indicators || M4R.ENGINE.computeIndicators(state);
    const ending = state.ending;
    byId("end-kicker").textContent = ending === "collapse" ? "Sfiduciato" : "Fine del mandato";
    byId("end-title").textContent = ENDING_TITLES[ending] || ending;
    byId("end-text").textContent = ENDING_TEXTS[ending] || "";
    byId("end-ending").textContent = "Archetipo: " + (ENDING_ARCHETYPES[ending] || ending) + ". " + (ENDING_TEXTS[ending] || "");
    byId("end-grade").textContent = M4R.ENGINE.gradeFor(state, ind);
    const stats = byId("end-stats");
    clear(stats);
    const diff = C.DIFFICULTIES[state.difficulty];
    const rows = [
      ["Ruolo", diff ? diff.label : state.difficulty],
      ["Ambiente (E)", numberText(ind.E)],
      ["Società (S)", numberText(ind.S)],
      ["Governo (G)", numberText(ind.G)],
      ["Circolarità", numberText(ind.circularity)],
      ["Budget", formatResource("budget", state.resources.budget)],
      ["Consenso", Math.round(state.resources.consensus) + " / 100"],
      ["Seme", String(state.seed)]
    ];
    for (const row of rows) {
      stats.appendChild(make("dt", "end-term", row[0]));
      stats.appendChild(make("dd", "end-def", row[1]));
    }
    drawEndChart(byId("end-chart"), state, ind);
    renderEndWheel(byId("end-wheel"), ind.wheel);
    renderBibliography(byId("end-biblio"), state);
    const status = byId("copy-status");
    if (status) {
      status.textContent = "";
    }
    showDialog("dialog-end");
  }

  /* ---------- PHASE 4: modes, achievements, encyclopedia, cases, report, minigames, tutorial, presentation, debug ---------- */

  const MODE_LABELS = {
    standard: "Campagna",
    sandbox: "Sandbox",
    daily: "Sfida del giorno",
    tutorial: "Tutorial",
    presentation: "Presentazione"
  };
  const MODE_NOTES = {
    standard: "Sedici trimestri, finali multipli, voto da A a F.",
    sandbox: "Nessuna fine per turni: la partita finisce solo con sfiducia. Scegli il budget di partenza.",
    daily: "Stessa data di Roma, stesso seme e stesse condizioni per tutti. Condividi il seme con gli amici.",
    tutorial: "Sei passi per imparare l'interfaccia. Puoi saltarlo in qualsiasi momento.",
    presentation: "Seme fisso, sei tappe con le frecce della tastiera."
  };
  const ENDING_ARCHETYPES = {
    collapse: "Sfiduciato",
    "milano-in-natura": "Finale utopico",
    "milano-arcipelago": "Finale utopico",
    "eco-fortezza": "Finale distopico",
    "citta-sorvegliata": "Finale distopico",
    "milano-spa": "Finale distopico",
    "milano-di-sempre": "Finale grigio"
  };
  const STATUS_LABELS = {
    cited: "Citato",
    "game-hypothesis": "Ipotesi di gioco",
    "to-verify": "Da verificare",
    "trend-no-sources": "Tendenza senza fonti"
  };
  const TUTORIAL_STEPS = [
    { title: "La mappa di Milano", text: "Ogni municipio ha due tratti e statistiche proprie. Clicca una zona per selezionarla, oppure usa Tab e Invio.", target: "#city-map" },
    { title: "Il pannello del municipio", text: "Qui leggi statistiche, regola 3-30-300 e tratti locali. Il cambio di municipio aggiorna anche le azioni disponibili.", target: "#panel" },
    { title: "Le azioni", text: "Ogni municipio ha problemi e azioni proprie. Scegli un municipio per vedere solo le sue azioni.", target: "#actions-title" },
    { title: "Fine turno", text: "Con Fine turno incassi, paghi la manutenzione, avanzi i cantieri e affronti un evento. Dopo 16 trimestri arriva il finale.", target: "#btn-end-turn" },
    { title: "Indici E, S, G", text: "E ambiente, S società, G governo. Per vincere servono tutti e tre almeno a 65 e circolarità almeno 60.", target: "#hud-esg" },
    { title: "Salva, report e pausa caffè", text: "Salva quando vuoi, esporta il report Markdown e gioca una pausa caffè una volta per anno di gioco.", target: "#btn-save" }
  ];
  const PRESENTATION_STOPS = [
    { title: "Milano 4R in trenta secondi", text: "Sei tappe guidate nella mappa. Frecce sinistra e destra per muoverti, Esc per uscire.", municipio: "M6", layer: "sostenibilita" },
    { title: "Nove municipi, nove storie", text: "Ogni municipio ha tratti e statistiche diverse. Il livello verde 3-30-300 mostra alberi, chiome e parchi.", municipio: "M1", layer: "verde-3-30-300" },
    { title: "La ruota delle R", text: "Il livello R dominante mostra quale strategia circolare guida ogni municipio.", municipio: "M3", layer: "r-dominante" },
    { title: "Prossimità e 15 minuti", text: "Servizi, trasporto, ciclabili e parchi vicini: il livello prossimità misura i quartieri a 15 minuti.", municipio: "M9", layer: "prossimita" },
    { title: "Consenso e poteri forti", text: "Il consenso è una risorsa: il livello consenso mostra dove la fiducia regge e dove scricchiola.", municipio: "M5", layer: "consenso" },
    { title: "Salute e aria", text: "Meno traffico, più verde e ciclabilità: il livello salute riassume il benessere urbano. Fine della presentazione.", municipio: "M8", layer: "salute" }
  ];
  const LAYER_LABELS = {
    sostenibilita: "Sostenibilità", traffico: "Traffico", smog: "Smog", "area-bc": "Area B/C", metro: "Metro",
    ciclabili: "Ciclabili", "r-dominante": "R dominante", consenso: "Consenso", "verde-3-30-300": "Verde 3-30-300",
    prossimita: "Prossimità 15 min", acque: "Acque", salute: "Salute"
  };

  function selectedMode() {
    const select = byId("mode-select");
    const value = select ? select.value : C.MODES.CAMPAIGN;
    return MODE_LABELS[value] ? value : C.MODES.CAMPAIGN;
  }

  function sandboxBudgetValue() {
    const input = byId("sandbox-budget");
    return input ? Number(input.value) || C.MODES.SANDBOX_BUDGET_DEFAULT : C.MODES.SANDBOX_BUDGET_DEFAULT;
  }

  /* Local date in Europe/Rome, then hash32 of the date string: same seed for all players on the same day. */
  function dailyDateString() {
    try {
      return new Intl.DateTimeFormat("en-CA", { timeZone: C.MODES.DAILY_TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    } catch (error) {
      return new Date().toISOString().slice(0, 10);
    }
  }

  function dailySeedText() {
    return "daily-" + dailyDateString();
  }

  function syncModeControls() {
    const mode = selectedMode();
    const row = byId("sandbox-row");
    if (row) {
      row.hidden = mode !== C.MODES.SANDBOX;
    }
    const note = byId("mode-note");
    if (note) {
      note.textContent = (MODE_NOTES[mode] || "") + (mode === C.MODES.DAILY ? " Seme di oggi: " + dailySeedText() + "." : "");
    }
  }

  /* Achievement unlock conditions and encyclopedia unlocks, evaluated after each refresh. */
  function unlockDescription(unlock) {
    if (!unlock) {
      return "Sempre disponibile";
    }
    if (unlock.type === "flag") {
      const action = M4R.ENGINE.findAction(String(unlock.id).replace(/^built_/, ""));
      return "Completa: " + (action ? action.name : unlock.id);
    }
    if (unlock.type === "turn") {
      return "Raggiungi il turno " + (unlock.value + 1);
    }
    if (unlock.type === "mission") {
      const mission = (M4R.DATA.MISSIONS || []).filter(function (item) { return item.id === unlock.id; })[0];
      return "Completa la missione: " + (mission ? mission.title : unlock.id);
    }
    if (unlock.type === "stat") {
      const label = C.RESOURCE_LABELS[unlock.stat] || C.STAT_LABELS[unlock.stat] || unlock.stat;
      return "Porta " + label + " " + unlock.op + " " + unlock.value;
    }
    return "Condizione sconosciuta";
  }

  function updateProgress() {
    const state = app.state;
    if (!state || !state.unlocks) {
      return;
    }
    const ind = app.indicators || M4R.ENGINE.computeIndicators(state);
    const earned = M4R.ENGINE.evaluateAchievements(state, ind);
    let changed = false;
    for (const id of earned) {
      if (state.unlocks.achievements.indexOf(id) === -1) {
        state.unlocks.achievements.push(id);
        app.achQueue.push(id);
        changed = true;
      }
    }
    for (const entry of M4R.DATA.ENCYCLOPEDIA || []) {
      if (state.unlocks.encyclopedia.indexOf(entry.id) === -1 && M4R.ENGINE.checkUnlock(entry.unlock, state, ind)) {
        state.unlocks.encyclopedia.push(entry.id);
        changed = true;
      }
    }
    if (changed) {
      M4R.SAVE.autosave(state);
    }
    if (app.achQueue.length > 0) {
      showNextAchievement();
    }
  }

  function showNextAchievement() {
    if (app.achShowing || app.achQueue.length === 0) {
      return;
    }
    const popup = byId("achievement-popup");
    if (!popup) {
      app.achQueue = [];
      return;
    }
    const id = app.achQueue.shift();
    const achievement = (M4R.DATA.ACHIEVEMENTS || []).filter(function (item) { return item.id === id; })[0];
    if (!achievement) {
      return;
    }
    byId("achievement-name").textContent = achievement.name;
    byId("achievement-desc").textContent = achievement.desc;
    popup.hidden = false;
    app.achShowing = true;
    playSfx("success");
    globalThis.setTimeout(function () {
      popup.hidden = true;
      app.achShowing = false;
      showNextAchievement();
    }, C.ACHIEVEMENTS.POPUP_MS);
  }

  /* ---------- Tutorial: six steps, spotlight cutout, focus trap, skippable ---------- */

  function tutorialFocusables() {
    const card = byId("tutorial-card");
    return card ? focusableNodes(card) : [];
  }

  function renderTutorial() {
    const overlay = byId("tutorial-overlay");
    const step = TUTORIAL_STEPS[app.tutorialStep];
    if (!overlay || !step) {
      closeTutorial();
      return;
    }
    overlay.hidden = false;
    byId("tutorial-step").textContent = "Passo " + (app.tutorialStep + 1) + " di " + TUTORIAL_STEPS.length;
    byId("tutorial-title").textContent = step.title;
    byId("tutorial-text").textContent = step.text;
    byId("btn-tutorial-next").textContent = app.tutorialStep + 1 >= TUTORIAL_STEPS.length ? "Fine" : "Avanti";
    const spot = byId("tutorial-spot");
    const target = globalThis.document.querySelector(step.target);
    if (target && typeof target.scrollIntoView === "function") {
      target.scrollIntoView({ block: "center", inline: "nearest" });
    }
    if (spot && target && target.getBoundingClientRect) {
      const rect = target.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        spot.style.left = Math.max(0, rect.left - 6) + "px";
        spot.style.top = Math.max(0, rect.top - 6) + "px";
        spot.style.width = rect.width + 12 + "px";
        spot.style.height = rect.height + 12 + "px";
        spot.style.boxShadow = "0 0 0 9999px rgba(22, 19, 15, 0.72)";
      }
    }
    const card = byId("tutorial-card");
    if (card) {
      card.focus();
    }
  }

  function tutorialStorageKey() {
    return C.SAVE.KEY_PREFIX + "tutorial-done";
  }

  /* UI preference storage (same origin, m4r: prefix); saves stay in M4R.SAVE. */
  function tutorialStore() {
    try {
      return globalThis["localStorage"] || null;
    } catch (error) {
      return null;
    }
  }

  /* True after the tutorial was completed or skipped, so it never re-opens on its own. */
  function tutorialSeen() {
    if (app.tutorialSeenMemory) {
      return true;
    }
    const store = tutorialStore();
    try {
      return store !== null && store["getItem"](tutorialStorageKey()) === "1";
    } catch (error) {
      return false;
    }
  }

  function markTutorialSeen() {
    app.tutorialSeenMemory = true;
    const store = tutorialStore();
    try {
      if (store !== null) {
        store["setItem"](tutorialStorageKey(), "1");
      }
    } catch (error) {
      announce("Tutorial segnato come visto per questa sessione.");
    }
  }

  function openTutorial() {
    app.tutorialStep = 0;
    renderTutorial();
    announce("Tutorial avviato: passo 1 di 6.");
  }

  function closeTutorial() {
    const overlay = byId("tutorial-overlay");
    if (overlay && !overlay.hidden) {
      overlay.hidden = true;
      if (app.tutorialStep >= 0) {
        playSfx("click");
        announce("Tutorial chiuso.");
      }
    }
    app.tutorialStep = -1;
  }

  function tutorialNext() {
    app.tutorialStep += 1;
    if (app.tutorialStep >= TUTORIAL_STEPS.length) {
      markTutorialSeen();
      closeTutorial();
    } else {
      renderTutorial();
    }
  }

  function skipTutorial() {
    markTutorialSeen();
    closeTutorial();
  }

  function onTutorialKeydown(event) {
    const overlay = byId("tutorial-overlay");
    if (!overlay || overlay.hidden) {
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      skipTutorial();
      return;
    }
    if (event.key === "Tab") {
      const nodes = tutorialFocusables();
      if (nodes.length === 0) {
        event.preventDefault();
        return;
      }
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && globalThis.document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && globalThis.document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  /* ---------- Presentation mode: fixed seed, six guided stops ---------- */

  function applyPresentationStop() {
    const stop = PRESENTATION_STOPS[app.presentationStop];
    if (!stop || !app.state) {
      return;
    }
    const bar = byId("presentation-bar");
    if (bar) {
      bar.hidden = false;
    }
    byId("presentation-step").textContent = "Tappa " + (app.presentationStop + 1) + " / " + PRESENTATION_STOPS.length;
    byId("presentation-title").textContent = stop.title;
    byId("presentation-text").textContent = stop.text;
    const layerSelect = byId("layer-select");
    if (layerSelect) {
      layerSelect.value = stop.layer;
      layerSelect.dispatchEvent(new Event("change", { bubbles: true }));
    }
    app.selectedId = stop.municipio;
    refresh();
    if (M4R.MAP && typeof M4R.MAP.setSelected === "function") {
      M4R.MAP.setSelected(stop.municipio);
    }
  }

  function startPresentation() {
    app.presentationActive = true;
    app.presentationStop = 0;
    applyPresentationStop();
  }

  function exitPresentation() {
    const bar = byId("presentation-bar");
    if (app.presentationActive && bar) {
      bar.hidden = true;
    }
    app.presentationActive = false;
  }

  function movePresentation(delta) {
    if (!app.presentationActive) {
      return;
    }
    const next = Math.min(PRESENTATION_STOPS.length - 1, Math.max(0, app.presentationStop + delta));
    if (next !== app.presentationStop) {
      app.presentationStop = next;
      applyPresentationStop();
    }
  }

  /* ---------- Encyclopedia, real cases, futures ---------- */

  function sourceChips(container, ids) {
    clear(container);
    if (!Array.isArray(ids) || ids.length === 0) {
      container.appendChild(make("span", "badge", STATUS_LABELS["to-verify"] || "Da verificare"));
      return;
    }
    for (const id of ids) {
      const chip = make("button", "source-chip", "[" + id + "]");
      chip.type = "button";
      chip.setAttribute("data-source", id);
      chip.setAttribute("aria-label", "Apri la fonte " + id);
      container.appendChild(chip);
    }
    const source = M4R.SOURCES[ids[0]];
    if (source && source.status) {
      container.appendChild(make("span", "badge", STATUS_LABELS[source.status] || source.status));
    }
  }

  function openEncyclopedia(chapter) {
    if (chapter) {
      app.encyclopediaChapter = chapter;
    }
    renderEncyclopedia();
    showDialog("dialog-encyclopedia");
  }

  function renderEncyclopedia() {
    const state = app.state;
    const ind = state ? (app.indicators || M4R.ENGINE.computeIndicators(state)) : null;
    const tabs = byId("chapter-tabs");
    const body = byId("encyclopedia-body");
    if (!tabs || !body) {
      return;
    }
    clear(tabs);
    const entries = M4R.DATA.ENCYCLOPEDIA || [];
    let unlockedTotal = 0;
    for (const entry of entries) {
      if (state && state.unlocks.encyclopedia.indexOf(entry.id) !== -1) {
        unlockedTotal += 1;
      }
    }
    byId("encyclopedia-count").textContent = unlockedTotal + " voci sbloccate su " + entries.length + ". Le voci si sbloccano giocando; le condizioni sono scritte su ogni scheda.";
    for (const chapter of M4R.DATA.CHAPTERS || []) {
      const tab = make("button", "chapter-tab", chapter.short);
      tab.type = "button";
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-selected", chapter.id === app.encyclopediaChapter ? "true" : "false");
      tab.addEventListener("click", function () {
        app.encyclopediaChapter = chapter.id;
        renderEncyclopedia();
      });
      tabs.appendChild(tab);
    }
    clear(body);
    for (const entry of entries) {
      if (entry.chapter !== app.encyclopediaChapter) {
        continue;
      }
      const unlocked = Boolean(state && state.unlocks.encyclopedia.indexOf(entry.id) !== -1);
      const card = make("article", "entry-card" + (unlocked ? "" : " entry-locked"));
      card.appendChild(make("h3", "", entry.title));
      card.appendChild(make("p", "", unlocked ? entry.text : "Bloccata. " + unlockDescription(entry.unlock) + "."));
      const meta = make("div", "entry-meta");
      if (unlocked) {
        meta.appendChild(make("span", "badge", STATUS_LABELS[entry.sourceStatus] || entry.sourceStatus));
        const chips = make("span", "source-chips");
        sourceChips(chips, entry.sources);
        meta.appendChild(chips);
      } else {
        meta.appendChild(make("span", "badge", "Bloccata"));
      }
      card.appendChild(meta);
      body.appendChild(card);
    }
  }

  function openCases() {
    renderCases();
    showDialog("dialog-cases");
  }

  function renderCases() {
    const state = app.state;
    const ind = state ? (app.indicators || M4R.ENGINE.computeIndicators(state)) : null;
    const casesBox = byId("cases-body");
    const futuresBox = byId("futures-body");
    const inspBox = byId("inspirations-body");
    if (!casesBox || !futuresBox || !inspBox) {
      return;
    }
    clear(casesBox);
    clear(futuresBox);
    clear(inspBox);
    const cases = M4R.DATA.CASES || [];
    let unlockedCount = 0;
    for (const item of cases) {
      const unlocked = Boolean(state && M4R.ENGINE.checkUnlock(item.unlock, state, ind));
      if (unlocked) {
        unlockedCount += 1;
      }
      const card = make("article", "case-card" + (unlocked ? "" : " entry-locked"));
      card.appendChild(make("h4", "", unlocked ? item.name : item.name));
      card.appendChild(make("p", "entry-meta", item.place));
      card.appendChild(make("p", "", unlocked ? item.text : "Bloccata. " + unlockDescription(item.unlock) + "."));
      const meta = make("div", "entry-meta");
      if (unlocked) {
        const chips = make("span", "source-chips");
        sourceChips(chips, item.sources);
        meta.appendChild(chips);
      } else {
        meta.appendChild(make("span", "badge", "Bloccata"));
      }
      card.appendChild(meta);
      casesBox.appendChild(card);
    }
    byId("cases-count").textContent = unlockedCount + " casi sbloccati su " + cases.length + ". Ogni caso si apre con un'azione collegata.";
    for (const item of M4R.DATA.FUTURES || []) {
      const card = make("article", "case-card");
      card.appendChild(make("h4", "", item.name));
      card.appendChild(make("p", "entry-meta", "Concetto o progetto, non risultato verificato"));
      card.appendChild(make("p", "", item.text));
      card.appendChild(make("p", "", "Domanda critica: " + item.question));
      const meta = make("div", "entry-meta");
      const chips = make("span", "source-chips");
      sourceChips(chips, item.sources);
      meta.appendChild(chips);
      card.appendChild(meta);
      futuresBox.appendChild(card);
    }
    for (const item of M4R.DATA.INSPIRATIONS || []) {
      inspBox.appendChild(make("li", "", item.title + " — " + item.author));
    }
  }

  /* ---------- Report ---------- */

  function openReport() {
    renderReport();
    showDialog("dialog-report");
  }

  function renderReport() {
    const body = byId("report-body");
    if (!body) {
      return;
    }
    if (!app.state) {
      body.textContent = "Nessuna partita in corso: avvia una partita per esportare il report.";
      return;
    }
    body.textContent = M4R.REPORT.toMarkdown(app.state, app.indicators);
    const status = byId("report-status");
    if (status) {
      status.textContent = "";
    }
  }

  function downloadBlob(filename, text, mime) {
    const blob = new Blob([text], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = globalThis.document.createElement("a");
    link.href = url;
    link.download = filename;
    globalThis.document.body.appendChild(link);
    link.click();
    link.remove();
    globalThis.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1500);
  }

  function downloadReport(kind) {
    if (!app.state) {
      return;
    }
    const status = byId("report-status");
    if (kind === "html") {
      downloadBlob("milano4r-report.html", M4R.REPORT.toHtml(app.state, app.indicators), "text/html;charset=utf-8");
    } else {
      downloadBlob("milano4r-report.md", M4R.REPORT.toMarkdown(app.state, app.indicators), "text/markdown;charset=utf-8");
    }
    if (status) {
      status.textContent = "File pronto: controlla le cartelle download.";
    }
    announce("Report scaricato.");
  }

  function printReport() {
    const status = byId("report-status");
    if (!app.state) {
      return;
    }
    const win = globalThis.open("", "_blank");
    if (!win) {
      if (status) {
        status.textContent = "Popup bloccato: usa Scarica HTML per stampa.";
      }
      return;
    }
    win.document.write(M4R.REPORT.toHtml(app.state, app.indicators));
    win.document.close();
    win.focus();
    win.print();
  }

  /* ---------- Minigames and Pausa caffè ---------- */

  function breakAllowed() {
    const state = app.state;
    return Boolean(state && !state.ending && state.flags.miniBreakYear !== state.year);
  }

  function openBreakDialog() {
    if (!app.state) {
      return;
    }
    const allowed = breakAllowed();
    const note = byId("break-note");
    if (note) {
      note.textContent = allowed
        ? "Puoi fare una pausa caffè in questo anno di gioco. Scegli un minigioco: il premio va alla città."
        : "Hai già fatto la pausa caffè in questo anno: torna l'anno prossimo.";
    }
    for (const id of ["btn-mini-recycling", "btn-mini-quiz", "btn-mini-transport"]) {
      const button = byId(id);
      if (button) {
        button.disabled = !allowed;
      }
    }
    showDialog("dialog-break");
  }

  function grantMiniReward(reward) {
    const state = app.state;
    if (!state || !reward) {
      return;
    }
    const text = [];
    for (const key of Object.keys(reward)) {
      const delta = Number(reward[key]) || 0;
      if (delta === 0 || C.RESOURCE_KEYS.indexOf(key) === -1) {
        continue;
      }
      const bounds = C.RESOURCE_BOUNDS[key] || {};
      let next = state.resources[key] + delta;
      if ("MIN" in bounds) {
        next = Math.max(bounds.MIN, next);
      }
      if ("MAX" in bounds) {
        next = Math.min(bounds.MAX, next);
      }
      state.resources[key] = key === "rp" ? Math.round(next) : next;
      text.push((C.RESOURCE_LABELS[key] || key) + " +" + delta);
    }
    state.log.push({ turn: state.turn, kind: "minigame", id: "pausa", reward: reward });
    M4R.SAVE.autosave(state);
    refresh();
    setNarrator("turnStart");
    announce("Pausa caffè: " + (text.length > 0 ? text.join(", ") : "nessun premio"));
    playSfx("donation");
  }

  function startMini(kind) {
    if (!breakAllowed()) {
      return;
    }
    const state = app.state;
    closeDialog("dialog-break");
    state.flags.miniBreakYear = state.year;
    M4R.SAVE.autosave(state);
    M4R.MINI.open(kind, {
      seed: M4R.RNG.hash32(String(state.seed) + "-" + state.year + "-" + kind),
      onFinish: function (reward) {
        grantMiniReward(reward);
      }
    });
  }

  /* ---------- End screen chart, wheel and bibliography ---------- */

  function drawEndChart(canvas, state, ind) {
    if (!canvas || !canvas.getContext) {
      return;
    }
    const info = M4R.MINI.fitCanvas(canvas);
    const ctx = info.ctx;
    const width = info.width;
    const height = info.height;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#f3ead3";
    ctx.fillRect(0, 0, width, height);
    const pad = { left: 34, right: 12, top: 14, bottom: 24 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;
    ctx.strokeStyle = "#16130f";
    ctx.lineWidth = 1;
    ctx.font = "10px 'Space Mono', monospace";
    ctx.fillStyle = "#16130f";
    for (const mark of [0, 25, 50, 75, 100]) {
      const y = pad.top + plotH * (1 - mark / 100);
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(width - pad.right, y);
      ctx.stroke();
      ctx.fillText(String(mark), 4, y + 3);
    }
    const points = (state.history || []).map(function (entry) {
      return { E: entry.E, S: entry.S, G: entry.G, circularity: entry.circularity };
    });
    points.push({ E: ind.E, S: ind.S, G: ind.G, circularity: ind.circularity });
    const series = [
      { key: "E", color: "#2f7d32" },
      { key: "S", color: "#1f5fbf" },
      { key: "G", color: "#b23a1a" },
      { key: "circularity", color: "#16130f" }
    ];
    const count = points.length;
    const xAt = function (index) {
      return pad.left + (count <= 1 ? 0 : (plotW * index) / (count - 1));
    };
    const yAt = function (value) {
      return pad.top + plotH * (1 - Math.max(0, Math.min(100, value)) / 100);
    };
    for (const item of series) {
      ctx.strokeStyle = item.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const x = xAt(i);
        const y = yAt(points[i][item.key]);
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
    }
    let legendX = pad.left;
    for (const item of series) {
      ctx.fillStyle = item.color;
      ctx.fillRect(legendX, height - 14, 10, 6);
      ctx.fillStyle = "#16130f";
      ctx.fillText(item.key === "circularity" ? "Circ." : item.key, legendX + 14, height - 8);
      legendX += 62;
    }
  }

  function renderEndWheel(container, wheel) {
    if (!container) {
      return;
    }
    clear(container);
    if (!wheel) {
      return;
    }
    const keys = Object.keys(wheel);
    let best = keys[0];
    let worst = keys[0];
    for (const key of keys) {
      if (wheel[key] > wheel[best]) {
        best = key;
      }
      if (wheel[key] < wheel[worst]) {
        worst = key;
      }
    }
    for (const spoke of WHEEL_SPOKES) {
      const key = spoke.key;
      const value = typeof wheel[key] === "number" ? wheel[key] : 0;
      let label = spoke.label + ": " + numberText(value);
      if (key === best && best !== worst) {
        label += " (migliore)";
      }
      if (key === worst && best !== worst) {
        label += " (peggiore)";
      }
      container.appendChild(make("span", "badge", label));
    }
  }

  function renderBibliography(container, state) {
    if (!container) {
      return;
    }
    clear(container);
    const seen = (state && state.sourcesSeen) || [];
    if (seen.length === 0) {
      container.appendChild(make("span", "dialog-note", "Nessuna fonte registrata in questa partita."));
      return;
    }
    for (const id of seen) {
      const source = M4R.SOURCES[id];
      const chip = make("button", "source-chip", "[" + id + "] " + (source ? source.citation : id));
      chip.type = "button";
      chip.setAttribute("data-source", id);
      container.appendChild(chip);
    }
  }

  function copyResult() {
    if (!app.state) {
      return;
    }
    const text = M4R.REPORT.scoreLine(app.state, app.indicators);
    const status = byId("copy-status");
    const done = function (ok) {
      if (status) {
        status.textContent = ok ? "Risultato copiato." : "Copia non riuscita: seleziona il testo a mano.";
      }
      announce(ok ? "Risultato copiato negli appunti." : "Copia non riuscita.");
    };
    const fallback = function () {
      const area = globalThis.document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      globalThis.document.body.appendChild(area);
      area.select();
      let ok = false;
      try {
        ok = globalThis.document.execCommand("copy");
      } catch (error) {
        ok = false;
      }
      area.remove();
      done(ok);
    };
    if (globalThis.navigator && globalThis.navigator.clipboard && typeof globalThis.navigator.clipboard.writeText === "function") {
      globalThis.navigator.clipboard.writeText(text).then(function () {
        done(true);
      }).catch(fallback);
    } else {
      fallback();
    }
  }

  /* ---------- Debug panel on the D key ---------- */

  function toggleDebug() {
    const panel = byId("debug-panel");
    if (!panel) {
      return;
    }
    panel.hidden = !panel.hidden;
    if (!panel.hidden) {
      renderDebug();
    }
  }

  function renderDebug() {
    const state = app.state;
    const grid = byId("debug-resources");
    if (!grid) {
      return;
    }
    if (!app.debugReady) {
      clear(grid);
      for (const key of ["budget", "consensus", "transparency", "energy", "materials", "rp", "euFunds"]) {
        const label = make("label", "", C.RESOURCE_LABELS[key] || key);
        const input = globalThis.document.createElement("input");
        input.type = "number";
        input.step = key === "rp" ? "1" : "5";
        input.id = "debug-res-" + key;
        input.setAttribute("data-resource", key);
        label.appendChild(input);
        grid.appendChild(label);
      }
      const select = byId("debug-event");
      if (select) {
        clear(select);
        const events = [].concat(M4R.DATA.EVENTS || [], M4R.DATA.EVENTS_TREND || []);
        for (const event of events) {
          const option = globalThis.document.createElement("option");
          option.value = event.id;
          option.textContent = event.id + " — " + (event.title || "");
          select.appendChild(option);
        }
      }
      app.debugReady = true;
    }
    if (state) {
      for (const input of grid.querySelectorAll("input")) {
        const key = input.getAttribute("data-resource");
        input.value = Math.round((state.resources[key] || 0) * 10) / 10;
      }
      const json = byId("debug-json");
      if (json) {
        json.value = JSON.stringify(state, null, 2);
      }
    }
  }

  function applyDebugResources() {
    const state = app.state;
    const grid = byId("debug-resources");
    if (!state || !grid) {
      return;
    }
    for (const input of grid.querySelectorAll("input")) {
      const key = input.getAttribute("data-resource");
      const value = Number(input.value);
      if (C.RESOURCE_KEYS.indexOf(key) === -1 || !isFinite(value)) {
        continue;
      }
      const bounds = C.RESOURCE_BOUNDS[key] || {};
      let next = value;
      if ("MIN" in bounds) {
        next = Math.max(bounds.MIN, next);
      }
      if ("MAX" in bounds) {
        next = Math.min(bounds.MAX, next);
      }
      state.resources[key] = key === "rp" ? Math.round(next) : next;
    }
    M4R.SAVE.autosave(state);
    refresh();
    renderDebug();
    announce("Risorse aggiornate dal pannello debug.");
  }

  function debugForceEvent() {
    const state = app.state;
    const select = byId("debug-event");
    if (!state || state.ending || !select || !select.value) {
      return;
    }
    const event = M4R.ENGINE.eventById(select.value);
    if (!event) {
      return;
    }
    state.pendingEvents.push({
      id: event.id,
      dueTurn: state.turn,
      municipioId: event.scope === "target" ? state.municipi[0].id : null,
      effects: null,
      sources: [],
      interactive: true,
      choiceIndex: null
    });
    app.eventDismissedKey = null;
    refresh();
    maybeShowEventDialog();
  }

  function onGlobalKeydown(event) {
    const target = event.target;
    const tag = target && target.tagName ? target.tagName.toLowerCase() : "";
    const typing = tag === "input" || tag === "textarea" || tag === "select" || (target && target.isContentEditable);
    if (app.presentationActive && !typing) {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        movePresentation(1);
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        movePresentation(-1);
        return;
      }
      if (event.key === "Escape") {
        exitPresentation();
        return;
      }
    }
    if (!typing && (event.key === "d" || event.key === "D") && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      toggleDebug();
    }
  }

  /* ---------- Wiring ---------- */

  /* ---------- Save dialog ---------- */

  function describeSlot(info) {
    const diff = C.DIFFICULTIES[info.difficulty];
    let text = "Turno " + Math.min(info.turn + 1, C.GAME.TURNS) + " · Q" + info.quarter + " " + info.year + " · " + (diff ? diff.label : info.difficulty);
    if (info.ending) {
      text += " · " + (ENDING_TITLES[info.ending] || info.ending);
    }
    return text;
  }

  function renderSlots() {
    const list = byId("slot-list");
    if (!list) {
      return;
    }
    clear(list);
    for (const info of M4R.SAVE.listSlots()) {
      const item = make("li", "slot-item");
      item.appendChild(make("span", "slot-label", info.label));
      let details = "Vuoto";
      if (info.exists) {
        details = info.corrupt ? "Salvataggio rovinato" : describeSlot(info);
      }
      item.appendChild(make("span", "slot-info", details));
      const buttons = make("div", "slot-buttons");
      if (info.slot !== C.SAVE.AUTO_KEY) {
        const saveButton = make("button", "btn btn-small", "Salva");
        saveButton.type = "button";
        saveButton.disabled = !app.state;
        saveButton.addEventListener("click", function () {
          try {
            M4R.SAVE.save(info.slot, app.state);
            renderSlots();
          } catch (error) {
            byId("save-error").textContent = error.message;
          }
        });
        buttons.appendChild(saveButton);
      }
      const loadButton = make("button", "btn btn-small", "Carica");
      loadButton.type = "button";
      loadButton.disabled = !info.exists;
      loadButton.addEventListener("click", function () {
        try {
          const loaded = M4R.SAVE.load(info.slot);
          if (loaded) {
            closeDialog("dialog-save");
            adoptState(loaded);
          }
        } catch (error) {
          byId("save-error").textContent = error.message;
        }
      });
      buttons.appendChild(loadButton);
      item.appendChild(buttons);
      list.appendChild(item);
    }
  }

  function openSaveDialog() {
    const errorNode = byId("save-error");
    if (errorNode) {
      errorNode.textContent = "";
    }
    renderSlots();
    showDialog("dialog-save");
  }

  function exportState() {
    const errorNode = byId("save-error");
    const box = byId("export-box");
    errorNode.textContent = "";
    if (!app.state) {
      errorNode.textContent = "Nessuna partita da esportare.";
      return;
    }
    try {
      box.value = M4R.SAVE.exportString(app.state);
      box.focus();
      box.select();
    } catch (error) {
      errorNode.textContent = error.message;
    }
  }

  function importState() {
    const errorNode = byId("save-error");
    const box = byId("export-box");
    errorNode.textContent = "";
    try {
      const loaded = M4R.SAVE.importString(box.value);
      closeDialog("dialog-save");
      adoptState(loaded);
    } catch (error) {
      errorNode.textContent = error.message;
    }
  }

  /* ---------- Circular flow (Sankey-style SVG) ---------- */

  const FLOW_LINK = { reduce: "risparmio", reuse: "risparmio", recycle: "materiali", recover: "energia" };

  function renderCircularFlow() {
    const svg = byId("circular-flow");
    if (!svg || !app.indicators) {
      return;
    }
    clear(svg);
    const wheel = app.indicators.wheel;
    const el = function (name, attrs, text) {
      const node = globalThis.document.createElementNS(SVG_NS, name);
      for (const key of Object.keys(attrs)) {
        node.setAttribute(key, attrs[key]);
      }
      if (text !== undefined) {
        node.textContent = text;
      }
      svg.appendChild(node);
      return node;
    };
    const middleByKey = {};
    for (const node of FLOW.middle) {
      middleByKey[node.key] = node;
    }
    const thickness = function (value) {
      return 1.5 + (Math.max(0, Math.min(C.STAT_MAX, value)) / C.STAT_MAX) * 11;
    };
    const curve = function (x1, y1, x2, y2, cls, width) {
      const dx = Math.max(16, (x2 - x1) / 2);
      el("path", {
        d: "M" + x1 + " " + y1 + " C" + (x1 + dx) + " " + y1 + " " + (x2 - dx) + " " + y2 + " " + x2 + " " + y2,
        class: "flow-link flow-link--" + cls,
        "stroke-width": width.toFixed(1)
      });
    };
    const flowStartX = 78;
    const middleRightX = FLOW.middleX + FLOW.middleW;
    for (const node of FLOW.left) {
      const value = wheel[node.key];
      const cy = node.y + node.h / 2;
      const mid = middleByKey[FLOW_LINK[node.key]];
      const width = thickness(value);
      el("line", { x1: FLOW.leftX + FLOW.leftW, y1: cy, x2: flowStartX, y2: cy, class: "flow-link flow-link--" + node.key, "stroke-width": width.toFixed(1) });
      curve(flowStartX, cy, FLOW.middleX, mid.y + mid.h / 2, node.key, width);
    }
    const outValues = [
      { from: "materiali", toY: 80, value: wheel.recycle },
      { from: "energia", toY: 94, value: wheel.recover },
      { from: "risparmio", toY: 108, value: (wheel.reduce + wheel.reuse) / 2 }
    ];
    for (const out of outValues) {
      const mid = middleByKey[out.from];
      curve(middleRightX, mid.y + mid.h / 2, FLOW.rightX, out.toY, "budget", thickness(out.value));
    }
    for (const node of FLOW.left) {
      el("rect", { x: FLOW.leftX, y: node.y, width: FLOW.leftW, height: node.h, rx: 2, class: "flow-node flow-node--" + node.key });
      el("text", { x: FLOW.labelX, y: node.y + node.h / 2 + 3, class: "flow-label" }, node.label);
    }
    for (const node of FLOW.middle) {
      el("rect", { x: FLOW.middleX, y: node.y, width: FLOW.middleW, height: node.h, rx: 2, class: "flow-node flow-node--" + node.key });
      el("text", { x: FLOW.middleX, y: node.y - 4, class: "flow-label" }, node.label);
    }
    for (const node of FLOW.right) {
      el("rect", { x: FLOW.rightX, y: node.y, width: FLOW.rightW, height: node.h, rx: 2, class: "flow-node flow-node--budget" });
      el("text", { x: FLOW.rightX, y: node.y - 4, class: "flow-label" }, node.label);
    }
    const state = app.state;
    const note = byId("flow-note");
    if (note) {
      note.textContent =
        "Ogni turno: materiali +" + numberText(wheel.recycle / C.CIRCULAR_LOOP.MATERIALS_DIVISOR) +
        " · energia +" + numberText(wheel.recover / C.CIRCULAR_LOOP.ENERGY_DIVISOR) +
        " · entrate +" + numberText(C.CIRCULAR_LOOP.INCOME_PER_ENERGY * state.resources.energy) +
        " M€ dall'energia. Lo spessore delle curve è proporzionale al flusso.";
    }
    svg.setAttribute("aria-label", "Flusso circolare: Ridurre " + numberText(wheel.reduce) + ", Riusare " + numberText(wheel.reuse) + ", Riciclare " + numberText(wheel.recycle) + ", Recuperare " + numberText(wheel.recover));
  }

  /* ---------- Missions, factions, advisors ---------- */

  function findDataById(list, id) {
    if (!Array.isArray(list)) {
      return null;
    }
    for (let i = 0; i < list.length; i++) {
      if (list[i].id === id) {
        return list[i];
      }
    }
    return null;
  }

  const STAT_TEXT = {
    E: "Ambiente (E)", S: "Società (S)", G: "Governo (G)", circularity: "Circolarità",
    budget: "Budget", transparency: "Trasparenza", consensus: "Consenso",
    green: "Verde medio", publicHealth: "Salute pubblica", carbonIndex: "Indice carbonio", proximity: "Prossimità media",
    municipi_rule330: "Municipi con regola 3-30-300 rispettata", municipi_proximity: "Municipi con prossimità almeno 70",
    citta30_streak: "Turni di Città 30 senza perdere consenso"
  };
  const MISSION_STATUS_LABELS = { active: "In corso", done: "Fatta", failed: "Fallita" };

  function statText(stat) {
    if (stat.indexOf("flag_") === 0) {
      const action = M4R.ENGINE.findAction(stat.slice(5));
      return "Azione completata: " + (action ? action.name : stat.slice(5));
    }
    return STAT_TEXT[stat] || C.STAT_LABELS[stat] || stat;
  }

  function missionObjectiveText(mission) {
    const objective = mission.objective;
    const scope = objective.scope === "municipio" ? "Almeno un municipio" : "Città";
    return scope + ": " + statText(objective.stat) + " " + objective.op + " " + objective.value + " entro il turno " + objective.byTurn;
  }

  function rewardText(reward) {
    if (!reward) {
      return "nessuno";
    }
    const parts = [];
    if (reward.rp) { parts.push("RP +" + reward.rp); }
    if (reward.euFunds) { parts.push("Fondi UE +" + reward.euFunds + " M€"); }
    if (reward.consensus) { parts.push("Consenso +" + reward.consensus); }
    if (reward.transparency) { parts.push("Trasparenza +" + reward.transparency); }
    if (reward.unlocks) {
      const count = (reward.unlocks.encyclopedia ? reward.unlocks.encyclopedia.length : 0) + (reward.unlocks.achievements ? reward.unlocks.achievements.length : 0);
      if (count > 0) {
        parts.push(count + " sblocchi");
      }
    }
    return parts.length > 0 ? parts.join(", ") : "nessuno";
  }

  function renderMissions() {
    const list = byId("mission-list");
    if (!list) {
      return;
    }
    clear(list);
    for (const mission of M4R.DATA.MISSIONS || []) {
      const entry = app.state.missions[mission.id] || { status: "active" };
      const item = make("li", "mission-item mission--" + entry.status);
      const head = make("div", "mission-head");
      head.appendChild(make("span", "mission-name", mission.name));
      head.appendChild(make("span", "chip mission-status", MISSION_STATUS_LABELS[entry.status] || entry.status));
      item.appendChild(head);
      item.appendChild(make("p", "mission-desc", mission.desc));
      item.appendChild(make("p", "mission-meta", missionObjectiveText(mission) + " · Premio: " + rewardText(mission.reward)));
      list.appendChild(item);
    }
  }

  function renderFactions() {
    const list = byId("faction-list");
    if (!list) {
      return;
    }
    clear(list);
    for (const faction of M4R.DATA.FACTIONS || []) {
      const relation = M4R.ENGINE.factionRelation(app.state, faction.id);
      const hostile = relation < C.FACTIONS.BLOCK_THRESHOLD;
      const item = make("li", "faction-item" + (hostile ? " is-hostile" : ""));
      const head = make("div", "faction-head");
      head.appendChild(make("span", "faction-name", faction.name));
      head.appendChild(make("span", "chip faction-mood", M4R.ENGINE.factionMood(relation)));
      item.appendChild(head);
      item.appendChild(make("p", "faction-desc", faction.desc));
      const bar = make("div", "faction-bar");
      const fill = make("span", "faction-fill" + (relation < 0 ? " is-negative" : ""));
      fill.style.width = Math.max(0, Math.min(100, ((relation + 100) / 200) * 100)) + "%";
      bar.appendChild(fill);
      bar.appendChild(make("span", "faction-center-mark"));
      item.appendChild(bar);
      item.appendChild(make("p", "faction-meta", "Relazione " + (relation > 0 ? "+" : "") + numberText(relation) + " su -100..100."));
      let demand = null;
      for (const entry of faction.demands || []) {
        if (entry.turn <= app.state.turn) {
          demand = entry;
        }
      }
      if (demand) {
        item.appendChild(make("p", "faction-demand", "Chiede dal turno " + demand.turn + ": " + demand.text));
      }
      if (hostile) {
        let note = "Ostile: ";
        if (faction.blockBranch) {
          note += "blocca le azioni " + (BRANCH_LABELS[faction.blockBranch] || faction.blockBranch) + ".";
        } else if (faction.hostileEvent) {
          const event = M4R.ENGINE.eventById(faction.hostileEvent);
          note += "può lanciare l'evento \"" + (event ? event.title : faction.hostileEvent) + "\".";
        } else {
          note += "può ostacolare le azioni.";
        }
        item.appendChild(make("p", "faction-warning", note));
      }
      list.appendChild(item);
    }
  }

  function advisorModifierText(advisor) {
    const parts = [];
    const modifiers = advisor.modifiers || {};
    for (const branch of Object.keys(modifiers.additive || {})) {
      const value = modifiers.additive[branch];
      if (value) {
        parts.push("+" + numberText(value) + " " + (BRANCH_LABELS[branch] || branch));
      }
    }
    for (const branch of Object.keys(modifiers.multiplicative || {})) {
      const value = modifiers.multiplicative[branch];
      if (value && value !== 1) {
        parts.push("x" + numberText(value) + " " + (BRANCH_LABELS[branch] || branch));
      }
    }
    if (advisor.extraProjectSlot) {
      parts.push("quarto cantiere");
    }
    return parts.length > 0 ? parts.join(", ") : "nessun modificatore";
  }

  function renderAdvisors() {
    const list = byId("advisor-list");
    const note = byId("advisors-note");
    if (!list) {
      return;
    }
    clear(list);
    if (note) {
      note.textContent = "Assunti " + app.state.advisors.length + " su " + C.ADVISORS.MAX_HIRED + " · stipendi " + numberText(M4R.ENGINE.advisorSalary(app.state)) + " M€/turno.";
    }
    for (const advisor of M4R.DATA.ADVISORS || []) {
      const hired = app.state.advisors.indexOf(advisor.id) !== -1;
      const item = make("li", "advisor-item" + (hired ? " is-hired" : ""));
      const head = make("div", "advisor-head");
      head.appendChild(make("span", "advisor-name", advisor.name));
      head.appendChild(make("span", "chip advisor-role", advisor.role));
      item.appendChild(head);
      item.appendChild(make("p", "advisor-quote", "\u201C" + advisor.quote + "\u201D"));
      item.appendChild(make("p", "advisor-desc", advisor.personality + " " + advisor.desc));
      item.appendChild(make("p", "advisor-meta", "Stipendio " + numberText(advisor.salary) + " M€/turno · " + advisorModifierText(advisor)));
      const button = make("button", "btn btn-small", hired ? "Congeda" : "Assumi");
      button.type = "button";
      if (!hired) {
        button.disabled = Boolean(app.state.ending) || app.state.advisors.length >= C.ADVISORS.MAX_HIRED;
      }
      button.addEventListener("click", function () {
        try {
          if (hired) {
            M4R.ENGINE.dismissAdvisor(app.state, advisor.id);
          } else {
            M4R.ENGINE.hireAdvisor(app.state, advisor.id);
          }
          M4R.SAVE.autosave(app.state);
          refresh();
        } catch (error) {
          if (note) {
            note.textContent = error.message;
          }
        }
      });
      item.appendChild(button);
      list.appendChild(item);
    }
  }

  /* ---------- Tech tree (HoI4-style focus tree) ---------- */

  const TREE_STATE_LABELS = { locked: "Bloccata", available: "Disponibile", active: "In corso", done: "Fatta" };

  function populateTreeMunicipio() {
    const select = byId("tree-municipio");
    if (!select) {
      return;
    }
    const current = app.selectedId || select.value || (app.state && app.state.municipi[0] ? app.state.municipi[0].id : "M1");
    if (select.options.length === 0) {
      for (const data of M4R.DATA.MUNICIPI || []) {
        const option = globalThis.document.createElement("option");
        option.value = data.id;
        option.textContent = data.name + " (" + data.id + ")";
        select.appendChild(option);
      }
    }
    select.value = current;
  }

  /* Longest prerequisite chain length gives the row of each node. */
  function actionTiers(actions) {
    const tiers = {};
    const visit = function (action) {
      if (Object.prototype.hasOwnProperty.call(tiers, action.id)) {
        return tiers[action.id];
      }
      let tier = 0;
      for (const prereqId of action.prerequisites) {
        const prereq = M4R.ENGINE.findAction(prereqId);
        if (prereq) {
          tier = Math.max(tier, visit(prereq) + 1);
        }
      }
      tiers[action.id] = tier;
      return tier;
    };
    for (const action of actions) {
      visit(action);
    }
    return tiers;
  }

  function actionTreeState(action, municipioId) {
    const municipio = findStateMunicipio(municipioId);
    if (!municipio) {
      return "locked";
    }
    for (const work of municipio.built) {
      if (work.actionId === action.id) {
        return "done";
      }
    }
    for (const project of app.state.projects) {
      if (project.actionId === action.id && project.municipioId === municipioId) {
        return "active";
      }
    }
    for (const prereqId of action.prerequisites) {
      let builtHere = false;
      for (const work of municipio.built) {
        if (work.actionId === prereqId) {
          builtHere = true;
          break;
        }
      }
      if (!builtHere) {
        return "locked";
      }
    }
    return "available";
  }

  function buildTechTree() {
    const container = byId("tech-branches");
    if (!container || !app.state) {
      return;
    }
    clear(container);
    const actions = M4R.DATA.ACTIONS || [];
    const tiers = actionTiers(actions);
    const select = byId("tree-municipio");
    const localTarget = select && select.value ? select.value : app.selectedId;
    const localActions = actions.filter(function (action) {
      return M4R.ENGINE.isLocalAction(action.id, localTarget);
    });
    for (let b = 0; b < BRANCH_ORDER.length; b++) {
      const branch = BRANCH_ORDER[b];
      const header = make("div", "tech-branch-header tech-branch--" + branch, BRANCH_LABELS[branch] || branch);
      header.style.gridColumn = String(b + 1);
      header.style.gridRow = "1";
      container.appendChild(header);
      for (const action of localActions) {
        if (action.branch !== branch) {
          continue;
        }
        const stateName = actionTreeState(action, localTarget);
        const node = make("button", "tech-node tech-node--" + stateName + " tech-branch--" + branch + (action.flagship ? " tech-node--flagship" : ""));
        node.type = "button";
        node.setAttribute("data-action-id", action.id);
        node.setAttribute("data-state", stateName);
        node.style.gridColumn = String(b + 1);
        node.style.gridRow = String(tiers[action.id] + 2);
        node.title = action.desc;
        const target = localTarget;
        const cost = M4R.ENGINE.effectiveActionCost(app.state, action, target);
        const metaParts = [];
        if (action.flagship) {
          metaParts.push("PROGRAMMA");
        }
        metaParts.push(numberText(cost) + " M€");
        metaParts.push(action.duration + (action.duration === 1 ? " turno" : " turni"));
        if (action.rpCost > 0) {
          metaParts.push("RP " + action.rpCost);
        }
        node.appendChild(make("span", "tech-node-name", action.name));
        node.appendChild(make("span", "tech-node-meta", metaParts.join(" · ")));
        node.setAttribute("aria-label", action.name + ", " + TREE_STATE_LABELS[stateName] + ", costo " + numberText(cost) + " M€, durata " + action.duration + " turni. " + action.desc);
        node.addEventListener("click", function () {
          startActionFromTree(action.id);
        });
        container.appendChild(node);
      }
    }
  }

  function drawTechLinks() {
    const canvas = byId("tech-canvas");
    const svg = byId("tech-links");
    if (!canvas || !svg) {
      return;
    }
    clear(svg);
    const width = canvas.scrollWidth;
    const height = canvas.scrollHeight;
    svg.setAttribute("width", String(width));
    svg.setAttribute("height", String(height));
    svg.setAttribute("viewBox", "0 0 " + width + " " + height);
    const boxes = {};
    const nodes = canvas.querySelectorAll(".tech-node");
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      boxes[node.getAttribute("data-action-id")] = {
        x: node.offsetLeft,
        y: node.offsetTop,
        w: node.offsetWidth,
        h: node.offsetHeight,
        state: node.getAttribute("data-state")
      };
    }
    const addPath = function (targetId, prereqId, done) {
      const from = boxes[prereqId];
      const to = boxes[targetId];
      if (!from || !to) {
        return;
      }
      const x1 = from.x + from.w / 2;
      const y1 = from.y + from.h;
      const x2 = to.x + to.w / 2;
      const y2 = to.y;
      const path = globalThis.document.createElementNS(SVG_NS, "path");
      if (y2 > y1) {
        const bend = Math.max(14, (y2 - y1) / 2);
        path.setAttribute("d", "M" + x1 + " " + y1 + " C" + x1 + " " + (y1 + bend) + " " + x2 + " " + (y2 - bend) + " " + x2 + " " + y2);
      } else {
        path.setAttribute("d", "M" + x1 + " " + y1 + " L" + x2 + " " + y2);
      }
      path.setAttribute("class", "tech-link" + (done ? " is-done" : ""));
      svg.appendChild(path);
    };
    for (const actionId of Object.keys(boxes)) {
      const action = M4R.ENGINE.findAction(actionId);
      if (!action) {
        continue;
      }
      for (const prereqId of action.prerequisites) {
        addPath(action.id, prereqId, !Boolean(boxes[action.id] && boxes[action.id].state === "locked"));
      }
    }
  }

  function refreshTreeIfOpen() {
    const dialog = byId("dialog-techtree");
    if (!dialog || !dialog.open) {
      return;
    }
    buildTechTree();
    globalThis.requestAnimationFrame(drawTechLinks);
  }

  function startActionFromTree(actionId) {
    const action = M4R.ENGINE.findAction(actionId);
    const select = byId("tree-municipio");
    const message = byId("tree-message");
    if (!action) {
      return;
    }
    const target = select && select.value ? select.value : app.selectedId;
    try {
      M4R.ENGINE.applyAction(app.state, actionId, target);
      M4R.SAVE.autosave(app.state);
      if (message) {
        message.textContent = "Avviata: " + action.name + " su " + municipioLabel(target) + ".";
      }
      hideGuideHint();
      refresh();
      refreshTreeIfOpen();
    } catch (error) {
      if (message) {
        message.textContent = error.message;
      }
    }
  }

  function openTechTree() {
    if (!app.state) {
      return;
    }
    populateTreeMunicipio();
    buildTechTree();
    const message = byId("tree-message");
    if (message) {
      message.textContent = "Scegli un nodo disponibile per avviarlo. I nodi bloccati chiedono un prerequisito.";
    }
    showDialog("dialog-techtree");
    globalThis.requestAnimationFrame(drawTechLinks);
    if (!app.treeResizeBound) {
      app.treeResizeBound = true;
      globalThis.addEventListener("resize", function () {
        const dialog = byId("dialog-techtree");
        if (dialog && dialog.open) {
          drawTechLinks();
        }
      });
    }
  }

  /* ---------- Event dialog ---------- */

  function pendingInteractiveIndex() {
    if (!app.state) {
      return -1;
    }
    for (let i = 0; i < app.state.pendingEvents.length; i++) {
      const entry = app.state.pendingEvents[i];
      if (entry.interactive && entry.choiceIndex === null) {
        return i;
      }
    }
    return -1;
  }

  function pendingKey() {
    const index = pendingInteractiveIndex();
    if (index === -1) {
      return null;
    }
    const entry = app.state.pendingEvents[index];
    return entry.id + "@" + index + "@" + app.state.turn;
  }

  function signed(value) {
    return (value > 0 ? "+" : "") + numberText(value);
  }

  function eventChoiceMeta(choice) {
    const parts = [];
    if (choice.cost > 0) {
      parts.push("Costo " + numberText(choice.cost) + " M€");
    }
    const effects = choice.effects || {};
    for (const key of Object.keys(effects.stat || {})) {
      parts.push((C.STAT_LABELS[key] || key) + " " + signed(effects.stat[key]));
    }
    for (const key of Object.keys(effects.res || {})) {
      parts.push((C.RESOURCE_LABELS[key] || key) + " " + signed(effects.res[key]));
    }
    for (const key of Object.keys(effects.fac || {})) {
      const faction = M4R.ENGINE.findFaction(key);
      parts.push((faction ? faction.name : key) + " " + signed(effects.fac[key]));
    }
    return parts.length > 0 ? parts.join(" · ") : "Nessun effetto diretto";
  }

  function openEventDialog(index) {
    const entry = app.state.pendingEvents[index];
    const event = entry ? M4R.ENGINE.eventById(entry.id) : null;
    if (!event) {
      return;
    }
    byId("event-kicker").textContent = "Evento" + (entry.municipioId ? " · " + municipioLabel(entry.municipioId) : " · tutta la città");
    byId("event-title").textContent = event.title;
    byId("event-text").textContent = event.text;
    const outcomeNode = byId("event-outcome");
    outcomeNode.hidden = true;
    outcomeNode.textContent = "";
    const continueButton = byId("btn-event-continue");
    if (continueButton) {
      continueButton.remove();
    }
    byId("btn-event-later").hidden = false;
    const choicesBox = byId("event-choices");
    clear(choicesBox);
    (event.choices || []).forEach(function (choice, choiceIndex) {
      const button = make("button", "event-choice");
      button.type = "button";
      button.appendChild(make("span", "event-choice-text", choice.text));
      button.appendChild(make("span", "event-choice-meta", eventChoiceMeta(choice)));
      button.addEventListener("click", function () {
        chooseEvent(index, choiceIndex);
      });
      choicesBox.appendChild(button);
    });
    const sourceBox = byId("event-source");
    clear(sourceBox);
    if (Array.isArray(event.sources) && event.sources.length > 0) {
      for (const sourceId of event.sources) {
        const chip = make("button", "chip chip-source", "Fonte " + sourceId);
        chip.type = "button";
        chip.setAttribute("data-source", sourceId);
        sourceBox.appendChild(chip);
      }
    } else if (event.didYouKnow) {
      sourceBox.appendChild(make("span", "chip chip-verify", "Dato indicativo, stampa locale"));
    } else {
      sourceBox.appendChild(make("span", "chip chip-hypothesis", "Ipotesi di gioco"));
    }
    if (event.didYouKnow) {
      sourceBox.appendChild(make("p", "event-didyouknow", "Lo sapevi? " + event.didYouKnow));
    }
    playSfx("event");
    announce("Evento: " + event.title);
    showDialog("dialog-event");
  }

  function chooseEvent(index, choiceIndex) {
    const entry = app.state.pendingEvents[index];
    const event = entry ? M4R.ENGINE.eventById(entry.id) : null;
    const choice = event && Array.isArray(event.choices) ? event.choices[choiceIndex] : null;
    try {
      M4R.ENGINE.resolvePendingEventChoice(app.state, index, choiceIndex);
      M4R.SAVE.autosave(app.state);
      refresh();
      refreshTreeIfOpen();
      playSfx("success");
      setNarrator("event");
      announce(choice && choice.outcome ? choice.outcome : "Evento risolto.");
      const outcomeNode = byId("event-outcome");
      outcomeNode.hidden = false;
      outcomeNode.textContent = choice && choice.outcome ? choice.outcome : "Fatto.";
      const choicesBox = byId("event-choices");
      clear(choicesBox);
      byId("btn-event-later").hidden = true;
      const row = byId("event-row");
      if (row && !byId("btn-event-continue")) {
        const button = make("button", "btn btn-primary", "Continua");
        button.type = "button";
        button.id = "btn-event-continue";
        button.addEventListener("click", function () {
          closeDialog("dialog-event");
        });
        row.appendChild(button);
      }
    } catch (error) {
      const outcomeNode = byId("event-outcome");
      outcomeNode.hidden = false;
      outcomeNode.textContent = error.message;
    }
  }

  function maybeShowEventDialog() {
    if (!app.state || app.state.ending) {
      return;
    }
    const index = pendingInteractiveIndex();
    if (index === -1) {
      return;
    }
    if (app.eventDismissedKey === pendingKey()) {
      return;
    }
    const dialog = byId("dialog-event");
    if (dialog && dialog.open) {
      return;
    }
    openEventDialog(index);
  }

  /* ---------- Settings ---------- */

  function syncSettingsControls() {
    const s = app.settings;
    applyDocumentSettings();
    if (M4R.AUDIO && typeof M4R.AUDIO.setMuted === "function") {
      M4R.AUDIO.setMuted(s.muted);
      M4R.AUDIO.setMusicVolume(s.musicVolume);
      M4R.AUDIO.setSfxVolume(s.sfxVolume);
    }
    const sensitive = byId("setting-sensitive");
    const noflash = byId("setting-noflash");
    const contrast = byId("setting-contrast");
    const muted = byId("setting-muted");
    const music = byId("setting-music");
    const sfx = byId("setting-sfx");
    const textsize = byId("setting-textsize");
    const note = byId("settings-note");
    if (sensitive) {
      sensitive.checked = includeSensitiveEvents();
    }
    if (noflash) {
      noflash.checked = Boolean(s.noFlash || reducedMotionOn());
    }
    if (contrast) {
      contrast.checked = Boolean(s.highContrast);
    }
    if (muted) {
      muted.checked = Boolean(s.muted);
    }
    if (music) {
      music.value = String(Math.round(s.musicVolume * 100));
      const label = byId("setting-music-value");
      if (label) {
        label.textContent = Math.round(s.musicVolume * 100) + "%";
      }
    }
    if (sfx) {
      sfx.value = String(Math.round(s.sfxVolume * 100));
      const label = byId("setting-sfx-value");
      if (label) {
        label.textContent = Math.round(s.sfxVolume * 100) + "%";
      }
    }
    if (textsize) {
      textsize.value = String(s.textSize);
    }
    const muteButton = byId("btn-mute");
    if (muteButton) {
      muteButton.textContent = s.muted ? "Audio off" : "Audio on";
      muteButton.setAttribute("aria-pressed", s.muted ? "true" : "false");
    }
    if (note) {
      if (reducedMotionOn() || s.noFlash) {
        note.textContent = "No-flash attivo: niente lampi, scosse o strobo.";
      } else {
        note.textContent = "Le impostazioni si salvano subito su questo browser.";
      }
    }
    syncLiveLoop();
  }

  function saveAndSync() {
    app.settings = M4R.SAVE.saveSettings(app.settings);
    syncSettingsControls();
  }

  /* ---------- Wiring ---------- */

  function bindControls() {
    const doc = globalThis.document;
    const on = function (id, handler) {
      const node = byId(id);
      if (node) {
        node.addEventListener("click", handler);
      }
    };
    on("btn-end-turn", endTurn);
    on("btn-save", openSaveDialog);
    on("btn-export", exportState);
    on("btn-import", importState);
    on("btn-end-save", openSaveDialog);
    on("btn-new-game", function () {
      closeDialog("dialog-end");
      buildDifficultyList();
      showDialog("dialog-difficulty");
    });
    on("btn-break", openBreakDialog);
    on("btn-mini-recycling", function () {
      startMini("recycling");
    });
    on("btn-mini-quiz", function () {
      startMini("quiz");
    });
    on("btn-mini-transport", function () {
      startMini("transport");
    });
    on("btn-mini-close", function () {
      M4R.MINI.close();
    });
    const miniDialog = byId("dialog-mini");
    if (miniDialog) {
      miniDialog.addEventListener("close", function () {
        M4R.MINI.close();
      });
    }
    on("rail-projects", function () {
      const anchor = byId("projects-title") || byId("project-list");
      scrollPanelTo(anchor);
      announce("Sezione cantieri aperti.");
    });
    on("rail-encyclopedia", function () {
      openEncyclopedia();
    });
    on("rail-cases", openCases);
    on("rail-report", openReport);
    on("btn-encyclopedia-close", function () {
      closeDialog("dialog-encyclopedia");
    });
    on("btn-cases-close", function () {
      closeDialog("dialog-cases");
    });
    on("btn-report-close", function () {
      closeDialog("dialog-report");
    });
    on("btn-report-md", function () {
      downloadReport("md");
    });
    on("btn-report-html", function () {
      downloadReport("html");
    });
    on("btn-report-printnow", printReport);
    on("btn-end-report", openReport);
    on("btn-copy-result", copyResult);
    on("btn-tutorial-next", tutorialNext);
    on("btn-tutorial-skip", skipTutorial);
    const tutorialOverlay = byId("tutorial-overlay");
    if (tutorialOverlay) {
      tutorialOverlay.addEventListener("keydown", onTutorialKeydown);
    }
    on("btn-presentation-prev", function () {
      movePresentation(-1);
    });
    on("btn-presentation-next", function () {
      movePresentation(1);
    });
    on("btn-presentation-exit", exitPresentation);
    on("btn-debug-apply", applyDebugResources);
    on("btn-debug-skip", function () {
      endTurn();
      renderDebug();
    });
    on("btn-debug-event", debugForceEvent);
    on("btn-debug-dump", renderDebug);
    const modeSelect = byId("mode-select");
    if (modeSelect) {
      modeSelect.addEventListener("change", syncModeControls);
    }
    doc.addEventListener("keydown", onGlobalKeydown);
    on("btn-help", openHelp);
    on("btn-help-show", function () {
      closeDialog("dialog-help");
      showGuideHint();
      announce("Guida attiva: il controllo da usare è evidenziato.");
    });
    on("btn-tech-tree", openTechTree);
    on("btn-meme", generateMeme);
    const liveForm = byId("live-form");
    if (liveForm) {
      liveForm.addEventListener("submit", function (event) {
        event.preventDefault();
        sendLiveMessage();
      });
    }
    on("btn-tree-close", function () {
      closeDialog("dialog-techtree");
    });
    on("btn-pending-event", function () {
      const index = pendingInteractiveIndex();
      if (index !== -1) {
        app.eventDismissedKey = null;
        openEventDialog(index);
      }
    });
    on("btn-event-later", function () {
      app.eventDismissedKey = pendingKey();
      closeDialog("dialog-event");
    });
    const treeSelect = byId("tree-municipio");
    if (treeSelect) {
      treeSelect.addEventListener("change", function () {
        refreshTreeIfOpen();
      });
    }
    on("btn-settings", function () {
      syncSettingsControls();
      showDialog("dialog-settings");
    });
    on("btn-mute", function () {
      app.settings.muted = !app.settings.muted;
      saveAndSync();
    });
    on("btn-popup-close", function () {
      const popup = byId("fake-popup");
      if (popup) {
        popup.hidden = true;
      }
    });
    on("btn-popup-ok", function () {
      const popup = byId("fake-popup");
      if (popup) {
        popup.hidden = true;
      }
    });
    const sensitiveBox = byId("setting-sensitive");
    if (sensitiveBox) {
      sensitiveBox.addEventListener("change", function () {
        app.settings.sensitiveEvents = sensitiveBox.checked;
        saveAndSync();
      });
    }
    const noflashBox = byId("setting-noflash");
    if (noflashBox) {
      noflashBox.addEventListener("change", function () {
        app.settings.noFlash = noflashBox.checked;
        saveAndSync();
      });
    }
    const contrastBox = byId("setting-contrast");
    if (contrastBox) {
      contrastBox.addEventListener("change", function () {
        app.settings.highContrast = contrastBox.checked;
        saveAndSync();
      });
    }
    const mutedBox = byId("setting-muted");
    if (mutedBox) {
      mutedBox.addEventListener("change", function () {
        app.settings.muted = mutedBox.checked;
        saveAndSync();
      });
    }
    const musicRange = byId("setting-music");
    if (musicRange) {
      musicRange.addEventListener("input", function () {
        app.settings.musicVolume = Math.min(1, Math.max(0, Number(musicRange.value) / 100));
        saveAndSync();
      });
    }
    const sfxRange = byId("setting-sfx");
    if (sfxRange) {
      sfxRange.addEventListener("input", function () {
        app.settings.sfxVolume = Math.min(1, Math.max(0, Number(sfxRange.value) / 100));
        saveAndSync();
      });
    }
    const textSizeSelect = byId("setting-textsize");
    if (textSizeSelect) {
      textSizeSelect.addEventListener("change", function () {
        app.settings.textSize = Number(textSizeSelect.value) || C.TEXT.DEFAULT_TEXT_SIZE;
        saveAndSync();
      });
    }
    for (const dialog of doc.querySelectorAll("dialog")) {
      dialog.addEventListener("keydown", trapDialogFocus);
      dialog.addEventListener("close", restoreDialogFocus);
    }
    const difficultyDialog = byId("dialog-difficulty");
    if (difficultyDialog) {
      difficultyDialog.addEventListener("cancel", function (event) {
        if (!app.state) {
          event.preventDefault();
        }
      });
    }
    doc.addEventListener("click", function (event) {
      const sourceTarget = event.target && event.target.closest ? event.target.closest("[data-source]") : null;
      if (sourceTarget) {
        openSource(sourceTarget.getAttribute("data-source"));
      }
      const button = event.target && event.target.closest ? event.target.closest("button") : null;
      if (button && !button.disabled) {
        playSfx("click");
      }
    });
  }

  function boot() {
    if (app.booted) {
      return;
    }
    const doc = globalThis.document;
    if (!doc || !byId("city-map")) {
      return;
    }
    app.booted = true;
    app.settings = M4R.SAVE.loadSettings();
    if (M4R.AUDIO && typeof M4R.AUDIO.init === "function") {
      M4R.AUDIO.init(app.settings);
    }
    buildDifficultyList();
    syncModeControls();
    buildWheel();
    bindControls();
    applyDocumentSettings();
    syncSettingsControls();
    hideGuideHint();
    populateTreeMunicipio();
    if (typeof globalThis.matchMedia === "function") {
      const motionQuery = globalThis.matchMedia("(prefers-reduced-motion: reduce)");
      if (motionQuery && typeof motionQuery.addEventListener === "function") {
        motionQuery.addEventListener("change", function () {
          syncSettingsControls();
        });
      }
    }
    if (app.sponsorTimer === null) {
      app.sponsorTimer = globalThis.setInterval(cycleSponsor, 12000);
    }
    popupChatWarmup();
    M4R.MAP.init({ onSelect: onSelectMunicipio });
    showDialog("dialog-difficulty");
  }

  /* Fills a few chat lines so the live panel is never empty on first paint. */
  function popupChatWarmup() {
    for (let i = 0; i < 6; i++) {
      const list = byId("live-chat");
      if (!list) {
        return;
      }
      const templates = M4R.TEXT.CHAT_TEMPLATES || [];
      const vars = liveVars();
      vars.user = pickRandom(M4R.TEXT.CHAT_USERS) || "cittadino";
      const text = M4R.TEXT.renderTemplate(templates[i % templates.length], vars);
      const item = make("li", "live-msg");
      item.appendChild(make("span", "live-msg-user", vars.user));
      item.appendChild(globalThis.document.createTextNode(text));
      list.appendChild(item);
    }
  }

  M4R.UI = {
    boot: boot,
    refresh: refresh,
    selectMunicipio: onSelectMunicipio,
    openSource: openSource
  };
})();
