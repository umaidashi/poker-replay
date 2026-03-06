import { useState } from 'react';
import type { ParsedHand } from './lib/types';
import { parseHand } from './lib/parser';
import { InputScreen } from './components/InputScreen';
import { ReplayScreen } from './components/ReplayScreen';

export default function App() {
  const [hand, setHand] = useState<ParsedHand | null>(null);

  const handleStart = (text: string) => {
    try {
      setHand(parseHand(text));
    } catch (e) {
      alert('Parse error: ' + (e as Error).message);
    }
  };

  if (hand) {
    return <ReplayScreen hand={hand} onBack={() => setHand(null)} />;
  }
  return <InputScreen onStart={handleStart} />;
}
