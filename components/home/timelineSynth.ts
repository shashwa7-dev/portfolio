import { BEAT, noteAt, type Tune } from "@/lib/homepage/tune";

/**
 * The timeline's sound: a slow synth pad, a flute and a faint glass note, in
 * one long dark room. Kept soft on purpose (a plucked version was "bad and
 * very noisy"): it peaks near 0.47 with almost nothing above 2.5 kHz.
 * Loaded on the first interaction (`useTimelineTune.ts`).
 */
const hz = (pitch: number) => 293.66 * 2 ** (pitch / 12);

/** A long echo made once, so notes melt into each other. */
function buildRoom(ctx: AudioContext): AudioNode {
  const input = ctx.createGain();
  const master = ctx.createGain();
  const warm = ctx.createBiquadFilter();
  const hall = ctx.createConvolver();
  const wet = ctx.createGain();
  const rate = ctx.sampleRate;
  const echo = ctx.createBuffer(2, Math.floor(rate * 3.4), rate);
  for (let channel = 0; channel < 2; channel++) {
    const data = echo.getChannelData(channel);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      const t = i / rate;
      // Noise that darkens as it fades.
      last += (0.32 - 0.27 * Math.min(1, t / 1.6)) * (Math.random() * 2 - 1 - last);
      data[i] = last * Math.exp(-t * 1.9) * Math.min(1, t / 0.03);
    }
  }
  hall.buffer = echo;
  warm.type = "lowpass";
  warm.frequency.value = 3200;
  warm.Q.value = 0.3;
  wet.gain.value = 0.55;
  master.gain.value = 0.8;
  input.connect(warm);
  warm.connect(master);
  warm.connect(hall);
  hall.connect(wet);
  wet.connect(master);
  master.connect(ctx.destination);
  return input;
}

export function createSynth(ctx: AudioContext, tune: Tune) {
  const room = buildRoom(ctx);
  const noteOn = new Map(tune.notes.map((note) => [note.month, note]));

  type Tone = { type: OscillatorType; hz: number; volume: number; at: number; length: number; rise: number; fall: number; cents?: number };
  function tone(to: AudioNode, { type, hz: pitch, volume, at, length, rise, fall, cents = 0 }: Tone) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const end = at + Math.max(rise, length);
    osc.type = type;
    osc.frequency.value = pitch;
    osc.detune.value = cents;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(volume, at + rise);
    gain.gain.setValueAtTime(volume, end);
    gain.gain.setTargetAtTime(0, end, fall / 4);
    osc.connect(gain);
    gain.connect(to);
    osc.start(at);
    osc.stop(end + fall * 1.6);
    return osc;
  }

  /** Two slightly spread voices a note, behind a filter that opens and closes like a breath. */
  function pad(to: AudioNode, chord: readonly number[], at: number, length: number) {
    const breath = ctx.createBiquadFilter();
    breath.type = "lowpass";
    breath.Q.value = 0.4;
    breath.frequency.setValueAtTime(320, at);
    breath.frequency.linearRampToValueAtTime(1100, at + length * 0.55);
    breath.frequency.linearRampToValueAtTime(380, at + length + 1.5);
    breath.connect(to);
    for (const pitch of chord) {
      for (const cents of [-5, 5]) {
        tone(breath, { type: "triangle", hz: hz(pitch - 12), volume: 0.026, at, length, rise: 1.6, fall: 2.6, cents });
      }
    }
    tone(to, { type: "sine", hz: hz(chord[0] - 12), volume: 0.04, at, length, rise: 1.2, fall: 2.4 });
  }

  /** Nearly a pure tone with a soft start; the vibrato arrives once the note has settled. */
  function flute(to: AudioNode, pitch: number, volume: number, at: number, length: number) {
    const sway = ctx.createOscillator();
    const depth = ctx.createGain();
    sway.frequency.value = 4.7;
    depth.gain.setValueAtTime(0, at + 0.4);
    depth.gain.linearRampToValueAtTime(7, at + 1.1);
    sway.connect(depth);
    sway.start(at);
    sway.stop(at + length + 1.4);
    for (const [partial, level] of [[1, 1], [2, 0.16], [3, 0.045]]) {
      const osc = tone(to, { type: "sine", hz: hz(pitch) * partial, volume: volume * level, at, length, rise: 0.13 / partial ** 0.3, fall: 0.5 });
      depth.connect(osc.detune);
    }
  }

  function glass(to: AudioNode, pitch: number, at: number) {
    for (const [partial, volume] of [[1, 0.032], [2, 0.008]]) {
      tone(to, { type: "sine", hz: hz(pitch + 12) * partial, volume, at, length: 0.02, rise: 0.02, fall: 2.2 });
    }
  }

  /** A channel into the room that can be faded out on its own. */
  function open() {
    const bus = ctx.createGain();
    bus.connect(room);
    return bus;
  }
  /** Stopping is always a fade, never a cut. */
  function fade(bus: GainNode | null, seconds: number) {
    if (!bus) return;
    bus.gain.setTargetAtTime(0, ctx.currentTime, seconds / 4);
    setTimeout(() => bus.disconnect(), seconds * 2000);
  }

  let take: GainNode | null = null;
  let noteBus: GainNode | null = null;
  let chordBus: GainNode | null = null;
  let held: { pitch: number; year: number } | null = null;

  return {
    begin() {
      take = open();
    },
    /** One month of the tune, booked for `at` on the audio clock. */
    beat(month: number, at: number, launch: boolean) {
      if (!take) return;
      const last = month + 12 >= tune.months;
      if (month % 12 === 0) pad(take, tune.pads[month / 12], at, BEAT * (last ? 14 : 11.5));
      const note = noteOn.get(month);
      if (!note) return;
      flute(take, note.pitch, launch ? 0.17 : 0.14, at, note.beats * BEAT * 0.96);
      if (launch) glass(take, note.pitch, at);
    },
    /** Ends the take: faded when stopped, left to ring when it finished. */
    end(finished: boolean) {
      if (!finished) fade(take, 0.7);
      take = null;
    },
    /** A logo's own notes, one after the other. */
    logo(months: number[]) {
      const bus = open();
      months.forEach((month, i) => {
        const { pitch } = noteAt(tune.notes, month);
        const at = ctx.currentTime + 0.03 + i * 0.55;
        flute(bus, pitch, 0.15, at, 0.9);
        glass(bus, pitch, at);
      });
    },
    /** Hover: the flute follows the pointer, one held note at a time over that year's chord. */
    hold(month: number) {
      const { pitch } = noteAt(tune.notes, month);
      const year = Math.floor(month / 12);
      if (held?.pitch === pitch && held.year === year) return;
      fade(noteBus, 0.36);
      noteBus = open();
      flute(noteBus, pitch, 0.13, ctx.currentTime + 0.02, 2.6);
      if (held?.year !== year) {
        fade(chordBus, 1.2);
        chordBus = open();
        pad(chordBus, tune.pads[year], ctx.currentTime, 5);
      }
      held = { pitch, year };
    },
    letGo() {
      fade(noteBus, 1);
      fade(chordBus, 1.2);
      noteBus = chordBus = held = null;
    },
  };
}

export type Synth = ReturnType<typeof createSynth>;
