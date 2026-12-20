/* data-sources.js - Source registry mirrored from docs/SOURCES.md (M4R.SOURCES). */
(function () {
  "use strict";
  const M4R = (globalThis.M4R = globalThis.M4R || {});

  M4R.SOURCES = {
    S00: {
      id: "S00",
      citation: "Teacher's brief \"Riprogettare lo Spazio Urbano del Domani\" (course material)",
      url: "",
      supports: "supports: the six urban models, the E/S/G criteria, the lists of real cases and futuristic projects, the four research questions",
      caution: "",
      status: "provided-by-user"
    },
    S01: {
      id: "S01",
      citation: "Konijnendijk C.C., \"Evidence-based guidelines for greener, healthier, more resilient neighbourhoods: Introducing the 3-30-300 rule\", Journal of Forestry Research, DOI 10.1007/s11676-022-01523-z",
      url: "https://link.springer.com/content/pdf/10.1007/s11676-022-01523-z.pdf",
      supports: "supports: origin and definition of the 3-30-300 rule",
      caution: "",
      status: "title-verified"
    },
    S02: {
      id: "S02",
      citation: "Moreno C. et al., \"Introducing the 15-Minute City: Sustainability, Resilience and Place Identity in Future Post-Pandemic Cities\", Smart Cities 4(1), 2021",
      url: "https://www.mdpi.com/2624-6511/4/1/6",
      supports: "supports: definition and aims of the 15-minute city",
      caution: "",
      status: "title-verified"
    },
    S03: {
      id: "S03",
      citation: "Mueller N. et al., \"Changing the urban design of cities for health: The superblock model\", Environment International, 2020",
      url: "https://www.pubmed.gov/31515043/",
      supports: "supports: modelled health benefits of the Barcelona superblock model",
      caution: "modelling study, so figures are estimates, not observed outcomes; check authors and year before citing",
      status: "title-verified"
    },
    S04: {
      id: "S04",
      citation: "ISGlobal, press release on the superblock study (about 700 premature deaths per year avoidable under the original plan)",
      url: "https://www.isglobal.org/en/-/el-proyecto-original-de-las-supermanzanas-podria-evitar-cerca-de-700-muertes-prematuras-anuales-en-barcelona",
      supports: "press release on the superblock study (about 700 premature deaths per year avoidable under the original plan)",
      caution: "modelled estimate for the original plan, not what happened",
      status: "headline-verified"
    },
    S05: {
      id: "S05",
      citation: "Il Fatto Quotidiano, 16 January 2025, Bologna Città 30 first-year balance (fatalities roughly halved, no pedestrian deaths)",
      url: "https://www.ilfattoquotidiano.it/2025/01/16/bologna-citta-30-bilancio-un-dimezzati-morti-nessun-pedone-ucciso-dati-news/7839416/",
      supports: "first-year balance of Bologna Città 30 (fatalities roughly halved, no pedestrian deaths)",
      caution: "outlets report different reductions (about -40% to -49%), one year is short, an association is not proof of causation, and critics exist",
      status: "headline-verified"
    },
    S06: {
      id: "S06",
      citation: "Città metropolitana di Bologna, Rapporto incidentalità anno 2023 (ed. 2024)",
      url: "https://cittametropolitana.bo.it/statistica/Engine/RAServeFile.php/f/Rapporto_incidentalit%E0_anno_2023_ed2024.pdf",
      supports: "supports: official road-crash statistics; use it to check S05",
      caution: "",
      status: "exists, not read"
    },
    S07: {
      id: "S07",
      citation: "\"Flood mitigation by permeable pavements in Chinese sponge city construction\", Frontiers in Water, 2024, DOI 10.3389/frwa.2024.1406520",
      url: "https://www.frontiersin.org/articles/10.3389/frwa.2024.1406520/full",
      supports: "supports: permeable pavements as a sponge-city measure",
      caution: "read before quoting numbers",
      status: "title-verified"
    },
    S08: {
      id: "S08",
      citation: "\"Building climate resilience and water security in cities: lessons from the Sponge City of Wuhan, China\"",
      url: "https://eprints.whiterose.ac.uk/id/eprint/158437/1/Building-climate-resilience-and-water-security-in-cities-lessons-from-the-Sponge-City-of-Wuhan-China-final.pdf",
      supports: "supports: the Wuhan sponge-city case",
      caution: "read before quoting numbers",
      status: "title-verified"
    },
    S09: {
      id: "S09",
      citation: "FAI, \"La Goccia di Bovisa con i suoi gasometri\"",
      url: "https://fondoambiente.it/luoghi/la-goccia-di-bovisa-con-i-suoi-gasometri",
      supports: "supports: description of the Bovisa gasometers area in Milan",
      caution: "",
      status: "exists"
    },
    S10: {
      id: "S10",
      citation: "Politecnico di Milano, \"Campus dei Gasometri\"",
      url: "https://www.polimi.it/il-politecnico/architetture-al-politecnico-di-milano/campus-dei-gasometri",
      supports: "supports: reuse of the Bovisa gasometers area",
      caution: "",
      status: "exists"
    },
    S11: {
      id: "S11",
      citation: "Wikipedia (it), \"Bosco Verticale\"",
      url: "https://it.wikipedia.org/wiki/Bosco_Verticale",
      supports: "supports: general description of the Milan towers",
      caution: "secondary source, prefer a primary one before presenting",
      status: "unchecked-link"
    }
  };
})();
