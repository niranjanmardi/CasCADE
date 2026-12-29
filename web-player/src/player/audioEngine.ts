export interface AudioEngineCallbacks {
  onTimeUpdate: (currentTimeSec: number, durationSec: number) => void;
  onStateChange: (state: { isPlaying: boolean; isBuffering: boolean }) => void;
  onEnded: () => void;
  onError: (message: string) => void;
}

function mapMediaError(err: MediaError | null): string {
  if (!err) return 'Unable to play this audio stream.';
  switch (err.code) {
    case err.MEDIA_ERR_ABORTED:
      return 'Playback was aborted.';
    case err.MEDIA_ERR_NETWORK:
      return 'Network error while loading audio. Check your connection and retry.';
    case err.MEDIA_ERR_DECODE:
      return 'Browser could not decode this audio format.';
    case err.MEDIA_ERR_SRC_NOT_SUPPORTED:
      return 'Audio stream source is unavailable or unsupported by this browser.';
    default:
      return 'Playback failed due to an unexpected audio error.';
  }
}

/**
 * Decoupled HTML5 Audio engine singleton.
 * Lives outside React components so audio continues smoothly across page navigation.
 */
export class AudioEngine {
  private audio: HTMLAudioElement | null = null;
  private callbacks: AudioEngineCallbacks;
  private volume = 0.85;
  private muted = false;

  constructor(callbacks: AudioEngineCallbacks) {
    this.callbacks = callbacks;
    if (typeof Audio !== 'undefined') {
      const el = new Audio();
      el.preload = 'metadata';
      el.volume = this.volume;
      el.muted = this.muted;

      el.addEventListener('timeupdate', () => {
        this.callbacks.onTimeUpdate(
          Number.isFinite(el.currentTime) ? el.currentTime : 0,
          Number.isFinite(el.duration) ? el.duration : 0,
        );
      });
      el.addEventListener('loadedmetadata', () => {
        this.callbacks.onTimeUpdate(
          Number.isFinite(el.currentTime) ? el.currentTime : 0,
          Number.isFinite(el.duration) ? el.duration : 0,
        );
      });
      el.addEventListener('play', () => {
        this.callbacks.onStateChange({ isPlaying: true, isBuffering: false });
      });
      el.addEventListener('pause', () => {
        this.callbacks.onStateChange({ isPlaying: false, isBuffering: false });
      });
      el.addEventListener('waiting', () => {
        this.callbacks.onStateChange({ isPlaying: !el.paused, isBuffering: true });
      });
      el.addEventListener('playing', () => {
        this.callbacks.onStateChange({ isPlaying: true, isBuffering: false });
      });
      el.addEventListener('ended', () => {
        this.callbacks.onEnded();
      });
      el.addEventListener('error', () => {
        this.callbacks.onStateChange({ isPlaying: false, isBuffering: false });
        this.callbacks.onError(mapMediaError(el.error));
      });
      el.addEventListener('stalled', () => {
        if (typeof navigator !== 'undefined' && navigator.onLine === false) {
          this.callbacks.onError('Network disconnected while buffering audio.');
        }
      });

      this.audio = el;
    }
  }

  async loadAndPlay(url: string, startSec = 0, autoPlay = true): Promise<void> {
    if (!this.audio) {
      this.callbacks.onError('HTML5 Audio is not supported in this browser.');
      return;
    }
    this.audio.src = url;
    this.audio.load();
    if (startSec > 0) {
      const seekOnReady = () => {
        if (this.audio && Number.isFinite(this.audio.duration)) {
          this.audio.currentTime = Math.min(startSec, this.audio.duration);
        }
        this.audio?.removeEventListener('loadedmetadata', seekOnReady);
      };
      this.audio.addEventListener('loadedmetadata', seekOnReady);
    }
    if (autoPlay) {
      await this.play();
    }
  }

  async play(): Promise<void> {
    if (!this.audio) return;
    try {
      await this.audio.play();
    } catch (err) {
      const msg =
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Browser blocked autoplay. Click Play to start audio.'
          : err instanceof Error
            ? err.message
            : 'Unable to start audio playback.';
      this.callbacks.onStateChange({ isPlaying: false, isBuffering: false });
      this.callbacks.onError(msg);
    }
  }

  pause(): void {
    this.audio?.pause();
  }

  seek(seconds: number): void {
    if (!this.audio) return;
    const target = Math.max(0, seconds);
    const max = Number.isFinite(this.audio.duration) && this.audio.duration > 0 ? this.audio.duration : target;
    this.audio.currentTime = Math.min(target, max);
    this.callbacks.onTimeUpdate(this.audio.currentTime, Number.isFinite(this.audio.duration) ? this.audio.duration : 0);
  }

  setVolume(value: number): void {
    this.volume = Math.max(0, Math.min(1, value));
    if (this.audio) {
      this.audio.volume = this.volume;
    }
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.audio) {
      this.audio.muted = muted;
    }
  }

  dispose(): void {
    if (this.audio) {
      try {
        this.audio.pause();
        this.audio.removeAttribute('src');
        this.audio.load();
      } catch {
        // Ignore unimplemented media element teardown in headless DOM environments
      }
      this.audio = null;
    }
  }
}
