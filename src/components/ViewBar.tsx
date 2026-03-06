import type { ParsedHand, ViewMode } from '../lib/types';

const POS_CLASSES: Record<string, string> = {
  btn: 'pos-btn', sb: 'pos-sb', bb: 'pos-bb',
  utg: 'pos-utg', hj: 'pos-hj', co: 'pos-co',
};

interface Props {
  hand: ParsedHand;
  viewMode: ViewMode;
  positions: Record<string, string>;
  onChangeView: (mode: ViewMode) => void;
}

export function ViewBar({ hand, viewMode, positions, onChangeView }: Props) {
  const playerList = Object.values(hand.players).sort((a, b) => a.seat - b.seat);

  return (
    <div className="view-bar">
      <span className="view-label">視点</span>
      <button
        className={`view-btn view-all-open ${viewMode === 'all-open' ? 'view-active' : ''}`}
        onClick={() => onChangeView(viewMode === 'all-open' ? null : 'all-open')}
      >
        All Open
      </button>
      <div className="view-divider" />
      {playerList.map(p => {
        const isHero = p.name === hand.hero;
        const isActive = viewMode === p.name || (viewMode === null && isHero);
        const pos = positions[p.name] ?? '';
        const posClass = pos ? POS_CLASSES[pos.toLowerCase()] ?? '' : '';

        return (
          <button
            key={p.name}
            className={`view-btn ${isActive ? 'view-active' : ''}`}
            onClick={() => {
              if (p.name === hand.hero) onChangeView(null);
              else onChangeView(viewMode === p.name ? null : p.name);
            }}
          >
            {p.name}
            {isHero && <span className="view-hero-star">*</span>}
            {pos && <span className={`view-pos ${posClass}`}>{pos}</span>}
          </button>
        );
      })}
    </div>
  );
}
