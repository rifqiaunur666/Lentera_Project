/**
 * Speech & Spatial Audio Assistant Service for Lentera Prototype
 * Integrates Web Speech API (Synthesis & Recognition in Indonesian)
 * and Web Audio API spatial earcons.
 */

export interface SpeechRecognitionResultPayload {
  transcript: string;
  isFinal: boolean;
}

class SpeechService {
  private synthesis: SpeechSynthesis | null = null;
  private indonesianVoice: SpeechSynthesisVoice | null = null;
  private soundEnabled: boolean = true;
  private audioCtx: AudioContext | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.synthesis = window.speechSynthesis || null;
      this.loadVoices();
      if (this.synthesis && this.synthesis.onvoiceschanged !== undefined) {
        this.synthesis.onvoiceschanged = () => this.loadVoices();
      }
    }
  }

  private loadVoices() {
    if (!this.synthesis) return;
    const voices = this.synthesis.getVoices();
    // Prioritize Indonesian voice, then Google or default
    this.indonesianVoice =
      voices.find((v) => v.lang.startsWith('id') || v.lang.includes('ID')) ||
      voices.find((v) => v.lang.startsWith('en')) ||
      null;
  }

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const AudioCtxClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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
    if (!enabled && this.synthesis) {
      this.synthesis.cancel();
    }
  }

  public isSoundEnabled(): boolean {
    return this.soundEnabled;
  }

  /**
   * Speak a message using Indonesian Web Speech API
   */
  public speak(
    text: string,
    options?: { onStart?: () => void; onEnd?: () => void; rate?: number }
  ): Promise<void> {
    return new Promise((resolve) => {
      if (!this.soundEnabled || !this.synthesis) {
        resolve();
        return;
      }

      this.synthesis.cancel(); // Stop prior speech to prevent overlap

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'id-ID';
      utterance.rate = options?.rate ?? 1.1; // natural, slightly crisp pace
      utterance.pitch = 1.0;

      if (this.indonesianVoice) {
        utterance.voice = this.indonesianVoice;
      }

      utterance.onstart = () => {
        options?.onStart?.();
      };

      utterance.onend = () => {
        options?.onEnd?.();
        resolve();
      };

      utterance.onerror = () => {
        options?.onEnd?.();
        resolve();
      };

      this.synthesis.speak(utterance);
    });
  }

  /**
   * Play clean spatial sound chimes (Ping, Success, Warning)
   */
  public playEarcon(type: 'ping' | 'success' | 'alert' | 'found') {
    if (!this.soundEnabled) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'found') {
      // Ascending two-tone chime for object found
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.12); // G5
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.start(now);
      osc.stop(now + 0.35);
    } else if (type === 'ping') {
      // Gentle radar pulse
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now); // A5
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.2);
    } else if (type === 'alert') {
      // Low dual warning
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(329.63, now); // E4
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.3);
    }
  }

  public stopAll() {
    if (this.synthesis) {
      this.synthesis.cancel();
    }
  }

  /**
   * Check if browser supports Web Speech Recognition
   */
  public isRecognitionSupported(): boolean {
    if (typeof window === 'undefined') return false;
    const win = window as unknown as {
      SpeechRecognition?: unknown;
      webkitSpeechRecognition?: unknown;
    };
    return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
  }

  /**
   * Create and start a SpeechRecognition instance
   */
  public createRecognition(
    onResult: (text: string) => void,
    onStatusChange?: (listening: boolean) => void,
    onError?: (error: string) => void
  ) {
    if (typeof window === 'undefined') return null;

    interface SpeechRecognitionEventLike {
      results: Array<Array<{ transcript: string }>>;
    }

    interface SpeechRecognitionInstance {
      lang: string;
      continuous: boolean;
      interimResults: boolean;
      start: () => void;
      stop: () => void;
      abort: () => void;
      onstart: (() => void) | null;
      onend: (() => void) | null;
      onerror: ((event: { error: string }) => void) | null;
      onresult: ((event: SpeechRecognitionEventLike) => void) | null;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };

    const SpeechRecClass = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRecClass) {
      onError?.('Browser ini belum mendukung Web Speech Recognition API.');
      return null;
    }

    const recognition = new SpeechRecClass();
    recognition.lang = 'id-ID';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      onStatusChange?.(true);
      this.playEarcon('ping');
    };

    recognition.onend = () => {
      onStatusChange?.(false);
    };

    recognition.onerror = (e) => {
      onStatusChange?.(false);
      onError?.(e.error || 'Terjadi kesalahan mikrofon');
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript || '';
      if (transcript.trim()) {
        onResult(transcript.trim());
      }
    };

    return recognition;
  }
}

export const speechService = new SpeechService();
