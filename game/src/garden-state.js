// Garden state and rules: planting, watering, harvesting, the market,
// festival orders, and the overnight step where soil moisture carries
// between days and only watered crops grow.
import { CROPS, DAYS_PER_SEASON, cropById, growthStage } from "./crops.js";

export const COLS = 6;
export const ROWS = 4;
const WEATHERS = ["Sunny", "Sunny", "Breezy", "Rain", "Sunny", "Cloudy", "Rain"];

function emptyPlot() {
  return { crop: null, growth: 0, moisture: 0, tended: false, sparkle: 0 };
}

export function createGarden() {
  const seeds = {}, harvest = {};
  for (const c of CROPS) { seeds[c.id] = 0; harvest[c.id] = 0; }
  seeds.pea = 6; seeds.carrot = 4; seeds.tomato = 3; seeds.berry = 2;
  return {
    plots: Array.from({ length: COLS * ROWS }, emptyPlot),
    seeds, harvest,
    coins: 42, score: 0, harvestedTotal: 0,
    season: 0, day: 1, year: 1,
    energy: 24, maxEnergy: 24,
    tool: "seed", selectedCrop: "pea",
    cursor: 7, hover: -1,
    gardener: { x: 430, y: 560, face: 1, step: 0, watering: 0, targetPlot: -1 },
    weather: "Sunny",
    message: "Pick a seed packet, click a bed to plant, then water it with the can.",
    popups: [], droplets: [], butterflies: seedButterflies(),
    order: makeOrder(0, 1),
    ordersDone: 0, dayBanner: 0, soldFlash: 0,
  };
}

function seedButterflies() {
  return [0, 1, 2].map((i) => ({ x: 150 + i * 260, y: 150 + (i % 2) * 90, phase: i * 2.1, hue: ["#f2a541", "#e86a92", "#7b9fe0"][i] }));
}

export function makeOrder(season, salt) {
  const inSeason = CROPS.filter((c) => c.season === season);
  const crop = inSeason[salt % inSeason.length] || CROPS[salt % CROPS.length];
  const qty = 2 + (salt % 3);
  return { crop: crop.id, qty, reward: crop.sell * qty + 18, label: "Festival order" };
}

export function seasonPrice(state, crop) {
  return crop.season === state.season ? Math.round(crop.sell * 1.35) : crop.sell;
}

function spendEnergy(state, n) {
  if (state.energy < n) {
    state.message = "Out of energy — press Enter or Sleep to end the day.";
    return false;
  }
  state.energy -= n;
  return true;
}

export function applyToolToPlot(state, index) {
  const plot = state.plots[index];
  if (!plot) return null;
  state.cursor = index;
  state.gardener.targetPlot = index;
  if (state.tool === "seed") return plantSeed(state, plot, index);
  if (state.tool === "can") return waterPlot(state, plot, index);
  if (state.tool === "basket") return harvestPlot(state, plot, index);
  if (state.tool === "hoe") return clearPlot(state, plot, index);
  return null;
}

export function plantSeed(state, plot, index) {
  const crop = cropById(state.selectedCrop);
  if (plot.crop) { state.message = "That bed is already growing " + cropById(plot.crop).name + "."; return null; }
  if (state.seeds[crop.id] <= 0) { state.message = "No " + crop.name + " seeds — buy a packet in the inventory (click +)."; return null; }
  if (!spendEnergy(state, 1)) return null;
  state.seeds[crop.id]--;
  plot.crop = crop.id; plot.growth = 0; plot.tended = false; plot.sparkle = 1;
  state.message = crop.name + " planted. Water it today so it grows overnight.";
  return { kind: "plant", index };
}

export function waterPlot(state, plot, index) {
  if (!spendEnergy(state, 1)) return null;
  plot.moisture = Math.min(3, plot.moisture + 2);
  plot.tended = true;
  state.gardener.watering = 55;
  state.message = plot.crop
    ? "Watered the " + cropById(plot.crop).name + " — damp soil carries into tomorrow."
    : "You dampen the empty bed. Seeds love starting in moist soil.";
  return { kind: "water", index };
}

export function harvestPlot(state, plot, index) {
  if (!plot.crop) { state.message = "Nothing to harvest in that bed yet."; return null; }
  if (growthStage(plot) < 4) {
    const crop = cropById(plot.crop);
    state.message = crop.name + " needs " + Math.ceil(crop.days - plot.growth) + " more growing night(s).";
    return null;
  }
  if (!spendEnergy(state, 1)) return null;
  const crop = cropById(plot.crop);
  const bonus = plot.moisture >= 2 ? 1 : 0;
  const qty = 1 + bonus;
  state.harvest[crop.id] += qty;
  state.harvestedTotal += qty;
  state.score += seasonPrice(state, crop) * qty;
  plot.crop = null; plot.growth = 0; plot.sparkle = 1;
  state.message = "Harvested " + qty + " × " + crop.name + (bonus ? " — moist soil gave a bonus!" : ".");
  return { kind: "harvest", index, qty, crop: crop.id };
}

export function clearPlot(state, plot, index) {
  if (!plot.crop) { state.message = "The bed is already clear and ready."; return null; }
  if (!spendEnergy(state, 1)) return null;
  state.message = "Cleared the " + cropById(plot.crop).name + " back into compost.";
  plot.crop = null; plot.growth = 0;
  return { kind: "clear", index };
}

export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (state.coins < crop.seedCost) { state.message = "Not enough coins for " + crop.name + " seeds."; return false; }
  state.coins -= crop.seedCost;
  state.seeds[cropId] += 3;
  state.selectedCrop = cropId; state.tool = "seed";
  state.message = "Bought 3 × " + crop.name + " seeds for " + crop.seedCost + " coins.";
  return true;
}

export function sellHarvest(state) {
  let total = 0, count = 0;
  for (const crop of CROPS) {
    total += state.harvest[crop.id] * seasonPrice(state, crop);
    count += state.harvest[crop.id];
    state.harvest[crop.id] = 0;
  }
  if (!count) { state.message = "The harvest basket is empty — ripe crops glow gold."; return 0; }
  state.coins += total;
  state.soldFlash = 70;
  state.message = "Sold " + count + " crops at the terrace market for " + total + " coins.";
  return total;
}

export function deliverOrder(state) {
  const order = state.order;
  if (state.harvest[order.crop] < order.qty) {
    state.message = "Festival order needs " + order.qty + " × " + cropById(order.crop).name + " in the basket.";
    return false;
  }
  state.harvest[order.crop] -= order.qty;
  state.coins += order.reward;
  state.score += order.reward;
  state.ordersDone++;
  state.order = makeOrder(state.season, state.ordersDone + state.day + 2);
  state.message = "Festival order delivered! +" + order.reward + " coins and a new order pinned up.";
  return true;
}

// Overnight: rain soaks every bed, sun dries soil a little, watered crops
// grow (faster in their favourite season), then the calendar turns.
export function endDay(state) {
  const rained = state.weather === "Rain";
  let grew = 0, ripened = 0;
  for (const plot of state.plots) {
    if (rained) plot.moisture = Math.min(3, plot.moisture + 2);
    if (plot.crop && plot.moisture > 0) {
      const crop = cropById(plot.crop);
      const before = growthStage(plot);
      plot.growth = Math.min(crop.days, plot.growth + (crop.season === state.season ? 1.35 : 1));
      plot.moisture = Math.max(0, plot.moisture - crop.thirst);
      grew++;
      if (before < 4 && growthStage(plot) === 4) ripened++;
    } else if (!rained) {
      plot.moisture = Math.max(0, plot.moisture - 1);
    }
    plot.tended = false;
  }
  state.day++;
  if (state.day > DAYS_PER_SEASON) {
    state.day = 1;
    state.season = (state.season + 1) % 4;
    if (state.season === 0) state.year++;
    state.order = makeOrder(state.season, state.ordersDone + 3);
  }
  const seedIndex = (state.year * 31 + state.season * 7 + state.day * 3) % WEATHERS.length;
  state.weather = WEATHERS[seedIndex];
  state.energy = state.maxEnergy;
  state.dayBanner = 150;
  state.message = (rained ? "Rain soaked every bed. " : "") +
    grew + " crop(s) grew overnight" + (ripened ? ", " + ripened + " now ripe and glowing!" : ".");
  return { grew, ripened, rained };
}
