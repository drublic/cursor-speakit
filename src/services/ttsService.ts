export interface TTSVoice {
  name: string;
  lang: string;
  gender: "male" | "female";
}

export interface TTSOptions {
  voice?: SpeechSynthesisVoice;
  rate?: number;
  pitch?: number;
  volume?: number;
}

export class TTSService {
  private synthesis: SpeechSynthesis;
  private utterance: SpeechSynthesisUtterance | null = null;
  private isPlaying = false;
  private isPaused = false;
  private currentText = "";
  private wordBoundaries: { word: string; start: number; end: number }[] = [];
  private onWordSpoken?: (word: string, index: number) => void;
  private onComplete?: () => void;
  private onError?: (error: Error) => void;

  constructor() {
    this.synthesis = window.speechSynthesis;
  }

  getVoices(): SpeechSynthesisVoice[] {
    return this.synthesis.getVoices();
  }

  getAvailableVoices(): TTSVoice[] {
    const voices = this.getVoices();
    return voices
      .filter((voice) => voice.lang.startsWith("en"))
      .map((voice) => ({
        name: voice.name,
        lang: voice.lang,
        gender: (voice.name.toLowerCase().includes("female") ||
        voice.name.toLowerCase().includes("woman") ||
        voice.name.toLowerCase().includes("samantha") ||
        voice.name.toLowerCase().includes("susan")
          ? "female"
          : "male") as "male" | "female",
      }))
      .filter(
        (voice, index, self) =>
          index === self.findIndex((v) => v.name === voice.name)
      );
  }

  speak(text: string, options: TTSOptions = {}): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.isPlaying) {
        this.stop();
      }

      this.currentText = text;
      this.isPlaying = true;
      this.isPaused = false;

      this.utterance = new SpeechSynthesisUtterance(text);

      if (options.voice) {
        this.utterance.voice = options.voice;
      }

      this.utterance.rate = options.rate || 1;
      this.utterance.pitch = options.pitch || 1;
      this.utterance.volume = options.volume || 1;

      // Set up word boundaries for highlighting
      this.setupWordBoundaries(text);

      this.utterance.onstart = () => {
        this.isPlaying = true;
        this.isPaused = false;
      };

      this.utterance.onend = () => {
        this.isPlaying = false;
        this.isPaused = false;
        this.onComplete?.();
        resolve();
      };

      this.utterance.onerror = (event) => {
        this.isPlaying = false;
        this.isPaused = false;
        const error = new Error(`Speech synthesis error: ${event.error}`);
        this.onError?.(error);
        reject(error);
      };

      this.utterance.onboundary = (event) => {
        if (event.name === "word") {
          const word = text.substring(
            event.charIndex,
            event.charIndex + event.charLength
          );
          const wordIndex = this.wordBoundaries.findIndex(
            (wb) => wb.start === event.charIndex
          );
          this.onWordSpoken?.(word, wordIndex);
        }
      };

      this.synthesis.speak(this.utterance);
    });
  }

  pause(): void {
    if (this.isPlaying && !this.isPaused) {
      this.synthesis.pause();
      this.isPaused = true;
    }
  }

  resume(): void {
    if (this.isPaused) {
      this.synthesis.resume();
      this.isPaused = false;
    }
  }

  stop(): void {
    this.synthesis.cancel();
    this.isPlaying = false;
    this.isPaused = false;
    this.utterance = null;
  }

  setWordSpokenCallback(callback: (word: string, index: number) => void): void {
    this.onWordSpoken = callback;
  }

  setCompleteCallback(callback: () => void): void {
    this.onComplete = callback;
  }

  setErrorCallback(callback: (error: Error) => void): void {
    this.onError = callback;
  }

  getIsPlaying(): boolean {
    return this.isPlaying;
  }

  getIsPaused(): boolean {
    return this.isPaused;
  }

  private setupWordBoundaries(text: string): void {
    const words = text.split(/\s+/);
    let currentIndex = 0;

    this.wordBoundaries = words.map((word) => {
      const start = currentIndex;
      const end = currentIndex + word.length;
      currentIndex = end + 1; // +1 for space

      return { word, start, end };
    });
  }
}

export const ttsService = new TTSService();
