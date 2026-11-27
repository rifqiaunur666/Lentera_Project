/**
 * AudioFeedbackService
 * Handles spatial audio synthesis, telemetry earcon chimes via Web Audio API,
 * and realistic speech synthesis in Indonesian and English via Web Speech API.
 */

class AudioFeedbackService {
  private audioCtx: AudioContext | null = null;
  private soundEnabled: boolean = true;
  private speechRate: number = 1.15; // default slightly crisp pace suitable for assistive tech
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private activeScenarioPlaying: string | null = null;

  constructor() {
    // Lazy initialize AudioContext on user interaction to abide by browser autoplay policies
  }

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtxClass) {
        this.audioCtx = new AudioCtxClass();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  public setSoundEnabled(enabled: boolean) {
    this.soundEnabled = enabled;
    if (!enabled) {
      this.stopAll();
    }
  }

  public isSoundEnabled(): boolean {
    return this.soundEnabled;
  }

  public setSpeechRate(rate: number) {
    this.speechRate = Math.max(0.7, Math.min(2.0, rate));
  }

  public getSpeechRate(): number {
    return this.speechRate;
  }

  /**
   * Plays a pleasant spatial telemetry chime (Earcon) to signal detected item or system readiness
   */
  public playEarcon(type: 'sonar' | 'warning' | 'sos' | 'success' = 'sonar') {
    if (!this.soundEnabled) return;
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'sonar') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, now); // A5
        osc.frequency.exponentialRampToValueAtTime(1320, now + 0.12); // E6
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
      } else if (type === 'warning') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.setValueAtTime(740, now + 0.08);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
      } else if (type === 'sos') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.setValueAtTime(880, now + 0.15);
        osc.frequency.setValueAtTime(440, now + 0.3);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.start(now);
        osc.stop(now + 0.45);
      } else if (type === 'success') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, now); // D5
        osc.frequency.setValueAtTime(880, now + 0.1); // A5
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.start(now);
        osc.stop(now + 0.28);
      }
    } catch (e) {
      console.warn('Audio feedback error', e);
    }
  }

  /**
   * Speak narrative or alert with Web Speech API in Indonesian or English
   */
  public speak(
    text: string, 
    lang: 'id' | 'en' = 'id',
    options?: {
      scenarioId?: string;
      earconType?: 'sonar' | 'warning' | 'sos' | 'success';
      onStart?: () => void;
      onEnd?: () => void;
    }
  ) {
    if (!this.soundEnabled) {
      if (options?.onStart) options.onStart();
      if (options?.onEnd) setTimeout(options.onEnd, 1000);
      return;
    }

    if (options?.earconType) {
      this.playEarcon(options.earconType);
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      if (options?.onStart) options.onStart();
      if (options?.onEnd) setTimeout(options.onEnd, 1000);
      return;
    }

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === 'id' ? 'id-ID' : 'en-US';
    utterance.rate = this.speechRate;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    // Try finding matching voice
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      const match = voices.find(v => 
        lang === 'id' ? (v.lang.includes('id') || v.lang.includes('ID')) : (v.lang.includes('en') || v.lang.includes('US'))
      );
      if (match) utterance.voice = match;
    }

    this.activeScenarioPlaying = options?.scenarioId || null;
    this.currentUtterance = utterance;

    utterance.onstart = () => {
      if (options?.onStart) options.onStart();
    };

    utterance.onend = () => {
      this.activeScenarioPlaying = null;
      this.currentUtterance = null;
      if (options?.onEnd) options.onEnd();
    };

    utterance.onerror = () => {
      this.activeScenarioPlaying = null;
      this.currentUtterance = null;
      if (options?.onEnd) options.onEnd();
    };

    // Delay slightly to let the earcon chime finish
    setTimeout(() => {
      try {
        window.speechSynthesis.speak(utterance);
      } catch (err) {
        console.warn('Speech synthesis speak error:', err);
      }
    }, options?.earconType ? 160 : 20);
  }

  public stopAll() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (this.currentUtterance) {
      this.currentUtterance = null;
    }
    this.activeScenarioPlaying = null;
  }

  public getActiveScenario(): string | null {
    return this.activeScenarioPlaying;
  }
}

export const audioFeedback = new AudioFeedbackService();
