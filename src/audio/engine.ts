export type PlaybackPath = 'native' | 'web-audio';
export interface EngineCapabilities { webAudio: boolean; audioWorklet: boolean; mediaSession: boolean; mse: boolean }
export function detectAudioCapabilities(): EngineCapabilities {
  return {
    webAudio: typeof AudioContext !== 'undefined',
    audioWorklet: typeof AudioContext !== 'undefined' && 'audioWorklet' in AudioContext.prototype,
    mediaSession: 'mediaSession' in navigator,
    mse: typeof MediaSource !== 'undefined'
  };
}

/** Native path is the default. Web Audio is connected only when an enabled DSP stage requires it. */
export class YukiAudioEngine {
  readonly element = new Audio();
  private context?: AudioContext;
  private source?: MediaElementAudioSourceNode;
  private master?: GainNode;
  private path: PlaybackPath = 'native';
  constructor() { this.element.preload = 'auto'; this.element.crossOrigin = 'anonymous'; }
  get playbackPath(): PlaybackPath { return this.path; }
  async enableWebAudio(): Promise<AudioContext> {
    if (!this.context) {
      this.context = new AudioContext();
      this.source = this.context.createMediaElementSource(this.element);
      this.master = this.context.createGain();
      this.source.connect(this.master).connect(this.context.destination);
    }
    await this.context.resume();
    this.path = 'web-audio';
    return this.context;
  }
  useNativePath(): void {
    if (this.context && this.master && this.source) {
      this.source.disconnect();
      this.master.disconnect();
      this.source.connect(this.context.destination);
    }
    this.path = 'native';
  }
  async play(url: string): Promise<void> { this.element.src = url; await this.element.play(); }
  pause(): void { this.element.pause(); }
  dispose(): void { this.element.pause(); this.element.removeAttribute('src'); this.element.load(); void this.context?.close(); }
}
