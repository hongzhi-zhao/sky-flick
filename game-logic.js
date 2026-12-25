/**
 * Sky Flick — pure game logic (no DOM).
 * Works in browser (window.SkyFlickLogic) and Node (module.exports).
 * All artwork/names are original; no third-party game assets are used.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.SkyFlickLogic = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const GAME_DURATION_MS = 60000;
  const TARGET_TYPES = {
    standard: { base: 10, radius: 34, lifetimeMs: 1600, weight: 0.68 },
    swift: { base: 25, radius: 22, lifetimeMs: 1050, weight: 0.24 },
    golden: { base: 50, radius: 26, lifetimeMs: 900, weight: 0.08 },
  };

  /** Deterministic RNG (mulberry32) so tests and replays are reproducible. */
  function createRng(seed) {
    let a = (seed >>> 0) || 1;
    return function rng() {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /** Difficulty ramps every 15 seconds: faster spawns, slightly smaller targets. */
  function difficultyAt(elapsedMs) {
    const phase = Math.min(3, Math.floor(Math.max(0, elapsedMs) / 15000));
    return {
      phase,
      spawnIntervalMs: [820, 680, 560, 460][phase],
      radiusScale: [1, 0.94, 0.88, 0.82][phase],
      maxConcurrent: [2, 3, 3, 4][phase],
    };
  }

  function pickType(rng) {
    const r = rng();
    let acc = 0;
    for (const [name, cfg] of Object.entries(TARGET_TYPES)) {
      acc += cfg.weight;
      if (r < acc) return name;
    }
    return 'standard';
  }

  function createGameState() {
    return {
      score: 0, hits: 0, misses: 0, expired: 0,
      combo: 0, bestCombo: 0,
      reactionTotalMs: 0, fastestMs: null,
      targets: [], nextId: 1,
      startedAt: null, endedAt: null,
    };
  }

  function spawnTarget(state, rng, nowMs, arena) {
    const diff = difficultyAt(nowMs - (state.startedAt ?? nowMs));
    if (state.targets.length >= diff.maxConcurrent) return null;
    const type = pickType(rng);
    const cfg = TARGET_TYPES[type];
    const radius = Math.max(14, Math.round(cfg.radius * diff.radiusScale));
    if (!(arena.width >= radius * 2 && arena.height >= radius * 2)) return null;
    const marginX = Math.min(radius + 8, arena.width / 2);
    const marginY = Math.min(radius + 8, arena.height / 2);
    const target = {
      id: state.nextId++,
      type,
      x: marginX + rng() * (arena.width - marginX * 2),
      y: marginY + rng() * (arena.height - marginY * 2),
      radius,
      bornAt: nowMs,
      expiresAt: nowMs + cfg.lifetimeMs,
      base: cfg.base,
    };
    state.targets.push(target);
    return target;
  }

  function hitTest(target, x, y) {
    const dx = x - target.x;
    const dy = y - target.y;
    return dx * dx + dy * dy <= target.radius * target.radius;
  }

  function findHit(state, x, y) {
    // Topmost (most recently spawned) target wins on overlap.
    for (let i = state.targets.length - 1; i >= 0; i--) {
      if (hitTest(state.targets[i], x, y)) return state.targets[i];
    }
    return null;
  }

  /** Reaction bonus: up to +10 for sub-300ms hits, fading to 0 at 900ms+. */
  function reactionBonus(reactionMs) {
    if (reactionMs <= 300) return 10;
    if (reactionMs >= 900) return 0;
    return Math.round(10 * (900 - reactionMs) / 600);
  }

  function applyHit(state, target, nowMs) {
    const idx = state.targets.findIndex((t) => t.id === target.id);
    if (idx === -1) return null;
    state.targets.splice(idx, 1);
    const reactionMs = Math.max(0, nowMs - target.bornAt);
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const comboBonus = state.combo >= 5 ? Math.min(15, (state.combo - 4) * 3) : 0;
    const gained = target.base + reactionBonus(reactionMs) + comboBonus;
    state.score += gained;
    state.hits += 1;
    state.reactionTotalMs += reactionMs;
    state.fastestMs = state.fastestMs === null ? reactionMs : Math.min(state.fastestMs, reactionMs);
    return { gained, reactionMs, comboBonus };
  }

  function applyMiss(state) {
    state.misses += 1;
    state.combo = 0;
    return { gained: 0 };
  }

  function expireTargets(state, nowMs) {
    const before = state.targets.length;
    state.targets = state.targets.filter((t) => t.expiresAt > nowMs);
    const expiredNow = before - state.targets.length;
    if (expiredNow > 0) {
      state.expired += expiredNow;
      state.combo = 0;
    }
    return expiredNow;
  }

  function accuracy(state) {
    const attempts = state.hits + state.misses + state.expired;
    return attempts === 0 ? 0 : state.hits / attempts;
  }

  function avgReactionMs(state) {
    return state.hits === 0 ? null : Math.round(state.reactionTotalMs / state.hits);
  }

  function gradeFor(score, acc) {
    if (score >= 1100 && acc >= 0.8) return 'S';
    if (score >= 800 && acc >= 0.7) return 'A';
    if (score >= 500 && acc >= 0.55) return 'B';
    if (score >= 250) return 'C';
    return 'D';
  }

  function summarize(state) {
    const acc = accuracy(state);
    return {
      score: state.score,
      hits: state.hits,
      misses: state.misses,
      expired: state.expired,
      accuracy: acc,
      avgReactionMs: avgReactionMs(state),
      fastestMs: state.fastestMs,
      bestCombo: state.bestCombo,
      grade: gradeFor(state.score, acc),
    };
  }

  const LEADERBOARD_MAX = 10;
  function insertScore(board, entry) {
    const clean = {
      name: String(entry.name || 'AAA').toUpperCase().replace(/[^A-Z0-9 ]/g, '').slice(0, 8) || 'AAA',
      score: Math.max(0, Math.round(entry.score || 0)),
      accuracy: Math.min(1, Math.max(0, entry.accuracy || 0)),
      grade: entry.grade || 'D',
      date: entry.date || new Date().toISOString().slice(0, 10),
    };
    const next = [...board, clean].sort((a, b) => b.score - a.score || b.accuracy - a.accuracy);
    return next.slice(0, LEADERBOARD_MAX);
  }

  function qualifies(board, score) {
    return board.length < LEADERBOARD_MAX || score > board[board.length - 1].score;
  }

  return {
    GAME_DURATION_MS, TARGET_TYPES, LEADERBOARD_MAX,
    createRng, difficultyAt, pickType, createGameState, spawnTarget,
    hitTest, findHit, reactionBonus, applyHit, applyMiss, expireTargets,
    accuracy, avgReactionMs, gradeFor, summarize, insertScore, qualifies,
  };
});
