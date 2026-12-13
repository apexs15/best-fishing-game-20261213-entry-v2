// The 36 EMBERWHARF species: rarity, weight, price, colours, pattern, fight strength.
// spots = spot indices where the species bites most; tod = favourite time of day.
export const RARITY = {
  Common:    { color: '#b8c4c9', weight: 100, stars: 1 },
  Uncommon:  { color: '#7fd08a', weight: 46,  stars: 2 },
  Rare:      { color: '#5fb7e8', weight: 18,  stars: 3 },
  Epic:      { color: '#c792ff', weight: 6,   stars: 4 },
  Legendary: { color: '#ffb02e', weight: 1.6, stars: 5 },
};

// name, rarity, minKg, maxKg, coinsPerKg, body, belly, fin, pattern, strength, spots, tod
const ROWS = [
  ['Ember Minnow', 'Common', 0.1, 0.6, 6, '#e8843c', '#ffd9a0', '#b34a1e', 'plain', 1, [0, 1], 'dusk'],
  ['Dockside Perch', 'Common', 0.3, 1.4, 8, '#7fae5a', '#e8e3b0', '#4c7038', 'stripes', 2, [0, 3], 'day'],
  ['Copper Dace', 'Common', 0.2, 0.9, 9, '#c97b4a', '#f2d5ae', '#8f4f26', 'plain', 1, [0, 4], 'day'],
  ['Reed Smelt', 'Common', 0.1, 0.5, 7, '#9fb8a8', '#e6f0dd', '#5f7f6e', 'plain', 1, [3, 2], 'dawn'],
  ['Brine Guppy', 'Common', 0.1, 0.4, 6, '#5f9ea8', '#cfe8e2', '#35616b', 'spots', 1, [4, 5], 'day'],
  ['Sootfin Bream', 'Common', 0.4, 1.8, 9, '#6b6f7d', '#c9ccd4', '#34363f', 'bands', 2, [0, 2], 'dusk'],
  ['Pebble Trout', 'Common', 0.3, 1.6, 11, '#8a7a5c', '#e5d9b8', '#5c4f38', 'spots', 3, [2, 3], 'dawn'],
  ['Ashscale Roach', 'Common', 0.2, 1.1, 7, '#a8a29a', '#e8e2d4', '#6e675c', 'plain', 2, [0, 1, 3], 'day'],
  ['Mudskipper Pip', 'Common', 0.1, 0.7, 8, '#7d6a4f', '#d8c49a', '#4f4028', 'spots', 2, [3, 5], 'dusk'],
  ['Kelp Sprat', 'Common', 0.1, 0.5, 6, '#4f8f6a', '#c4e3c8', '#2c5c40', 'plain', 1, [4, 5], 'dawn'],
  ['Bramble Carp', 'Common', 0.6, 2.6, 10, '#96754a', '#ecd3a4', '#634a28', 'bands', 3, [2, 3], 'day'],
  ['Cinder Goby', 'Common', 0.2, 0.8, 9, '#5c4a52', '#cbb3ba', '#33262c', 'glow', 2, [0, 5], 'night'],
  ['Amber Koi', 'Uncommon', 0.8, 3.4, 22, '#f0a832', '#ffe9b8', '#c06a14', 'spots', 4, [0, 1, 2], 'dusk'],
  ['Glassreed Pike', 'Uncommon', 1.0, 4.2, 24, '#6fae8f', '#dff2d8', '#3c6b52', 'stripes', 5, [3, 2], 'dawn'],
  ['Moonmilk Catfish', 'Uncommon', 1.2, 5.0, 20, '#8d93b8', '#e3e6f5', '#565d85', 'plain', 5, [5, 3], 'night'],
  ['Copperfin Bass', 'Uncommon', 0.9, 3.8, 26, '#b87333', '#f5d7ae', '#7d4a1c', 'bands', 5, [4, 0], 'day'],
  ['Violet Darter', 'Uncommon', 0.4, 1.6, 28, '#8b5fd6', '#e2d2ff', '#5a3496', 'stripes', 4, [1, 5], 'dusk'],
  ['Orchard Eel', 'Uncommon', 0.7, 3.0, 25, '#5c7a4a', '#d5e5b0', '#38502a', 'bands', 5, [2, 3], 'night'],
  ['Emberstripe Mullet', 'Uncommon', 0.8, 3.2, 23, '#c45a2e', '#ffd2a0', '#84350f', 'stripes', 4, [0, 4], 'dusk'],
  ['Pearlscale Ide', 'Uncommon', 0.5, 2.2, 27, '#d8d3c8', '#ffffff', '#a39a86', 'glow', 3, [1, 5], 'dawn'],
  ['Rustjaw Tench', 'Uncommon', 0.9, 3.6, 21, '#7a5c3a', '#e0c69a', '#4f3820', 'plain', 5, [3, 2], 'day'],
  ['Dusk Heronfish', 'Uncommon', 0.6, 2.4, 29, '#5a7fa8', '#d3e4f5', '#33506e', 'spots', 4, [1, 3], 'dusk'],
  ['Violet Emperor Koi', 'Rare', 1.6, 6.5, 55, '#7b3fd4', '#e8dcff', '#4a1f8f', 'spots', 7, [1, 5], 'dusk'],
  ['Embermane Sturgeon', 'Rare', 2.5, 9.0, 48, '#8f4a2e', '#f0c9a0', '#5c2a14', 'bands', 8, [0, 4], 'night'],
  ['Glasswater Arowana', 'Rare', 1.4, 5.5, 62, '#7fd4d9', '#eaffff', '#3a8f96', 'glow', 6, [3, 5], 'dawn'],
  ['Copper Crown Salmon', 'Rare', 1.8, 7.0, 58, '#d97b4a', '#ffe3c2', '#96502a', 'spots', 7, [4, 2], 'dawn'],
  ['Starfall Ray', 'Rare', 2.0, 8.0, 66, '#4a4a8f', '#cfd2ff', '#2a2a5c', 'glow', 7, [5, 1], 'night'],
  ['Obsidian Marlin', 'Rare', 3.0, 11.0, 70, '#2e2e3d', '#9a9ab8', '#14141f', 'stripes', 9, [4, 5], 'day'],
  ['Gilded Moray', 'Rare', 1.2, 4.8, 64, '#d9a832', '#fff0b8', '#96700f', 'bands', 7, [2, 5], 'night'],
  ['Prismfin Tuna', 'Rare', 2.4, 9.5, 60, '#3a7bd5', '#d2e8ff', '#1f4a8f', 'stripes', 8, [4, 1], 'day'],
  ['Emberheart Dragonfish', 'Epic', 2.5, 10.0, 130, '#e84a1e', '#ffc46b', '#8f1f05', 'glow', 10, [0, 5], 'night'],
  ['Violet Abyss Angler', 'Epic', 2.0, 8.5, 145, '#5a2ea6', '#c9a8ff', '#33145f', 'glow', 10, [5, 1], 'night'],
  ['Crown-of-Cinders Carp', 'Epic', 3.0, 12.0, 120, '#c93a2e', '#ffd9a0', '#7d1a10', 'spots', 9, [2, 0], 'dusk'],
  ['Moonmilk Phantom Ray', 'Epic', 2.8, 11.0, 150, '#cfd6f5', '#ffffff', '#8d99c9', 'glow', 10, [5, 3], 'night'],
  ['Old Emberwharf Leviathan', 'Legendary', 14.0, 28.0, 320, '#f06a1e', '#ffe0a8', '#8f2f05', 'glow', 12, [0], 'dusk'],
  ['Violet Sovereign Koi', 'Legendary', 8.0, 18.0, 380, '#8b2fd6', '#f0e2ff', '#4f148f', 'spots', 12, [1, 5], 'dusk'],
];

export const SPECIES = ROWS.map((r, i) => ({
  id: i, name: r[0], rarity: r[1], minKg: r[2], maxKg: r[3], price: r[4],
  body: r[5], belly: r[6], fin: r[7], pattern: r[8], strength: r[9],
  spots: r[10], tod: r[11],
}));

export function speciesByName(name) {
  return SPECIES.find((s) => s.name === name);
}

// Weight of a species biting here, now, with this gear luck.
export function biteWeight(species, spotIndex, tod, weather, luck) {
  let w = RARITY[species.rarity].weight;
  if (species.spots.includes(spotIndex)) w *= 3.2; else w *= 0.35;
  if (species.tod === tod) w *= 1.8;
  if (weather && weather.rareBoost && species.rarity !== 'Common') w *= weather.rareBoost;
  if (species.rarity === 'Epic' || species.rarity === 'Legendary') w *= 1 + luck * 0.35;
  else if (species.rarity === 'Rare') w *= 1 + luck * 0.18;
  return w;
}
