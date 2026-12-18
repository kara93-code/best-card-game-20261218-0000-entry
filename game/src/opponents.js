// The six lantern keepers of the night market, weakest first.
// Each keeper telegraphs an intent the player can read and counter.
export const KEEPERS = [
  { name: 'Pippa the Wick-Trimmer', style: 'Gentle strikes, loves block', life: 16, skin: '#f2c894', hat: '\u{1F9E2}', mouth: '\u25E1',
    moves: [ { kind: 'strike', value: 4, label: 'Snip' }, { kind: 'block', value: 5, label: 'Trim & Guard' }, { kind: 'strike', value: 5, label: 'Wick Flick' } ] },
  { name: 'Bram the Soup Seller', style: 'Heavy ladle, slow and loud', life: 20, skin: '#d99a63', hat: '\u{1F373}', mouth: '\u25BD',
    moves: [ { kind: 'strike', value: 7, label: 'Ladle Swing' }, { kind: 'strike', value: 5, label: 'Steam Splash' }, { kind: 'block', value: 7, label: 'Pot Lid' } ] },
  { name: 'Sister Vela', style: 'Steals your candlelight', life: 22, skin: '#e8b8d8', hat: '\u{1F319}', mouth: '\u2302',
    moves: [ { kind: 'strike', value: 6, label: 'Moon Slap' }, { kind: 'drain', value: 5, label: 'Candle Thief' }, { kind: 'snuff', value: 2, label: 'Snuff the Row' }, { kind: 'strike', value: 8, label: 'Vesper' } ] },
  { name: 'Old Fenwick', style: 'Thorn traps, punishes greed', life: 24, skin: '#b8c98a', hat: '\u{1F33F}', mouth: '\u2014',
    moves: [ { kind: 'strike', value: 8, label: 'Briar Hook' }, { kind: 'block', value: 9, label: 'Hedge Wall' }, { kind: 'strike', value: 6, label: 'Thorn Rain' }, { kind: 'snuff', value: 2, label: 'Wet Blanket' }, { kind: 'drain', value: 4, label: 'Sap Sip' } ] },
  { name: 'Captain Rook', style: 'Tide combos, double hits', life: 27, skin: '#8ab8d8', hat: '\u2693', mouth: '\u25E1',
    moves: [ { kind: 'double', value: 4, label: 'Twin Tides' }, { kind: 'strike', value: 9, label: 'Harbour Slam' }, { kind: 'block', value: 8, label: 'Anchor Guard' } ] },
  { name: 'The Lantern Queen', style: 'Every lantern feeds her too', life: 32, skin: '#f7d774', hat: '\u{1F451}', mouth: '\u2302',
    moves: [ { kind: 'strike', value: 10, label: 'Royal Flare' }, { kind: 'drain', value: 6, label: 'Tithe of Light' }, { kind: 'double', value: 5, label: 'Crown & Ember' }, { kind: 'snuff', value: 3, label: 'Royal Blackout' }, { kind: 'block', value: 10, label: 'Glass Court' } ] },
];

export function keeperAt(index) { return KEEPERS[Math.min(index, KEEPERS.length - 1)]; }

export function intentText(move, lanternsLit, isQueen) {
  if (move.kind === 'strike') return { main: '\u2694 ' + (move.value + (isQueen ? Math.floor(lanternsLit / 3) : 0)), sub: move.label + ' — block it or race it' };
  if (move.kind === 'double') return { main: '\u2694 ' + move.value + ' \u00D7 2', sub: move.label + ' — two hits, block counts twice' };
  if (move.kind === 'block') return { main: '\u{1F6E1} ' + move.value, sub: move.label + ' — she guards next' };
  if (move.kind === 'snuff') return { main: '\u{1F32C} SNUFF ' + move.value + ' LANTERNS', sub: move.label + ' — block cannot stop it; relight or finish her' };
  return { main: '\u{1F56F} \u22121 candle', sub: move.label + ' — hits ' + move.value + ' and steals light' };
}
