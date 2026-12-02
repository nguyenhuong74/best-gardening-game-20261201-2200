// The six crops of Moonseed Terrace. Each pays off on its own schedule:
// quick peas fund the slow, valuable moon melons, and every crop has a
// favourite season in which it grows a day faster and sells for more.
export const SEASONS = [
  { name: "Spring", icon: "✿", sky: "#bfe8c8", grass: "#79b657", accent: "#e86a92" },
  { name: "Summer", icon: "☀", sky: "#ffe3a3", grass: "#69a94e", accent: "#f2a541" },
  { name: "Autumn", icon: "🍂", sky: "#f6c98b", grass: "#8aa653", accent: "#c96f2e" },
  { name: "Winter", icon: "❄", sky: "#cfe4f2", grass: "#9db8a4", accent: "#5b8fb9" },
];
export const DAYS_PER_SEASON = 7;

export const CROPS = [
  { id: "pea",    name: "Snap Pea",     season: 0, days: 3, seedCost: 4,  sell: 11, thirst: 1, colour: "#57b84c", fruit: "#8fe06a" },
  { id: "carrot", name: "Honey Carrot", season: 0, days: 4, seedCost: 5,  sell: 15, thirst: 1, colour: "#4e9e4f", fruit: "#f28c28" },
  { id: "tomato", name: "Ember Tomato", season: 1, days: 5, seedCost: 8,  sell: 26, thirst: 2, colour: "#3e8e4f", fruit: "#e23b2e" },
  { id: "berry",  name: "Star Berry",   season: 1, days: 4, seedCost: 9,  sell: 24, thirst: 1, colour: "#477a45", fruit: "#7b4fd0" },
  { id: "pumpkin",name: "Lantern Pumpkin", season: 2, days: 7, seedCost: 12, sell: 48, thirst: 2, colour: "#5d9448", fruit: "#ef7d1a" },
  { id: "melon",  name: "Moon Melon",   season: 2, days: 8, seedCost: 16, sell: 72, thirst: 2, colour: "#6aa84f", fruit: "#b8e986" },
  { id: "kale",   name: "Frost Kale",   season: 3, days: 4, seedCost: 6,  sell: 19, thirst: 1, colour: "#3f7f7a", fruit: "#79c7b8" },
];
export const cropById = (id) => CROPS.find((c) => c.id === id);

// Growth is shown in five readable stages, from seed mound to ripe crop.
export function growthStage(plot) {
  if (!plot.crop) return -1;
  const crop = cropById(plot.crop);
  const ratio = plot.growth / crop.days;
  if (ratio >= 1) return 4;
  if (ratio >= 0.68) return 3;
  if (ratio >= 0.38) return 2;
  if (ratio >= 0.12) return 1;
  return 0;
}
export const STAGE_NAMES = ["seed", "sprout", "leafy", "budding", "ripe!"];
