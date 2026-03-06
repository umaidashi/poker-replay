import { useState } from 'react';
import { SAMPLE_HAND } from '../lib/sample';

interface Props {
  onStart: (text: string) => void;
}

export function InputScreen({ onStart }: Props) {
  const [text, setText] = useState('');

  return (
    <div id="input-screen">
      <div className="logo">
        <span className="logo-icon">&#9824;</span>
        <h1>Poker Hand Replayer</h1>
      </div>
      <p className="subtitle">PokerStars Hand History Visualizer</p>
      <div className="input-card">
        <textarea
          id="hand-input"
          placeholder="PokerStars Hand #... のハンド履歴をここに貼り付けてください"
          value={text}
          onChange={e => setText(e.target.value)}
        />
        <div className="input-actions">
          <div>
            <button className="sample-btn" onClick={() => setText(SAMPLE_HAND)}>
              サンプルを読み込む
            </button>
            <span className="hint" style={{ marginLeft: 12 }}>Arrow keys / Space で操作</span>
          </div>
          <button id="play-btn" onClick={() => text.trim() && onStart(text)}>
            再生する
          </button>
        </div>
      </div>
    </div>
  );
}
