// Lantern Alley — game state, input, HUD and the stage renderer.
// Two 600x500 panels sit side by side; the right one is painted with
// every difference switched on, the left with none.
import { SCENES } from "./scenes.js";
import { playFound, playWrong, playHint, playWin, playTick } from "./audio.js";

const PANEL_W = 600, PANEL_H = 500;
const PANEL_X = [14, 626], PANEL_Y = 36;
const $ = (id) => document.getElementById(id);
const canvas = $("stage");
const ctx = canvas.getContext("2d");

const freshScene = (scene) => ({
  found: new Set(), foundAt: new Map(), hints: 3,
  timeLeft: scene.seconds, wrong: 0, done: false,
});
const state = {
  sceneIdx: 0,
  scenes: SCENES.map(freshScene),
  score: 0, streak: 0, paused: false, over: false,
  wrongMarks: [], hintPulse: null, lastTickSecond: -1,
  ring: { panel: 1, x: 300, y: 250, visible: false },
  startedAt: performance.now(),
};
const scene = () => SCENES[state.sceneIdx];
const run = () => state.scenes[state.sceneIdx];
const remaining = () => scene().diffs.length - run().found.size;

function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function buildTabs() {
  const tabs = $("sceneTabs");
  tabs.innerHTML = "";
  SCENES.forEach((sc, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    const r = state.scenes[i];
    btn.innerHTML = `${i + 1}. ${sc.short}<small>${r.done ? "★ clear" : `${r.found.size}/${sc.diffs.length} found`}</small>`;
    btn.className = (i === state.sceneIdx ? "active " : "") + (r.done ? "done" : "");
    btn.addEventListener("click", () => goScene(i));
    tabs.appendChild(btn);
  });
}

function syncHud(message) {
  $("leftCount").textContent = remaining();
  $("score").textContent = state.score.toLocaleString("en-US");
  $("streak").textContent = state.streak > 1 ? `🔥×${state.streak}` : "×1";
  $("clock").textContent = fmtTime(run().timeLeft);
  $("clock").className = run().timeLeft <= 20 && !run().done ? "low" : "";
  $("hintsLeft").textContent = run().hints;
  $("timerFill").style.width = `${(run().timeLeft / scene().seconds) * 100}%`;
  if (message) $("message").textContent = message;
  const chips = $("foundChips");
  chips.innerHTML = "";
  for (const diff of scene().diffs)
    if (run().found.has(diff.id)) {
      const chip = document.createElement("span");
      chip.textContent = `✓ ${diff.label}`;
      chips.appendChild(chip);
    }
  buildTabs();
}

function goScene(i) {
  state.sceneIdx = i;
  state.paused = false;
  state.over = false;
  state.wrongMarks = [];
  state.hintPulse = null;
  $("overlay").hidden = true;
  $("pauseBtn").textContent = "Pause";
  syncHud(`${scene().name}: ${remaining()} sneaky changes hide in the right-hand picture.`);
  canvas.focus();
}

function guess(panel, x, y) {
  if (state.paused || state.over || run().done) return;
  const hit = scene().diffs
    .filter((diff) => !run().found.has(diff.id))
    .map((diff) => ({ diff, dist: Math.hypot(diff.x - x, diff.y - y) }))
    .filter(({ diff, dist }) => dist <= diff.r + 8)
    .sort((a, b) => a.dist - b.dist)[0];
  if (hit) {
    const { diff } = hit;
    run().found.add(diff.id);
    run().foundAt.set(diff.id, performance.now());
    state.streak += 1;
    const points = 100 + 25 * Math.min(state.streak - 1, 8);
    state.score += points;
    playFound(state.streak);
    if (remaining() === 0) return finishScene();
    syncHud(`Found it — ${diff.label}! +${points} points. ${remaining()} to go.`);
  } else {
    const already = scene().diffs.some(
      (diff) => run().found.has(diff.id) && Math.hypot(diff.x - x, diff.y - y) <= diff.r + 8);
    if (already) { syncHud("That change is already ringed — hunt for the others."); return; }
    state.streak = 0;
    state.score = Math.max(0, state.score - 50);
    run().wrong += 1;
    run().timeLeft = Math.max(0, run().timeLeft - 5);
    state.wrongMarks.push({ panel, x, y, at: performance.now() });
    playWrong();
    syncHud("No change there — minus 5 seconds. Compare the same spot in both pictures.");
  }
}

function useHint() {
  if (state.paused || state.over || run().done) return;
  const left = scene().diffs.filter((diff) => !run().found.has(diff.id));
  if (!left.length) return;
  if (run().hints <= 0) { syncHud("No hints left in this scene — trust your eyes!"); return; }
  run().hints -= 1;
  state.score = Math.max(0, state.score - 150);
  state.hintPulse = { diff: left[0], at: performance.now() };
  playHint();
  syncHud("The pulsing ring is hiding a change. −150 points.");
}

function finishScene() {
  run().done = true;
  const bonus = Math.round(run().timeLeft) * 5;
  state.score += bonus;
  playWin();
  const allDone = state.scenes.every((r) => r.done);
  const stars = run().wrong === 0 && run().hints === 3 ? "★★★" : run().wrong <= 3 ? "★★☆" : "★☆☆";
  $("overlayTitle").textContent = allDone ? "Master Spotter!" : `${scene().name} clear!`;
  $("overlayText").innerHTML =
    `${stars}<br>All ${scene().diffs.length} changes found with ${fmtTime(run().timeLeft)} to spare.` +
    `<br>Time bonus +${bonus} · Score ${state.score.toLocaleString("en-US")}` +
    (allDone ? "<br>You cleared all four scenes — 36 sneaky changes!" : "");
  $("overlayBtn").textContent = allDone ? "Play again" : "Next scene";
  $("overlay").hidden = false;
  syncHud(`Scene clear! ${stars}`);
}

function timeOut() {
  state.over = true;
  $("overlayTitle").textContent = "Time's up!";
  $("overlayText").innerHTML =
    `${remaining()} changes stayed hidden in ${scene().name}.<br>The rings show the ones you found — try the scene again.`;
  $("overlayBtn").textContent = "Retry scene";
  $("overlay").hidden = false;
  syncHud("Time's up — retry the scene when ready.");
}

function restartScene() {
  state.scenes[state.sceneIdx] = freshScene(scene());
  state.streak = 0;
  goScene(state.sceneIdx);
}

function togglePause() {
  if (run().done || state.over) return;
  state.paused = !state.paused;
  $("pauseBtn").textContent = state.paused ? "Resume" : "Pause";
  if (state.paused) {
    $("overlayTitle").textContent = "Paused";
    $("overlayText").textContent = "The pictures are covered so the clock stays fair.";
    $("overlayBtn").textContent = "Resume";
    $("overlay").hidden = false;
  } else $("overlay").hidden = true;
}

$("hintBtn").addEventListener("click", useHint);
$("pauseBtn").addEventListener("click", togglePause);
$("restartBtn").addEventListener("click", restartScene);
$("overlayBtn").addEventListener("click", () => {
  if (state.paused) return togglePause();
  if (state.over) return restartScene();
  if (state.scenes.every((r) => r.done)) {
    state.scenes = SCENES.map(freshScene);
    state.score = 0; state.streak = 0;
    return goScene(0);
  }
  const next = state.scenes.findIndex((r) => !r.done);
  goScene(next === -1 ? 0 : next);
});

function panelPoint(evt) {
  const rect = canvas.getBoundingClientRect();
  const cx = ((evt.clientX - rect.left) / rect.width) * canvas.width;
  const cy = ((evt.clientY - rect.top) / rect.height) * canvas.height;
  for (let panel = 0; panel < 2; panel++) {
    const x = cx - PANEL_X[panel], y = cy - PANEL_Y;
    if (x >= 0 && x <= PANEL_W && y >= 0 && y <= PANEL_H) return { panel, x, y };
  }
  return null;
}
canvas.addEventListener("pointerdown", (evt) => {
  const p = panelPoint(evt);
  if (p) { state.ring = { ...p, visible: false }; guess(p.panel, p.x, p.y); }
});

window.addEventListener("keydown", (evt) => {
  const ring = state.ring;
  const step = evt.shiftKey ? 4 : 18;
  if (evt.key.startsWith("Arrow")) {
    ring.visible = true;
    if (evt.key === "ArrowLeft") ring.x -= step;
    if (evt.key === "ArrowRight") ring.x += step;
    if (evt.key === "ArrowUp") ring.y -= step;
    if (evt.key === "ArrowDown") ring.y += step;
    ring.x = Math.max(8, Math.min(PANEL_W - 8, ring.x));
    ring.y = Math.max(8, Math.min(PANEL_H - 8, ring.y));
    evt.preventDefault();
  } else if (evt.key === "Enter" || evt.key === " ") {
    if (document.activeElement === canvas) { guess(ring.panel, ring.x, ring.y); evt.preventDefault(); }
  } else if (evt.key === "Tab") {
    ring.panel = 1 - ring.panel; ring.visible = true; evt.preventDefault();
  } else if (evt.key === "h" || evt.key === "H") useHint();
  else if (evt.key === "p" || evt.key === "P") togglePause();
  else if (evt.key === "r" || evt.key === "R") restartScene();
  else if (["1", "2", "3", "4"].includes(evt.key)) goScene(Number(evt.key) - 1);
});

// ---- stage rendering -------------------------------------------------
function drawMarker(x, y, r, bornAt, now) {
  const age = Math.min(1, (now - bornAt) / 380);
  const pop = 1 + Math.sin(age * Math.PI) * 0.35;
  const ringR = Math.max(24, Math.min(42, r * 0.72)) * pop;
  ctx.beginPath(); ctx.arc(x, y, ringR, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,.95)"; ctx.lineWidth = 7; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, ringR, 0, Math.PI * 2);
  ctx.strokeStyle = "#ff2e63"; ctx.lineWidth = 4; ctx.stroke();
  const bx = x + ringR * 0.72, by = y - ringR * 0.72;
  ctx.beginPath(); ctx.arc(bx, by, 12, 0, Math.PI * 2);
  ctx.fillStyle = "#12b76a"; ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx - 6, by); ctx.lineTo(bx - 1.5, by + 5); ctx.lineTo(bx + 6.5, by - 5);
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 3.5; ctx.lineCap = "round"; ctx.stroke();
}

function drawPanel(panel, now) {
  const x0 = PANEL_X[panel];
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x0, PANEL_Y, PANEL_W, PANEL_H, 16);
  ctx.clip();
  ctx.translate(x0, PANEL_Y);
  const active = panel === 1 ? new Set(scene().diffs.map((diff) => diff.id)) : new Set();
  scene().paint(ctx, active);
  for (const diff of scene().diffs)
    if (run().found.has(diff.id))
      drawMarker(diff.x, diff.y, diff.r, run().foundAt.get(diff.id) || 0, now);
  if (state.hintPulse) {
    const { diff, at } = state.hintPulse;
    const t = (now - at) / 1000;
    if (t < 2.6) {
      const pulse = diff.r + 16 + Math.sin(t * 9) * 7;
      ctx.beginPath(); ctx.arc(diff.x, diff.y, pulse, 0, Math.PI * 2);
      ctx.setLineDash([10, 8]);
      ctx.strokeStyle = "#2fd4ae"; ctx.lineWidth = 5; ctx.stroke();
      ctx.setLineDash([]);
    } else if (showcase.frozen) state.hintPulse.at = now;
    else state.hintPulse = null;
  }
  for (const mark of state.wrongMarks) {
    if (mark.panel !== panel) continue;
    const age = (now - mark.at) / 1000;
    if (age > 0.9) continue;
    ctx.globalAlpha = 1 - age / 0.9;
    ctx.strokeStyle = "#ff2e63"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(mark.x - 13, mark.y - 13); ctx.lineTo(mark.x + 13, mark.y + 13);
    ctx.moveTo(mark.x + 13, mark.y - 13); ctx.lineTo(mark.x - 13, mark.y + 13);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  if (state.ring.visible && state.ring.panel === panel) {
    ctx.beginPath(); ctx.arc(state.ring.x, state.ring.y, 26, 0, Math.PI * 2);
    ctx.strokeStyle = "#ffd97a"; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.arc(state.ring.x, state.ring.y, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = "#ffd97a"; ctx.fill();
  }
  ctx.restore();
  ctx.beginPath();
  ctx.roundRect(x0, PANEL_Y, PANEL_W, PANEL_H, 16);
  ctx.strokeStyle = panel === 1 ? "#ff8fab" : "#7ae0c3";
  ctx.lineWidth = 4; ctx.stroke();
}

function drawStage(now) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#1d1440";
  ctx.beginPath(); ctx.roundRect(0, 0, canvas.width, canvas.height, 18); ctx.fill();
  ctx.font = "900 19px 'Trebuchet MS', sans-serif";
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.fillStyle = "#7ae0c3";
  ctx.fillText("ORIGINAL", PANEL_X[0] + PANEL_W / 2, 19);
  ctx.fillStyle = "#ff8fab";
  ctx.fillText("SNEAKY COPY — SPOT THE CHANGES", PANEL_X[1] + PANEL_W / 2, 19);
  drawPanel(0, now);
  drawPanel(1, now);
  // found pips under the panels
  const total = scene().diffs.length;
  const startX = canvas.width / 2 - (total - 1) * 17;
  scene().diffs.forEach((diff, i) => {
    ctx.beginPath(); ctx.arc(startX + i * 34, 548, 9, 0, Math.PI * 2);
    ctx.fillStyle = run().found.has(diff.id) ? "#12b76a" : "#3a2a6e";
    ctx.fill();
    ctx.strokeStyle = run().found.has(diff.id) ? "#d8fff3" : "#6a4fc0";
    ctx.lineWidth = 2; ctx.stroke();
  });
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!state.paused && !state.over && !run().done && !showcase.frozen) {
    run().timeLeft -= dt;
    const sec = Math.ceil(run().timeLeft);
    if (sec <= 10 && sec > 0 && sec !== state.lastTickSecond) {
      state.lastTickSecond = sec;
      playTick();
    }
    if (run().timeLeft <= 0) { run().timeLeft = 0; timeOut(); }
    if (sec !== frame.lastHudSecond) { frame.lastHudSecond = sec; syncHud(); }
  }
  drawStage(now);
  requestAnimationFrame(frame);
}

// Showcase deep links (?scene=2&found=3) open a moment mid-hunt, for
// sharing a scene with a friend; the clock holds still there.
const params = new URLSearchParams(location.search);
const showcase = { frozen: params.has("scene") || params.has("found") };
if (showcase.frozen) {
  const idx = Math.max(0, Math.min(3, Number(params.get("scene") || 1) - 1));
  state.sceneIdx = idx;
  const foundN = Math.max(0, Math.min(9, Number(params.get("found") || 0)));
  scene().diffs.slice(0, foundN).forEach((diff) => {
    run().found.add(diff.id);
    run().foundAt.set(diff.id, 0);
  });
  if (params.has("score")) state.score = Number(params.get("score")) || 0;
  if (params.has("streak")) state.streak = Number(params.get("streak")) || 0;
  if (params.has("time")) run().timeLeft = Number(params.get("time")) || run().timeLeft;
  if (params.has("hints")) run().hints = Number(params.get("hints"));
  if (params.get("hint") === "1") {
    const left = scene().diffs.filter((diff) => !run().found.has(diff.id));
    if (left.length) state.hintPulse = { diff: left[0], at: performance.now() - 400 };
  }
  if (foundN >= scene().diffs.length) finishScene();
}
syncHud(showcase.frozen && !run().done
  ? `${scene().name}: ${run().found.size} found, ${remaining()} sneaky changes still hide.`
  : undefined);
requestAnimationFrame(frame);
