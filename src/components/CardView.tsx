import type { Card } from '../lib/types';

const SUITS: Record<string, string> = { c: '\u2663', d: '\u2666', h: '\u2665', s: '\u2660' };
const SUIT_CLASS: Record<string, string> = { c: 'suit-c', d: 'suit-d', h: 'suit-h', s: 'suit-s' };

interface Props {
  card: Card | null;
  size?: 'sm' | 'md';
  animate?: boolean;
}

export function CardView({ card, size = 'sm', animate }: Props) {
  const sizeClass = size === 'md' ? 'card-md' : 'card-sm';

  if (!card) {
    return <div className={`card card-back ${sizeClass}`} />;
  }

  const sc = SUIT_CLASS[card.suit];
  const sym = SUITS[card.suit];

  return (
    <div className={`card card-front ${sc} ${sizeClass} ${animate ? 'card-deal' : ''}`}>
      <div className="card-corner-tl">
        <span className="card-rank">{card.rank}</span>
        <span className="card-suit">{sym}</span>
      </div>
      <div className="card-center-suit">{sym}</div>
      <div className="card-corner-br">
        <span className="card-rank">{card.rank}</span>
        <span className="card-suit">{sym}</span>
      </div>
    </div>
  );
}
