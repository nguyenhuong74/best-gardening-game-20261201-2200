// Moonseed Terrace — main loop. A complete gardening game: plant seed
// packets in raised beds, water with the can so soil stays moist, sleep
// through a 7-day season calendar, harvest ripe crops, fill festival
// orders and sell the basket at the market.
import { cropById } from "./crops.js";
import {
  applyToolToPlot, buySeed, createGarden, deliverOrder, endDay, sellHarvest,
} from "./garden-state.js";
import { LAYOUT, drawGarden, plotRect, plotStandPoint } from "./draw-garden.js";
import { drawPanels } from "./draw-panels.js";
import { attachInput } from "./input.js";
import { playGardenSound } from "./sound.js";

const canvas = document.getElementById("garden");
const ctx = canvas.getContext("2d");
const state = createGarden();

function setPlot(index, crop, growth, moisture) {
  const plot = state.plots[index];
  plot.crop = crop;
  plot.growth = growth;
  plot.moisture = moisture;
}
function setInventory(seeds, harvest, coins, score) {
  Object.assign(state.seeds, seeds);
  Object.assign(state.harvest, harvest);
  state.coins = coins;
  state.score = score;
}
function popupAtPlot(index, text, colour) {
  const r = plotRect(index);
  state.popups.push({ x: r.x + r.w / 2, y: r.y + 42, text, colour: colour || "#fff3d6", life: 110 });
}
function rainDropletsOn(index, count) {
  const r = plotRect(index);
  for (let i = 0; i < count; i++) {
    state.droplets.push({
      x: r.x + 18 + ((i * 37) % (r.w - 36)),
      y: r.y + 6 + ((i * 23) % 52),
      vy: 1.6 + (i % 4) * 0.5, r: 2.6 + (i % 3),
    });
  }
}

// A welcoming first morning: a ripe pea to harvest, sprouts to water,
// and empty beds waiting for the seed packets in the inventory.
function plantOpeningGarden() {
  setPlot(0, "pea", 3, 2);
  setPlot(1, "pea", 1.4, 1);
  setPlot(2, "carrot", 0.4, 2);
  setPlot(6, "carrot", 2.2, 0);
  setPlot(7, "tomato", 0, 1);
  state.gardener.x = 379; state.gardener.y = 392;
  state.cursor = 0;
}

// Screenshot scenes (?shot=cover|spring|harvest|winter): real game states
// arranged so beds, growth stages, the can, inventory and calendar all show.
function applyShotScene(name) {
  if (name === "cover") {
    state.season = 1; state.day = 4; state.weather = "Sunny";
    state.tool = "can"; state.selectedCrop = "tomato";
    const beds = [
      ["tomato", 5, 2], ["berry", 4, 2], ["pea", 3, 1], ["carrot", 2.4, 2], ["tomato", 1.8, 3], ["berry", 0.3, 2],
      ["carrot", 4, 2], ["tomato", 3.6, 1], ["pumpkin", 2.6, 2], ["pea", 1.2, 0], ["melon", 3.2, 2], ["kale", 1.6, 1],
      ["berry", 2.8, 3], ["pumpkin", 5.2, 2], ["tomato", 4.4, 2], ["carrot", 0.2, 2], ["pea", 2.1, 1], [null, 0, 2],
      ["melon", 6.4, 1], ["kale", 4, 2], ["tomato", 0.6, 2], ["berry", 1.5, 0], ["pumpkin", 7, 3], ["carrot", 3.1, 2],
    ];
    beds.forEach((b, i) => setPlot(i, b[0], b[1], b[2]));
    setInventory(
      { pea: 5, carrot: 4, tomato: 6, berry: 3, pumpkin: 2, melon: 1, kale: 3 },
      { pea: 4, carrot: 3, tomato: 5, berry: 2, pumpkin: 1, melon: 0, kale: 2 }, 128, 342);
    state.order = { crop: "tomato", qty: 3, reward: 96, label: "Festival order" };
    state.ordersDone = 2; state.energy = 17;
    state.gardener.x = 372; state.gardener.y = 508; state.gardener.watering = 90;
    state.cursor = 14;
    state.message = "Watering the Ember Tomatoes — moist soil carries into tomorrow.";
    rainDropletsOn(14, 26);
  } else if (name === "spring") {
    state.season = 0; state.day = 2; state.weather = "Breezy";
    state.tool = "seed"; state.selectedCrop = "carrot";
    const beds = [
      ["pea", 3, 2], ["pea", 1.4, 2], ["carrot", 0.4, 3], [null, 0, 2], ["berry", 0.8, 1], [null, 0, 0],
      ["carrot", 2.6, 1], ["tomato", 0.2, 2], [null, 0, 2], ["pea", 0.1, 2], ["kale", 1.8, 1], [null, 0, 1],
      [null, 0, 2], ["carrot", 3.4, 2], ["pea", 2.2, 0], [null, 0, 3], ["tomato", 1.6, 2], ["berry", 2.4, 2],
      ["kale", 0.5, 1], [null, 0, 2], ["pea", 0.9, 2], ["carrot", 1.2, 1], [null, 0, 0], ["pumpkin", 1.1, 2],
    ];
    beds.forEach((b, i) => setPlot(i, b[0], b[1], b[2]));
    setInventory(
      { pea: 7, carrot: 5, tomato: 3, berry: 2, pumpkin: 1, melon: 0, kale: 4 },
      { pea: 2, carrot: 1, tomato: 0, berry: 0, pumpkin: 0, melon: 0, kale: 1 }, 64, 88);
    state.order = { crop: "pea", qty: 3, reward: 51, label: "Festival order" };
    state.energy = 20;
    state.gardener.x = 517; state.gardener.y = 392;
    state.cursor = 8;
    state.message = "Spring favours Snap Peas and Honey Carrots — plant into moist beds.";
    popupAtPlot(2, "🌱 planted!", "#c8f2b0");
  } else if (name === "harvest") {
    state.season = 2; state.day = 6; state.weather = "Sunny";
    state.tool = "basket"; state.selectedCrop = "pumpkin";
    const beds = [
      ["pumpkin", 7, 2], ["melon", 8, 3], ["tomato", 5, 1], ["pumpkin", 4.8, 2], ["berry", 4, 2], ["kale", 2.2, 1],
      ["melon", 5.6, 2], ["pumpkin", 7, 3], ["carrot", 4, 2], ["pea", 1.1, 0], ["pumpkin", 2.4, 2], ["tomato", 3.2, 1],
      ["berry", 2.6, 2], ["melon", 2.8, 1], ["pumpkin", 7, 2], ["kale", 4, 2], ["carrot", 1.4, 2], [null, 0, 1],
      ["tomato", 0.4, 2], ["pumpkin", 6.1, 2], ["melon", 7.2, 2], ["pea", 3, 1], ["berry", 0.6, 2], ["kale", 0.8, 1],
    ];
    beds.forEach((b, i) => setPlot(i, b[0], b[1], b[2]));
    setInventory(
      { pea: 3, carrot: 2, tomato: 2, berry: 1, pumpkin: 4, melon: 2, kale: 5 },
      { pea: 3, carrot: 4, tomato: 2, berry: 3, pumpkin: 5, melon: 2, kale: 1 }, 214, 618);
    state.order = { crop: "pumpkin", qty: 4, reward: 212, label: "Festival order" };
    state.ordersDone = 4; state.energy = 14;
    state.gardener.x = 510; state.gardener.y = 508;
    state.cursor = 14;
    state.message = "Lantern Pumpkins are ripe — basket them before the festival order closes.";
    popupAtPlot(14, "+1 Lantern Pumpkin", "#ffd9a0");
  } else if (name === "winter") {
    state.season = 3; state.day = 3; state.weather = "Rain";
    state.tool = "can"; state.selectedCrop = "kale";
    const beds = [
      ["kale", 4, 3], ["kale", 2.6, 3], ["carrot", 3.2, 2], ["pea", 1.8, 3], ["kale", 0.4, 3], [null, 0, 3],
      ["berry", 2.2, 2], ["kale", 4, 3], ["tomato", 2.8, 2], ["carrot", 0.6, 3], ["pumpkin", 3.4, 2], ["kale", 1.5, 3],
      ["pea", 3, 2], [null, 0, 3], ["kale", 3.4, 3], ["melon", 4.2, 2], ["berry", 0.9, 3], ["carrot", 4, 2],
      ["kale", 0.1, 3], ["tomato", 1.2, 2], [null, 0, 3], ["kale", 2.1, 3], ["pea", 0.7, 2], ["pumpkin", 5.4, 2],
    ];
    beds.forEach((b, i) => setPlot(i, b[0], b[1], b[2]));
    setInventory(
      { pea: 4, carrot: 3, tomato: 1, berry: 2, pumpkin: 1, melon: 1, kale: 8 },
      { pea: 2, carrot: 2, tomato: 1, berry: 1, pumpkin: 2, melon: 1, kale: 6 }, 176, 540);
    state.order = { crop: "kale", qty: 4, reward: 94, label: "Festival order" };
    state.ordersDone = 5; state.energy = 19;
    state.gardener.x = 241; state.gardener.y = 378; state.gardener.watering = 90;
    state.cursor = 7;
    state.message = "Rain soaks every bed tonight — Frost Kale loves the cold.";
    rainDropletsOn(7, 20);
  }
}

const actions = {
  setTool(tool) {
    state.tool = tool;
    const names = { seed: "Seed packet in hand — click an empty bed to plant " + cropById(state.selectedCrop).name + ".",
      can: "Watering can in hand — click a bed to soak its soil.",
      basket: "Harvest basket in hand — click a glowing ripe crop.",
      hoe: "Hoe in hand — click a bed to clear it into compost." };
    state.message = names[tool];
    playGardenSound("click");
  },
  pickCrop(cropId) {
    state.selectedCrop = cropId;
    state.tool = "seed";
    const crop = cropById(cropId);
    state.message = crop.name + " seeds selected — " + crop.days + " growing nights, sells for " + crop.sell + ".";
    playGardenSound("click");
  },
  usePlot(index) {
    const result = applyToolToPlot(state, index);
    if (!result) { playGardenSound("click"); return; }
    playGardenSound(result.kind === "clear" ? "plant" : result.kind);
    if (result.kind === "water") rainDropletsOn(index, 24);
    if (result.kind === "plant") popupAtPlot(index, "🌱 planted!", "#c8f2b0");
    if (result.kind === "harvest") {
      popupAtPlot(index, "+" + result.qty + " " + cropById(result.crop).name, "#ffd9a0");
    }
  },
  pressButton(id) {
    if (id.startsWith("tool-")) actions.setTool(id.slice(5));
    else if (id.startsWith("pick-")) actions.pickCrop(id.slice(5));
    else if (id.startsWith("buy-")) { if (buySeed(state, id.slice(4))) playGardenSound("coin"); }
    else if (id === "sell") { if (sellHarvest(state) > 0) playGardenSound("coin"); }
    else if (id === "deliver") { if (deliverOrder(state)) playGardenSound("harvest"); }
    else if (id === "sleep") actions.sleep();
  },
  sleep() {
    endDay(state);
    playGardenSound("night");
  },
};

const shot = new URLSearchParams(window.location.search).get("shot");
if (shot) applyShotScene(shot);
else plantOpeningGarden();

const input = attachInput(canvas, state, actions);
let lastTime = performance.now();

function update(dt) {
  input.updateWalker(dt);
  const g = state.gardener;
  if (g.targetPlot >= 0) {
    const target = plotStandPoint(g.targetPlot);
    target.y = Math.min(632, target.y);
    const dx = target.x - g.x, dy = target.y - g.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 6) {
      const step = Math.min(dist, dt * 0.42);
      g.x += (dx / dist) * step;
      g.y += (dy / dist) * step;
      g.step += dt / 85;
      if (dx) g.face = dx > 0 ? 1 : -1;
    }
  }
  if (g.watering > 0) {
    g.watering -= dt / 16;
    if (Math.random() < 0.75 && state.cursor >= 0) rainDropletsOn(state.cursor, 2);
  }
  for (const d of state.droplets) { d.y += d.vy * (dt / 16); d.vy += 0.05; }
  state.droplets = state.droplets.filter((d) => d.y < LAYOUT.garden.y + LAYOUT.garden.h - 8);
  for (const pop of state.popups) { pop.y -= dt / 55; pop.life -= dt / 16; }
  state.popups = state.popups.filter((p) => p.life > 0);
  if (state.dayBanner > 0) state.dayBanner -= dt / 16;
}

function frame(now) {
  const dt = Math.min(50, now - lastTime);
  lastTime = now;
  update(dt);
  ctx.fillStyle = "#17351f";
  ctx.fillRect(0, 0, LAYOUT.width, LAYOUT.height);
  drawGarden(ctx, state, now);
  drawPanels(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
