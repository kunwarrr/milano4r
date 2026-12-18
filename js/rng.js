/* rng.js - Deterministic mulberry32 generator and FNV-1a seed hash (M4R.RNG). */
(function () {
  "use strict";
  const M4R = (globalThis.M4R = globalThis.M4R || {});

  const UINT32_RANGE = 4294967296;
  const MULBERRY_INCREMENT = 0x6d2b79f5;
  const FNV_OFFSET_BASIS = 0x811c9dc5;
  const FNV_PRIME = 0x01000193;

  /* Advances state.rngState by one mulberry32 step and returns a uint32. */
  function nextUint32(state) {
    if (!state || typeof state !== "object" || !Number.isInteger(state.rngState)) {
      throw new Error("RNG state must be an object with an integer rngState");
    }
    state.rngState = (state.rngState + MULBERRY_INCREMENT) >>> 0;
    let t = state.rngState;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (t ^ (t >>> 14)) >>> 0;
  }

  /* Returns a float in [0, 1). */
  function float(state) {
    return nextUint32(state) / UINT32_RANGE;
  }

  /* Returns an integer in [min, max], both bounds included. */
  function int(state, min, max) {
    if (!Number.isInteger(min) || !Number.isInteger(max) || max < min) {
      throw new Error("RNG.int needs integer bounds with min <= max");
    }
    return min + Math.floor(float(state) * (max - min + 1));
  }

  /* Returns one element of a non-empty array, or undefined for an empty array. */
  function pick(state, array) {
    if (!Array.isArray(array) || array.length === 0) {
      return undefined;
    }
    return array[int(state, 0, array.length - 1)];
  }

  /* Returns one item chosen by weight; non-positive weights are never chosen. */
  function weighted(state, items, weightFn) {
    if (!Array.isArray(items) || items.length === 0) {
      return undefined;
    }
    const weights = [];
    let total = 0;
    for (const item of items) {
      const raw = Number(weightFn(item));
      const weight = Number.isFinite(raw) && raw > 0 ? raw : 0;
      weights.push(weight);
      total += weight;
    }
    if (total <= 0) {
      return pick(state, items);
    }
    const roll = float(state) * total;
    let acc = 0;
    for (let i = 0; i < items.length; i++) {
      acc += weights[i];
      if (roll < acc) {
        return items[i];
      }
    }
    return items[items.length - 1];
  }

  /* Returns a new array shuffled with Fisher-Yates; the input is not changed. */
  function shuffle(state, array) {
    const copy = array.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = int(state, 0, i);
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  /* Returns the FNV-1a 32-bit hash of a string, used for seeds. */
  function hash32(string) {
    const text = String(string);
    let h = FNV_OFFSET_BASIS;
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, FNV_PRIME);
    }
    return h >>> 0;
  }

  M4R.RNG = { float, int, pick, weighted, shuffle, hash32 };
})();
