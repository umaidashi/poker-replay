import { useState, useEffect, useCallback, useRef } from 'react';
import type { ParsedHand, StepState, ViewMode } from '../lib/types';
import { buildSteps, computePositions } from '../lib/engine';
import { PokerTable } from './PokerTable';
import { Controls } from './Controls';
import { ViewBar } from './ViewBar';
import { ActionLog } from './ActionLog';

interface Props {
  hand: ParsedHand;
  onBack: () => void;
}

export function ReplayScreen({ hand, onBack }: Props) {
  const [steps] = useState<StepState[]>(() => buildSteps(hand));
  const [positions] = useState(() => computePositions(hand));
  const [currentStep, setCurrentStep] = useState(0);
  const [viewMode, setViewMode] = useState<ViewMode>(null);
  const [speed, setSpeed] = useState(5);
  const [isPlaying, setIsPlaying] = useState(false);
  const prevStepRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  const totalSteps = steps.length;
  const state = steps[currentStep];
  const prevBoardLen = currentStep > prevStepRef.current
    ? (steps[Math.max(0, currentStep - 1)]?.board.length ?? 0)
    : state.board.length;

  const goToStep = useCallback((n: number) => {
    prevStepRef.current = currentStep;
    setCurrentStep(Math.max(0, Math.min(n, totalSteps - 1)));
  }, [currentStep, totalSteps]);

  const next = useCallback(() => {
    setCurrentStep(prev => {
      if (prev >= totalSteps - 1) return prev;
      prevStepRef.current = prev;
      return prev + 1;
    });
  }, [totalSteps]);

  const prev = useCallback(() => {
    setCurrentStep(prev => {
      if (prev <= 0) return prev;
      prevStepRef.current = prev;
      return prev - 1;
    });
  }, []);

  const stopAutoPlay = useCallback(() => {
    if (timerRef.current) { clearInterval(timerRef.current!); timerRef.current = undefined; }
    setIsPlaying(false);
  }, []);

  const toggleAutoPlay = useCallback(() => {
    if (isPlaying) { stopAutoPlay(); return; }
    if (currentStep >= totalSteps - 1) goToStep(0);
    setIsPlaying(true);
  }, [isPlaying, currentStep, totalSteps, goToStep, stopAutoPlay]);

  // Auto-play timer
  useEffect(() => {
    if (!isPlaying) return;
    const interval = (11 - speed) * 180;
    timerRef.current = setInterval(() => {
      setCurrentStep(prev => {
        if (prev >= totalSteps - 1) {
          stopAutoPlay();
          return prev;
        }
        prevStepRef.current = prev;
        return prev + 1;
      });
    }, interval);
    return () => { if (timerRef.current) clearInterval(timerRef.current!); };
  }, [isPlaying, speed, totalSteps, stopAutoPlay]);

  // Auto-start on mount
  useEffect(() => {
    const t = setTimeout(() => setIsPlaying(true), 600);
    return () => clearTimeout(t);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); next(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
      if (e.key === 'Home') { e.preventDefault(); goToStep(0); }
      if (e.key === 'End') { e.preventDefault(); goToStep(totalSteps - 1); }
      if (e.key === 'p' || e.key === 'P') { e.preventDefault(); toggleAutoPlay(); }
      if (e.key === '0') { e.preventDefault(); setViewMode(vm => vm === 'all-open' ? null : 'all-open'); }
      if (e.key >= '1' && e.key <= '9') {
        const playerList = Object.values(hand.players).sort((a, b) => a.seat - b.seat);
        const idx = parseInt(e.key) - 1;
        if (idx < playerList.length) {
          e.preventDefault();
          const name = playerList[idx].name;
          setViewMode(vm => {
            if (name === hand.hero) return null;
            return vm === name ? null : name;
          });
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [next, prev, goToStep, toggleAutoPlay, totalSteps, hand]);

  const onProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    goToStep(Math.round(pct * (totalSteps - 1)));
  };

  return (
    <div id="replay-screen" style={{ display: 'block' }}>
      <div className="top-bar">
        <button id="back-btn" onClick={() => { stopAutoPlay(); onBack(); }}>&#8592; 戻る</button>
        <div className="hand-meta">
          <strong>Hand #{hand.id}</strong> &nbsp;|&nbsp; {hand.game} &nbsp;|&nbsp; {hand.stakes} &nbsp;|&nbsp; {hand.date}
        </div>
      </div>

      <ViewBar hand={hand} viewMode={viewMode} positions={positions} onChangeView={setViewMode} />

      <div className="progress-bar" onClick={onProgressClick}>
        <div className="progress-fill" style={{ width: `${(currentStep / Math.max(totalSteps - 1, 1)) * 100}%` }} />
      </div>

      <PokerTable
        hand={hand}
        state={state}
        prevBoardLen={prevBoardLen}
        viewMode={viewMode}
        positions={positions}
      />

      <Controls
        currentStep={currentStep}
        totalSteps={totalSteps}
        street={state.street}
        isPlaying={isPlaying}
        speed={speed}
        onGoToStep={goToStep}
        onPrev={prev}
        onNext={next}
        onTogglePlay={toggleAutoPlay}
        onSpeedChange={setSpeed}
      />

      <ActionLog log={state.log} />

      <div className="kbd-hints">
        <span className="kbd-hint"><kbd>&#8592;</kbd> 前へ</span>
        <span className="kbd-hint"><kbd>&#8594;</kbd> / <kbd>Space</kbd> 次へ</span>
        <span className="kbd-hint"><kbd>P</kbd> 自動再生</span>
        <span className="kbd-hint"><kbd>Home</kbd> 最初</span>
        <span className="kbd-hint"><kbd>End</kbd> 最後</span>
      </div>
    </div>
  );
}
