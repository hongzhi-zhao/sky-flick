'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../game-logic.js');

const ARENA = { width: 900, height: 520 };

test('deterministic RNG repeats for same seed', () => {
  const a = L.createRng(42); const b = L.createRng(42);
  assert.deepEqual([a(), a(), a()], [b(), b(), b()]);
});

test('difficulty ramps: spawn interval shrinks, concurrency grows', () => {
  const d0 = L.difficultyAt(0); const d3 = L.difficultyAt(45000);
  assert.ok(d3.spawnIntervalMs < d0.spawnIntervalMs);
  assert.ok(d3.maxConcurrent >= d0.maxConcurrent);
  assert.ok(d3.radiusScale < d0.radiusScale);
  assert.equal(L.difficultyAt(999999).phase, 3);
});

test('spawn respects maxConcurrent and arena margins', () => {
  const s = L.createGameState(); s.startedAt = 0;
  const rng = L.createRng(7);
  for (let i = 0; i < 10; i++) L.spawnTarget(s, rng, 100, ARENA);
  assert.equal(s.targets.length, L.difficultyAt(100).maxConcurrent);
  for (const t of s.targets) {
    assert.ok(t.x >= t.radius && t.x <= ARENA.width - t.radius);
    assert.ok(t.y >= t.radius && t.y <= ARENA.height - t.radius);
    assert.ok(t.expiresAt > t.bornAt);
  }
});

test('spawns fit small arenas and are skipped when the target cannot fit', () => {
  for (const arena of [{ width: 68, height: 68 }, { width: 70, height: 120 }, { width: 120, height: 70 }]) {
    const s = L.createGameState();
    const values = [0, 0.999, 0.999];
    const t = L.spawnTarget(s, () => values.shift(), 0, arena);
    assert.ok(t);
    assert.ok(t.x >= t.radius && t.x <= arena.width - t.radius);
    assert.ok(t.y >= t.radius && t.y <= arena.height - t.radius);
  }
  for (const arena of [{ width: 67, height: 120 }, { width: 120, height: 67 }]) {
    const s = L.createGameState();
    assert.equal(L.spawnTarget(s, () => 0, 0, arena), null);
    assert.equal(s.targets.length, 0);
    assert.equal(s.nextId, 1);
  }
});

test('hit test geometry: center hits, far point misses, edge inclusive', () => {
  const t = { x: 100, y: 100, radius: 30 };
  assert.equal(L.hitTest(t, 100, 100), true);
  assert.equal(L.hitTest(t, 130, 100), true);
  assert.equal(L.hitTest(t, 200, 100), false);
});

test('scoring: base + reaction bonus + combo bonus from 5th hit', () => {
  const s = L.createGameState(); s.startedAt = 0;
  const mk = (id) => ({ id, type: 'standard', x: 0, y: 0, radius: 30, bornAt: 0, expiresAt: 9999, base: 10 });
  let last;
  for (let i = 1; i <= 5; i++) { s.targets.push(mk(i)); last = L.applyHit(s, mk(i), 200); }
  // 5th hit: 10 base + 10 fast bonus + 3 combo bonus = 23
  assert.equal(last.gained, 23);
  assert.equal(s.hits, 5);
  assert.equal(s.bestCombo, 5);
  assert.equal(L.avgReactionMs(s), 200);
});

test('reaction bonus fades with slower reactions', () => {
  assert.equal(L.reactionBonus(200), 10);
  assert.equal(L.reactionBonus(900), 0);
  assert.ok(L.reactionBonus(600) > 0 && L.reactionBonus(600) < 10);
});

test('miss and expiry reset combo; expiry counts separately', () => {
  const s = L.createGameState(); s.startedAt = 0;
  s.combo = 4;
  L.applyMiss(s);
  assert.equal(s.combo, 0); assert.equal(s.misses, 1);
  s.combo = 3;
  s.targets.push({ id: 1, expiresAt: 500 }, { id: 2, expiresAt: 5000 });
  assert.equal(L.expireTargets(s, 1000), 1);
  assert.equal(s.expired, 1); assert.equal(s.combo, 0);
  assert.equal(s.targets.length, 1);
});

test('accuracy, summary and grades', () => {
  const s = L.createGameState();
  s.hits = 8; s.misses = 1; s.expired = 1; s.score = 1200; s.reactionTotalMs = 2400;
  const sum = L.summarize(s);
  assert.equal(sum.accuracy, 0.8);
  assert.equal(sum.avgReactionMs, 300);
  assert.equal(sum.grade, 'S');
  assert.equal(L.gradeFor(100, 0.9), 'D');
  assert.equal(L.gradeFor(500, 0.5), 'C'); // high score, low accuracy cannot reach A
});

test('leaderboard sorts, caps at 10, sanitizes names', () => {
  let board = [];
  for (let i = 0; i < 12; i++) board = L.insertScore(board, { name: 'p' + i + '!!', score: i * 10, accuracy: 0.5 });
  assert.equal(board.length, 10);
  assert.equal(board[0].score, 110);
  assert.ok(board.every((e) => /^[A-Z0-9 ]+$/.test(e.name)));
  assert.equal(L.qualifies(board, 5), false);
  assert.equal(L.qualifies(board, 500), true);
});

test('simulated 60s session: invariants hold end-to-end', () => {
  const rng = L.createRng(2026);
  const s = L.createGameState(); s.startedAt = 0;
  let lastSpawn = -9999;
  for (let now = 0; now <= L.GAME_DURATION_MS; now += 50) {
    L.expireTargets(s, now);
    if (now - lastSpawn >= L.difficultyAt(now).spawnIntervalMs) {
      if (L.spawnTarget(s, rng, now, ARENA)) lastSpawn = now;
    }
    // Simulated player: hits the oldest target with 75% probability after 250ms.
    const t = s.targets[0];
    if (t && now - t.bornAt >= 250) {
      if (rng() < 0.75) L.applyHit(s, t, now); else { L.applyMiss(s); s.targets.shift(); }
    }
  }
  const sum = L.summarize(s);
  assert.ok(sum.score > 0, 'player should score');
  assert.ok(sum.hits > 10, 'expected many hits, got ' + sum.hits);
  assert.ok(sum.accuracy > 0 && sum.accuracy <= 1);
  assert.ok(sum.avgReactionMs >= 250);
  assert.ok(['S', 'A', 'B', 'C', 'D'].includes(sum.grade));
});

test('applyHit on unknown target is a safe no-op', () => {
  const s = L.createGameState();
  assert.equal(L.applyHit(s, { id: 999, bornAt: 0, base: 10 }, 100), null);
  assert.equal(s.score, 0);
});
