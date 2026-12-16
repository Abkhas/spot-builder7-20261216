// THE GLASSHOUSE OF STOLEN SEASONS — game logic.
// Read the 1893 plate against the glasshouse today: click the 12 planted
// tells in either twin. Every 4 tells rule out one false cultivar, so by
// 8 tells only the true graft remains. Graft early if you dare: blind
// grafting is negative-EV (1/3 x +1,950 + 2/3 x -1,150 = -117).

import { buildScene, CLASSES, HOUSES, PRICES, SCENE_COUNT, rng } from "./data.js";
import { drawPanel } from "./art.js";

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);

const state = {
  sceneIndex: Number(params.get("scene") || 0) % SCENE_COUNT,
  score: Number(params.get("score") || 6000),
  found: new Set(),
  hint: null,
  seconds: PRICES.benchSeconds,
  streak: 0,
  over: false,
  lastFind: "nothing yet — click a tell in either twin",
  botanistSaid: null,
};
let scene = buildScene(state.sceneIndex);

// The two false cultivars are ruled out at 4 and 8 tells, in seeded order.
function ruledOut() {
  const falses = [0, 1, 2].filter((i) => i !== scene.trueIndex);
  const rand = rng(scene.index * 31 + 7);
  if (rand() > 0.5) falses.reverse();
  const out = new Set();
  if (state.found.size >= 4) out.add(falses[0]);
  if (state.found.size >= 8) out.add(falses[1]);
  return out;
}

function fmt(n) { return n.toLocaleString("en-GB"); }

function render() {
  const found = state.found;
  drawPanel($("left").getContext("2d"), scene, 0, found, state.hint);
  drawPanel($("right").getContext("2d"), scene, 1, found, state.hint);
  $("where").textContent =
    `${scene.houseName} · ${scene.benchName} · plate ${scene.index + 1}/324`;
  $("score").textContent = fmt(state.score);
  const mm = Math.floor(state.seconds / 60);
  const ss = String(state.seconds % 60).padStart(2, "0");
  $("clock").innerHTML = `Bell in <b>${mm}:${ss}</b>`;
  const bells = state.seconds > 120 ? "🔔🔔🔔" : state.seconds > 60 ? "🔔🔔" : "🔔";
  $("rival").textContent = `Maude Vireo seals the winter house in ${bells}`;
  $("counter").textContent = `${found.size}/12 found · ${12 - found.size} remain`;
  $("lastFind").innerHTML = `<b>LAST FIND</b> ${state.lastFind}`;

  const out = ruledOut();
  const bottom = $("bottom");
  bottom.innerHTML = "";
  scene.candidates.forEach((name, i) => {
    const b = document.createElement("button");
    b.className = "cand" + (out.has(i) ? " out" : "");
    const sub = out.has(i)
      ? "the tells say no — grafting it still costs −1,150"
      : state.botanistSaid === i
        ? `${scene.botanist.name} (${scene.botanist.accuracy}% true) names this one`
        : `graft for +1,950 · wrong −1,150 · key ${i + 1}`;
    b.innerHTML = `<span class="num">${i + 1}</span><span class="name">${name}</span>` +
      `<span class="sub">${sub}</span>` +
      (out.has(i) ? `<span class="stamp">RULED OUT</span>` : "");
    b.onclick = () => graft(i);
    bottom.appendChild(b);
  });
  const tools = [
    ["🔍 Hand lens −140", "rings one unfound tell", useLens],
    [`🌿 Botanist −260`, `${scene.botanist.name}, ${scene.botanist.accuracy}% true`, useBotanist],
    ["🪙 Bribe foreman −420", "Maude delayed +40s", useBribe],
  ];
  for (const [label, sub, fn] of tools) {
    const b = document.createElement("button");
    b.className = "tool";
    b.innerHTML = `${label}<small>${sub}</small>`;
    b.onclick = fn;
    bottom.appendChild(b);
  }
}

function toast(text, ms = 2600) {
  const t = $("toast");
  t.innerHTML = text;
  t.style.display = "block";
  setTimeout(() => { t.style.display = "none"; }, ms);
}

function nextScene() {
  state.sceneIndex = (state.sceneIndex + 1) % SCENE_COUNT;
  scene = buildScene(state.sceneIndex);
  state.found = new Set();
  state.hint = null;
  state.seconds = PRICES.benchSeconds;
  state.streak = 0;
  state.over = false;
  state.botanistSaid = null;
  state.lastFind = "new bench — click a tell in either twin";
  render();
}

function graft(i) {
  if (state.over) return;
  state.over = true;
  if (i === scene.trueIndex) {
    const bonus = (12 - state.found.size) === 0 ? 300 : 0;
    state.score += PRICES.graftTrue + bonus;
    toast(`🌸 True graft! ${scene.candidates[i]} takes root.<br>` +
      `+${fmt(PRICES.graftTrue)}${bonus ? " +300 for all 12 tells" : ""} — next bench…`);
  } else {
    state.score += PRICES.graftWrong;
    toast(`🥀 Wrong graft — that was never the stolen season.<br>` +
      `−1,150. The true cultivar was ${scene.candidates[scene.trueIndex]}.`);
  }
  render();
  setTimeout(nextScene, 2800);
}

function useLens() {
  if (state.over) return;
  const rest = scene.diffs.map((_, i) => i).filter((i) => !state.found.has(i));
  if (!rest.length) return toast("Every tell is already ringed.");
  state.score += PRICES.lens;
  state.hint = rest[Math.floor(Math.random() * rest.length)];
  state.lastFind = `lens rings a tell: “${scene.diffs[state.hint].className}” (−140)`;
  render();
}

function useBotanist() {
  if (state.over || state.botanistSaid !== null) return;
  state.score += PRICES.botanist;
  const truthful = Math.random() * 100 < scene.botanist.accuracy;
  state.botanistSaid = truthful
    ? scene.trueIndex
    : [0, 1, 2].filter((i) => i !== scene.trueIndex)[Math.floor(Math.random() * 2)];
  state.lastFind =
    `${scene.botanist.name} (${scene.botanist.accuracy}% true) names ` +
    `${scene.candidates[state.botanistSaid]} (−260)`;
  render();
}

function useBribe() {
  if (state.over) return;
  state.score += PRICES.bribe;
  state.seconds += PRICES.bribeSeconds;
  state.lastFind = "the foreman pockets 420 — Maude is delayed +40s";
  render();
}

function tap(ev) {
  if (state.over) return;
  const rect = ev.target.getBoundingClientRect();
  const x = (ev.clientX - rect.left) * (460 / rect.width);
  const y = (ev.clientY - rect.top) * (380 / rect.height);
  let best = -1, bestDist = 1e9;
  scene.diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist < bestDist) { bestDist = dist; best = i; }
  });
  if (best >= 0 && bestDist <= scene.diffs[best].r) {
    state.found.add(best);
    if (state.hint === best) state.hint = null;
    state.streak += 1;
    let extra = "";
    if (state.streak % 3 === 0) {
      state.seconds += PRICES.streakSeconds;
      extra = ` · streak refund +${PRICES.streakSeconds}s`;
    }
    const out = ruledOut();
    const ruled = out.size && state.found.size % 4 === 0
      ? ` · ${scene.candidates[[...out].pop()]} RULED OUT` : "";
    state.lastFind =
      `tell ${best + 1}/12 — “${scene.diffs[best].className}”${ruled}${extra}`;
    if (state.found.size === 12) {
      state.lastFind += " · all 12 read: graft with certainty (+300)";
    }
  } else {
    state.score += PRICES.wrongTap;
    state.seconds = Math.max(0, state.seconds + PRICES.wrongTapSeconds);
    state.streak = 0;
    const decoy = scene.decoys.some((d) => Math.hypot(d.x - x, d.y - y) <= d.r);
    state.lastFind = decoy
      ? "that sparkle is a decoy — identical in both twins (−150, −8s)"
      : "no tell there (−150, −8s) — decoys sparkle identically";
  }
  render();
}
$("left").addEventListener("click", tap);
$("right").addEventListener("click", tap);

function showAtlas() {
  const ov = $("overlay");
  const cells = HOUSES.map((h, i) =>
    `<div class="cell"><b>${i + 1}. ${h}</b>12 benches · 144 tells<br>` +
    `48 decoys · 12 proven</div>`).join("");
  ov.innerHTML = `<h2>ATLAS — 27 glasshouses × 12 benches = 324 scenes</h2>` +
    `<p style="font-family:system-ui,sans-serif;font-size:15px;margin-bottom:8px">` +
    `Every bench: 12 planted tells + 4 identical decoys + 3 candidate cultivars, ` +
    `one true graft (+1,950 / −1,150). 324 × 12 = <b>3,888 differences</b>, ` +
    `324 × 4 = <b>1,296 decoys</b>, <b>324 proven anchors</b> recounted by ` +
    `<code>node tools/validate.mjs</code>. Press M to return.</p>` +
    `<div class="grid">${cells}</div>` +
    `<p style="font-family:system-ui,sans-serif;font-size:15px;margin-top:10px">` +
    `36 tell classes × 108 uses each · exact template (scene×12+tell) mod 36 · ` +
    `lens −140 · botanist −260 · bribe −420/+40s · wrong tap −150/−8s · streak +6s.</p>`;
  ov.style.display = "block";
}

function showProof() {
  const ov = $("overlay");
  const rows = [];
  for (let i = 0; i < 12; i++) {
    const cells = [0, 1, 2].map((k) => {
      const c = CLASSES[i + k * 12];
      return `<td>${i + k * 12 + 1}. ${c[0]}</td><td>×108</td>`;
    }).join("");
    rows.push(`<tr>${cells}</tr>`);
  }
  ov.innerHTML = `<h2>PROOF LEDGER — 36 tell classes, each used exactly 108 times</h2>` +
    `<p style="font-family:system-ui,sans-serif;font-size:15px;margin-bottom:8px">` +
    `Exact template: scene <i>s</i>, tell <i>k</i> → class (<i>s</i>×12+<i>k</i>) mod 36, ` +
    `so 324×12 = 3,888 tells split evenly, 108 per class. ` +
    `Blind graft EV = ⅓×1,950 + ⅔×(−1,150) = <b>−117</b>; after 8 tells the ` +
    `graft is certain. Lens −140, botanist −260 (88–99% true), bribe −420/+40s, ` +
    `wrong tap −150/−8s, streak +6s. Validator recounts every plate and ` +
    `rejects duplicates. Press P to return.</p>` +
    `<table>${rows.join("")}</table>`;
  ov.style.display = "block";
}

let overlayMode = null;
function toggleOverlay(mode) {
  const ov = $("overlay");
  if (overlayMode === mode) { ov.style.display = "none"; overlayMode = null; return; }
  overlayMode = mode;
  if (mode === "atlas") showAtlas(); else showProof();
}

document.addEventListener("keydown", (ev) => {
  const k = ev.key.toLowerCase();
  if (k === "1" || k === "2" || k === "3") graft(Number(k) - 1);
  else if (k === "l") useLens();
  else if (k === "b") useBotanist();
  else if (k === "f") useBribe();
  else if (k === "m") toggleOverlay("atlas");
  else if (k === "p") toggleOverlay("proof");
  else if (k === "arrowright") nextScene();
  else if (k === "r") { state.seconds = PRICES.benchSeconds; state.found.clear(); render(); }
});

// Demo / screenshot state: ?scene=N&found=K&view=atlas|proof
const demoFound = Number(params.get("found") || 0);
for (let i = 0; i < Math.min(demoFound, 12); i++) state.found.add(i);
if (demoFound > 0) {
  const d = scene.diffs[demoFound - 1];
  state.lastFind = `tell ${demoFound}/12 — “${d.className}”` +
    (demoFound >= 8 ? ` · ${scene.candidates[[...ruledOut()].pop()]} RULED OUT` : "");
  state.seconds = 132;
}
render();
if (params.get("view") === "atlas") toggleOverlay("atlas");
if (params.get("view") === "proof") toggleOverlay("proof");

if (!params.has("found") && !params.has("view")) {
  setInterval(() => {
    if (state.over) return;
    state.seconds -= 1;
    if (state.seconds <= 0) {
      state.over = true;
      state.score -= 600;
      toast("🔔 Maude Vireo seals the winter house — the season is lost (−600).");
      setTimeout(nextScene, 2800);
    }
    render();
  }, 1000);
}
