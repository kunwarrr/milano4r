# Sources

This file is the single source of truth for citations. `js/data-sources.js` mirrors it as `M4R.SOURCES`.

Status legend:
- `provided-by-user`: the teacher's brief, given by the user.
- `title-verified`: the title and link exist; content not read yet.
- `headline-verified`: the headline claim was verified; read the full item before quoting numbers.
- `exists`: the page exists; content not checked.
- `exists, not read`: the document exists; no claim taken from it yet.
- `unchecked-link`: link not checked; treat with care.

Rules: never invent citations, authors, DOIs, URLs, statistics or quotes. If a number is not in a listed source, write "dato indicativo" and set `sourceStatus` to `"to-verify"`. Model estimates must be worded as estimates, not as measured facts.

| ID | Citation | URL | Supports | Caution | Status |
| --- | --- | --- | --- | --- | --- |
| S00 | Teacher's brief "Riprogettare lo Spazio Urbano del Domani" (course material) | no URL | supports: the six urban models, the E/S/G criteria, the lists of real cases and futuristic projects, the four research questions | | provided-by-user |
| S01 | Konijnendijk C.C., "Evidence-based guidelines for greener, healthier, more resilient neighbourhoods: Introducing the 3-30-300 rule", Journal of Forestry Research, DOI 10.1007/s11676-022-01523-z | https://link.springer.com/content/pdf/10.1007/s11676-022-01523-z.pdf | supports: origin and definition of the 3-30-300 rule | | title-verified |
| S02 | Moreno C. et al., "Introducing the 15-Minute City: Sustainability, Resilience and Place Identity in Future Post-Pandemic Cities", Smart Cities 4(1), 2021 | https://www.mdpi.com/2624-6511/4/1/6 | supports: definition and aims of the 15-minute city | | title-verified |
| S03 | Mueller N. et al., "Changing the urban design of cities for health: The superblock model", Environment International, 2020 | https://www.pubmed.gov/31515043/ | supports: modelled health benefits of the Barcelona superblock model | caution: modelling study, so figures are estimates, not observed outcomes; check authors and year before citing | title-verified |
| S04 | ISGlobal, press release on the superblock study (about 700 premature deaths per year avoidable under the original plan) | https://www.isglobal.org/en/-/el-proyecto-original-de-las-supermanzanas-podria-evitar-cerca-de-700-muertes-prematuras-anuales-en-barcelona | supports: press release on the superblock study (about 700 premature deaths per year avoidable under the original plan) | caution: modelled estimate for the original plan, not what happened | headline-verified |
| S05 | Il Fatto Quotidiano, 16 January 2025, Bologna Città 30 first-year balance (fatalities roughly halved, no pedestrian deaths) | https://www.ilfattoquotidiano.it/2025/01/16/bologna-citta-30-bilancio-un-dimezzati-morti-nessun-pedone-ucciso-dati-news/7839416/ | supports: first-year balance of Bologna Città 30 (fatalities roughly halved, no pedestrian deaths) | caution: outlets report different reductions (about -40% to -49%), one year is short, an association is not proof of causation, and critics exist | headline-verified |
| S06 | Città metropolitana di Bologna, Rapporto incidentalità anno 2023 (ed. 2024) | https://cittametropolitana.bo.it/statistica/Engine/RAServeFile.php/f/Rapporto_incidentalit%E0_anno_2023_ed2024.pdf | supports: official road-crash statistics; use it to check S05 | | exists, not read |
| S07 | "Flood mitigation by permeable pavements in Chinese sponge city construction", Frontiers in Water, 2024, DOI 10.3389/frwa.2024.1406520 | https://www.frontiersin.org/articles/10.3389/frwa.2024.1406520/full | supports: permeable pavements as a sponge-city measure | caution: read before quoting numbers | title-verified |
| S08 | "Building climate resilience and water security in cities: lessons from the Sponge City of Wuhan, China" | https://eprints.whiterose.ac.uk/id/eprint/158437/1/Building-climate-resilience-and-water-security-in-cities-lessons-from-the-Sponge-City-of-Wuhan-China-final.pdf | supports: the Wuhan sponge-city case | caution: read before quoting numbers | title-verified |
| S09 | FAI, "La Goccia di Bovisa con i suoi gasometri" | https://fondoambiente.it/luoghi/la-goccia-di-bovisa-con-i-suoi-gasometri | supports: description of the Bovisa gasometers area in Milan | | exists |
| S10 | Politecnico di Milano, "Campus dei Gasometri" | https://www.polimi.it/il-politecnico/architetture-al-politecnico-di-milano/campus-dei-gasometri | supports: reuse of the Bovisa gasometers area | | exists |
| S11 | Wikipedia (it), "Bosco Verticale" | https://it.wikipedia.org/wiki/Bosco_Verticale | supports: general description of the Milan towers | caution: secondary source, prefer a primary one before presenting | unchecked-link |
