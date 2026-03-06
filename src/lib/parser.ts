import type { Card, ParsedHand } from './types';

export function parseCard(str: string): Card | null {
  if (!str || str.length < 2) return null;
  return {
    rank: str.slice(0, -1).toUpperCase(),
    suit: str.slice(-1).toLowerCase() as Card['suit'],
  };
}

export function parseHand(text: string): ParsedHand {
  const lines = text.trim().split('\n').map(l => l.trim()).filter(Boolean);
  const hand: ParsedHand = {
    id: '', game: '', stakes: '', date: '', table: '',
    maxSeats: 6, button: 0, players: {}, hero: null,
    heroCards: [], actions: [], board: [], allCards: {},
  };

  const hm = lines[0].match(/Hand #(\d+):\s+(.+?)\s+\((.+?)\)\s+-\s+(.+)/);
  if (hm) { hand.id = hm[1]; hand.game = hm[2]; hand.stakes = hm[3]; hand.date = hm[4]; }

  const tm = lines[1]?.match(/Table '(.+?)'\s+(\d+)-max\s+Seat #(\d+)/);
  if (tm) { hand.table = tm[1]; hand.maxSeats = parseInt(tm[2]); hand.button = parseInt(tm[3]); }

  let currentStreet = 'preflop';
  let inSummary = false;

  for (const line of lines.slice(2)) {
    if (inSummary) {
      const sumCard = line.match(/^Seat \d+: (\S+) .+(?:showed|mucked) \[(.+?)\]/);
      if (sumCard) {
        const cards = sumCard[2].split(' ').map(parseCard).filter((c): c is Card => c !== null);
        if (!hand.allCards[sumCard[1]]) hand.allCards[sumCard[1]] = cards;
      }
      continue;
    }

    const seatM = line.match(/^Seat (\d+): (\S+) \(\$?([\d.]+)/);
    if (seatM) {
      hand.players[seatM[2]] = { seat: parseInt(seatM[1]), name: seatM[2], stack: parseFloat(seatM[3]) };
      continue;
    }

    const blindM = line.match(/^(\S+): posts (small|big) blind \$?([\d.]+)/);
    if (blindM) {
      hand.actions.push({ street: 'preflop', player: blindM[1], action: 'blind', blindType: blindM[2], amount: parseFloat(blindM[3]) });
      continue;
    }

    if (line.startsWith('Dealt to ')) {
      const m = line.match(/Dealt to (\S+) \[(.+)\]/);
      if (m) {
        hand.hero = m[1];
        hand.heroCards = m[2].split(' ').map(parseCard).filter((c): c is Card => c !== null);
        hand.allCards[m[1]] = hand.heroCards;
      }
      continue;
    }

    if (line.startsWith('*** FLOP ***')) {
      currentStreet = 'flop';
      const m = line.match(/\[(.+)\]/);
      if (m) hand.board.push(...m[1].split(' ').map(parseCard).filter((c): c is Card => c !== null));
      hand.actions.push({ street: 'flop', action: 'street' });
      continue;
    }
    if (line.startsWith('*** TURN ***')) {
      currentStreet = 'turn';
      const m = line.match(/\] \[(.+)\]/);
      if (m) { const c = parseCard(m[1]); if (c) hand.board.push(c); }
      hand.actions.push({ street: 'turn', action: 'street' });
      continue;
    }
    if (line.startsWith('*** RIVER ***')) {
      currentStreet = 'river';
      const m = line.match(/\] \[(.+)\]/);
      if (m) { const c = parseCard(m[1]); if (c) hand.board.push(c); }
      hand.actions.push({ street: 'river', action: 'street' });
      continue;
    }
    if (line.startsWith('*** SHOW DOWN ***')) {
      currentStreet = 'showdown';
      hand.actions.push({ street: 'showdown', action: 'street' });
      continue;
    }
    if (line.startsWith('*** SUMMARY ***')) { inSummary = true; continue; }
    if (line.startsWith('*** HOLE CARDS ***')) continue;

    const am = line.match(/^(\S+): (folds|checks|calls|bets|raises|shows|mucks)(.*)/);
    if (am) {
      const entry: typeof hand.actions[0] = { street: currentStreet, player: am[1], action: am[2] };
      const rest = am[3];
      if (am[2] === 'shows') {
        const cm = rest.match(/\[(.+)\]/);
        if (cm) {
          entry.cards = cm[1].split(' ').map(parseCard).filter((c): c is Card => c !== null);
          hand.allCards[am[1]] = entry.cards;
        }
      }
      if (am[2] === 'raises') {
        const t2 = rest.match(/to \$?([\d.]+)/);
        if (t2) entry.totalAmount = parseFloat(t2[1]);
        const a2 = rest.match(/\$?([\d.]+)/);
        if (a2) entry.amount = parseFloat(a2[1]);
      } else {
        const a2 = rest.match(/\$?([\d.]+)/);
        if (a2 && am[2] !== 'shows') entry.amount = parseFloat(a2[1]);
      }
      if (rest.includes('all-in')) entry.allIn = true;
      hand.actions.push(entry);
      continue;
    }

    const cm2 = line.match(/^(\S+) collected \$?([\d.]+)/);
    if (cm2) { hand.actions.push({ street: currentStreet, player: cm2[1], action: 'collected', amount: parseFloat(cm2[2]) }); continue; }

    const um = line.match(/Uncalled bet \(\$?([\d.]+)\) returned to (\S+)/);
    if (um) { hand.actions.push({ street: currentStreet, player: um[2], action: 'uncalled', amount: parseFloat(um[1]) }); continue; }
  }
  return hand;
}
