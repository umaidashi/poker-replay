import type { Card, Player, StepState, ParsedHand, ViewMode } from '../lib/types';
import { getVisibleCards } from '../lib/engine';
import { CardView } from './CardView';
import { BetChips } from './ChipView';

const POS_CLASSES: Record<string, string> = {
  btn: 'pos-btn', sb: 'pos-sb', bb: 'pos-bb',
  utg: 'pos-utg', hj: 'pos-hj', co: 'pos-co',
};

function getActionClass(t: string): string {
  if (!t) return '';
  const l = t.toLowerCase();
  if (l.includes('all-in')) return 'action-allin';
  if (l.includes('fold')) return 'action-fold';
  if (l.includes('check')) return 'action-check';
  if (l.includes('call')) return 'action-call';
  if (l.includes('bet')) return 'action-bet';
  if (l.includes('raise')) return 'action-raise';
  if (l.includes('won')) return 'action-win';
  return '';
}

interface Props {
  player: Player;
  state: StepState;
  hand: ParsedHand;
  viewMode: ViewMode;
  position: string;
}

export function Seat({ player, state, hand, viewMode, position }: Props) {
  const isFolded = state.folded[player.name];
  const viewAs = viewMode === 'all-open' ? null : (viewMode ?? hand.hero);
  const isViewing = viewMode !== 'all-open' && player.name === viewAs;
  const isActive = player.name === state.lastActPlayer && !isFolded;
  const isWinner = !!state.winners[player.name];
  const hasKnownCards = !!hand.allCards[player.name];

  const visibleCards: Card[] | null = getVisibleCards(player.name, state, hand, viewMode);
  const actionText = state.lastAction[player.name] ?? '';
  const bet = state.playerBets[player.name];

  let cls = 'seat';
  if (isFolded && !(viewMode === 'all-open' && hasKnownCards)) cls += ' folded';
  if (isFolded && viewMode === 'all-open' && hasKnownCards) cls += ' folded-open';
  if (isViewing) cls += ' viewing';
  if (isActive) cls += ' active';
  if (isWinner) cls += ' winner';

  const posClass = position ? POS_CLASSES[position.toLowerCase()] ?? 'pos-utg' : '';

  return (
    <div className={cls} data-pos={player.seat}>
      {bet > 0 && (
        <div className="seat-bet">
          <BetChips amount={bet} />
          <span>${bet.toFixed(2)}</span>
        </div>
      )}
      <div className="seat-box">
        <div className="seat-header">
          <span className="seat-name">{player.name}</span>
          {position && <span className={`seat-pos-badge ${posClass}`}>{position}</span>}
        </div>
        <div className="seat-stack">${state.playerStacks[player.name].toFixed(2)}</div>
        <div className={`seat-action-text ${getActionClass(actionText)}`}>{actionText}</div>
        {visibleCards ? (
          <div className="seat-cards">
            {visibleCards.map((c, i) => <CardView key={i} card={c} size="sm" />)}
          </div>
        ) : !isFolded ? (
          <div className="seat-cards">
            <CardView card={null} size="sm" />
            <CardView card={null} size="sm" />
          </div>
        ) : null}
      </div>
    </div>
  );
}
