// Screenshot poses: the real engine driven to honest mid-action states.
import { Campaign, Duel } from './engine.js';

export function applyShot(name, seed) {
  const campaign = new Campaign(seed);
  if (name === 'title') return { campaign, duel: null };

  if (name === 'duel') {
    campaign.keeperIndex = 2; // Sister Vela
    campaign.deck.push('pyre', 'bulwark');
    campaign.playerLife = 14;
    const duel = new Duel(campaign);
    duel.round = 4;
    duel.maxEnergy = 6;
    duel.energy = 4;
    duel.lanterns = 7;
    duel.foeLife = 9;
    duel.foeBlock = 0;
    duel.playerBlock = 6;
    duel.combo = 3;
    duel.moveIndex = 2; // next intent: Snuff the Row
    duel.foeHand = 5;
    duel.hand = ['cinder', 'aegis', 'flare', 'eclipse', 'kindle'];
    duel.discard = ['kindle', 'spark', 'mistveil', 'aegis', 'thornlash', 'moonswap'];
    duel.log = [
      '<b>Kindle</b> lit 2 lanterns — <b>7/12</b> glowing.',
      '<b>Cinder Arc</b> hits for <b>14</b> (incl. +7 lanterns).',
      '<b>IGNITION \u00D73</b> — lanterns flare for <b>7</b>!',
    ];
    return { campaign, duel, playedId: 'cinder', floaterText: '-14', selectedIndex: 2, previewText: 'DEALS 12' };
  }

  if (name === 'win') {
    campaign.keeperIndex = 2;
    campaign.deck.push('pyre', 'bulwark');
    campaign.playerLife = 13;
    campaign.bestCombo = 5;
    const duel = new Duel(campaign);
    duel.round = 5;
    duel.lanterns = 9;
    duel.foeLife = 0;
    duel.over = 'win';
    return { campaign, duel };
  }

  // loss: diagnosed numerically on the end screen
  campaign.keeperIndex = 4;
  campaign.deck.push('pyre', 'bulwark', 'eclipse');
  campaign.playerLife = 0;
  campaign.bestCombo = 4;
  campaign.damageTaken = { strike: 17, double: 12, drain: 6 };
  const duel = new Duel(campaign);
  duel.round = 7;
  duel.lanterns = 5;
  duel.over = 'loss';
  return { campaign, duel };
}
