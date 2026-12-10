/**
 * Tarayıcıda gerçek zamanlı üretilen odak sesleri (Web Audio API).
 * Hiçbir ses dosyası veya harici servis kullanılmaz.
 */
export type Ambience = 'rain' | 'brown' | 'cafe';
type NoiseKind = 'white' | 'pink' | 'brown';

interface Voice {
  stop: () => void;
}

/** Döngüde tık sesi çıkmasın diye başı ve sonu eşit güçte çapraz geçişli gürültü tamponu. */
function makeNoise(ctx: AudioContext, kind: NoiseKind, seconds = 6): AudioBuffer {
  const sr = ctx.sampleRate;
  const L = Math.floor(sr * seconds);
  const X = Math.floor(sr * 0.5);
  const raw = new Float32Array(L + X);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
  for (let i = 0; i < raw.length; i++) {
    const w = Math.random() * 2 - 1;
    if (kind === 'white') {
      raw[i] = w;
    } else if (kind === 'pink') {
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856;
      b4 = 0.55 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.016898;
      raw[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
      b6 = w * 0.115926;
    } else {
      last = (last + 0.02 * w) / 1.02;
      raw[i] = last * 3.5;
    }
  }
  const buf = ctx.createBuffer(1, L, sr);
  const out = buf.getChannelData(0);
  let peak = 0;
  for (let i = 0; i < L; i++) {
    let v = raw[i];
    if (i < X) {
      const p = i / X;
      v = raw[i] * Math.sin((p * Math.PI) / 2) + raw[L + i] * Math.cos((p * Math.PI) / 2);
    }
    out[i] = v;
    peak = Math.max(peak, Math.abs(v));
  }
  const k = peak > 0 ? 0.9 / peak : 1;
  for (let i = 0; i < L; i++) out[i] *= k;
  return buf;
}

export class AmbientEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private voice: Voice | null = null;
  private buffers: Partial<Record<NoiseKind, AudioBuffer>> = {};
  private token = 0;

  static supported() {
    return typeof window !== 'undefined' && !!(window.AudioContext || (window as any).webkitAudioContext);
  }

  private ensure(): AudioContext {
    if (!this.ctx) {
      const AC: typeof AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0;
      this.master.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private noise(ctx: AudioContext, kind: NoiseKind) {
    return (this.buffers[kind] ??= makeNoise(ctx, kind));
  }

  async play(kind: Ambience, volume: number) {
    const ctx = this.ensure();
    const id = ++this.token;
    if (ctx.state === 'suspended') await ctx.resume();
    if (id !== this.token || !this.master) return;
    this.voice?.stop();
    this.voice = this.build(ctx, kind, this.master);
    this.setVolume(volume);
  }

  setVolume(v: number) {
    if (this.ctx && this.master) {
      // Algısal eğri: doğrusal sürgü, kareli kazanç
      this.master.gain.setTargetAtTime(v * v * 0.6, this.ctx.currentTime, 0.05);
    }
  }

  stop() {
    this.token++;
    this.voice?.stop();
    this.voice = null;
  }

  /** Tüm düğümleri durdurur ve AudioContext'i kapatır. */
  dispose() {
    this.stop();
    const c = this.ctx;
    this.ctx = null;
    this.master = null;
    this.buffers = {};
    if (c) window.setTimeout(() => c.close().catch(() => undefined), 700);
  }

  private build(ctx: AudioContext, kind: Ambience, dest: AudioNode): Voice {
    const sources: (AudioScheduledSourceNode)[] = [];
    const nodes: AudioNode[] = [];
    const out = ctx.createGain();
    out.gain.value = 0;
    out.connect(dest);
    nodes.push(out);

    const loop = (k: NoiseKind) => {
      const s = ctx.createBufferSource();
      s.buffer = this.noise(ctx, k);
      s.loop = true;
      s.loopStart = 0;
      // Her kaynak farklı noktadan başlar; katmanlar birbirine kenetlenmez.
      s.start(0, Math.random() * 5);
      sources.push(s);
      nodes.push(s);
      return s;
    };
    const filter = (type: BiquadFilterType, freq: number, q = 0.7) => {
      const f = ctx.createBiquadFilter();
      f.type = type;
      f.frequency.value = freq;
      f.Q.value = q;
      nodes.push(f);
      return f;
    };
    const gain = (v: number) => {
      const g = ctx.createGain();
      g.gain.value = v;
      nodes.push(g);
      return g;
    };
    const lfo = (hz: number, depth: number, target: AudioParam) => {
      const o = ctx.createOscillator();
      o.frequency.value = hz;
      const g = gain(depth);
      o.connect(g);
      g.connect(target);
      o.start();
      sources.push(o);
      nodes.push(o);
    };

    if (kind === 'rain') {
      // Pembe gürültü + yumuşak düşük geçiren filtre (ana yağış)
      const lp = filter('lowpass', 3800, 0.5);
      loop('pink').connect(filter('highpass', 250)).connect(lp).connect(gain(0.9)).connect(out);
      lfo(0.13, 500, lp.frequency);
      // Beyaz gürültüden hafif damla çisentisi
      loop('white').connect(filter('highpass', 3500)).connect(filter('lowpass', 8000)).connect(gain(0.09)).connect(out);
    } else if (kind === 'brown') {
      const lp = filter('lowpass', 650, 0.5);
      loop('brown').connect(lp).connect(gain(1)).connect(out);
      lfo(0.05, 150, lp.frequency);
    } else {
      // Kafe: sıcak oda uğultusu + yavaşça dalgalanan mırıltı katmanları
      const hum = loop('brown').connect(filter('lowpass', 420)).connect(gain(0.55));
      hum.connect(out);
      const a = gain(0.6);
      loop('pink').connect(filter('bandpass', 650, 0.8)).connect(a).connect(out);
      lfo(0.23, 0.25, a.gain);
      const b = gain(0.22);
      loop('pink').connect(filter('bandpass', 1400, 1.2)).connect(b).connect(out);
      lfo(0.11, 0.18, b.gain);
    }

    out.gain.setTargetAtTime(1, ctx.currentTime, 0.4); // yumuşak giriş

    return {
      stop: () => {
        try {
          out.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
        } catch {
          /* bağlam kapanmış olabilir */
        }
        window.setTimeout(() => {
          sources.forEach((s) => {
            try {
              s.stop();
            } catch {
              /* zaten durmuş */
            }
          });
          nodes.forEach((n) => {
            try {
              n.disconnect();
            } catch {
              /* zaten bağlantısız */
            }
          });
        }, 600);
      },
    };
  }
}
