const CHIP_TIERS: [number, string][] = [
  [100, '#1e293b'], [25, '#22c55e'], [5, '#ef4444'], [1, '#3b82f6'], [0.01, '#cbd5e1'],
];

export function chipList(amount: number, max: number): string[] {
  const chips: string[] = [];
  let r = amount;
  for (const [v, color] of CHIP_TIERS) {
    while (r >= v - 0.005) {
      chips.push(color);
      r -= v;
      if (chips.length >= max) break;
    }
    if (chips.length >= max) break;
  }
  if (!chips.length) chips.push(CHIP_TIERS[4][1]);
  return chips;
}
