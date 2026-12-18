# MILANO 4R: Sindaco per Sbaglio

Un gioco strategico a turni, statico e senza dipendenze, dedicato alla mobilità urbana, allo spazio pubblico e alla transizione ESG di Milano.

Amministri la città per 16 trimestri, da Q1 2027 a Q4 2030, gestendo bilancio, consenso, trasparenza, energia, materiali, punti ricerca (RP) e fondi europei. Il documento di riferimento del progetto è la fonte S00.

## Come giocare

Apri direttamente `index.html` dal file system (`file://`) oppure pubblica la cartella tramite GitHub Pages.

Il gioco utilizza i classici tag `<script defer>` e soltanto percorsi relativi, quindi funziona in entrambi i casi. Non sono necessari passaggi di compilazione, pacchetti npm o richieste a server esterni.

Nella schermata iniziale scegli una modalità e un ruolo:

- **Campagna**: 16 trimestri, finali multipli e valutazione da A a F.
- **Sandbox**: nessun limite di turni; soltanto un collasso può terminare la partita. Puoi scegliere il budget iniziale (300-2000 M€).
- **Sfida del giorno**: stesso seed per tutti nello stesso giorno (data secondo il fuso orario Europe/Rome, calcolata tramite hash32). Condividi la stringa seed `daily-YYYY-MM-DD` e il ruolo per confrontare le partite.
- **Tutorial**: sei passaggi saltabili, con una sovrapposizione grafica che evidenzia gli elementi da utilizzare.
- **Presentazione**: seed fisso `presentazione-2030`, Modalità prof attiva e sei tappe sulla mappa, controllate con le frecce sinistra e destra della tastiera (Esc per uscire).

## Durante la partita

- **Pausa caffè** (una volta per anno di gioco):
  - Differenziata Rush: trascina i rifiuti nei 5 contenitori corretti entro 30 secondi. Ottieni materiali.
  - Quiz fra gli anni: rispondi a 3 domande selezionate da un archivio di 40, con relative fonti. Ottieni RP.
  - Incast ra i mezzi: affronta 5 spostamenti tipici e scegli il mezzo di trasporto migliore. Ottieni consenso.
- **Barra laterale (Rail)**:
  - Mappa
  - Azioni (albero tecnologico)
  - Progetti
  - Enciclopedia (30 voci suddivise in 4 capitoli, sbloccate durante la partita)
  - Casi reali (16 schede sbloccabili, 8 concetti futuri e ispirazioni)
  - Report (esportazione in Markdown e download di una versione HTML stampabile)

## Schermata finale

Mostra:
- Archetipo della tua amministrazione.
- Titolo ironico.
- Voto finale.
- Grafico a linee degli indicatori E/S/G e della circolarità.
- Ruota R con il valore migliore e quello peggiore.
- Bibliografia delle fonti consultate durante la partita.
- Pulsante "Copia risultato".

**Tasto D**: mostra o nasconde il pannello di debug nascosto (modifica delle risorse, salto di un turno, attivazione forzata di un evento tramite ID ed esportazione dello stato in formato JSON).

Utilizzare esclusivamente per i test.

## Struttura del progetto

| Percorso | Funzione |
|---|---|
| `index.html` | Struttura principale dell'app: HUD, barra laterale, area della mappa, pannello, registro eventi e finestre di dialogo |
| `css/tokens.css` | Colori, spaziature, scala tipografica, bordi, angoli arrotondati e varianti del tema |
| `css/layout.css` | Griglia dell'interfaccia e breakpoint responsive |
| `css/components.css` | Componenti dell'interfaccia, stili della mappa, finestre di dialogo e componenti della fase 4 |
| `css/effects.css` | Grana della carta, retinature, adesivi, nastro adesivo, bordi strappati e animazioni |
| `js/config.js` | Tutti i valori di bilanciamento, congelati in profondità in `M4R.CONFIG` |
| `js/rng.js` | Generatore deterministico mulberry32 e hash FNV-1a per i seed |
| `js/data-*.js` | Dati relativi a municipi, azioni, eventi, fazioni, consulenti, missioni, testi, enciclopedia e fonti |
| `js/engine.js` | Motore di gioco puro: stato, azioni, eventi, indicatori, finali, voti, obiettivi e contenuti sbloccabili |
| `js/save.js` | Slot di salvataggio, salvataggio automatico, esportazione/importazione e impostazioni (chiavi `m4r:`) |
| `js/map.js` | Mappa SVG, livelli, minimappa e selezione |
| `js/ui.js` | HUD, pannelli, finestre di dialogo, modalità di gioco, tutorial, presentazione, debug, report e collegamento ai minigiochi |
| `js/audio.js` | Effetti sonori tramite Web Audio e traccia eurodance generata proceduralmente |
| `js/minigames.js` | Tre minigiochi su canvas, ciclo condiviso a intervallo fisso e canvas con supporto DPR |
| `js/report.js` | Generatori di report in Markdown e HTML stampabile |
| `js/main.js` | Avvio dell'applicazione |
| `tests/sim.js` | Test del nucleo deterministico, bot, dati e controlli QA tramite espressioni di ricerca |
| `docs/` | Fonti, corrispondenza con il documento di riferimento e guida per il team |
| `fonts/` | Font con licenze open source e relative licenze |
| `PROJECT_RULES.md` | Regole di gioco, documentazione delle fonti, layout e stile |

## Regole principali

- 16 turni, da Q1 2027 a Q4 2030 (modalità Campagna).
- Quattro livelli di difficoltà: Stagista, Assessore, Sindaco, Trenord in ritardo.
- Nove municipi (da M1 a M9), ciascuno con 14 statistiche.
- Indicatori: E (ambiente), S (sociale), G (governance), circolarità e ruota R a sei dimensioni. Si tratta di indici semplificati utilizzati nel gioco, non di dati ufficiali.
- Per vincere, al termine di Q4 2030, bisogna raggiungere almeno 65 punti in E, S e G e almeno 60 punti in circolarità.
- Si perde quando il consenso raggiunge 0 o scende sotto 0, oppure quando il budget scende sotto -150 M€.
- Ogni affermazione a carattere educativo rimanda a una fonte presente in `docs/SOURCES.md`. Gli elementi non verificati sono contrassegnati con "da verificare" oppure "ipotesi di gioco".
- Obiettivi: 22 condizioni logiche pure definite in `js/data-encyclopedia.js`; le relative finestre popup vengono mostrate una alla volta.

## Modificare i dati e il bilanciamento

- **Bilanciamento**: tutti i parametri di configurazione si trovano in `M4R.CONFIG` (`js/config.js`). Comprendono parametri di difficoltà, `gainMultiplier` e `negativeMultiplier` per ruolo, divisori del ciclo di circolarità, voti (`GRADES`), modalità (`MODES`), tempi e limiti dei minigiochi (`MINIGAMES`). Non inserire valori di bilanciamento direttamente nel motore o nei file dei dati.
- **Parametro di difficoltà**: `C.DIFFICULTIES[x].gainMultiplier` moltiplica gli incrementi positivi degli indicatori ottenuti tramite le azioni, in base al ruolo. È la principale leva di bilanciamento della FASE 4 e non modifica costi, manutenzione, decadimento o soglie.
- **Contenuti**: eventi, azioni, fonti e voci dell'enciclopedia sono strutturati come semplici dati. I modelli da copiare e incollare e le relative regole sono disponibili in `docs/TEAM_GUIDE.md`.
- Dopo ogni modifica, esegui i test. La tabella dei bot mostra le percentuali di vittoria rispetto agli obiettivi previsti:
  - Greedy: Stagista 60-80%, Assessore 35-55%, Sindaco 15-30%, Trenord in ritardo 3-10%.
  - Random: meno del 5%.

## Test

Esegui i controlli con Node:

```bash
node tests/sim.js
```

Se Node non è installato, puoi utilizzare Bun per eseguire lo stesso file:

```bash
bun tests/sim.js
```

`tests/sim.js` carica gli script nello stesso ordine di `index.html` e verifica:

- Struttura dell'interfaccia e ordine degli script.
- Regole relative ai file puri.
- Parametri di configurazione bloccati.
- RNG (generatore di numeri casuali).
- Elenchi dei dati (azioni, eventi, enciclopedia, casi reali, concetti futuri e obiettivi).
- Pipeline del motore di gioco e invarianti.
- Salvataggio e caricamento.
- Impostazioni e testi.
- Bot (1000 partite complete per ogni difficoltà, sia casuali sia greedy, oltre alle partite reckless).
- Generatori di report.
- Dati dei minigiochi e controlli QA tramite espressioni di ricerca.

Per eseguire un numero ridotto di partite durante il bilanciamento, utilizza:

```bash
M4R_GAMES=200 node tests/sim.js
```

## Font

I file presenti in `fonts/` contengono sottoinsiemi di font `.woff2` ospitati localmente e distribuiti con licenze open source:

- Anton (OFL 1.1).
- Permanent Marker (Apache 2.0).
- Space Mono (OFL 1.1).

I testi completi delle licenze si trovano accanto ai rispettivi file dei font.

Per ulteriori informazioni, consulta `fonts/README.txt`.

## Crediti

Le fonti sono elencate in `docs/SOURCES.md`.

Le ispirazioni provenienti da altri media compaiono esclusivamente come titoli nella finestra di dialogo "Casi reali".

Il gioco è un progetto scolastico e i dati utilizzati hanno carattere indicativo.
