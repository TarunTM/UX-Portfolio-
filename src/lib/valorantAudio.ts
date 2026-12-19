/**
 * UI sound effects for the agent-select page, on the Web Audio API.
 * The agent cards, the ability tabs and the Hire me (lock in) button play
 * recorded samples; everything else uses the small synthesized blips below.
 */
import agentHoverUrl from '../assets/valorant/sfx/agent-hover.mp3';
import agentClickUrl from '../assets/valorant/sfx/agent-click.mp3';
import abilityHoverUrl from '../assets/valorant/sfx/ability-hover.mp3';
import abilityClickUrl from '../assets/valorant/sfx/ability-click.mp3';
import lockInHoverUrl from '../assets/valorant/sfx/lockin-hover.mp3';
import lockInClickUrl from '../assets/valorant/sfx/lockin-click.mp3';

/**
 * Each sample and its playback gain. The files are recorded very quietly
 * (peaks between -44 and -22 dB), so each gain lifts its peak to about
 * -22 dB for hovers, -16 dB for clicks and -12 dB for the lock-in click.
 */
const SAMPLES = {
  agentHover: { url: agentHoverUrl, gain: 5.4 },
  agentClick: { url: agentClickUrl, gain: 3.1 },
  abilityHover: { url: abilityHoverUrl, gain: 11.6 },
  abilityClick: { url: abilityClickUrl, gain: 15.3 },
  lockInHover: { url: lockInHoverUrl, gain: 8 },
  lockInClick: { url: lockInClickUrl, gain: 3.05 },
} as const;

type SampleName = keyof typeof SAMPLES;

/** Touch screens fire a hover just before the tap, so hover sounds are skipped there. */
const canHover = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(hover: hover)').matches;

class ValorantAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private buffers = new Map<SampleName, AudioBuffer>();
  private loading: Promise<void> | null = null;
  private lastPlayed = new Map<SampleName, number>();
  private current = new Map<SampleName, AudioBufferSourceNode>();

  constructor() {
    if (typeof window === 'undefined') return;
    // Browsers keep audio off until the visitor first clicks, taps or types.
    // Unlock on that first gesture, so later hovers can be heard too.
    const events = ['pointerdown', 'pointerup', 'keydown', 'touchend'] as const;
    const unlock = () => {
      if (!this.getContext()) return; // muted, or the gesture didn't count yet
      events.forEach((e) => window.removeEventListener(e, unlock, true));
    };
    events.forEach((e) => window.addEventListener(e, unlock, true));
    // The six files are small (about 70 KB in all); fetch them once the page is idle.
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1200));
    idle(() => void this.loadSamples());
  }

  /** Fetches and decodes every sample once. Decoding uses an offline context,
   *  so no live AudioContext is created before the visitor's first gesture. */
  private loadSamples(): Promise<void> {
    if (this.loading) return this.loading;
    const Offline =
      window.OfflineAudioContext ||
      (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext }).webkitOfflineAudioContext;
    if (!Offline) return (this.loading = Promise.resolve());
    const decoder = new Offline(2, 1, 44100);
    this.loading = Promise.all(
      (Object.keys(SAMPLES) as SampleName[]).map(async (name) => {
        try {
          const res = await fetch(SAMPLES[name].url);
          const data = await res.arrayBuffer();
          this.buffers.set(name, await decoder.decodeAudioData(data));
        } catch {
          // A missing or undecodable file leaves that sound silent.
        }
      }),
    ).then(() => {});
    return this.loading;
  }

  /** Plays a sample. A repeat within 60 ms is dropped, and a new play of the
   *  same sample cuts the previous one, so sweeping across tabs never stacks. */
  private playSample(name: SampleName): boolean {
    const buffer = this.buffers.get(name);
    if (!buffer) {
      void this.loadSamples();
      return false;
    }
    const ctx = this.getContext();
    if (!ctx) return true; // muted or blocked: stay silent, no fallback blip

    const now = performance.now();
    if (now - (this.lastPlayed.get(name) ?? 0) < 60) return true;
    this.lastPlayed.set(name, now);

    try {
      this.current.get(name)?.stop();
    } catch {
      // already stopped
    }
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = buffer;
    gain.gain.value = SAMPLES[name].gain;
    source.connect(gain);
    gain.connect(ctx.destination);
    source.onended = () => {
      if (this.current.get(name) === source) this.current.delete(name);
    };
    source.start();
    this.current.set(name, source);
    return true;
  }

  public playAgentHover() {
    if (canHover()) this.playSample('agentHover');
  }

  public playAgentSelect() {
    if (!this.playSample('agentClick')) this.playSelect();
  }

  public playAbilityHover() {
    if (canHover()) this.playSample('abilityHover');
  }

  public playAbilitySelect() {
    if (!this.playSample('abilityClick')) this.playTabSwitch();
  }

  public playLockInHover() {
    if (canHover()) this.playSample('lockInHover');
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    // Before the first gesture an AudioContext can't start; don't make one yet.
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public playHover() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(720, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.035);

    gain.gain.setValueAtTime(0.025, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.045);
  }

  public playSelect() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.07);

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playTabSwitch() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.045);

    gain.gain.setValueAtTime(0.02, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.06);
  }

  public playLockIn() {
    if (this.playSample('lockInClick')) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Punchy low impact
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(160, now);
    sub.frequency.exponentialRampToValueAtTime(52, now + 0.24);
    subGain.gain.setValueAtTime(0.16, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.28);

    // Tactical confirmation chime
    const chime = ctx.createOscillator();
    const chimeGain = ctx.createGain();
    chime.type = 'sine';
    chime.frequency.setValueAtTime(587.33, now + 0.04); // D5
    chime.frequency.setValueAtTime(880, now + 0.11); // A5
    chimeGain.gain.setValueAtTime(0.001, now);
    chimeGain.gain.linearRampToValueAtTime(0.075, now + 0.05);
    chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    chime.connect(chimeGain);
    chimeGain.connect(ctx.destination);
    chime.start(now);
    chime.stop(now + 0.36);
  }

  public playChatSend() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.06);

    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.09);
  }
}

export const valAudio = new ValorantAudioEngine();
