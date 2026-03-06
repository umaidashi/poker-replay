import { chipList } from '../lib/chips';

export function PotChips({ amount }: { amount: number }) {
  return (
    <div className="pot-chips-row">
      {chipList(amount, 8).map((c, i) => (
        <div key={i} className="chip" style={{ background: c }} />
      ))}
    </div>
  );
}

export function BetChips({ amount }: { amount: number }) {
  return (
    <div className="bet-chips-mini">
      {chipList(amount, 3).map((c, i) => (
        <div key={i} className="bet-chip-m" style={{ background: c }} />
      ))}
    </div>
  );
}
