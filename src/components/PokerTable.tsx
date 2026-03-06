import type { ParsedHand, StepState, ViewMode } from '../lib/types';
import { Seat } from './Seat';
import { CardView } from './CardView';
import { PotChips } from './ChipView';

const DEALER_POS: Record<number, { top: string; left: string }> = {
  1: { top: '74%', left: '33%' }, 2: { top: '74%', left: '67%' },
  3: { top: '48%', left: '88%' }, 4: { top: '20%', left: '67%' },
  5: { top: '20%', left: '33%' }, 6: { top: '48%', left: '12%' },
};

interface Props {
  hand: ParsedHand;
  state: StepState;
  prevBoardLen: number;
  viewMode: ViewMode;
  positions: Record<string, string>;
}

export function PokerTable({ hand, state, prevBoardLen, viewMode, positions }: Props) {
  const playerList = Object.values(hand.players).sort((a, b) => a.seat - b.seat);
  const totalBets = Object.values(state.playerBets).reduce((s, v) => s + v, 0);
  const potVal = state.pot + totalBets;
  const dp = DEALER_POS[hand.button];

  return (
    <div className="table-scene">
      <div className="table-rail">
        <div className="table-felt">
          <div className="felt-glow" />
          {potVal > 0 && (
            <div className="pot-area">
              <PotChips amount={potVal} />
              <div className="pot-amount">${potVal.toFixed(2)}</div>
            </div>
          )}
          <div className="board-area">
            {state.board.map((c, i) => (
              <CardView
                key={`${c.rank}${c.suit}`}
                card={c}
                size="md"
                animate={i >= prevBoardLen}
              />
            ))}
          </div>
        </div>
      </div>
      <div id="seats">
        {playerList.map(p => (
          <Seat
            key={p.name}
            player={p}
            state={state}
            hand={hand}
            viewMode={viewMode}
            position={positions[p.name] ?? ''}
          />
        ))}
      </div>
      {dp && (
        <div className="dealer-chip" style={{ top: dp.top, left: dp.left }}>D</div>
      )}
    </div>
  );
}
