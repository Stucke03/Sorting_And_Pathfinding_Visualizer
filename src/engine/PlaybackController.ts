export interface PlaybackSnapshot {
  stepIndex: number;
  totalSteps: number;
  isPlaying: boolean;
  stepsPerSecond: number;
}

export class PlaybackController {
  private stepIndex = 0;
  private totalSteps = 0;
  private isPlaying = false;
  private stepsPerSecond = 120;
  private accumulator = 0;
  private lastTimestamp: number | null = null;
  private rafId: number | null = null;
  private readonly listeners = new Set<() => void>();

  constructor(initialStepsPerSecond = 120) {
    this.stepsPerSecond = Math.max(1, Math.min(1200, initialStepsPerSecond));
  }

  getSnapshot(): PlaybackSnapshot {
    return {
      stepIndex: this.stepIndex,
      totalSteps: this.totalSteps,
      isPlaying: this.isPlaying,
      stepsPerSecond: this.stepsPerSecond,
    };
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  loadTrace(totalSteps: number, autoPlay = false): void {
    this.stopRaf();
    this.totalSteps = Math.max(0, totalSteps);
    this.stepIndex = 0;
    this.accumulator = 0;
    this.isPlaying = false;
    this.notify();
    if (autoPlay && this.totalSteps > 0) {
      this.play();
    }
  }

  play(): void {
    if (this.totalSteps === 0) return;
    if (this.stepIndex >= this.totalSteps) {
      this.stepIndex = 0;
    }
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.accumulator = 0;
    this.lastTimestamp = null;
    this.notify();
    this.scheduleFrame();
  }

  pause(): void {
    if (!this.isPlaying && this.rafId === null) return;
    this.isPlaying = false;
    this.stopRaf();
    this.notify();
  }

  togglePlay(): void {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  }

  stepForward(): void {
    this.pause();
    if (this.stepIndex < this.totalSteps) {
      this.stepIndex++;
      this.notify();
    }
  }

  stepBackward(): void {
    this.pause();
    if (this.stepIndex > 0) {
      this.stepIndex--;
      this.notify();
    }
  }

  seek(index: number): void {
    this.pause();
    const clamped = Math.max(0, Math.min(Math.round(index), this.totalSteps));
    if (clamped !== this.stepIndex) {
      this.stepIndex = clamped;
      this.notify();
    }
  }

  reset(): void {
    this.seek(0);
  }

  setSpeed(stepsPerSecond: number): void {
    const clamped = Math.max(1, Math.min(1200, stepsPerSecond));
    if (clamped !== this.stepsPerSecond) {
      this.stepsPerSecond = clamped;
      this.notify();
    }
  }

  destroy(): void {
    this.stopRaf();
    this.listeners.clear();
  }

  private scheduleFrame(): void {
    if (typeof requestAnimationFrame === 'undefined') return;
    this.rafId = requestAnimationFrame(this.tick);
  }

  private stopRaf(): void {
    if (this.rafId !== null && typeof cancelAnimationFrame !== 'undefined') {
      cancelAnimationFrame(this.rafId);
    }
    this.rafId = null;
    this.lastTimestamp = null;
  }

  private readonly tick = (now: number): void => {
    if (!this.isPlaying) return;

    if (this.lastTimestamp === null) {
      this.lastTimestamp = now;
      this.scheduleFrame();
      return;
    }

    const dt = Math.min(0.05, Math.max(0, (now - this.lastTimestamp) / 1000));
    this.lastTimestamp = now;
    this.accumulator += dt * this.stepsPerSecond;

    const advance = Math.floor(this.accumulator);
    if (advance >= 1) {
      this.accumulator -= advance;
      this.stepIndex = Math.min(this.totalSteps, this.stepIndex + advance);
      if (this.stepIndex >= this.totalSteps) {
        this.isPlaying = false;
        this.stopRaf();
        this.notify();
        return;
      }
      this.notify();
    }

    this.scheduleFrame();
  };

  private notify(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }
}
