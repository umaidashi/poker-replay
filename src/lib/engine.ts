import type { ParsedHand, StepState, Card, ViewMode } from './types';

const SUITS: Record<string, string> = { c: '\u2663', d: '\u2666', h: '\u2665', s: '\u2660' };

export function buildSteps(hand: ParsedHand): StepState[] {
  const steps: StepState[] = [];
  const S: StepState = {
    pot: 0, playerStacks: {}, playerBets: {}, folded: {}, board: [],
    street: 'Preflop', lastAction: {}, lastActPlayer: null, log: [], winners: {},
    showdownRevealed: {},
    sbPlayer: hand.actions.find(a => a.action === 'blind' && a.blindType === 'small')?.player ?? null,
    bbPlayer: hand.actions.find(a => a.action === 'blind' && a.blindType === 'big')?.player ?? null,
  };

  for (const name in hand.players) {
    S.playerStacks[name] = hand.players[name].stack;
    S.playerBets[name] = 0;
    S.folded[name] = false;
  }
  steps.push(structuredClone(S));

  for (const action of hand.actions) {
    if (action.action === 'street') {
      for (const n in S.playerBets) { S.pot += S.playerBets[n]; S.playerBets[n] = 0; }
      const streetMap: Record<string, [Card[], string]> = {
        flop: [hand.board.slice(0, 3), 'Flop'],
        turn: [hand.board.slice(0, 4), 'Turn'],
        river: [hand.board.slice(0, 5), 'River'],
        showdown: [S.board, 'Showdown'],
      };
      const entry = streetMap[action.street];
      if (entry) { S.board = entry[0]; S.street = entry[1]; }
      S.log.push({ text: `--- ${S.street.toUpperCase()} ---`, isStreet: true });
      S.lastAction = {}; S.lastActPlayer = null;
      steps.push(structuredClone(S));
      continue;
    }

    const p = action.player!;
    S.lastActPlayer = p;

    switch (action.action) {
      case 'blind':
        S.playerStacks[p] -= action.amount!;
        S.playerBets[p] += action.amount!;
        S.lastAction[p] = action.blindType === 'small' ? `SB $${action.amount}` : `BB $${action.amount}`;
        S.log.push({ text: `${p} posts ${action.blindType} blind $${action.amount}` });
        break;
      case 'folds':
        S.folded[p] = true; S.lastAction[p] = 'Fold';
        S.log.push({ text: `${p} folds` });
        break;
      case 'checks':
        S.lastAction[p] = 'Check';
        S.log.push({ text: `${p} checks` });
        break;
      case 'calls':
        S.playerStacks[p] -= action.amount!;
        S.playerBets[p] += action.amount!;
        S.lastAction[p] = action.allIn ? 'ALL-IN Call' : `Call $${action.amount}`;
        S.log.push({ text: `${p} calls $${action.amount}${action.allIn ? ' (all-in)' : ''}` });
        break;
      case 'bets':
        S.playerStacks[p] -= action.amount!;
        S.playerBets[p] += action.amount!;
        S.lastAction[p] = action.allIn ? 'ALL-IN' : `Bet $${action.amount}`;
        S.log.push({ text: `${p} bets $${action.amount}${action.allIn ? ' (all-in)' : ''}` });
        break;
      case 'raises': {
        const tot = action.totalAmount ?? (S.playerBets[p] + action.amount!);
        const add = tot - S.playerBets[p];
        S.playerStacks[p] -= add;
        S.playerBets[p] = tot;
        S.lastAction[p] = action.allIn ? `ALL-IN $${tot}` : `Raise $${tot}`;
        S.log.push({ text: `${p} raises to $${tot}${action.allIn ? ' (all-in)' : ''}` });
        break;
      }
      case 'shows':
        S.showdownRevealed[p] = true;
        S.lastAction[p] = 'Show';
        S.log.push({ text: `${p} shows [${action.cards!.map(c => c.rank + SUITS[c.suit]).join(' ')}]` });
        break;
      case 'collected':
        for (const n in S.playerBets) { S.pot += S.playerBets[n]; S.playerBets[n] = 0; }
        S.lastAction[p] = `Won $${action.amount}`;
        S.playerStacks[p] += action.amount!;
        S.pot = 0;
        S.winners[p] = action.amount!;
        S.log.push({ text: `${p} collected $${action.amount}` });
        break;
      case 'uncalled':
        S.playerBets[p] -= action.amount!;
        S.playerStacks[p] += action.amount!;
        S.log.push({ text: `Uncalled $${action.amount} returned to ${p}` });
        break;
    }
    steps.push(structuredClone(S));
  }
  return steps;
}

export function computePositions(hand: ParsedHand): Record<string, string> {
  const seats = Object.values(hand.players).map(p => p.seat).sort((a, b) => a - b);
  const n = seats.length;
  const btnIdx = seats.indexOf(hand.button);
  if (btnIdx === -1) return {};
  const names: Record<number, string[]> = {
    6: ['BTN', 'SB', 'BB', 'UTG', 'HJ', 'CO'],
    5: ['BTN', 'SB', 'BB', 'UTG', 'CO'],
    4: ['BTN', 'SB', 'BB', 'CO'],
    3: ['BTN', 'SB', 'BB'],
    2: ['BTN', 'BB'],
  };
  const posNames = names[Math.min(n, 6)] ?? names[6];
  const positions: Record<string, string> = {};
  for (let i = 0; i < n && i < posNames.length; i++) {
    const seat = seats[(btnIdx + i) % n];
    const player = Object.values(hand.players).find(p => p.seat === seat);
    if (player) positions[player.name] = posNames[i];
  }
  return positions;
}

export function getVisibleCards(
  playerName: string, state: StepState, hand: ParsedHand, viewMode: ViewMode
): Card[] | null {
  if (viewMode === 'all-open') return hand.allCards[playerName] ?? null;
  const viewAs = viewMode ?? hand.hero;
  if (playerName === viewAs) return hand.allCards[playerName] ?? null;
  if (state.showdownRevealed[playerName]) return hand.allCards[playerName] ?? null;
  return null;
}
