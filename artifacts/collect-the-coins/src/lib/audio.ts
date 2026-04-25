type SoundName = "coin" | "hit" | "win" | "step";

let ctx: AudioContext | null = null;

const getCtx = (): AudioContext | null => {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
};

const playTone = (
  frequencies: number[],
  duration: number,
  type: OscillatorType,
  gain: number,
) => {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime;
  const master = c.createGain();
  master.gain.setValueAtTime(0, now);
  master.gain.linearRampToValueAtTime(gain, now + 0.01);
  master.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  master.connect(c.destination);

  frequencies.forEach((freq, i) => {
    const osc = c.createOscillator();
    osc.type = type;
    const start = now + i * 0.05;
    osc.frequency.setValueAtTime(freq, start);
    osc.connect(master);
    osc.start(start);
    osc.stop(start + duration);
  });
};

const playNoise = (duration: number, gain: number) => {
  const c = getCtx();
  if (!c) return;
  const buffer = c.createBuffer(1, c.sampleRate * duration, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  }
  const source = c.createBufferSource();
  source.buffer = buffer;
  const filter = c.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 800;
  const g = c.createGain();
  g.gain.value = gain;
  source.connect(filter);
  filter.connect(g);
  g.connect(c.destination);
  source.start();
};

export const playSound = (name: SoundName, muted: boolean) => {
  if (muted) return;
  switch (name) {
    case "coin":
      playTone([880, 1320, 1760], 0.18, "triangle", 0.18);
      break;
    case "hit":
      playNoise(0.35, 0.35);
      playTone([180, 110, 70], 0.4, "sawtooth", 0.18);
      break;
    case "win":
      playTone([523.25, 659.25, 783.99, 1046.5], 0.6, "triangle", 0.22);
      break;
    case "step":
      playNoise(0.05, 0.04);
      break;
  }
};

export const unlockAudio = () => {
  getCtx();
};
