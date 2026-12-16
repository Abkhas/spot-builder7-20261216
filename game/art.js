// Painter for THE GLASSHOUSE OF STOLEN SEASONS.
// Each twin is a large-object painted glasshouse scene on a 460x380 canvas.
// The right twin applies each planted mutation to its object; decoys get an
// identical sparkle in both twins. Everything is drawn with canvas paths —
// no images, no network.

import { rng } from "./data.js";

export const PANEL_W = 460;
export const PANEL_H = 380;

const SKIES = [
  ["#bfe8d8", "#eaf7d9", "#fff3c4"], ["#bfe3f2", "#e6f6e3", "#ffeec9"],
  ["#f6dfc0", "#fdeed3", "#e8f6d8"], ["#cfe8c9", "#f2f8d8", "#ffe9b8"],
  ["#d8ecf7", "#eef9e0", "#fff0cf"], ["#f3e2ee", "#fdeedd", "#e4f4d4"],
];

function leaf(ctx, x, y, len, ang, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.55, -len * 0.34, len, 0);
  ctx.quadraticCurveTo(len * 0.55, len * 0.34, 0, 0);
  ctx.fill();
  ctx.strokeStyle = "rgba(20,70,35,.45)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.lineTo(len - 3, 0);
  ctx.stroke();
  ctx.restore();
}

function flower(ctx, x, y, r, petals, colour, centre) {
  ctx.save();
  ctx.translate(x, y);
  for (let i = 0; i < petals; i++) {
    ctx.save();
    ctx.rotate((i / petals) * Math.PI * 2);
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.ellipse(r * 0.62, 0, r * 0.62, r * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = centre;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function pot(ctx, x, y, w, colour, crack, band) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.lineTo(x + w / 2, y);
  ctx.lineTo(x + w * 0.36, y + w * 0.72);
  ctx.lineTo(x - w * 0.36, y + w * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,.18)";
  ctx.fillRect(x - w / 2 - 3, y - 8, w + 6, 11);
  if (band) {
    ctx.fillStyle = "#f7d154";
    ctx.fillRect(x - w * 0.44, y + w * 0.3, w * 0.88, 7);
  }
  if (crack) {
    ctx.strokeStyle = "#3a2415";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 4, y + 4);
    ctx.lineTo(x + 8, y + w * 0.3);
    ctx.lineTo(x - 6, y + w * 0.55);
    ctx.stroke();
  }
}

function drawObject(ctx, obj, mut) {
  // mut is null on the left twin; on the right it is the mutation kind.
  const r = rng(obj.seed);
  const flip = mut === "flip" ? -1 : 1;
  const hueShift = mut === "hue" ? 130 : 0;
  const countDelta = mut === "count" ? (r() > 0.5 ? 1 : -1) : 0;
  const scale = obj.s * (mut === "size" ? 1.32 : 1);
  ctx.save();
  ctx.translate(obj.x, obj.y);
  ctx.scale(flip * scale, scale);
  const bloom = `hsl(${(obj.hue + hueShift) % 360} 82% 62%)`;
  const bloom2 = `hsl(${(obj.hue + 60 + hueShift) % 360} 85% 70%)`;
  const green = `hsl(${118 + (obj.hue % 40) + hueShift} 55% 34%)`;
  const green2 = `hsl(${100 + (obj.hue % 40) + hueShift} 60% 46%)`;

  switch (obj.kind) {
    case "orchid": {
      ctx.strokeStyle = green; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 38); ctx.quadraticCurveTo(-8, 0, 4, -34); ctx.stroke();
      leaf(ctx, -2, 30, 46, 2.7, green2); leaf(ctx, 2, 34, 42, 0.5, green);
      flower(ctx, 6, -40, 24, 5 + countDelta, bloom, mut === "hue" ? "#222" : "#ffd94d");
      flower(ctx, -22, -18, 17, 5, bloom2, "#fff2b0");
      flower(ctx, 26, -14, 15, 5, bloom, "#ffd94d");
      pot(ctx, 0, 34, 52, "#b85c38", mut === "crack", mut === "band");
      break;
    }
    case "monstera": {
      for (let i = 0; i < 5 + countDelta; i++) {
        leaf(ctx, 0, 34, 58 - i * 5, -2.4 + i * 0.55, i % 2 ? green : green2);
      }
      if (mut === "spots") {
        ctx.fillStyle = "#eaf7d9";
        for (const [hx, hy] of [[-26, -6], [18, -22], [30, 8], [-8, -34]]) {
          ctx.beginPath(); ctx.arc(hx, hy, 6, 0, Math.PI * 2); ctx.fill();
        }
      }
      pot(ctx, 0, 32, 56, "#2e7d6b", mut === "crack", mut === "band");
      break;
    }
    case "lantern": {
      ctx.strokeStyle = "#5a4326"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(0, -34); ctx.stroke();
      if (mut === "glow") {
        const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 58);
        g.addColorStop(0, "rgba(255,214,90,.95)");
        g.addColorStop(1, "rgba(255,214,90,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, 58, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = mut === "glow" ? "#ffdf7e" : "#cfd8dc";
      ctx.strokeStyle = "#37474f"; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-24, -30); ctx.lineTo(24, -30); ctx.lineTo(18, 34); ctx.lineTo(-18, 34);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, 34); ctx.stroke();
      ctx.fillStyle = "#37474f"; ctx.fillRect(-28, -38, 56, 9); ctx.fillRect(-22, 34, 44, 8);
      break;
    }
    case "butterfly": {
      const wing = `hsl(${(obj.hue + hueShift) % 360} 85% 64%)`;
      for (const s of [-1, 1]) {
        ctx.fillStyle = wing;
        ctx.beginPath(); ctx.ellipse(s * 26, -16, 28, 19, s * -0.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(s * 20, 16, 21, 15, s * 0.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff8e1";
        const spots = mut === "spots" ? 5 : 2;
        for (let i = 0; i < spots; i++) {
          ctx.beginPath();
          ctx.arc(s * (16 + i * 9), -22 + (i % 3) * 14, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.fillStyle = "#263238";
      ctx.beginPath(); ctx.ellipse(0, 0, 6, 30, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#263238"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, -28); ctx.quadraticCurveTo(-16, -48, -24, -50); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -28); ctx.quadraticCurveTo(16, -48, 24, -50); ctx.stroke();
      break;
    }
    case "potplant": {
      for (let i = 0; i < 6; i++) leaf(ctx, 0, 26, 44, -2.6 + i * 0.5, i % 2 ? green2 : green);
      flower(ctx, 0, -26, 21, 6 + countDelta, bloom, "#fff2b0");
      flower(ctx, -28, -4, 14, 6, bloom2, "#ffd94d");
      flower(ctx, 28, -2, 14, 6, bloom, "#ffd94d");
      pot(ctx, 0, 28, 58, "#c96f2e", mut === "crack", mut === "band");
      break;
    }
    case "wateringcan": {
      ctx.fillStyle = mut === "hue" ? "#8e44ad" : "#2e8b74";
      ctx.beginPath();
      ctx.moveTo(-30, -6); ctx.lineTo(24, -6); ctx.lineTo(30, 36); ctx.lineTo(-24, 36);
      ctx.closePath(); ctx.fill();
      const lift = mut === "size" ? -26 : 0;
      ctx.strokeStyle = mut === "hue" ? "#8e44ad" : "#2e8b74"; ctx.lineWidth = 11;
      ctx.beginPath(); ctx.moveTo(24, 16); ctx.lineTo(52, -8 + lift); ctx.stroke();
      ctx.fillStyle = "#f7d154";
      ctx.beginPath(); ctx.arc(55, -10 + lift, 10, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#1f5c4d"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(-4, -12, 22, Math.PI, 0); ctx.stroke();
      if (mut === "band") { ctx.fillStyle = "#f7d154"; ctx.fillRect(-27, 12, 54, 8); }
      break;
    }
    case "bird": {
      ctx.fillStyle = `hsl(${(obj.hue + hueShift) % 360} 80% 58%)`;
      ctx.beginPath(); ctx.ellipse(0, 4, 30, 22, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(26, -16, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffb300";
      ctx.beginPath(); ctx.moveTo(39, -18); ctx.lineTo(56, -12); ctx.lineTo(39, -6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(30, -20, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(31, -20, 2.6, 0, Math.PI * 2); ctx.fill();
      const tail = mut === "size" ? 58 : 34;
      ctx.fillStyle = `hsl(${(obj.hue + 40 + hueShift) % 360} 75% 45%)`;
      ctx.beginPath();
      ctx.moveTo(-24, 8); ctx.lineTo(-24 - tail, 26); ctx.lineTo(-18, 22); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#6d4c2f"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-38, 36); ctx.lineTo(38, 28); ctx.stroke();
      break;
    }
    case "mushroom": {
      ctx.fillStyle = "#f3e5cf";
      ctx.fillRect(-11, -2, 22, 40);
      ctx.fillStyle = mut === "hue" ? "#3f7fbf" : "#d64541";
      ctx.beginPath(); ctx.arc(0, -2, 40, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#fff8e1";
      const spots = mut === "spots" ? 8 : 3;
      for (let i = 0; i < spots; i++) {
        ctx.beginPath();
        ctx.arc(-26 + (i * 53) % 52, -30 + (i * 17) % 24, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
      leaf(ctx, -30, 40, 34, 2.9, green2); leaf(ctx, 30, 40, 34, 0.25, green);
      break;
    }
    case "fern": {
      for (let i = 0; i < 7 + countDelta; i++) {
        const ang = -2.7 + i * 0.45;
        ctx.strokeStyle = i % 2 ? green : green2; ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, 36);
        ctx.quadraticCurveTo(Math.cos(ang) * 34, 36 + Math.sin(ang) * 34,
          Math.cos(ang) * 58, 36 + Math.sin(ang) * 58 + 14);
        ctx.stroke();
        for (let k = 1; k <= 4; k++) {
          leaf(ctx, Math.cos(ang) * k * 13, 36 + Math.sin(ang) * k * 13,
            17 - k * 2, ang + 0.7, green2);
        }
      }
      pot(ctx, 0, 34, 50, "#7a4a21", mut === "crack", mut === "band");
      break;
    }
    case "clock": {
      ctx.fillStyle = "#fff8e1"; ctx.strokeStyle = "#5a4326"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#5a4326";
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ctx.beginPath(); ctx.arc(Math.cos(a) * 30, Math.sin(a) * 30, 2.6, 0, Math.PI * 2); ctx.fill();
      }
      const swing = mut === "hands" ? 2.2 : 0;
      ctx.strokeStyle = "#263238"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(-1.2 + swing) * 20, Math.sin(-1.2 + swing) * 20); ctx.stroke();
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(0.6 + swing) * 29, Math.sin(0.6 + swing) * 29); ctx.stroke();
      break;
    }
    case "label": {
      ctx.fillStyle = "#8a5a2b"; ctx.fillRect(-4, 6, 8, 38);
      ctx.fillStyle = "#fdf6e0"; ctx.strokeStyle = "#5a4326"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-42, -34, 84, 44, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#37474f";
      ctx.font = "bold 25px Georgia, serif"; ctx.textAlign = "center";
      ctx.fillText(mut === "label" ? "1898" : "1893", 0, -6);
      ctx.font = "bold 12px Georgia, serif";
      ctx.fillText(mut === "label" ? "No. 7" : "No. 1", 0, 6);
      leaf(ctx, -38, 44, 36, 2.8, green2); leaf(ctx, 38, 44, 36, 0.35, green);
      break;
    }
    case "bee": {
      ctx.fillStyle = "#f7c948";
      ctx.beginPath(); ctx.ellipse(0, 4, 32, 23, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#263238";
      const stripes = mut === "band" ? 4 : 2;
      for (let i = 0; i < stripes; i++) ctx.fillRect(-20 + i * 13, -17, 7, 42);
      ctx.fillStyle = "rgba(220,240,255,.85)";
      ctx.beginPath(); ctx.ellipse(-8, -26, 22, 11, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(16, -26, 19, 10, 0.5, 0, Math.PI * 2); ctx.fill();
      flower(ctx, -34, 36, 15, 6, bloom, "#ffd94d");
      break;
    }
    case "cat": {
      ctx.fillStyle = mut === "hue" ? "#9b7ede" : "#e8913a";
      ctx.beginPath(); ctx.ellipse(0, 18, 32, 21, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(24, -8, 19, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(10, -20); ctx.lineTo(14, -40); ctx.lineTo(24, -24); ctx.closePath(); ctx.fill();
      ctx.beginPath();
      if (mut === "flip") { ctx.moveTo(30, -24); ctx.lineTo(44, -16); ctx.lineTo(34, -10); }
      else { ctx.moveTo(28, -24); ctx.lineTo(38, -40); ctx.lineTo(40, -20); }
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#263238";
      ctx.beginPath(); ctx.arc(19, -10, 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(31, -10, 3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = mut === "hue" ? "#9b7ede" : "#e8913a"; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(-30, 22); ctx.quadraticCurveTo(-52, 6, -44, -18); ctx.stroke();
      break;
    }
    case "nest": {
      ctx.strokeStyle = "#6d4c2f"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(-46, 30); ctx.lineTo(46, 22); ctx.stroke();
      ctx.fillStyle = "#8a5a2b";
      ctx.beginPath(); ctx.ellipse(0, 14, 38, 19, 0, 0, Math.PI); ctx.fill();
      ctx.strokeStyle = "#5a3a1a"; ctx.lineWidth = 3;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath(); ctx.arc(-24 + i * 12, 16, 12, 0.2, Math.PI - 0.2); ctx.stroke();
      }
      const eggs = 3 + countDelta;
      for (let i = 0; i < eggs; i++) {
        ctx.fillStyle = i % 2 ? "#bfe3f2" : "#fdf6e0";
        ctx.beginPath(); ctx.ellipse(-18 + i * 17, 2, 10, 13, 0, 0, Math.PI * 2); ctx.fill();
        if (mut === "spots") {
          ctx.fillStyle = "#8a5a2b";
          ctx.beginPath(); ctx.arc(-18 + i * 17, 0, 2.6, 0, Math.PI * 2); ctx.fill();
        }
      }
      break;
    }
    case "fountain": {
      ctx.fillStyle = "#7fb3c8";
      ctx.beginPath(); ctx.ellipse(0, 30, 46, 15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#5b8fa8"; ctx.fillRect(-7, -18, 14, 46);
      ctx.beginPath(); ctx.ellipse(0, -18, 26, 9, 0, 0, Math.PI * 2); ctx.fill();
      const level = mut === "level" ? 12 : 0;
      ctx.strokeStyle = "rgba(90,180,230,.9)"; ctx.lineWidth = 4;
      for (const s of [-1, 0, 1]) {
        ctx.beginPath();
        ctx.moveTo(0, -40 - level);
        ctx.quadraticCurveTo(s * 30, -26 - level, s * 36, 24);
        ctx.stroke();
      }
      ctx.fillStyle = "#f7d154";
      ctx.beginPath(); ctx.arc(0, -44 - level, 8, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case "signpost": {
      ctx.fillStyle = "#6d4c2f"; ctx.fillRect(-5, -44, 10, 88);
      const dir = mut === "hands" ? -1 : 1;
      ctx.fillStyle = "#fdf6e0"; ctx.strokeStyle = "#5a4326"; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-8, -42); ctx.lineTo(dir * 46, -42); ctx.lineTo(dir * 58, -30);
      ctx.lineTo(dir * 46, -18); ctx.lineTo(-8, -18); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#37474f"; ctx.font = "bold 15px Georgia, serif"; ctx.textAlign = "center";
      ctx.fillText("FERNS", dir * 20, -25);
      ctx.fillStyle = "#d9ecc8";
      ctx.beginPath(); ctx.roundRect(-44, 2, 66, 24, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#37474f"; ctx.fillText(mut === "label" ? "1898" : "1893", -11, 19);
      leaf(ctx, -36, 46, 34, 2.8, green2);
      break;
    }
    default: {
      flower(ctx, 0, 0, 30, 6 + countDelta, bloom, "#ffd94d");
    }
  }
  // Object-appropriate extras for mutations the base drawing does not show.
  if (mut === "open" && ["orchid", "potplant", "monstera", "fern"].includes(obj.kind)) {
    flower(ctx, 34, -44, 19, 6, "#ff5d8f", "#fff2b0"); // a bud has opened
  }
  if (mut === "open" && obj.kind === "mushroom") {
    ctx.fillStyle = "#f3e5cf"; ctx.fillRect(24, 8, 12, 30);
    ctx.fillStyle = "#d64541";
    ctx.beginPath(); ctx.arc(30, 8, 20, Math.PI, 0); ctx.closePath(); ctx.fill();
  }
  if (mut === "open" && obj.kind === "nest") {
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.moveTo(28, -6); ctx.lineTo(38, 2); ctx.lineTo(30, 4); ctx.lineTo(40, 12);
    ctx.lineTo(26, 12); ctx.closePath(); ctx.fill(); // hatched shell
  }
  if (mut === "open" && obj.kind === "lantern") {
    ctx.fillStyle = "rgba(38,50,56,.85)";
    ctx.beginPath();
    ctx.moveTo(4, -28); ctx.lineTo(26, -20); ctx.lineTo(20, 32); ctx.lineTo(4, 32);
    ctx.closePath(); ctx.fill(); // door ajar
  }
  if (mut === "glow" && ["clock", "fountain", "label"].includes(obj.kind)) {
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 62);
    g.addColorStop(0, "rgba(255,214,90,.75)");
    g.addColorStop(1, "rgba(255,214,90,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); ctx.fill();
  }
  if (mut === "level" && obj.kind === "wateringcan") {
    ctx.fillStyle = "rgba(80,170,235,.9)";
    ctx.fillRect(-26, -2, 52, 12); // waterline at the brim
  }
  if (mut === "level" && obj.kind === "label") {
    ctx.fillStyle = "#b3125f";
    ctx.beginPath(); ctx.arc(34, -30, 9, 0, Math.PI * 2); ctx.fill();
  }
  if (mut === "spots" && (obj.kind === "cat" || obj.kind === "bird")) {
    ctx.fillStyle = "rgba(255,248,225,.95)";
    for (const [sx, sy] of [[-14, 8], [4, 20], [-2, -2], [16, 12]]) {
      ctx.beginPath(); ctx.arc(sx, sy, 6, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (mut === "count" && obj.kind === "mushroom") {
    ctx.fillStyle = "#f3e5cf"; ctx.fillRect(-40, 16, 10, 24);
    ctx.fillStyle = "#d64541";
    ctx.beginPath(); ctx.arc(-35, 16, 17, Math.PI, 0); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

export function drawPanel(ctx, scene, side, found, hintSlot) {
  const [top, mid, low] = SKIES[scene.palette % SKIES.length];
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  g.addColorStop(0, top); g.addColorStop(0.55, mid); g.addColorStop(1, low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  // Glasshouse ribs and panes behind everything.
  ctx.strokeStyle = "rgba(46,90,80,.35)";
  ctx.lineWidth = 5;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(i * (PANEL_W / 4), PANEL_H);
    ctx.quadraticCurveTo(i * (PANEL_W / 4), 40, PANEL_W / 2 + (i - 2) * 46, 6);
    ctx.stroke();
  }
  ctx.lineWidth = 3;
  for (const y of [74, 150, 228]) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PANEL_W, y - 12); ctx.stroke();
  }
  // Sun disc and rays.
  const sunX = side === 0 ? 392 : 392;
  const sg = ctx.createRadialGradient(sunX, 52, 6, sunX, 52, 90);
  sg.addColorStop(0, "rgba(255,236,160,.95)");
  sg.addColorStop(1, "rgba(255,236,160,0)");
  ctx.fillStyle = sg;
  ctx.beginPath(); ctx.arc(sunX, 52, 90, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffe082";
  ctx.beginPath(); ctx.arc(sunX, 52, 26, 0, Math.PI * 2); ctx.fill();

  // Back foliage silhouettes.
  const back = rng(scene.index * 7919 + 13);
  for (let i = 0; i < 14; i++) {
    leaf(ctx, back() * PANEL_W, 330 + back() * 40, 70 + back() * 60,
      -2.6 + back() * 2.2, `hsla(${110 + back() * 40} 45% 38% / .5)`);
  }
  // Bench planks.
  ctx.fillStyle = "#8a5a2b";
  ctx.fillRect(0, PANEL_H - 34, PANEL_W, 34);
  ctx.fillStyle = "rgba(0,0,0,.22)";
  for (let x = 0; x < PANEL_W; x += 58) ctx.fillRect(x, PANEL_H - 34, 3, 34);
  ctx.fillStyle = "#a9713a";
  ctx.fillRect(0, PANEL_H - 40, PANEL_W, 8);

  const mutBySlot = new Map(scene.diffs.map((d) => [d.slot, d.mutation]));
  scene.objects.forEach((obj, i) => {
    drawObject(ctx, obj, side === 1 ? mutBySlot.get(i) || null : null);
  });

  // Decoys: identical gold sparkle in both twins.
  for (const d of scene.decoys) {
    ctx.save();
    ctx.translate(d.x + 30, d.y - 38);
    ctx.fillStyle = "#ffca28";
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const rad = i % 2 ? 5 : 13;
      ctx[i ? "lineTo" : "moveTo"](Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // Found rings.
  scene.diffs.forEach((d, i) => {
    if (!found.has(i)) return;
    ctx.strokeStyle = "#ff2e88";
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(d.x, d.y, 40, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#ff2e88";
    ctx.beginPath(); ctx.arc(d.x + 28, d.y - 28, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "bold 15px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(String(i + 1), d.x + 28, d.y - 23);
  });

  if (hintSlot !== null && hintSlot !== undefined) {
    const d = scene.diffs[hintSlot];
    ctx.strokeStyle = "#ffb300";
    ctx.lineWidth = 5;
    ctx.setLineDash([10, 7]);
    ctx.beginPath(); ctx.arc(d.x, d.y, 47, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
}
