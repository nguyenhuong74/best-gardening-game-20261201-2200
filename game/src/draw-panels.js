// Interface panels: the season calendar, seed and harvest inventory,
// tool belt, festival order and market — always on screen beside the beds.
import { CROPS, DAYS_PER_SEASON, SEASONS, cropById } from "./crops.js";
import { seasonPrice } from "./garden-state.js";
import { LAYOUT, drawWateringCan, roundRect } from "./draw-garden.js";
import { drawCropIcon } from "./draw-plants.js";

const P = LAYOUT.panel;
export const TOOLS = [
  { id: "seed", label: "Seeds", key: "1" },
  { id: "can", label: "Watering Can", key: "2" },
  { id: "basket", label: "Basket", key: "3" },
  { id: "hoe", label: "Hoe", key: "4" },
];

// Every clickable rectangle in the interface, shared by drawing and input.
export function panelButtons() {
  const buttons = [];
  TOOLS.forEach((tool, i) => {
    buttons.push({ id: "tool-" + tool.id, x: P.x + 12 + i * 87, y: 248, w: 81, h: 52 });
  });
  CROPS.forEach((crop, i) => {
    buttons.push({ id: "buy-" + crop.id, x: P.x + 252, y: 348 + i * 25, w: 30, h: 23 });
    buttons.push({ id: "pick-" + crop.id, x: P.x + 10, y: 348 + i * 25, w: 238, h: 23 });
  });
  buttons.push({ id: "sell", x: P.x + 12, y: 606, w: 168, h: 38 });
  buttons.push({ id: "deliver", x: P.x + 188, y: 606, w: 168, h: 38 });
  buttons.push({ id: "sleep", x: 1052, y: 12, w: 212, h: 44 });
  return buttons;
}
export function buttonAtPoint(x, y) {
  for (const b of panelButtons()) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.id;
  }
  return null;
}

function panelCard(ctx, y, h, title) {
  ctx.fillStyle = "#fff8e7";
  roundRect(ctx, P.x, y, P.w, h, 16); ctx.fill();
  ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 2;
  roundRect(ctx, P.x, y, P.w, h, 16); ctx.stroke();
  ctx.fillStyle = "#5a3d1e";
  ctx.font = "bold 17px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText(title, P.x + 14, y + 24);
}

export function drawHeader(ctx, state) {
  ctx.fillStyle = "#22402a";
  ctx.fillRect(0, 0, LAYOUT.width, 58);
  ctx.fillStyle = "#ffe9b8";
  ctx.font = "bold 29px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("🌙 Moonseed Terrace", 18, 39);
  ctx.font = "15px Georgia, serif";
  ctx.fillStyle = "#cfe8c8";
  ctx.fillText("a little garden through four seasons", 330, 38);
  const season = SEASONS[state.season];
  const stats = [
    "🪙 " + state.coins,
    "★ " + state.score,
    season.icon + " " + season.name + " · Day " + state.day,
    state.weather === "Rain" ? "🌧 Rain" : state.weather === "Sunny" ? "☀ Sunny" : "⛅ " + state.weather,
  ];
  ctx.font = "bold 17px Georgia, serif";
  let x = 560;
  for (const s of stats) {
    ctx.fillStyle = "rgba(255,248,231,.14)";
    const w = ctx.measureText(s).width + 22;
    roundRect(ctx, x, 11, w, 36, 17); ctx.fill();
    ctx.fillStyle = "#fff8e7";
    ctx.fillText(s, x + 11, 35);
    x += w + 9;
  }
  // Sleep button ends the day cleanly.
  const sleep = panelButtons().find((b) => b.id === "sleep");
  ctx.fillStyle = "#f2a541";
  roundRect(ctx, sleep.x, sleep.y, sleep.w, sleep.h, 14); ctx.fill();
  ctx.fillStyle = "#4a2a05";
  ctx.font = "bold 18px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("🌙 Sleep → next day", sleep.x + sleep.w / 2, sleep.y + 29);
  ctx.textAlign = "left";
}

function drawCalendar(ctx, state) {
  panelCard(ctx, 68, 140, "📅 Season Calendar");
  ctx.fillStyle = "#8a6a3a";
  ctx.font = "bold 14px Georgia, serif";
  ctx.textAlign = "right";
  ctx.fillText("Year " + state.year, P.x + P.w - 14, 92);
  ctx.textAlign = "left";
  const x0 = P.x + 86, y0 = 108, cellW = 37, cellH = 20;
  ctx.font = "bold 12px Georgia, serif";
  ctx.textAlign = "center";
  for (let d = 1; d <= DAYS_PER_SEASON; d++) {
    ctx.fillStyle = "#8a6a3a";
    ctx.fillText(String(d), x0 + (d - 0.5) * cellW, y0 - 3);
  }
  SEASONS.forEach((season, s) => {
    const y = y0 + s * cellH;
    ctx.fillStyle = s === state.season ? "#22402a" : "#8a7a5a";
    ctx.font = (s === state.season ? "bold " : "") + "14px Georgia, serif";
    ctx.textAlign = "left";
    ctx.fillText(season.icon + " " + season.name, P.x + 12, y + 15);
    for (let d = 1; d <= DAYS_PER_SEASON; d++) {
      const x = x0 + (d - 1) * cellW;
      const current = s === state.season && d === state.day;
      const past = s < state.season || (s === state.season && d < state.day);
      ctx.fillStyle = current ? season.accent : past ? "#d8c9a3" : "#f3e8cc";
      roundRect(ctx, x + 2, y + 2, cellW - 4, cellH - 4, 6); ctx.fill();
      ctx.fillStyle = current ? "#ffffff" : "#9a8256";
      ctx.font = "bold 12px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(current ? "●" : past ? "✓" : "·", x + cellW / 2, y + 15);
    }
  });
  const favoured = CROPS.filter((c) => c.season === state.season).map((c) => c.name).join(" & ");
  ctx.fillStyle = "#6b5320";
  ctx.font = "italic 13.5px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText(SEASONS[state.season].name + " favours " + favoured + " (+35% price)", P.x + 14, 202);
}

function drawToolIcon(ctx, toolId, cx, cy, state) {
  if (toolId === "can") { drawWateringCan(ctx, cx + 4, cy, 0.72, -0.15); return; }
  ctx.save();
  ctx.translate(cx, cy);
  if (toolId === "seed") {
    ctx.rotate(-0.15);
    ctx.fillStyle = "#fff3d6"; roundRect(ctx, -13, -18, 26, 34, 3); ctx.fill();
    ctx.fillStyle = cropById(state.selectedCrop).colour; ctx.fillRect(-13, -18, 26, 10);
    ctx.fillStyle = cropById(state.selectedCrop).fruit;
    ctx.beginPath(); ctx.arc(0, 4, 7, 0, Math.PI * 2); ctx.fill();
  } else if (toolId === "basket") {
    ctx.strokeStyle = "#8a5a30"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -4, 18, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = "#b07a3e";
    ctx.beginPath(); ctx.moveTo(-22, -4); ctx.lineTo(22, -4); ctx.lineTo(16, 17); ctx.lineTo(-16, 17); ctx.closePath(); ctx.fill();
    for (const [dx, c] of [[-11, "#e23b2e"], [2, "#f28c28"], [13, "#8fe06a"]]) {
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(dx, -8, 7.5, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    ctx.rotate(0.65);
    ctx.strokeStyle = "#8a5a30"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 20); ctx.lineTo(0, -22); ctx.stroke();
    ctx.fillStyle = "#9aa5ad";
    ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(18, -16); ctx.lineTo(18, -6); ctx.lineTo(0, -9); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function drawTools(ctx, state) {
  panelCard(ctx, 216, 92, "🧰 In hand");
  const buttons = panelButtons();
  TOOLS.forEach((tool) => {
    const b = buttons.find((x) => x.id === "tool-" + tool.id);
    const active = state.tool === tool.id;
    ctx.fillStyle = active ? "#ffe1a8" : "#f3e8cc";
    roundRect(ctx, b.x, b.y, b.w, b.h, 11); ctx.fill();
    ctx.strokeStyle = active ? "#e07b1f" : "#d8c9a3";
    ctx.lineWidth = active ? 3.5 : 1.6;
    roundRect(ctx, b.x, b.y, b.w, b.h, 11); ctx.stroke();
    drawToolIcon(ctx, tool.id, b.x + b.w / 2, b.y + 20, state);
    ctx.fillStyle = "#5a3d1e";
    ctx.font = "bold 11.5px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(tool.label, b.x + b.w / 2, b.y + 46);
    ctx.fillStyle = "#9a8256";
    ctx.font = "bold 10px Georgia, serif";
    ctx.textAlign = "left";
    ctx.fillText(tool.key, b.x + 7, b.y + 14);
    ctx.textAlign = "center";
  });
  // Energy hearts for the day.
  ctx.textAlign = "right";
  ctx.fillStyle = "#8a6a3a";
  ctx.font = "bold 13px Georgia, serif";
  ctx.fillText("energy " + state.energy + "/" + state.maxEnergy, P.x + P.w - 14, 240);
  ctx.fillStyle = "#e8dcc0";
  roundRect(ctx, P.x + 150, 231, 92, 9, 5); ctx.fill();
  ctx.fillStyle = state.energy > 6 ? "#69b657" : "#e07b1f";
  roundRect(ctx, P.x + 150, 231, 92 * Math.max(0, state.energy / state.maxEnergy), 9, 5); ctx.fill();
  ctx.textAlign = "left";
}

function drawInventory(ctx, state) {
  panelCard(ctx, 316, 224, "🎒 Seeds & Harvest");
  ctx.font = "bold 12px Georgia, serif";
  ctx.fillStyle = "#8a6a3a";
  ctx.textAlign = "center";
  ctx.fillText("seeds", P.x + 196, 344);
  ctx.fillText("buy ×3", P.x + 267, 344);
  ctx.fillText("harvest", P.x + 322, 344);
  CROPS.forEach((crop, i) => {
    const y = 348 + i * 25;
    const selected = state.selectedCrop === crop.id && state.tool === "seed";
    ctx.fillStyle = selected ? "#ffe1a8" : i % 2 ? "#fdf3da" : "#fff8e7";
    roundRect(ctx, P.x + 8, y, P.w - 16, 24, 7); ctx.fill();
    if (selected) {
      ctx.strokeStyle = "#e07b1f"; ctx.lineWidth = 2.2;
      roundRect(ctx, P.x + 8, y, P.w - 16, 24, 7); ctx.stroke();
    }
    ctx.save();
    ctx.beginPath(); ctx.rect(P.x + 8, y, P.w - 16, 24); ctx.clip();
    drawCropIcon(ctx, crop.id, P.x + 30, y - 4, 0.34);
    ctx.restore();
    ctx.fillStyle = "#43301a";
    ctx.font = "bold 13.5px Georgia, serif";
    ctx.textAlign = "left";
    ctx.fillText(crop.name, P.x + 52, y + 16);
    ctx.fillStyle = "#8a6a3a";
    ctx.font = "11px Georgia, serif";
    ctx.textAlign = "right";
    ctx.fillText(crop.days + "n " + SEASONS[crop.season].icon, P.x + 168, y + 16);
    ctx.textAlign = "left";
    ctx.fillStyle = "#43301a";
    ctx.font = "bold 15px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("×" + state.seeds[crop.id], P.x + 196, y + 17);
    const buy = panelButtons().find((b) => b.id === "buy-" + crop.id);
    ctx.fillStyle = state.coins >= crop.seedCost ? "#69b657" : "#c9bda0";
    roundRect(ctx, buy.x, buy.y, buy.w, buy.h, 7); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 12px Georgia, serif";
    ctx.fillText("+" + crop.seedCost, buy.x + buy.w / 2, buy.y + 16);
    ctx.fillStyle = state.harvest[crop.id] > 0 ? "#b45f06" : "#a08c66";
    ctx.font = "bold 15px Georgia, serif";
    ctx.fillText("🧺" + state.harvest[crop.id], P.x + 322, y + 17);
  });
  ctx.textAlign = "left";
}

function drawOrderAndMarket(ctx, state) {
  panelCard(ctx, 548, 102, "🎪 Festival order & market");
  const order = state.order;
  const crop = cropById(order.crop);
  drawCropIcon(ctx, order.crop, P.x + 30, 582, 0.34);
  ctx.fillStyle = "#43301a";
  ctx.font = "bold 15.5px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("Deliver " + order.qty + " × " + crop.name + "  ·  in basket: " + state.harvest[order.crop], P.x + 56, 596);
  const buttons = panelButtons();
  const sell = buttons.find((b) => b.id === "sell");
  const deliver = buttons.find((b) => b.id === "deliver");
  let basketValue = 0;
  for (const c of CROPS) basketValue += state.harvest[c.id] * seasonPrice(state, c);
  ctx.fillStyle = basketValue > 0 ? "#2e7d4f" : "#b9a888";
  roundRect(ctx, sell.x, sell.y, sell.w, sell.h, 11); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 15.5px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("Sell basket · " + basketValue + " 🪙", sell.x + sell.w / 2, sell.y + 26);
  const canDeliver = state.harvest[order.crop] >= order.qty;
  ctx.fillStyle = canDeliver ? "#e07b1f" : "#b9a888";
  roundRect(ctx, deliver.x, deliver.y, deliver.w, deliver.h, 11); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.fillText("Deliver order · +" + order.reward, deliver.x + deliver.w / 2, deliver.y + 26);
  ctx.textAlign = "left";
}

export function drawPanels(ctx, state) {
  drawHeader(ctx, state);
  drawCalendar(ctx, state);
  drawTools(ctx, state);
  drawInventory(ctx, state);
  drawOrderAndMarket(ctx, state);
  // Bottom message + controls strip.
  ctx.fillStyle = "#22402a";
  ctx.fillRect(0, 658, LAYOUT.width, 62);
  ctx.fillStyle = "#fff3d6";
  ctx.font = "bold 17px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText(state.message, 18, 686);
  ctx.fillStyle = "#b9d8ae";
  ctx.font = "13.5px Georgia, serif";
  ctx.fillText("Click a bed to use the tool in hand · WASD/arrows walk · 1–4 tools · Space use bed · Enter sleep · Q/E pick seed", 18, 708);
  if (state.dayBanner > 0) {
    const alpha = Math.min(1, state.dayBanner / 45);
    ctx.fillStyle = "rgba(34,64,42," + (0.88 * alpha).toFixed(2) + ")";
    roundRect(ctx, 300, 86, 280, 54, 16); ctx.fill();
    ctx.fillStyle = "rgba(255,243,214," + alpha.toFixed(2) + ")";
    ctx.font = "bold 25px Georgia, serif";
    ctx.textAlign = "center";
    const season = SEASONS[state.season];
    ctx.fillText(season.icon + " " + season.name + " · Day " + state.day, 440, 121);
    ctx.textAlign = "left";
  }
}
