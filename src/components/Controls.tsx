interface Props {
  currentStep: number;
  totalSteps: number;
  street: string;
  isPlaying: boolean;
  speed: number;
  onGoToStep: (n: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onTogglePlay: () => void;
  onSpeedChange: (v: number) => void;
}

export function Controls({
  currentStep, totalSteps, street, isPlaying,
  speed, onGoToStep, onPrev, onNext, onTogglePlay, onSpeedChange,
}: Props) {
  const streetClass = `street-pill street-${street.toLowerCase()}`;

  return (
    <div className="controls-bar">
      <button className="ctrl-btn" disabled={currentStep <= 0} onClick={() => onGoToStep(0)}>&#9198;</button>
      <button className="ctrl-btn" disabled={currentStep <= 0} onClick={onPrev}>&#9664;</button>
      <button className={`ctrl-btn ${isPlaying ? 'active' : ''}`} onClick={onTogglePlay}>
        {isPlaying ? <span>&#9646;&#9646;</span> : <span>&#9654;</span>}
      </button>
      <button className="ctrl-btn" disabled={currentStep >= totalSteps - 1} onClick={onNext}>&#9654;</button>
      <button className="ctrl-btn" disabled={currentStep >= totalSteps - 1} onClick={() => onGoToStep(totalSteps - 1)}>&#9197;</button>
      <div className="ctrl-divider" />
      <span className={streetClass}>{street.toUpperCase()}</span>
      <span className="step-counter">{currentStep + 1} / {totalSteps}</span>
      <div className="speed-group">
        <span className="speed-label">Speed</span>
        <input
          type="range"
          className="speed-slider"
          min={1} max={10} value={speed}
          onChange={e => onSpeedChange(parseInt(e.target.value))}
        />
      </div>
    </div>
  );
}
