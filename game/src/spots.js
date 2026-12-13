// Six fishing spots, weather, the 14 shop upgrades, quests and rival league.
export const SPOTS = [
  { name: 'Emberwharf Dock', depth: 'shallow', sky: ['#2a1745', '#7b2d5e', '#f0762e'], water: ['#0e4a5c', '#06222e'],
    accent: '#ffb02e', boss: 'Old Emberwharf Leviathan', note: 'Braziers lit, koi rising' },
  { name: 'Violet Pier', depth: 'deep', sky: ['#1c0f3d', '#5a2ea6', '#e86aa8'], water: ['#123a5c', '#071a2e'],
    accent: '#c792ff', boss: 'Violet Sovereign Koi', note: 'Violet dusk, emperor koi' },
  { name: 'Sunken Orchard', depth: 'mid', sky: ['#14352e', '#3f7a52', '#f2b04a'], water: ['#0d4a42', '#05241f'],
    accent: '#ffd76b', boss: 'Crown-of-Cinders Carp', note: 'Drowned apple trees' },
  { name: 'Glassreed Marsh', depth: 'shallow', sky: ['#0f2e3d', '#2e7a8f', '#f5c86b'], water: ['#0a4a4a', '#042626'],
    accent: '#7fe8d9', boss: 'Moonmilk Phantom Ray', note: 'Reeds like green glass' },
  { name: 'Copper Shoal', depth: 'deep', sky: ['#2e1a12', '#96502a', '#ffb02e'], water: ['#14425c', '#081f2e'],
    accent: '#ffcf7d', boss: 'Obsidian Marlin', note: 'Copper boats, big tuna' },
  { name: 'Moonmilk Cove', depth: 'abyss', sky: ['#0a1030', '#2a3a8f', '#b8c9ff'], water: ['#0a2e4a', '#04121f'],
    accent: '#cfe0ff', boss: 'Violet Abyss Angler', note: 'Phosphor water, night fish' },
];

export const WEATHERS = [
  { name: 'Clear Sky', icon: '☀', bite: 1.0, rareBoost: 1.0 },
  { name: 'Ember Rain', icon: '☂', bite: 1.25, rareBoost: 1.3 },
  { name: 'Low Mist', icon: '≋', bite: 0.9, rareBoost: 1.5 },
  { name: 'Starfall', icon: '★', bite: 1.1, rareBoost: 2.0 },
  { name: 'Warm Gale', icon: '≈', bite: 0.8, rareBoost: 1.2 },
];

export const TIMES = ['dawn', 'day', 'dusk', 'night'];
export const SEASONS = ['Ember Season', 'Violet Season', 'Harvest Season', 'Frost Season'];

// 14 upgrades: id, name, icon, maxLevel, basePrice, effect line, stat it raises.
export const UPGRADES = [
  { id: 'rod', name: 'Ember Rod', icon: '🎣', max: 5, price: 120, desc: '+cast distance', stat: 'cast' },
  { id: 'reel', name: 'Violet Reel', icon: '◎', max: 5, price: 140, desc: '+reel speed', stat: 'reel' },
  { id: 'line', name: 'Braided Emberline', icon: '∿', max: 5, price: 110, desc: '+line strength', stat: 'line' },
  { id: 'lure', name: 'Glow Lure', icon: '✦', max: 5, price: 160, desc: '+rare bites', stat: 'luck' },
  { id: 'sinker', name: 'Deep Sinker', icon: '⬇', max: 5, price: 90, desc: '+deep species', stat: 'depth' },
  { id: 'hat', name: 'Lucky Hat', icon: '🎩', max: 5, price: 100, desc: '+bite speed', stat: 'bite' },
  { id: 'box', name: 'Tackle Box', icon: '🧰', max: 5, price: 130, desc: '+log space & prices', stat: 'market' },
  { id: 'scales', name: 'Market Scales', icon: '⚖', max: 5, price: 150, desc: '+sell price', stat: 'market' },
  { id: 'spyglass', name: 'Rival Spyglass', icon: '🔭', max: 3, price: 200, desc: 'see rival pace', stat: 'spy' },
  { id: 'vane', name: 'Weather Vane', icon: '🧭', max: 3, price: 180, desc: 'forecast weather', stat: 'vane' },
  { id: 'brazier', name: 'Ember Brazier', icon: '🔥', max: 5, price: 170, desc: '+night bites', stat: 'luck' },
  { id: 'hook', name: 'Golden Hook', icon: '🪝', max: 5, price: 220, desc: '+hook window', stat: 'hook' },
  { id: 'charm', name: 'Streak Charm', icon: '🍀', max: 5, price: 190, desc: '+streak bonus', stat: 'streak' },
  { id: 'bait', name: 'Boss Bait', icon: '👑', max: 3, price: 350, desc: 'lures boss fish', stat: 'boss' },
];

export const QUEST_TEMPLATES = [
  { id: 'catch5', text: 'Land 5 fish', target: 5, reward: 150, kind: 'catch' },
  { id: 'rare2', text: 'Land 2 Rare+ fish', target: 2, reward: 300, kind: 'rare' },
  { id: 'kg20', text: 'Haul 20 kg total', target: 20, reward: 250, kind: 'kg' },
  { id: 'streak4', text: 'Reach a 4 catch streak', target: 4, reward: 220, kind: 'streak' },
  { id: 'sell500', text: 'Sell 500c of fish', target: 500, reward: 200, kind: 'sell' },
  { id: 'boss1', text: 'Hook a named boss fish', target: 1, reward: 600, kind: 'boss' },
];

export const RIVALS = [
  { name: 'Mara Voss', pace: 1.15, color: '#ff8fb0' },
  { name: 'Old Tam', pace: 0.9, color: '#ffd76b' },
  { name: 'Pippa Reed', pace: 1.0, color: '#7fe8d9' },
  { name: 'Juno Kade', pace: 1.25, color: '#c792ff' },
];
