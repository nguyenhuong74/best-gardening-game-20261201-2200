// Plant art: every crop drawn from canvas shapes at five growth stages,
// so a bed reads at a glance — seed mound, sprout, leafy, budding, ripe.
import { cropById, growthStage } from "./crops.js";

function leaf(ctx, x, y, len, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.42, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.42, 0, 0);
  ctx.fill();
  ctx.strokeStyle = "rgba(20,70,30,.35)";
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(len - 3, 0); ctx.stroke();
  ctx.restore();
}

function stem(ctx, x, y, height, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 3, y - height * 0.55, x, y - height);
  ctx.stroke();
}

function roundFruit(ctx, x, y, r, colour, shine) {
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = shine || "rgba(255,255,255,.45)";
  ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.38, r * 0.28, 0, Math.PI * 2); ctx.fill();
}

function drawSeedMound(ctx, cx, baseY, crop) {
  ctx.fillStyle = "#5a3d24";
  ctx.beginPath(); ctx.ellipse(cx, baseY - 2, 26, 9, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#e8d9a8";
  for (const dx of [-14, 0, 14]) {
    ctx.beginPath(); ctx.ellipse(cx + dx, baseY - 8, 4.5, 3, 0.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = crop.colour;
  ctx.beginPath(); ctx.ellipse(cx, baseY - 13, 3, 5, 0, 0, Math.PI * 2); ctx.fill();
}

function drawSprout(ctx, cx, baseY, crop, sway) {
  stem(ctx, cx, baseY, 26, crop.colour);
  leaf(ctx, cx, baseY - 24, 24, -2.75 + sway, crop.colour);
  leaf(ctx, cx, baseY - 26, 24, -0.4 + sway, "#6fbf57");
}

function leafyBase(ctx, cx, baseY, crop, sway, big) {
  const h = big ? 52 : 40;
  stem(ctx, cx, baseY, h, crop.colour);
  leaf(ctx, cx - 2, baseY - 14, big ? 42 : 34, -2.9 + sway, crop.colour);
  leaf(ctx, cx + 2, baseY - 18, big ? 42 : 34, -0.25 + sway, "#65b854");
  leaf(ctx, cx, baseY - h + 6, big ? 36 : 28, -2.35 + sway, "#579e49");
  leaf(ctx, cx, baseY - h + 4, big ? 36 : 28, -0.8 + sway, crop.colour);
  leaf(ctx, cx, baseY - h, big ? 30 : 22, -1.57 + sway, "#74c75e");
}

function drawPeaPods(ctx, cx, baseY, ripe) {
  const n = ripe ? 5 : 3;
  for (let i = 0; i < n; i++) {
    const x = cx - 30 + i * 15, y = baseY - 34 - (i % 2) * 16;
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.5 - i * 0.22);
    ctx.fillStyle = ripe ? "#8fe06a" : "#a9d97c";
    ctx.beginPath(); ctx.ellipse(0, 0, ripe ? 7 : 5, ripe ? 17 : 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(40,110,40,.5)";
    for (let b = -1; b <= 1; b++) { ctx.beginPath(); ctx.arc(0, b * 8, 2.4, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  if (!ripe) drawFlower(ctx, cx + 24, baseY - 58, "#ffffff");
}

function drawCarrotTops(ctx, cx, baseY, ripe) {
  for (const dx of [-24, 0, 24]) {
    for (let i = -1; i <= 1; i++) leaf(ctx, cx + dx, baseY - 16, ripe ? 34 : 24, -1.57 + i * 0.5, i ? "#4e9e4f" : "#67bb58");
    if (ripe) {
      ctx.fillStyle = "#f28c28";
      ctx.beginPath();
      ctx.moveTo(cx + dx - 11, baseY - 14); ctx.lineTo(cx + dx + 11, baseY - 14); ctx.lineTo(cx + dx, baseY + 8);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(150,70,10,.55)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx + dx - 7, baseY - 6); ctx.lineTo(cx + dx + 7, baseY - 6); ctx.stroke();
    } else {
      ctx.fillStyle = "#f6a94c";
      ctx.beginPath(); ctx.ellipse(cx + dx, baseY - 12, 7, 5, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawFlower(ctx, x, y, colour) {
  ctx.fillStyle = colour;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * 6, y + Math.sin(a) * 6, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = "#f7c948";
  ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
}

function drawTomatoes(ctx, cx, baseY, ripe) {
  const spots = [[-28, -30], [26, -38], [-6, -58], [30, -16], [-32, -52]];
  const n = ripe ? 5 : 3;
  for (let i = 0; i < n; i++) {
    const [dx, dy] = spots[i];
    roundFruit(ctx, cx + dx, baseY + dy, ripe ? 14 : 9, ripe ? "#e23b2e" : "#d98a4a");
    leaf(ctx, cx + dx, baseY + dy - (ripe ? 13 : 8), 13, -1.2, "#3e8e4f");
  }
  if (!ripe) drawFlower(ctx, cx + 18, baseY - 64, "#ffe27a");
}

function drawBerries(ctx, cx, baseY, ripe) {
  const clusters = [[-28, -34], [24, -44], [0, -20]];
  for (const [dx, dy] of clusters) {
    for (let i = 0; i < (ripe ? 6 : 4); i++) {
      const a = i * 1.15;
      roundFruit(ctx, cx + dx + Math.cos(a) * 9, baseY + dy + Math.sin(a) * 8, ripe ? 7.5 : 5.5, ripe ? "#7b4fd0" : "#a58bd8");
    }
  }
  if (!ripe) drawFlower(ctx, cx - 26, baseY - 62, "#f6c6e0");
}

function drawPumpkin(ctx, cx, baseY, ripe) {
  const r = ripe ? 30 : 17;
  const x = cx + 8, y = baseY - r + 8;
  ctx.fillStyle = ripe ? "#ef7d1a" : "#a9b84f";
  ctx.beginPath(); ctx.ellipse(x, y, r * 1.12, r * 0.88, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = ripe ? "rgba(160,70,5,.55)" : "rgba(90,110,30,.55)";
  ctx.lineWidth = 2.4;
  for (const f of [-0.62, -0.3, 0, 0.3, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(x + f * r, y, r * 0.34, r * 0.86, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = "#5d7a2e"; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x, y - r * 0.82); ctx.quadraticCurveTo(x + 8, y - r - 8, x + 16, y - r - 4); ctx.stroke();
  if (ripe) {
    ctx.fillStyle = "rgba(255,214,120,.9)";
    ctx.beginPath(); ctx.ellipse(x - 12, y - 6, 5, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 13, y - 6, 5, 7, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function drawMelon(ctx, cx, baseY, ripe) {
  const r = ripe ? 27 : 15;
  const x = cx - 6, y = baseY - r + 10;
  ctx.fillStyle = ripe ? "#b8e986" : "#9ccb72";
  ctx.beginPath(); ctx.ellipse(x, y, r * 1.18, r * 0.92, -0.12, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(70,130,60,.6)"; ctx.lineWidth = 3;
  for (const f of [-0.55, -0.18, 0.2, 0.58]) {
    ctx.beginPath();
    ctx.moveTo(x + f * r * 1.5, y - r * 0.8);
    ctx.quadraticCurveTo(x + f * r * 1.9, y, x + f * r * 1.5, y + r * 0.8);
    ctx.stroke();
  }
  ctx.fillStyle = "#fff3b0";
  ctx.beginPath(); ctx.arc(x + r * 0.55, y - r * 0.45, ripe ? 8 : 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = ripe ? "#b8e986" : "#9ccb72";
  ctx.beginPath(); ctx.arc(x + r * 0.72, y - r * 0.55, ripe ? 7 : 4.4, 0, Math.PI * 2); ctx.fill();
}

function drawKale(ctx, cx, baseY, ripe) {
  for (let i = 0; i < 7; i++) {
    const a = -2.7 + i * 0.38;
    leaf(ctx, cx, baseY - 8, ripe ? 46 : 32, a, i % 2 ? "#3f7f7a" : "#57a894");
  }
  if (ripe) {
    ctx.fillStyle = "rgba(255,255,255,.85)";
    for (const [dx, dy] of [[-26, -34], [0, -48], [27, -32], [-12, -22], [15, -20]]) {
      ctx.beginPath(); ctx.arc(cx + dx, baseY + dy, 4, 0, Math.PI * 2); ctx.fill();
    }
  }
}

const FRUIT_DRAWERS = {
  pea: drawPeaPods, carrot: drawCarrotTops, tomato: drawTomatoes,
  berry: drawBerries, pumpkin: drawPumpkin, melon: drawMelon, kale: drawKale,
};

// Draw one plot's crop. time drives a gentle sway so the garden feels alive.
export function drawCrop(ctx, plot, cx, baseY, time, index) {
  if (!plot.crop) return;
  const crop = cropById(plot.crop);
  const stage = growthStage(plot);
  const sway = Math.sin(time / 620 + index * 1.7) * 0.045;
  if (stage === 0) { drawSeedMound(ctx, cx, baseY, crop); return; }
  if (stage === 1) { drawSprout(ctx, cx, baseY, crop, sway); return; }
  if (plot.crop !== "carrot" && plot.crop !== "kale") leafyBase(ctx, cx, baseY, crop, sway, stage >= 3);
  if (stage === 2) {
    if (plot.crop === "carrot") drawCarrotTops(ctx, cx, baseY, false);
    else if (plot.crop === "kale") drawKale(ctx, cx, baseY, false);
    else drawFlower(ctx, cx + 20, baseY - 56, "#fff6d8");
    return;
  }
  FRUIT_DRAWERS[plot.crop](ctx, cx, baseY, stage === 4);
}

// Small crop icon used in the seed and harvest inventory rows.
export function drawCropIcon(ctx, cropId, x, y, scale) {
  const fake = { crop: cropId, growth: 99, moisture: 2 };
  ctx.save();
  ctx.translate(x, y + 30 * scale);
  ctx.scale(scale, scale);
  drawCrop(ctx, fake, 0, 26, 0, 0);
  ctx.restore();
}
