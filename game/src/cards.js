// Card catalogue: four suits told apart by colour and shape, never by text alone.
export const SUITS = {
  ember: { label: 'EMBER', glyph: '\u25B2', name: 'Ember' },
  tide: { label: 'TIDE', glyph: '\u25CF', name: 'Tide' },
  thorn: { label: 'THORN', glyph: '\u25C6', name: 'Thorn' },
  moon: { label: 'MOON', glyph: '\u263E', name: 'Moon' },
};

// kind: strike | block | lantern | trick | heal
// Ember strikes gain +1 damage per lit lantern (the table remembers).
export const CARDS = {
  spark:      { name: 'Spark Jab', icon: '✦',      suit: 'ember', cost: 1, kind: 'strike',  value: 4,  text: 'Deal 4, +1 per lantern.' },
  cinder:     { name: 'Cinder Arc', icon: '🔥',     suit: 'ember', cost: 2, kind: 'strike',  value: 7,  text: 'Deal 7, +1 per lantern.' },
  pyre:       { name: 'Pyre Bloom', icon: '🌋',     suit: 'ember', cost: 3, kind: 'strike',  value: 11, text: 'Deal 11, +1 per lantern.' },
  flare:      { name: 'Flare Waltz', icon: '🎇',    suit: 'ember', cost: 2, kind: 'strike',  value: 5,  text: 'Deal 5, +1 per lantern. Light 1.', light: 1 },
  kindle:     { name: 'Kindle', icon: '🏮',         suit: 'ember', cost: 1, kind: 'lantern', value: 2,  text: 'Light 2 lanterns.' },
  grandlight: { name: 'Grand Lighting', icon: '🎆', suit: 'ember', cost: 2, kind: 'lantern', value: 3,  text: 'Light 3 lanterns. Draw 1.', draw: 1 },
  aegis:      { name: 'Tide Aegis', icon: '🛡',     suit: 'tide',  cost: 1, kind: 'block',   value: 6,  text: 'Gain 6 block.' },
  bulwark:    { name: 'Harbour Wall', icon: '🏰',   suit: 'tide',  cost: 2, kind: 'block',   value: 11, text: 'Gain 11 block.' },
  undertow:   { name: 'Undertow', icon: '🌊',       suit: 'tide',  cost: 2, kind: 'strike',  value: 6,  text: 'Deal 6. Gain 5 block.', block: 5 },
  mistveil:   { name: 'Mist Veil', icon: '🌫',      suit: 'tide',  cost: 1, kind: 'block',   value: 4,  text: 'Gain 4 block. Draw 1.', draw: 1 },
  thornlash:  { name: 'Thorn Lash', icon: '🌹',     suit: 'thorn', cost: 1, kind: 'strike',  value: 5,  text: 'Deal 5. If foe blocks, deal 3 more.', pierce: 3 },
  briar:      { name: 'Briar Snare', icon: '🌿',    suit: 'thorn', cost: 2, kind: 'trick',   value: 4,  text: 'Deal 4. Foe loses 2 intent damage.', weaken: 2 },
  seedburst:  { name: 'Seed Burst', icon: '🌱',     suit: 'thorn', cost: 2, kind: 'strike',  value: 8,  text: 'Deal 8. Heal 2.', heal: 2 },
  moonswap:   { name: 'Moon Swap', icon: '🌙',      suit: 'moon',  cost: 1, kind: 'trick',   value: 2,  text: 'Draw 2. Gain 1 candle.', draw: 2, energy: 1 },
  eclipse:    { name: 'Eclipse', icon: '🌑',        suit: 'moon',  cost: 3, kind: 'strike',  value: 13, text: 'Deal 13. Foe intent is halved.', halve: true },
  lunatea:    { name: 'Luna Tea', icon: '🍵',       suit: 'moon',  cost: 1, kind: 'heal',    value: 5,  text: 'Heal 5 life.' },
  starread:   { name: 'Star Reading', icon: '⭐',   suit: 'moon',  cost: 0, kind: 'trick',   value: 1,  text: 'Draw 1. Light 1 lantern.', draw: 1, light: 1 },
  waxheart:   { name: 'Wax Heart', icon: '🕯',      suit: 'moon',  cost: 2, kind: 'heal',    value: 4,  text: 'Heal 4. Gain 6 block.', block: 6 },
};

export const STARTER_DECK = [
  'spark', 'spark', 'spark', 'cinder', 'kindle', 'flare',
  'aegis', 'aegis', 'mistveil', 'thornlash', 'moonswap', 'lunatea',
];

export const REWARD_POOL = [
  'pyre', 'grandlight', 'bulwark', 'undertow', 'briar', 'seedburst',
  'eclipse', 'starread', 'waxheart', 'cinder', 'flare', 'thornlash',
];

export function cardDef(id) { return CARDS[id]; }

export function emberBonus(card, lanternsLit) {
  return card.suit === 'ember' && card.kind === 'strike' ? lanternsLit : 0;
}

export function shownValue(card, lanternsLit) {
  return card.value + emberBonus(card, lanternsLit);
}
