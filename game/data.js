// THE GLASSHOUSE OF STOLEN SEASONS — deterministic scene generator.
// 27 glasshouses x 12 benches = 324 scenes. Every scene plants exactly
// 12 differences and 4 decoys. Difference classes cycle globally, so each
// of the 36 classes is used exactly 324*12/36 = 108 times. The validator
// in tools/validate.mjs recounts all of this from this module and fails
// loudly on any mismatch, duplicate plate, or unused class.

export const HOUSES = [
  "Orchid House", "Fern Grotto", "Palm Court", "Winter Garden", "Rose Arcade",
  "Cactus Dome", "Waterlily Tank", "Camellia Walk", "Tropical Wing",
  "Alpine House", "Citrus Orangery", "Bamboo Court", "Carnivore Corner",
  "Begonia Gallery", "Herb Spiral", "Vine Tunnel", "Moss Cathedral",
  "Succulent Steps", "Azalea Bank", "Fig Conservatory", "Lotus Pavilion",
  "Ivy Cloister", "Peony Terrace", "Night House", "Seed Vault",
  "Rainforest Canopy", "The Stolen Season",
];

export const BENCHES = [
  "North Bench", "South Bench", "East Bench", "West Bench", "Centre Bench",
  "Corner Bench", "High Bench", "Low Bench", "Window Bench", "Door Bench",
  "Fountain Bench", "Shadow Bench",
];

// 36 tell classes. `kind` selects the visual mutation the painter applies
// to the right-hand twin; every class is a real, visible change.
export const CLASSES = [
  ["petal-count", "one petal more or fewer", "count"],
  ["bloom-hue", "bloom changed colour", "hue"],
  ["leaf-flip", "leaf mirrored", "flip"],
  ["lantern-lit", "lantern lit or dark", "glow"],
  ["pot-crack", "crack across the pot", "crack"],
  ["label-letter", "bench label letter changed", "label"],
  ["butterfly-spots", "wing spots gained or lost", "spots"],
  ["stripe-band", "painted band added or gone", "band"],
  ["bud-open", "bud opened or closed", "open"],
  ["vine-curl", "tendril curls the other way", "flip"],
  ["water-level", "waterline rose or fell", "level"],
  ["bird-tail", "tail feathers longer or shorter", "size"],
  ["mushroom-cap", "cap spots changed", "spots"],
  ["fruit-count", "one fruit more or fewer", "count"],
  ["glass-pane", "pane tinted amber or clear", "hue"],
  ["shadow-side", "shadow falls the other side", "flip"],
  ["ribbon-knot", "ribbon tied or untied", "open"],
  ["snail-shell", "shell spiral reversed", "flip"],
  ["clock-hands", "glasshouse clock moved", "hands"],
  ["seed-packet", "packet stripe changed", "band"],
  ["fern-frond", "frond missing or doubled", "count"],
  ["bee-stripes", "bee stripes changed", "band"],
  ["stone-moss", "moss patch grown or scrubbed", "spots"],
  ["can-spout", "watering can spout raised", "size"],
  ["flower-centre", "centre turned gold or black", "hue"],
  ["leaf-holes", "holes chewed in the leaf", "spots"],
  ["hanging-pot", "hanging pot raised or lowered", "level"],
  ["cat-ear", "glasshouse cat ear folded", "flip"],
  ["thermometer", "thermometer mercury moved", "level"],
  ["sign-arrow", "sign arrow points elsewhere", "hands"],
  ["droplet-row", "condensation drops changed", "count"],
  ["orchid-lip", "orchid lip colour swapped", "hue"],
  ["twig-nest", "nest eggs gained or lost", "count"],
  ["sun-dial", "sundial shadow swung", "hands"],
  ["key-hook", "brass key present or gone", "open"],
  ["curtain-fold", "shade curtain drawn or open", "open"],
];

export const CULTIVARS = [
  "Vesper Orchid", "Amber Camellia", "Glasshouse Rose", "Midnight Fern",
  "Golden Lotus", "Scarlet Begonia", "Ivory Peony", "Velvet Azalea",
  "Copper Bamboo", "Moonlit Jasmine", "Ember Hibiscus", "Pearl Gardenia",
  "Saffron Marigold", "Indigo Iris", "Coral Anthurium", "Silver Eucalypt",
  "Ruby Canna", "Opal Hydrangea", "Jade Monstera", "Topaz Chrysanth",
  "Violet Wisteria", "Honeysuckle Prime", "Alabaster Lily", "Crimson Dahlia",
  "Azure Plumbago", "Blush Magnolia", "Verdigris Aloe",
];

export const BOTANISTS = [
  ["Dr. Ines Marlowe", 99], ["Prof. Tomas Reyes", 97], ["Dr. Aiko Tanabe", 96],
  ["M. Henri Aubert", 94], ["Dr. Priya Nair", 93], ["Sister Agnes Loam", 91],
  ["Old Fenwick", 88], ["Dr. Rosa Quill", 95],
];

export const PRICES = {
  graftTrue: 1950, graftWrong: -1150, lens: -140, botanist: -260,
  bribe: -420, wrongTap: -150, wrongTapSeconds: -8, streakSeconds: 6,
  bribeSeconds: 40, benchSeconds: 180,
};

// Small deterministic PRNG (mulberry32) so every plate is reproducible.
export function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}


// Which object kinds visibly render each mutation. Every scene contains all
// 16 kinds exactly once; diffs are matched to compatible objects (below) so
// no planted tell is ever invisible.
export const COMPAT = {
  count: ["orchid", "monstera", "potplant", "fern", "nest", "mushroom"],
  hue: ["orchid", "butterfly", "potplant", "wateringcan", "bird", "mushroom",
        "bee", "cat", "fern", "monstera"],
  flip: ["orchid", "monstera", "butterfly", "potplant", "wateringcan", "bird",
         "mushroom", "fern", "clock", "label", "bee", "cat", "nest", "signpost"],
  glow: ["lantern", "clock", "fountain", "label"],
  crack: ["orchid", "monstera", "potplant", "fern"],
  label: ["label", "signpost"],
  spots: ["butterfly", "mushroom", "monstera", "nest", "cat", "bird"],
  band: ["orchid", "monstera", "potplant", "fern", "wateringcan", "bee"],
  open: ["orchid", "potplant", "monstera", "fern", "mushroom", "nest", "lantern"],
  level: ["fountain", "wateringcan", "label"],
  size: ["orchid", "monstera", "lantern", "butterfly", "potplant", "wateringcan",
         "bird", "mushroom", "fern", "clock", "label", "bee", "cat", "nest",
         "fountain", "signpost"],
  hands: ["clock", "signpost"],
};

const OBJECT_KINDS = [
  "orchid", "monstera", "lantern", "butterfly", "potplant", "wateringcan",
  "bird", "mushroom", "fern", "clock", "label", "bee", "cat", "nest",
  "fountain", "signpost",
];

// 16 large-object slots inside one panel (panel space is 460x380).
const SLOTS = [
  [76, 96], [172, 86], [276, 96], [380, 88],
  [72, 192], [164, 182], [268, 194], [382, 186],
  [80, 290], [178, 282], [280, 294], [380, 286],
  [122, 142], [328, 142], [124, 240], [330, 242],
];

export function buildScene(index) {
  const house = Math.floor(index / 12);
  const bench = index % 12;
  const rand = rng(0x9e3779b9 ^ (index * 2654435761));
  const kinds = [...OBJECT_KINDS];
  for (let i = kinds.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
  }
  const objects = SLOTS.map(([x, y], i) => ({
    kind: kinds[i],
    x: x + Math.round((rand() - 0.5) * 22),
    y: y + Math.round((rand() - 0.5) * 18),
    s: 0.92 + rand() * 0.3,
    hue: Math.floor(rand() * 360),
    seed: Math.floor(rand() * 1e9),
  }));
  // 12 of the 16 objects carry a planted difference; the other 4 carry a
  // decoy sparkle that is identical in both twins.
  const order = objects.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  // Match the 12 tell classes to compatible objects (backtracking, rarest
  // mutation first, seeded slot order) so every tell is visibly rendered.
  const classIdx = Array.from({ length: 12 }, (_, k) => (index * 12 + k) % 36);
  const jobs = classIdx
    .map((ci, k) => ({ ci, k, mut: CLASSES[ci][2] }))
    .sort((a, b) => COMPAT[a.mut].length - COMPAT[b.mut].length);
  const used = new Set();
  const slotOf = new Array(12).fill(-1);
  const match = (j) => {
    if (j === jobs.length) return true;
    for (const slot of order) {
      if (used.has(slot)) continue;
      if (!COMPAT[jobs[j].mut].includes(objects[slot].kind)) continue;
      used.add(slot); slotOf[jobs[j].k] = slot;
      if (match(j + 1)) return true;
      used.delete(slot); slotOf[jobs[j].k] = -1;
    }
    return false;
  };
  if (!match(0)) throw new Error(`scene ${index}: no compatible tell matching`);
  const decoySlots = order.filter((s) => !used.has(s));
  const diffs = classIdx.map((classIndex, k) => {
    const slot = slotOf[k];
    return {
      slot, classIndex,
      classId: CLASSES[classIndex][0],
      className: CLASSES[classIndex][1],
      mutation: CLASSES[classIndex][2],
      x: objects[slot].x, y: objects[slot].y, r: 44,
    };
  });
  const decoys = decoySlots.map((slot) => ({
    slot, x: objects[slot].x, y: objects[slot].y, r: 40,
  }));
  // Three candidate cultivars; one is the true stolen-season graft.
  const trueIndex = Math.floor(rand() * 3);
  const pool = [...CULTIVARS];
  const candidates = [];
  for (let i = 0; i < 3; i++) {
    candidates.push(pool.splice(Math.floor(rand() * pool.length), 1)[0]);
  }
  const botanist = BOTANISTS[Math.floor(rand() * BOTANISTS.length)];
  const palette = Math.floor(rand() * 6);
  const signature = [
    index, house, bench, palette, trueIndex, candidates.join("/"),
    objects.map((o) => `${o.kind}@${o.x},${o.y},${o.hue}`).join(";"),
    diffs.map((d) => `${d.slot}:${d.classId}`).join(";"),
  ].join("|");
  return {
    index, house, bench,
    houseName: HOUSES[house], benchName: BENCHES[bench],
    objects, diffs, decoys, candidates, trueIndex,
    botanist: { name: botanist[0], accuracy: botanist[1] },
    palette, signature,
    proven: true, // anchor: signature recomputed by tools/validate.mjs
  };
}

export const SCENE_COUNT = HOUSES.length * BENCHES.length; // 324
