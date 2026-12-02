// The garden scene: raised beds, soil that darkens with moisture, ripe
// crops glowing gold, and the gardener walking the paths with a tool
// in hand — the watering can most of all.
import { SEASONS, STAGE_NAMES, cropById, growthStage } from "./crops.js";
import { COLS, ROWS } from "./garden-state.js";
import { drawCrop } from "./draw-plants.js";

export const LAYOUT = {
  width: 1280, height: 720,
  garden: { x: 16, y: 68, w: 864, h: 582 },
  panel: { x: 896, y: 68, w: 368, h: 582 },
  plotW: 124, plotH: 116, gap: 14, plotsX: 41, plotsY: 116,
};

export function plotRect(index) {
  const col = index % COLS, row = Math.floor(index / COLS);
  return {
    x: LAYOUT.plotsX + col * (LAYOUT.plotW + LAYOUT.gap),
    y: LAYOUT.plotsY + row * (LAYOUT.plotH + LAYOUT.gap),
    w: LAYOUT.plotW, h: LAYOUT.plotH, col, row,
  };
}
export function plotAtPoint(x, y) {
  for (let i = 0; i < COLS * ROWS; i++) {
    const r = plotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}
export function plotStandPoint(index) {
  const r = plotRect(index);
  return { x: r.x + r.w / 2, y: r.y + r.h + 16 };
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBackdrop(ctx, state, time) {
  const g = LAYOUT.garden;
  const season = SEASONS[state.season];
  const grad = ctx.createLinearGradient(0, g.y, 0, g.y + g.h);
  grad.addColorStop(0, season.sky);
  grad.addColorStop(0.16, season.grass);
  grad.addColorStop(1, "#4d8a3d");
  ctx.fillStyle = grad;
  roundRect(ctx, g.x, g.y, g.w, g.h, 18); ctx.fill();
  ctx.save();
  roundRect(ctx, g.x, g.y, g.w, g.h, 18); ctx.clip();
  // Sun and drifting clouds above the fence.
  ctx.fillStyle = state.weather === "Rain" ? "#cfd8dc" : "#ffd94d";
  ctx.beginPath(); ctx.arc(g.x + g.w - 58, g.y + 30, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.88)";
  for (let i = 0; i < 3; i++) {
    const cx = g.x + 90 + i * 300 + Math.sin(time / 4000 + i) * 14;
    const cy = g.y + 24 + (i % 2) * 10;
    for (const [dx, r] of [[-26, 15], [0, 20], [27, 15]]) {
      ctx.beginPath(); ctx.arc(cx + dx, cy, r, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Picket fence along the back of the terrace.
  ctx.fillStyle = "#a9743f";
  ctx.fillRect(g.x, g.y + 38, g.w, 7);
  for (let x = g.x + 8; x < g.x + g.w - 8; x += 34) {
    ctx.fillStyle = "#c08a4e";
    ctx.beginPath();
    ctx.moveTo(x, g.y + 52); ctx.lineTo(x, g.y + 24); ctx.lineTo(x + 8, g.y + 15);
    ctx.lineTo(x + 16, g.y + 24); ctx.lineTo(x + 16, g.y + 52);
    ctx.closePath(); ctx.fill();
  }
  // Grass tufts and tiny flowers scattered between the beds.
  for (let i = 0; i < 90; i++) {
    const x = g.x + 18 + ((i * 137) % (g.w - 36));
    const y = g.y + 62 + ((i * 89) % (g.h - 84));
    ctx.strokeStyle = "rgba(38,96,42,.55)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3, y - 8); ctx.moveTo(x, y); ctx.lineTo(x + 3, y - 9); ctx.stroke();
    if (i % 7 === 0) {
      ctx.fillStyle = ["#ffffff", "#ffd94d", season.accent][i % 3];
      ctx.beginPath(); ctx.arc(x + 6, y - 4, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (state.season === 3) {
    ctx.fillStyle = "rgba(255,255,255,.5)";
    for (let i = 0; i < 26; i++) {
      const x = g.x + ((i * 173 + time / 22) % g.w);
      const y = g.y + ((i * 97 + time / 14) % g.h);
      ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

function drawBed(ctx, state, plot, index, time) {
  const r = plotRect(index);
  const stage = growthStage(plot);
  const ripe = stage === 4;
  // Timber frame of the raised bed.
  ctx.fillStyle = "rgba(60,35,15,.35)";
  roundRect(ctx, r.x + 3, r.y + 6, r.w, r.h, 12); ctx.fill();
  ctx.fillStyle = "#8a5a30";
  roundRect(ctx, r.x, r.y, r.w, r.h, 12); ctx.fill();
  ctx.fillStyle = "#a06a38";
  roundRect(ctx, r.x + 4, r.y + 4, r.w - 8, 10, 6); ctx.fill();
  // Soil: pale and cracked when dry, deep brown when moist.
  const soil = ["#b08954", "#8a6238", "#654321", "#4a2f18"][plot.moisture];
  ctx.fillStyle = soil;
  roundRect(ctx, r.x + 8, r.y + 12, r.w - 16, r.h - 20, 9); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,.18)";
  ctx.lineWidth = 3;
  for (let i = 1; i <= 3; i++) {
    const y = r.y + 12 + i * ((r.h - 20) / 4);
    ctx.beginPath(); ctx.moveTo(r.x + 14, y); ctx.lineTo(r.x + r.w - 14, y); ctx.stroke();
  }
  if (ripe) {
    const pulse = 0.55 + Math.sin(time / 260 + index) * 0.25;
    ctx.strokeStyle = "rgba(255,201,40," + pulse.toFixed(3) + ")";
    ctx.lineWidth = 5;
    roundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 12); ctx.stroke();
  }
  if (plot.crop) drawCrop(ctx, plot, r.x + r.w / 2, r.y + r.h - 26, time, index);
  else {
    ctx.fillStyle = "rgba(255,248,225,.75)";
    ctx.font = "italic 15px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("empty bed", r.x + r.w / 2, r.y + r.h / 2 + 4);
  }
  // Name plate: crop + stage, or moisture pips for empty beds.
  ctx.fillStyle = "rgba(43,28,14,.82)";
  roundRect(ctx, r.x + 10, r.y + r.h - 24, r.w - 20, 18, 8); ctx.fill();
  ctx.fillStyle = "#fff3d6";
  ctx.textAlign = "center";
  const label = plot.crop
    ? cropById(plot.crop).name + " · " + STAGE_NAMES[stage]
    : "moisture " + "●".repeat(plot.moisture) + "○".repeat(3 - plot.moisture);
  let labelSize = 12.5;
  ctx.font = "bold " + labelSize + "px Georgia, serif";
  while (ctx.measureText(label).width > r.w - 26 && labelSize > 9) {
    labelSize -= 0.5;
    ctx.font = "bold " + labelSize + "px Georgia, serif";
  }
  ctx.fillText(label, r.x + r.w / 2, r.y + r.h - 11);
  // Moisture droplets in the corner.
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < plot.moisture ? "#4db8e8" : "rgba(255,255,255,.28)";
    const x = r.x + r.w - 16 - i * 13, y = r.y + 20;
    ctx.beginPath();
    ctx.moveTo(x, y - 6);
    ctx.quadraticCurveTo(x + 5, y + 2, x, y + 6);
    ctx.quadraticCurveTo(x - 5, y + 2, x, y - 6);
    ctx.fill();
  }
  if (ripe) {
    ctx.fillStyle = "#f7b731";
    roundRect(ctx, r.x + 8, r.y + 8, 52, 20, 9); ctx.fill();
    ctx.fillStyle = "#5a3405";
    ctx.font = "bold 12px Georgia, serif";
    ctx.fillText("★ RIPE", r.x + 34, r.y + 22);
  }
  if (index === state.cursor || index === state.hover) {
    ctx.strokeStyle = index === state.hover ? "#ffffff" : "#ffe27a";
    ctx.lineWidth = 3.5;
    ctx.setLineDash(index === state.hover ? [] : [8, 6]);
    roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 14); ctx.stroke();
    ctx.setLineDash([]);
  }
}

export function drawWateringCan(ctx, x, y, scale, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt || 0);
  ctx.scale(scale, scale);
  // Spout with rose head.
  ctx.strokeStyle = "#1f7a8c";
  ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-14, 2); ctx.lineTo(-40, -16); ctx.stroke();
  ctx.fillStyle = "#2a9db5";
  ctx.beginPath(); ctx.ellipse(-44, -18, 10, 7, -0.7, 0, Math.PI * 2); ctx.fill();
  // Body.
  ctx.fillStyle = "#27a3b8";
  roundRect(ctx, -18, -16, 40, 34, 8); ctx.fill();
  ctx.fillStyle = "#1f7a8c";
  roundRect(ctx, -18, -16, 40, 9, 5); ctx.fill();
  ctx.fillStyle = "#bfeef7";
  ctx.beginPath(); ctx.ellipse(2, -15, 13, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  // Handle.
  ctx.strokeStyle = "#17616f";
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(24, 1, 13, -1.25, 1.25); ctx.stroke();
  ctx.restore();
}

function drawToolInHand(ctx, state, hx, hy, time) {
  const tool = state.tool;
  if (tool === "can") {
    const tilt = state.gardener.watering > 0 ? -0.42 : -0.12;
    drawWateringCan(ctx, hx - 8, hy + 6, 1.05, tilt);
  } else if (tool === "seed") {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(-0.18);
    ctx.fillStyle = "#fff3d6";
    roundRect(ctx, -17, -24, 34, 44, 4); ctx.fill();
    ctx.fillStyle = cropById(state.selectedCrop).colour;
    ctx.fillRect(-17, -24, 34, 13);
    ctx.fillStyle = cropById(state.selectedCrop).fruit;
    ctx.beginPath(); ctx.arc(0, 4, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#5a3d24";
    ctx.font = "bold 8.5px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("SEEDS", 0, 17);
    ctx.restore();
    drawWateringCan(ctx, hx + 52, hy + 34, 0.62, 0.05);
  } else if (tool === "basket") {
    ctx.save();
    ctx.translate(hx, hy + 8);
    ctx.strokeStyle = "#8a5a30"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, -8, 24, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = "#b07a3e";
    ctx.beginPath();
    ctx.moveTo(-30, -8); ctx.lineTo(30, -8); ctx.lineTo(22, 22); ctx.lineTo(-22, 22);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(90,55,20,.6)"; ctx.lineWidth = 2.4;
    for (const yy of [0, 9, 17]) { ctx.beginPath(); ctx.moveTo(-28 + yy * 0.3, yy); ctx.lineTo(28 - yy * 0.3, yy); ctx.stroke(); }
    for (const [dx, c] of [[-16, "#e23b2e"], [0, "#f28c28"], [16, "#8fe06a"]]) {
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(dx, -12, 10, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    drawWateringCan(ctx, hx + 58, hy + 36, 0.62, 0.05);
  } else {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(0.7);
    ctx.strokeStyle = "#8a5a30"; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 26); ctx.lineTo(0, -30); ctx.stroke();
    ctx.fillStyle = "#9aa5ad";
    ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(24, -22); ctx.lineTo(24, -10); ctx.lineTo(0, -14); ctx.closePath(); ctx.fill();
    ctx.restore();
    drawWateringCan(ctx, hx + 52, hy + 36, 0.62, 0.05);
  }
}

// The gardener: straw hat, green apron, boots, and the chosen tool held
// out in front so the can reads clearly in every screenshot.
export function drawGardener(ctx, state, time) {
  const p = state.gardener;
  const bob = Math.abs(Math.sin(p.step)) * 3;
  const x = p.x, y = p.y - bob;
  ctx.fillStyle = "rgba(30,60,25,.35)";
  ctx.beginPath(); ctx.ellipse(p.x, p.y + 34, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
  // Legs and boots.
  const swing = Math.sin(p.step) * 9;
  ctx.strokeStyle = "#4a5d8a"; ctx.lineWidth = 11; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x - 7, y + 8); ctx.lineTo(x - 7 + swing, y + 30); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 8, y + 8); ctx.lineTo(x + 8 - swing, y + 30); ctx.stroke();
  ctx.fillStyle = "#5a3d24";
  ctx.beginPath(); ctx.ellipse(x - 5 + swing, y + 33, 10, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 10 - swing, y + 33, 10, 5, 0, 0, Math.PI * 2); ctx.fill();
  // Apron body.
  ctx.fillStyle = "#2e7d4f";
  roundRect(ctx, x - 19, y - 34, 38, 48, 13); ctx.fill();
  ctx.fillStyle = "#f2a541";
  roundRect(ctx, x - 19, y - 34, 38, 15, 8); ctx.fill();
  ctx.fillStyle = "#256b42";
  roundRect(ctx, x - 11, y - 4, 22, 15, 4); ctx.fill();
  // Arms reaching to the tool.
  ctx.strokeStyle = "#e8a87c"; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(x - 16, y - 24); ctx.lineTo(x - 34, y - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 16, y - 24); ctx.lineTo(x + 34, y - 6); ctx.stroke();
  // Head and straw hat.
  ctx.fillStyle = "#f2c49b";
  ctx.beginPath(); ctx.arc(x, y - 48, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#3a2a1a";
  ctx.beginPath(); ctx.arc(x - 5.5, y - 49, 2.1, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 5.5, y - 49, 2.1, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#a85b3a"; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(x, y - 43, 6, 0.25, Math.PI - 0.25); ctx.stroke();
  ctx.fillStyle = "rgba(240,130,120,.55)";
  ctx.beginPath(); ctx.arc(x - 10, y - 43, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 10, y - 43, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e9c46a";
  ctx.beginPath(); ctx.ellipse(x, y - 60, 30, 8.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x, y - 65, 17, 11, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = SEASONS[state.season].accent;
  ctx.fillRect(x - 17, y - 63, 34, 5);
  drawToolInHand(ctx, state, x + 40, y - 8, time);
}

function drawButterflies(ctx, state, time) {
  for (const b of state.butterflies) {
    const x = b.x + Math.sin(time / 900 + b.phase) * 46;
    const y = b.y + Math.cos(time / 700 + b.phase) * 26;
    const flap = Math.abs(Math.sin(time / 90 + b.phase)) * 0.9 + 0.25;
    ctx.fillStyle = b.hue;
    for (const side of [-1, 1]) {
      ctx.save(); ctx.translate(x, y); ctx.scale(side * flap, 1);
      ctx.beginPath(); ctx.ellipse(9, -3, 10, 6.5, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(8, 5, 8, 5, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = "#333";
    ctx.beginPath(); ctx.ellipse(x, y, 2.4, 7, 0, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawGarden(ctx, state, time) {
  drawBackdrop(ctx, state, time);
  for (let i = 0; i < state.plots.length; i++) drawBed(ctx, state, state.plots[i], i, time);
  // Water droplets arcing from the can.
  ctx.fillStyle = "rgba(90,190,240,.9)";
  for (const d of state.droplets) {
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
  }
  drawGardener(ctx, state, time);
  drawButterflies(ctx, state, time);
  if (state.weather === "Rain") {
    ctx.strokeStyle = "rgba(140,200,245,.55)";
    ctx.lineWidth = 2;
    const g = LAYOUT.garden;
    for (let i = 0; i < 70; i++) {
      const x = g.x + ((i * 149 + time / 3) % g.w);
      const y = g.y + ((i * 83 + time / 2.2) % g.h);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 15); ctx.stroke();
    }
  }
  // Floating harvest / planting popups.
  ctx.textAlign = "center";
  for (const pop of state.popups) {
    ctx.font = "bold " + (pop.text.length > 14 ? 17 : 21) + "px Georgia, serif";
    ctx.fillStyle = "rgba(43,28,14," + Math.min(1, pop.life / 40).toFixed(2) + ")";
    ctx.fillText(pop.text, pop.x + 1.5, pop.y + 1.5);
    ctx.fillStyle = pop.colour;
    ctx.fillText(pop.text, pop.x, pop.y);
  }
}
