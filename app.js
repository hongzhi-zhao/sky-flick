'use strict';
/* Sky Flick booth app — rendering/input layer. Rules live in game-logic.js. */
(function () {
  const L = window.SkyFlickLogic;
  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const BOARD_KEY = 'skyflick.leaderboard.v1';
  const SETTINGS_KEY = 'skyflick.settings.v1';

  function loadBoard() { try { return JSON.parse(localStorage.getItem(BOARD_KEY)) || []; } catch { return []; } }
  function saveBoard(b) { try { localStorage.setItem(BOARD_KEY, JSON.stringify(b)); } catch {} }
  function loadSettings() { try { return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}; } catch { return {}; } }
  function saveSettings(s) { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); } catch {} }

  // ---- Second-screen leaderboard mode: index.html?leaderboard=1 ----
  if (params.get('leaderboard') === '1') {
    document.body.innerHTML = '<div id="leaderboardOnly"><h1>Sky Flick — Daily Leaders</h1>' +
      '<p>Beat the top score at the booth. One minute. Every flick counts.</p><div id="lb"></div></div>';
    const render = () => {
      const b = loadBoard();
      $('lb').innerHTML = b.length ? boardTable(b) : '<p>No scores yet today. Be the first.</p>';
    };
    render();
    window.addEventListener('storage', render);
    setInterval(render, 3000);
    return;
  }

  function boardTable(board) {
    const rows = board.map((e, i) =>
      `<tr><td>${i + 1}</td><td>${e.name}</td><td class="num">${e.score}</td>` +
      `<td class="num">${Math.round(e.accuracy * 100)}%</td><td>${e.grade}</td></tr>`).join('');
    return `<table class="board"><thead><tr><th>#</th><th>Player</th><th class="num">Score</th>` +
      `<th class="num">Accuracy</th><th>Grade</th></tr></thead><tbody>${rows}</tbody></table>`;
  }

  const canvas = $('game');
  const ctx = canvas.getContext('2d');
  const settings = Object.assign({ sound: true, reducedMotion: false }, loadSettings());
  let state = L.createGameState();
  let rng = L.createRng((Date.now() % 2147483647) || 1);
  let mode = 'attract'; // attract | countdown | playing | paused | ended
  let lastSpawn = 0, rafId = null, idleTimer = null, lastSummary = null;
  let flashes = []; // {x,y,text,color,until}
  let clouds = Array.from({ length: 7 }, (_, i) => ({ x: (i * 173) % 1000, y: 30 + (i * 67) % 180, s: 0.7 + (i % 3) * 0.25, v: 6 + i * 2 }));

  function arena() { return { width: canvas.clientWidth, height: canvas.clientHeight }; }
  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);

  // Tiny WebAudio blips (no audio files, works offline). Sound can be muted.
  let audioCtx = null;
  function blip(freq, dur) {
    if (!settings.sound) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const o = audioCtx.createOscillator(); const g = audioCtx.createGain();
      o.frequency.value = freq; o.type = 'sine';
      g.gain.setValueAtTime(0.12, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      o.connect(g).connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + dur);
    } catch {}
  }

  function updateHud(nowMs) {
    const left = mode === 'playing' || mode === 'paused'
      ? Math.max(0, L.GAME_DURATION_MS - (nowMs - state.startedAt)) : L.GAME_DURATION_MS;
    $('hudTime').textContent = (left / 1000).toFixed(1);
    $('hudScore').textContent = state.score;
    $('hudCombo').textContent = 'x' + state.combo;
    const att = state.hits + state.misses + state.expired;
    $('hudAcc').textContent = att ? Math.round((state.hits / att) * 100) + '%' : '—';
  }

  function drawTarget(t, nowMs) {
    const age = nowMs - t.bornAt;
    const scaleIn = settings.reducedMotion ? 1 : Math.max(0, Math.min(1, age / 120));
    const r = t.radius * scaleIn;
    const lifeLeft = Math.max(0, (t.expiresAt - nowMs) / (t.expiresAt - t.bornAt));
    ctx.save();
    ctx.translate(t.x, t.y);
    if (t.type === 'golden') {
      ctx.fillStyle = '#ffcf3f'; ctx.strokeStyle = '#b8860b';
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const ang = (Math.PI / 5) * i - Math.PI / 2;
        const rad = i % 2 === 0 ? r : r * 0.45;
        ctx[i === 0 ? 'moveTo' : 'lineTo'](Math.cos(ang) * rad, Math.sin(ang) * rad);
      }
      ctx.closePath(); ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
    } else if (t.type === 'swift') {
      ctx.fillStyle = '#7c4dff'; ctx.strokeStyle = '#311b92';
      ctx.beginPath();
      ctx.moveTo(0, -r); ctx.lineTo(r, 0); ctx.lineTo(0, r); ctx.lineTo(-r, 0);
      ctx.closePath(); ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#e5484d'; ctx.strokeStyle = '#7f1d1d';
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e5484d'; ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2); ctx.fill();
    }
    // Lifetime ring (also a non-color cue for accessibility)
    ctx.strokeStyle = 'rgba(11,30,58,.55)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, r + 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * lifeLeft); ctx.stroke();
    ctx.restore();
  }

  function draw(nowMs, dtMs) {
    const { width, height } = arena();
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#7ec8ff'); grad.addColorStop(1, '#d9f2ff');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, width, height);
    // Original cloud shapes (simple ellipses), slow parallax unless reduced motion.
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    for (const c of clouds) {
      if (!settings.reducedMotion) c.x += (c.v * dtMs) / 1000;
      if (c.x > width + 120) c.x = -120;
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, 52 * c.s, 20 * c.s, 0, 0, Math.PI * 2);
      ctx.ellipse(c.x + 34 * c.s, c.y + 4, 36 * c.s, 15 * c.s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const t of state.targets) drawTarget(t, nowMs);
    flashes = flashes.filter((f) => f.until > nowMs);
    ctx.font = '800 22px system-ui'; ctx.textAlign = 'center';
    for (const f of flashes) {
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y - (settings.reducedMotion ? 0 : (f.until - nowMs) / 12));
    }
  }

  let lastFrame = 0;
  function loop(nowMs) {
    const dt = lastFrame ? nowMs - lastFrame : 16;
    lastFrame = nowMs;
    if (mode === 'playing') {
      L.expireTargets(state, nowMs);
      const elapsed = nowMs - state.startedAt;
      if (elapsed >= L.GAME_DURATION_MS) { endGame(nowMs); }
      else if (nowMs - lastSpawn >= L.difficultyAt(elapsed).spawnIntervalMs) {
        if (L.spawnTarget(state, rng, nowMs, arena())) lastSpawn = nowMs;
      }
      updateHud(nowMs);
    }
    draw(nowMs, dt);
    rafId = requestAnimationFrame(loop);
  }

  function show(id) {
    for (const el of document.querySelectorAll('.overlay')) el.hidden = el.id !== id;
    if (!id) for (const el of document.querySelectorAll('.overlay')) el.hidden = true;
  }

  function toAttract() {
    mode = 'attract';
    state = L.createGameState();
    $('attractBoard').innerHTML = loadBoard().length ? boardTable(loadBoard()) : '<p>No scores yet today.</p>';
    const best = loadBoard()[0];
    $('dailyBest').textContent = best ? `Daily best: ${best.score} by ${best.name}` : 'Be the first on today\u2019s board.';
    show('attractScreen'); updateHud(performance.now());
    clearTimeout(idleTimer);
  }

  function startCountdown() {
    clearTimeout(idleTimer);
    state = L.createGameState();
    rng = L.createRng((Date.now() % 2147483647) || 1);
    mode = 'countdown'; show(null);
    const cd = $('countdown'); cd.hidden = false;
    let n = 3; cd.textContent = n; blip(440, 0.12);
    const tick = () => {
      n -= 1;
      if (n > 0) { cd.textContent = n; blip(440, 0.12); setTimeout(tick, 650); }
      else {
        cd.textContent = 'GO!'; blip(880, 0.18);
        setTimeout(() => { cd.hidden = true; beginPlay(); }, 420);
      }
    };
    setTimeout(tick, 650);
  }

  function beginPlay() {
    mode = 'playing';
    state.startedAt = performance.now();
    lastSpawn = 0;
    L.spawnTarget(state, rng, state.startedAt, arena());
    lastSpawn = state.startedAt;
    updateHud(state.startedAt);
  }

  function endGame(nowMs) {
    mode = 'ended';
    state.endedAt = nowMs;
    state.targets = [];
    lastSummary = L.summarize(state);
    $('endGrade').textContent = lastSummary.grade;
    $('endScore').textContent = lastSummary.score;
    $('endAcc').textContent = Math.round(lastSummary.accuracy * 100) + '%';
    $('endAvg').textContent = lastSummary.avgReactionMs === null ? '—' : lastSummary.avgReactionMs + ' ms';
    $('endFast').textContent = lastSummary.fastestMs === null ? '—' : Math.round(lastSummary.fastestMs) + ' ms';
    $('endCombo').textContent = 'x' + lastSummary.bestCombo;
    $('endHits').textContent = `${lastSummary.hits} hits · ${lastSummary.misses} miss · ${lastSummary.expired} expired`;
    const canSave = L.qualifies(loadBoard(), lastSummary.score) && lastSummary.score > 0;
    $('saveRow').style.display = canSave ? '' : 'none';
    $('endBoard').innerHTML = boardTable(loadBoard());
    show('endScreen'); updateHud(nowMs);
    blip(660, 0.15); setTimeout(() => blip(880, 0.2), 140);
    // Booth auto-reset: return to attract screen if nobody interacts.
    idleTimer = setTimeout(toAttract, 30000);
  }

  function pointerPos(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (mode !== 'playing') return;
    const nowMs = performance.now();
    const { x, y } = pointerPos(e);
    const hit = L.findHit(state, x, y);
    if (hit) {
      const res = L.applyHit(state, hit, nowMs);
      flashes.push({ x, y, text: '+' + res.gained, color: '#0b6e3f', until: nowMs + 550 });
      blip(hit.type === 'golden' ? 990 : 660, 0.08);
      // Keep the arena lively: replace the hit target immediately if a slot is free.
      L.spawnTarget(state, rng, nowMs, arena());
    } else {
      L.applyMiss(state);
      flashes.push({ x, y, text: 'MISS', color: '#b42318', until: nowMs + 450 });
      blip(180, 0.1);
    }
    updateHud(nowMs);
  });

  function togglePause() {
    if (mode === 'playing') {
      mode = 'paused'; state.pausedAt = performance.now();
      $('pauseBtn').textContent = 'Resume'; show('pauseScreen');
    } else if (mode === 'paused') {
      const shift = performance.now() - state.pausedAt;
      state.startedAt += shift;
      for (const t of state.targets) { t.bornAt += shift; t.expiresAt += shift; }
      mode = 'playing'; $('pauseBtn').textContent = 'Pause'; show(null);
    }
  }

  $('startBtn').addEventListener('click', startCountdown);
  $('againBtn').addEventListener('click', startCountdown);
  $('attractBtn').addEventListener('click', toAttract);
  $('pauseBtn').addEventListener('click', togglePause);
  $('resumeBtn').addEventListener('click', togglePause);
  $('resetBtn').addEventListener('click', toAttract);
  $('saveBtn').addEventListener('click', () => {
    if (!lastSummary) return;
    const name = ($('initials').value || 'AAA').trim() || 'AAA';
    saveBoard(L.insertScore(loadBoard(), { name, score: lastSummary.score, accuracy: lastSummary.accuracy, grade: lastSummary.grade }));
    $('saveRow').style.display = 'none';
    $('endBoard').innerHTML = boardTable(loadBoard());
    clearTimeout(idleTimer); idleTimer = setTimeout(toAttract, 30000);
  });
  $('soundBtn').addEventListener('click', () => {
    settings.sound = !settings.sound; saveSettings(settings);
    $('soundBtn').textContent = 'Sound: ' + (settings.sound ? 'On' : 'Off');
  });
  $('motionBtn').addEventListener('click', () => {
    settings.reducedMotion = !settings.reducedMotion; saveSettings(settings);
    $('motionBtn').textContent = 'Motion: ' + (settings.reducedMotion ? 'Reduced' : 'Full');
  });
  $('clearBtn').addEventListener('click', () => {
    if (confirm('Clear the local leaderboard? (Booth operator)')) { saveBoard([]); toAttract(); }
  });
  $('fsBtn').addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(() => {});
  });
  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      e.preventDefault();
      if (mode === 'attract' || mode === 'ended') startCountdown();
    } else if (e.key.toLowerCase() === 'p') togglePause();
    else if (e.key.toLowerCase() === 'r' && mode !== 'playing') toAttract();
  });

  $('soundBtn').textContent = 'Sound: ' + (settings.sound ? 'On' : 'Off');
  $('motionBtn').textContent = 'Motion: ' + (settings.reducedMotion ? 'Reduced' : 'Full');
  resize();
  toAttract();
  rafId = requestAnimationFrame(loop);
})();
