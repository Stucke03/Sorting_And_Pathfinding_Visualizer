import React from 'react';

interface TransportBarProps {
  stepIndex: number;
  totalSteps: number;
  isPlaying: boolean;
  stepsPerSecond: number;
  onPlayPause: () => void;
  onStepBackward: () => void;
  onStepForward: () => void;
  onJumpStart: () => void;
  onJumpEnd: () => void;
  onSeek: (index: number) => void;
  onSpeedChange: (stepsPerSecond: number) => void;
}

const MIN_SPEED = 1;
const MAX_SPEED = 1200;

const SPEED_PRESETS = [
  { label: '0.25x', speed: 30 },
  { label: '1x', speed: 120 },
  { label: '4x', speed: 480 },
  { label: 'Max', speed: 1200 },
];

function speedToSlider(speed: number): number {
  const clamped = Math.max(MIN_SPEED, Math.min(MAX_SPEED, speed));
  return Math.round((Math.log(clamped) / Math.log(MAX_SPEED)) * 1000);
}

function sliderToSpeed(sliderValue: number): number {
  const ratio = Math.max(0, Math.min(1, sliderValue / 1000));
  return Math.max(MIN_SPEED, Math.min(MAX_SPEED, Math.round(Math.pow(MAX_SPEED, ratio))));
}

export const TransportBar: React.FC<TransportBarProps> = ({
  stepIndex,
  totalSteps,
  isPlaying,
  stepsPerSecond,
  onPlayPause,
  onStepBackward,
  onStepForward,
  onJumpStart,
  onJumpEnd,
  onSeek,
  onSpeedChange,
}) => {
  const primaryLabel = isPlaying
    ? 'Pause'
    : stepIndex === 0
      ? 'Visualize'
      : stepIndex >= totalSteps && totalSteps > 0
        ? 'Replay'
        : 'Resume';

  return (
    <section className="panel transport-bar" aria-label="Playback and speed controls">
      <div className="transport-buttons">
        <button
          id="transport-play-btn"
          type="button"
          className={`btn-primary ${isPlaying ? 'playing' : ''}`}
          onClick={onPlayPause}
          title="Play / Pause (Space)"
        >
          {isPlaying ? (
            <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <rect x="3" y="2" width="4" height="12" rx="1" />
              <rect x="9" y="2" width="4" height="12" rx="1" />
            </svg>
          ) : (
            <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M4 2.5v11l9-5.5-9-5.5z" />
            </svg>
          )}
          {primaryLabel}
        </button>

        <button
          id="transport-jump-start-btn"
          type="button"
          className="icon-btn"
          onClick={onJumpStart}
          disabled={stepIndex === 0}
          aria-label="Jump to start"
          title="Jump to start (R)"
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <rect x="2.5" y="3" width="2" height="10" rx="0.5" />
            <path d="M13 3L6 8l7 5V3z" />
          </svg>
        </button>

        <button
          id="transport-step-back-btn"
          type="button"
          className="icon-btn"
          onClick={onStepBackward}
          disabled={stepIndex === 0}
          aria-label="Step backward"
          title="Step backward (Left Arrow)"
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d="M11.5 3L5.5 8l6 5V3z" />
          </svg>
        </button>

        <button
          id="transport-step-forward-btn"
          type="button"
          className="icon-btn"
          onClick={onStepForward}
          disabled={totalSteps > 0 && stepIndex >= totalSteps}
          aria-label="Step forward"
          title="Step forward (Right Arrow)"
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d="M4.5 3l6 5-6 5V3z" />
          </svg>
        </button>

        <button
          id="transport-jump-end-btn"
          type="button"
          className="icon-btn"
          onClick={onJumpEnd}
          disabled={totalSteps > 0 && stepIndex >= totalSteps}
          aria-label="Jump to end"
          title="Jump to end"
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d="M3 3l7 5-7 5V3z" />
            <rect x="11.5" y="3" width="2" height="10" rx="0.5" />
          </svg>
        </button>
      </div>

      <div className="scrubber-group">
        <input
          id="timeline-scrubber"
          type="range"
          min={0}
          max={Math.max(1, totalSteps)}
          value={totalSteps === 0 ? 0 : stepIndex}
          disabled={totalSteps === 0}
          onChange={(e) => onSeek(Number(e.target.value))}
          className="range-slider"
          aria-label="Timeline scrubber"
        />
        <span className="mono-num step-readout">
          {stepIndex} / {totalSteps}
        </span>
      </div>

      <div className="speed-group">
        <div className="speed-chips" role="group" aria-label="Speed presets">
          {SPEED_PRESETS.map((preset) => (
            <button
              key={preset.label}
              id={`speed-preset-${preset.label.replace('.', '_')}-btn`}
              type="button"
              className={`speed-chip ${stepsPerSecond === preset.speed ? 'active' : ''}`}
              onClick={() => onSpeedChange(preset.speed)}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="speed-slider-wrap">
          <input
            id="speed-slider"
            type="range"
            min={0}
            max={1000}
            value={speedToSlider(stepsPerSecond)}
            onChange={(e) => onSpeedChange(sliderToSpeed(Number(e.target.value)))}
            className="range-slider"
            aria-label="Step speed in steps per second"
          />
          <span className="mono-num speed-readout">{stepsPerSecond} st/s</span>
        </div>
      </div>
    </section>
  );
};
