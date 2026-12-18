/* report.js - Report export: Markdown, print HTML and run summary (M4R.REPORT). */
(function () {
  "use strict";
  const M4R = (globalThis.M4R = globalThis.M4R || {});
  const C = M4R.CONFIG;

  const CHAPTER_QUESTIONS = [
    { id: 1, title: "Che cos'è la sostenibilità urbana", keys: ["E", "circularity", "budget"], intro: "La sostenibilità urbana tiene insieme ambiente, società e governo." },
    { id: 2, title: "Innovazioni tecnologiche", keys: ["transparency", "energy", "materials"], intro: "Le tecnologie utili sono quelle che misurano i problemi e li correggono." },
    { id: 3, title: "Trasformazioni sociali e culturali", keys: ["S", "consensus", "satisfaction"], intro: "Il consenso e il conflitto raccontano come la città cambia." },
    { id: 4, title: "Mobilità sostenibile e salute pubblica", keys: ["air", "publicTransport", "cycling"], intro: "Muoversi in modo sostenibile migliora aria e salute." }
  ];

  function r1(value) {
    return Math.round((Number(value) || 0) * 10) / 10;
  }

  function shortLabel(key) {
    const labels = C.RESOURCE_LABELS || {};
    const statLabels = C.STAT_LABELS || {};
    return statLabels[key] || labels[key] || key;
  }

  function meanStat(state, stat) {
    let sum = 0;
    let total = 0;
    for (const muni of state.municipi) {
      sum += muni.stats[stat] * muni.population;
      total += muni.population;
    }
    return total > 0 ? sum / total : 0;
  }

  /* Collects the run facts used by the report and the end screen. */
  function summary(state, indicators) {
    const ind = indicators || M4R.ENGINE.computeIndicators(state);
    const diff = C.DIFFICULTIES[state.difficulty] || { label: state.difficulty };
    const ending = state.ending || M4R.ENGINE.computeEnding(state, ind) || "in corso";
    const actions = state.log.filter(function (entry) { return entry.kind === "action"; });
    const done = state.log.filter(function (entry) { return entry.kind === "completion"; });
    const events = state.log.filter(function (entry) { return entry.kind === "event" || entry.kind === "pendingEvent"; });
    return { ind: ind, difficulty: diff.label, ending: ending, actions: actions, done: done, events: events };
  }

  function timelineLines(state) {
    const lines = [];
    for (const entry of state.reportLog) {
      const target = entry.targetMunicipio === "city" ? "tutta la città" : entry.targetMunicipio;
      const parts = [];
      const effects = entry.effects || {};
      for (const key of Object.keys(effects.stats || {})) {
        for (const muniId of Object.keys(effects.stats[key])) {
          const delta = effects.stats[key][muniId];
          if (delta !== 0) {
            parts.push(shortLabel(key) + " " + (delta > 0 ? "+" : "") + r1(delta));
          }
        }
      }
      for (const key of Object.keys(effects.resources || {})) {
        const delta = effects.resources[key];
        if (delta !== 0) {
          parts.push(shortLabel(key) + " " + (delta > 0 ? "+" : "") + r1(delta));
        }
      }
      for (const key of Object.keys(effects.factions || {})) {
        const delta = effects.factions[key];
        if (delta !== 0) {
          parts.push(key + " " + (delta > 0 ? "+" : "") + r1(delta));
        }
      }
      const title = entry.kind === "action" ? (M4R.ENGINE.findAction(entry.id) ? M4R.ENGINE.findAction(entry.id).name : entry.id) : entry.kind + " " + entry.id;
      lines.push("Turno " + (entry.turn + 1) + " · " + title + " su " + target + (parts.length > 0 ? ": " + parts.join(", ") : ""));
    }
    return lines;
  }

  function chapterBullets(state, s) {
    const bullets = {};
    for (const chapter of CHAPTER_QUESTIONS) {
      const list = [];
      if (chapter.id === 1) {
        list.push("Indice E finale: " + r1(s.ind.E) + " (soglia di vittoria " + C.WIN.E_MIN + ").");
        list.push("Circolarità finale: " + r1(s.ind.circularity) + " (soglia " + C.WIN.CIRCULARITY_MIN + ").");
        list.push("Budget finale: " + r1(state.resources.budget) + " M€; opere completate: " + s.done.length + ".");
      } else if (chapter.id === 2) {
        list.push("Trasparenza finale: " + r1(state.resources.transparency) + " su 100.");
        list.push("Energia accumulata: " + r1(state.resources.energy) + " e materiali: " + r1(state.resources.materials) + ".");
        list.push("Punti ricerca finali: " + Math.round(state.resources.rp) + "; fondi UE: " + r1(state.resources.euFunds) + " M€.");
      } else if (chapter.id === 3) {
        list.push("Consenso finale: " + r1(state.resources.consensus) + " su 100.");
        list.push("Indice S finale: " + r1(s.ind.S) + " (soglia " + C.WIN.S_MIN + ").");
        list.push("Eventi affrontati: " + s.events.length + "; missioni completate: " + Object.keys(state.missions || {}).filter(function (id) { return state.missions[id].status === "done"; }).length + ".");
      } else {
        list.push("Aria media finale: " + r1(meanStat(state, "air")) + ".");
        list.push("Trasporto pubblico medio: " + r1(meanStat(state, "publicTransport")) + "; ciclabilità media: " + r1(meanStat(state, "cycling")) + ".");
        list.push("Indice G finale: " + r1(s.ind.G) + " (soglia " + C.WIN.G_MIN + ").");
      }
      bullets[chapter.id] = list;
    }
    return bullets;
  }

  function bibliography(state) {
    const seen = state.sourcesSeen || [];
    const lines = [];
    for (const id of seen) {
      const source = (M4R.SOURCES || {})[id];
      if (source) {
        lines.push("[" + id + "] " + source.citation + (source.url ? " — " + source.url : ""));
      } else {
        lines.push("[" + id + "] (fonte non in elenco)");
      }
    }
    return lines;
  }

  /* Builds the Markdown report document for a finished or ongoing run. */
  function toMarkdown(state, indicators) {
    const s = summary(state, indicators);
    const bullets = chapterBullets(state, s);
    const lines = [];
    lines.push("# MILANO 4R: Sindaco per Sbaglio — Report di partita");
    lines.push("");
    lines.push("- Città: Milano (nove municipi)");
    lines.push("- Ruolo: " + s.difficulty);
    lines.push("- Turno: " + (state.turn + 1) + " / " + C.GAME.TURNS + " (Q" + state.quarter + " " + state.year + ")");
    lines.push("- Finale: " + s.ending);
    lines.push("- E: " + r1(s.ind.E) + " · S: " + r1(s.ind.S) + " · G: " + r1(s.ind.G) + " · Circolarità: " + r1(s.ind.circularity));
    lines.push("- Budget: " + r1(state.resources.budget) + " M€ · Consenso: " + r1(state.resources.consensus) + " · Trasparenza: " + r1(state.resources.transparency));
    lines.push("");
    lines.push("## Come funziona il gioco");
    lines.push("");
    lines.push("Sedici trimestri dal 2027 al 2030, nove municipi e azioni che consumano budget e consenso. I sindaci in gioco hanno indici E, S, G e circolarità semplificati.");
    lines.push("");
    lines.push("## Timeline delle decisioni");
    lines.push("");
    for (const line of timelineLines(state)) {
      lines.push("- " + line);
    }
    if (state.reportLog.length === 0) {
      lines.push("- Nessuna decisione registrata.");
    }
    lines.push("");
    for (const chapter of CHAPTER_QUESTIONS) {
      lines.push("## Domanda guida " + chapter.id + ": " + chapter.title);
      lines.push("");
      lines.push(chapter.intro);
      lines.push("");
      for (const bullet of bullets[chapter.id]) {
        lines.push("- " + bullet);
      }
      lines.push("");
    }
    lines.push("## Fonti consultate");
    lines.push("");
    const bib = bibliography(state);
    if (bib.length === 0) {
      lines.push("- Nessuna fonte registrata in questa partita.");
    } else {
      for (const line of bib) {
        lines.push("- " + line);
      }
    }
    lines.push("");
    lines.push("## Limiti del modello");
    lines.push("");
    lines.push("Gli indici E, S, G e circolarità sono indicatori di gioco semplificati, calcolati su statistiche inventate per i nove municipi. I dati demografici sono arrotondati e indicativi. Le cifre delle fonti vanno lette nella fonte originale: un modello o un comunicato non è una prova di causa. Questo report serve a raccontare le scelte di gioco, non a stimare effetti reali.");
    return lines.join("\n");
  }

  function escapeHtml(text) {
    return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  /* Builds a printable HTML document with @media print rules and inline styles. */
  function toHtml(state, indicators) {
    const md = toMarkdown(state, indicators);
    const paragraphs = md.split("\n").map(function (line) {
      if (line.indexOf("## ") === 0) {
        return "<h2>" + escapeHtml(line.slice(3)) + "</h2>";
      }
      if (line.indexOf("# ") === 0) {
        return "<h1>" + escapeHtml(line.slice(2)) + "</h1>";
      }
      if (line.indexOf("- ") === 0) {
        return "<p class=\"item\">" + escapeHtml(line.slice(2)) + "</p>";
      }
      if (line.length === 0) {
        return "";
      }
      return "<p>" + escapeHtml(line) + "</p>";
    }).join("\n");
    return "<!DOCTYPE html><html lang=\"it\"><head><meta charset=\"utf-8\"><title>MILANO 4R — Report</title>" +
      "<style>body{font-family:Georgia,serif;color:#16130f;background:#f3ead3;margin:2rem auto;max-width:48rem;line-height:1.45;padding:0 1rem}" +
      "h1{font-family:Impact,\"Arial Black\",sans-serif;text-transform:uppercase}h2{border-bottom:3px solid #16130f;margin-top:2rem}" +
      ".item{margin:0.2rem 0 0.2rem 1rem;text-indent:-1rem}" +
      "@media print{body{background:#fff;color:#000;margin:0;max-width:none;font-size:12pt}h2{page-break-after:avoid}}" +
      "</style></head><body>" + paragraphs + "</body></html>";
  }

  /* Plain-text score string for clipboard copy on the end screen. */
  function scoreLine(state, indicators) {
    const s = summary(state, indicators);
    const grade = M4R.ENGINE.gradeFor ? M4R.ENGINE.gradeFor(state, s.ind) : "-";
    return "MILANO 4R | " + s.difficulty + " | " + s.ending + " | voto " + grade +
      " | E " + r1(s.ind.E) + " S " + r1(s.ind.S) + " G " + r1(s.ind.G) + " circ " + r1(s.ind.circularity) +
      " | turno " + (state.turn + 1) + " | seme " + state.seed;
  }

  M4R.REPORT = {
    CHAPTER_QUESTIONS: CHAPTER_QUESTIONS,
    summary: summary,
    toMarkdown: toMarkdown,
    toHtml: toHtml,
    scoreLine: scoreLine,
    bibliography: bibliography
  };
})();
