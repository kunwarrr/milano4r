/* save.js - Save slots, autosave, checksummed export/import (M4R.SAVE). */
(function () {
  "use strict";
  const M4R = (globalThis.M4R = globalThis.M4R || {});
  const C = M4R.CONFIG;

  /* Fallback storage used when localStorage is blocked (private mode, strict file:// settings). */
  const memoryStore = {};

  /* Migration table keyed by the saveVersion it upgrades from. */
  const MIGRATIONS = {};

  function getStorage() {
    try {
      const probe = C.SAVE.KEY_PREFIX + "probe";
      globalThis.localStorage.setItem(probe, "1");
      globalThis.localStorage.removeItem(probe);
      return globalThis.localStorage;
    } catch (error) {
      return null;
    }
  }

  function readRaw(key) {
    const storage = getStorage();
    if (storage) {
      try {
        return storage.getItem(key);
      } catch (error) {
        return null;
      }
    }
    return Object.prototype.hasOwnProperty.call(memoryStore, key) ? memoryStore[key] : null;
  }

  function writeRaw(key, value) {
    const storage = getStorage();
    if (storage) {
      try {
        storage.setItem(key, value);
        return true;
      } catch (error) {
        memoryStore[key] = value;
        return false;
      }
    }
    memoryStore[key] = value;
    return true;
  }

  function removeRaw(key) {
    const storage = getStorage();
    if (storage) {
      try {
        storage.removeItem(key);
      } catch (error) {
        delete memoryStore[key];
      }
    }
    delete memoryStore[key];
  }

  function keyFor(slot) {
    if (slot === C.SAVE.AUTO_KEY) {
      return C.SAVE.KEY_PREFIX + "auto";
    }
    return C.SAVE.KEY_PREFIX + "slot:" + slot;
  }

  function validSlot(slot) {
    if (slot === C.SAVE.AUTO_KEY) {
      return true;
    }
    return Number.isInteger(slot) && slot >= 1 && slot <= C.SAVE.SLOT_COUNT;
  }

  /* Applies the migration table until the payload reaches the current save version. */
  function migrate(envelope) {
    if (!envelope || typeof envelope !== "object") {
      throw new Error("Salvataggio non valido: contenuto assente.");
    }
    let version = envelope.saveVersion;
    if (!Number.isInteger(version) || version < 1) {
      throw new Error("Salvataggio non valido: versione mancante.");
    }
    if (version > C.GAME.SAVE_VERSION) {
      throw new Error("Salvataggio creato da una versione più recente del gioco.");
    }
    let data = envelope;
    while (version < C.GAME.SAVE_VERSION) {
      const step = MIGRATIONS[version];
      if (typeof step !== "function") {
        throw new Error("Salvataggio non valido: migrazione dalla versione " + version + " assente.");
      }
      data = step(data);
      version += 1;
      data.saveVersion = version;
    }
    return data;
  }

  function validateState(state) {
    try {
      M4R.ENGINE.assertInvariants(state);
    } catch (error) {
      throw new Error("Salvataggio non valido: " + error.message);
    }
    return state;
  }

  /* Saves one state into a slot ("auto" or 1..3). Returns true on success. */
  function save(slot, state) {
    if (!validSlot(slot)) {
      throw new Error("Slot di salvataggio non valido: " + slot);
    }
    const envelope = { saveVersion: C.GAME.SAVE_VERSION, state: state };
    return writeRaw(keyFor(slot), JSON.stringify(envelope));
  }

  function autosave(state) {
    return save(C.SAVE.AUTO_KEY, state);
  }

  /* Loads a slot. Returns null when the slot is empty; throws a readable error when corrupt. */
  function load(slot) {
    if (!validSlot(slot)) {
      throw new Error("Slot di salvataggio non valido: " + slot);
    }
    const raw = readRaw(keyFor(slot));
    if (raw === null || raw === undefined) {
      return null;
    }
    let envelope;
    try {
      envelope = JSON.parse(raw);
    } catch (error) {
      throw new Error("Salvataggio rovinato: il testo non è JSON valido.");
    }
    const data = migrate(envelope);
    return validateState(data.state);
  }

  function clearSlot(slot) {
    if (!validSlot(slot)) {
      throw new Error("Slot di salvataggio non valido: " + slot);
    }
    removeRaw(keyFor(slot));
  }

  function hasSlot(slot) {
    const raw = readRaw(keyFor(slot));
    return raw !== null && raw !== undefined;
  }

  /* Lists slot metadata for the save dialog without exposing the whole state. */
  function listSlots() {
    const slots = [{ slot: C.SAVE.AUTO_KEY, label: "Autosave" }];
    for (let i = 1; i <= C.SAVE.SLOT_COUNT; i++) {
      slots.push({ slot: i, label: "Slot " + i });
    }
    return slots.map(function (entry) {
      const raw = readRaw(keyFor(entry.slot));
      const info = { slot: entry.slot, label: entry.label, exists: raw !== null && raw !== undefined };
      if (info.exists) {
        try {
          const envelope = JSON.parse(raw);
          const state = envelope.state;
          info.turn = state.turn;
          info.year = state.year;
          info.quarter = state.quarter;
          info.difficulty = state.difficulty;
          info.ending = state.ending;
        } catch (error) {
          info.corrupt = true;
        }
      }
      return info;
    });
  }

  /* FNV-1a over bytes, as 8 lowercase hex digits. */
  function checksumBytes(bytes) {
    let h = 0x811c9dc5;
    for (let i = 0; i < bytes.length; i++) {
      h ^= bytes[i];
      h = Math.imul(h, 0x01000193);
    }
    let hex = (h >>> 0).toString(16);
    while (hex.length < C.SAVE.CHECKSUM_LENGTH) {
      hex = "0" + hex;
    }
    return hex;
  }

  function checksumText(text) {
    return checksumBytes(new TextEncoder().encode(text));
  }

  function bytesToBase64(bytes) {
    let binary = "";
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return globalThis.btoa(binary);
  }

  function base64ToBytes(base64) {
    const binary = globalThis.atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  /* Export format: M4R1-<fnv1a of UTF-8 JSON>-<base64 of UTF-8 JSON envelope>. */
  function exportString(state) {
    validateState(state);
    const envelope = { saveVersion: C.GAME.SAVE_VERSION, state: state };
    const json = JSON.stringify(envelope);
    const bytes = new TextEncoder().encode(json);
    return C.SAVE.EXPORT_PREFIX + "-" + checksumBytes(bytes) + "-" + bytesToBase64(bytes);
  }

  function importString(text) {
    if (typeof text !== "string" || text.trim().length === 0) {
      throw new Error("Incolla un salvataggio esportato.");
    }
    const trimmed = text.trim();
    const firstDash = trimmed.indexOf("-");
    const secondDash = firstDash === -1 ? -1 : trimmed.indexOf("-", firstDash + 1);
    if (firstDash === -1 || secondDash === -1) {
      throw new Error("Formato non valido: manca il prefisso o il checksum.");
    }
    const prefix = trimmed.slice(0, firstDash);
    const checksum = trimmed.slice(firstDash + 1, secondDash).toLowerCase();
    const payload = trimmed.slice(secondDash + 1);
    if (prefix !== C.SAVE.EXPORT_PREFIX) {
      throw new Error("Formato non valido: il prefisso non è " + C.SAVE.EXPORT_PREFIX + ".");
    }
    let bytes;
    try {
      bytes = base64ToBytes(payload);
    } catch (error) {
      throw new Error("Testo non valido: la parte base64 è rovinata.");
    }
    if (checksumBytes(bytes) !== checksum) {
      throw new Error("Dati manomessi: il checksum non corrisponde.");
    }
    let envelope;
    try {
      envelope = JSON.parse(new TextDecoder().decode(bytes));
    } catch (error) {
      throw new Error("Dati non leggibili: il contenuto non è JSON valido.");
    }
    const data = migrate(envelope);
    return validateState(data.state);
  }

  /* Fills missing or bad settings values with defaults; clamps volumes and validates enums. */
  function sanitizeSettings(input) {
    const defaults = C.SAVE.DEFAULT_SETTINGS;
    const src = input && typeof input === "object" ? input : {};
    const levels = C.TEXT.TRASH_LEVELS;
    const sizes = C.TEXT.TEXT_SIZES;
    function boolOr(key) {
      return typeof src[key] === "boolean" ? src[key] : defaults[key];
    }
    function clampOr(key, min, max) {
      if (typeof src[key] !== "number" || !isFinite(src[key])) {
        return defaults[key];
      }
      return Math.min(max, Math.max(min, src[key]));
    }
    return {
      sensitiveEvents: boolOr("sensitiveEvents"),
      profMode: boolOr("profMode"),
      trashLevel: levels.indexOf(src.trashLevel) !== -1 ? src.trashLevel : defaults.trashLevel,
      noFlash: boolOr("noFlash"),
      musicVolume: clampOr("musicVolume", 0, 1),
      sfxVolume: clampOr("sfxVolume", 0, 1),
      textSize: sizes.indexOf(src.textSize) !== -1 ? src.textSize : defaults.textSize,
      highContrast: boolOr("highContrast"),
      muted: boolOr("muted")
    };
  }

  /* Loads UI settings stored under m4r:settings, with defaults for missing or bad data. */
  function loadSettings() {
    const raw = readRaw(C.SAVE.KEY_PREFIX + C.SAVE.SETTINGS_KEY);
    if (raw !== null && raw !== undefined) {
      try {
        return sanitizeSettings(JSON.parse(raw));
      } catch (error) {
        return sanitizeSettings(null);
      }
    }
    return sanitizeSettings(null);
  }

  /* Stores UI settings under m4r:settings. Modalità prof forces sensitive events off in the draw. */
  function saveSettings(settings) {
    const toStore = sanitizeSettings(settings);
    writeRaw(C.SAVE.KEY_PREFIX + C.SAVE.SETTINGS_KEY, JSON.stringify(toStore));
    return toStore;
  }

  M4R.SAVE = {
    save: save,
    loadSettings: loadSettings,
    saveSettings: saveSettings,
    autosave: autosave,
    load: load,
    clearSlot: clearSlot,
    hasSlot: hasSlot,
    listSlots: listSlots,
    exportString: exportString,
    importString: importString,
    checksumText: checksumText,
    migrate: migrate
  };
})();
