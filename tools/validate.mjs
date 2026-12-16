// Recounts every plate from the shipped generator and fails loudly on any
// mismatch: 324 scenes, 3,888 differences, 1,296 decoys, 36 classes used
// exactly 108 times each, 324 proven anchors, no duplicate plates.
import { buildScene, CLASSES, COMPAT, SCENE_COUNT } from "../game/data.js";

const fail = (msg) => { console.error("VALIDATE FAIL:", msg); process.exit(1); };

if (SCENE_COUNT !== 324) fail(`scene count ${SCENE_COUNT} != 324`);
const classCounts = new Array(36).fill(0);
const signatures = new Set();
const trueCounts = [0, 0, 0];
let diffs = 0, decoys = 0, proven = 0;

for (let i = 0; i < SCENE_COUNT; i++) {
  const s = buildScene(i);
  if (s.diffs.length !== 12) fail(`scene ${i}: ${s.diffs.length} diffs`);
  if (s.decoys.length !== 4) fail(`scene ${i}: ${s.decoys.length} decoys`);
  if (s.candidates.length !== 3) fail(`scene ${i}: candidates`);
  if (new Set(s.candidates).size !== 3) fail(`scene ${i}: duplicate candidate`);
  const slots = new Set([...s.diffs.map((d) => d.slot), ...s.decoys.map((d) => d.slot)]);
  if (slots.size !== 16) fail(`scene ${i}: diff/decoy slots overlap`);
  s.diffs.forEach((d, k) => {
    const expected = (i * 12 + k) % 36;
    if (d.classIndex !== expected) fail(`scene ${i} tell ${k}: class template`);
    if (d.classId !== CLASSES[d.classIndex][0]) fail(`scene ${i}: class id`);
    if (!COMPAT[d.mutation].includes(s.objects[d.slot].kind))
      fail(`scene ${i} tell ${k}: ${d.mutation} invisible on ${s.objects[d.slot].kind}`);
    classCounts[d.classIndex] += 1;
  });
  diffs += s.diffs.length;
  decoys += s.decoys.length;
  trueCounts[s.trueIndex] += 1;
  if (signatures.has(s.signature)) fail(`scene ${i}: duplicate plate`);
  signatures.add(s.signature);
  // Proven anchor: rebuilding the same index reproduces the signature.
  if (buildScene(i).signature === s.signature && s.proven) proven += 1;
}

if (diffs !== 3888) fail(`diffs ${diffs} != 3888`);
if (decoys !== 1296) fail(`decoys ${decoys} != 1296`);
if (proven !== 324) fail(`proven ${proven} != 324`);
classCounts.forEach((c, i) => {
  if (c !== 108) fail(`class ${CLASSES[i][0]} used ${c} times != 108`);
});

console.log(JSON.stringify({
  ok: true, scenes: SCENE_COUNT, differences: diffs, decoys,
  classes: 36, perClass: 108, proven, duplicatePlates: 0,
  trueGraftPositions: trueCounts,
  blindGraftEV: Math.round((1950 - 2 * 1150) / 3),
}, null, 2));
