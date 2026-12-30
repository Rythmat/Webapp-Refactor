// Regression: leaving a jam room used to dispose the shared GM synth behind the
// InstrumentManager's back. The manager kept handing out its cached (resolved)
// load, so every later initJamSynth() resolved instantly on a dead instrument
// and every piano note was dropped — drums kept working because they run on a
// separate DrumEngine. These tests drive the real jamSoundFont → AudioEngine →
// InstrumentManager → SoundFontInstrument chain with only Web Audio faked.

import { beforeEach, describe, expect, it, vi } from 'vitest';

const fake = vi.hoisted(() => {
  type Deferred = { promise: Promise<void>; resolve: () => void };
  const deferred = (): Deferred => {
    let resolve!: () => void;
    const promise = new Promise<void>((r) => (resolve = r));
    return { promise, resolve };
  };

  class FakeSynth {
    isReady = Promise.resolve();
    bankLoaded = deferred();
    soundBankManager = {
      addSoundBank: vi.fn(() => this.bankLoaded.promise),
    };
    noteOn = vi.fn();
    noteOff = vi.fn();
    programChange = vi.fn();
    controllerChange = vi.fn();
    connect = vi.fn();
    disconnect = vi.fn();
    destroy = vi.fn();
    constructor() {
      synths.push(this);
      // Load instantly unless a test holds the gate shut.
      if (!state.holdBank) this.bankLoaded.resolve();
    }
  }

  const synths: FakeSynth[] = [];
  const state = { holdBank: false };
  return { FakeSynth, synths, state };
});

vi.mock('spessasynth_lib', () => ({ WorkletSynthesizer: fake.FakeSynth }));

vi.mock('@/audio/core/AudioContextOwner', () => ({
  audioContextOwner: {
    get: () => ({ audioWorklet: { addModule: async () => {} } }),
    peek: () => null,
    resume: () => {},
    isRunning: () => true,
  },
}));

vi.mock('@/audio/core/Mixer', () => ({
  mixer: {
    channel: () => ({
      gain: { setTargetAtTime: () => {} },
      context: { currentTime: 0 },
      disconnect: () => {},
    }),
  },
}));

type JamSoundFont = typeof import('../jamSoundFont');

/** Fresh module graph per test: the instrument manager is a singleton. */
async function loadJam(): Promise<JamSoundFont> {
  vi.resetModules();
  return import('../jamSoundFont');
}

const flush = () => new Promise((r) => setTimeout(r, 0));

beforeEach(() => {
  fake.synths.length = 0;
  fake.state.holdBank = false;
  vi.stubGlobal('fetch', async () => ({
    ok: true,
    arrayBuffer: async () => new ArrayBuffer(0),
  }));
});

describe('jam synth across room visits', () => {
  it('still plays keys after leaving one room and entering another', async () => {
    const jam = await loadJam();

    // Local room mounts, plays, unmounts.
    await jam.initJamSynth();
    jam.jamNoteOn(jam.getLocalChannel(), 60, 100);
    jam.silenceJamSynth();

    // "Create a Jam Room" mounts and the user presses a key.
    await jam.initJamSynth();
    jam.jamNoteOn(jam.getLocalChannel(), 64, 100);

    // Back to the local room.
    jam.silenceJamSynth();
    await jam.initJamSynth();
    jam.jamNoteOn(jam.getLocalChannel(), 67, 100);

    expect(fake.synths).toHaveLength(1); // loaded once, never rebuilt
    expect(fake.synths[0].noteOn.mock.calls).toEqual([
      [0, 60, 100],
      [0, 64, 100],
      [0, 67, 100],
    ]);
    expect(jam.isJamSynthReady()).toBe(true);
  });

  it('silencing releases held notes on every channel', async () => {
    const jam = await loadJam();
    await jam.initJamSynth();

    jam.silenceJamSynth();

    const allNotesOff = fake.synths[0].controllerChange.mock.calls.filter(
      ([, cc]) => cc === 123,
    );
    expect(allNotesOff.map(([ch]) => ch)).toEqual([...Array(16).keys()]);
  });

  it('rebuilds the synth on the next init after an explicit dispose', async () => {
    const jam = await loadJam();
    await jam.initJamSynth();

    jam.disposeJamSynth();
    expect(jam.isJamSynthReady()).toBe(false);

    await jam.initJamSynth();
    jam.jamNoteOn(jam.getLocalChannel(), 60, 100);

    expect(fake.synths).toHaveLength(2);
    expect(fake.synths[1].noteOn).toHaveBeenCalledWith(0, 60, 100);
    expect(jam.isJamSynthReady()).toBe(true);
  });

  it('discards a load that a dispose overtook, instead of reviving it', async () => {
    const jam = await loadJam();
    fake.state.holdBank = true;

    const firstInit = jam.initJamSynth();
    await flush(); // first synth constructed, waiting on its soundbank
    expect(fake.synths).toHaveLength(1);

    jam.disposeJamSynth();
    fake.state.holdBank = false;
    const secondInit = jam.initJamSynth();

    fake.synths[0].bankLoaded.resolve(); // the stale load finishes late
    await Promise.all([firstInit, secondInit]);

    jam.jamNoteOn(jam.getLocalChannel(), 60, 100);

    const [stale, live] = fake.synths;
    expect(stale.destroy).toHaveBeenCalled();
    expect(stale.connect).not.toHaveBeenCalled();
    expect(stale.noteOn).not.toHaveBeenCalled();
    expect(live.connect).toHaveBeenCalledTimes(1);
    expect(live.noteOn).toHaveBeenCalledWith(0, 60, 100);
  });
});
