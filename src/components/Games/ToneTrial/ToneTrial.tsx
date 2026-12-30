import { Heart } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
} from 'react';
import { audioEngine } from '@/audio/AudioEngine';
import { startTone } from '@/audio/core/toneBridge';
import { MicroLabel } from '@/components/kit';
import { TempoControl } from '@/daw/shell/song/TempoControl';
import { PILL_ZONE } from '@/daw/ui/Pill';
import { ArcadeGameHeader } from '../ArcadeGameHeader';
import { ArcadeStartScreen } from '../ArcadeStartScreen';
import { CHORD_PRESS_ENGINES } from '../ChordPressGame';
import { useArcadeInstrument } from '../arcadeInstrument';
import { useArcadeGuitarVoice } from '../useArcadeGuitarVoice';
import { useGameAudio, type GameAudioEngine } from '../useGameAudio';
import { BoardChoiceTrial } from './BoardChoiceTrial';
import { ChordConnectionTrial } from './ChordConnectionTrial';
import { ChordPressTrial } from './ChordPressTrial';
import {
  answering,
  clockRuns,
  DEFAULT_BPM,
  initialTrialState,
  MAX_BEATS,
  MAX_BPM,
  MAX_STRIKES,
  MIN_BPM,
  nextBeatIsDownbeat,
  pickActivity,
  trialReducer,
} from './toneTrialRules';

// ── Tone Trial ─────────────────────────────────────────────────────────────
// Board Choice, Chord Press and Chord Connection in one arcade game (owner,
// 2026-12-30). The start screen chooses the instrument (piano or guitar)
// and the tempo; then, after a count-in, one challenge after another, each
// one of the three at random, each up until it's answered right. The trial
// ends when the clock's beats run out or on the third wrong answer. The
// rules are toneTrialRules.ts.

/** How long a solved challenge shows before the next one. */
const ADVANCE_MS = 900;
/** The bank's last two bars are drawn red. */
const LOW_BEATS = 8;
// The guitar's voice is the Learn guitar's (useArcadeGuitarVoice).
const NO_ENGINES: GameAudioEngine[] = [];

const BTN =
  'rounded-[10px] border border-white/10 bg-white/5 px-8 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#e8e8f0] backdrop-blur-md transition-colors hover:border-white/25 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40';

export interface ToneTrialProps {
  /** A challenge solved: the page's streak counts it. */
  onCorrect?: () => void;
  /** A wrong answer: the streak breaks. */
  onWrong?: () => void;
  /** A new trial starts. */
  onRestart?: () => void;
}

/** The lives left, as hearts: one goes dark with each wrong answer. */
function Lives({ left }: { left: number }) {
  return (
    <div
      role="img"
      aria-label={`${left} of ${MAX_STRIKES} lives`}
      className="flex items-center gap-1"
    >
      {Array.from({ length: MAX_STRIKES }, (_, i) => (
        <Heart
          key={i}
          size={16}
          aria-hidden
          className="transition-colors duration-300"
          fill={i < left ? '#f87171' : 'transparent'}
          stroke={i < left ? '#fca5a5' : 'rgba(255,255,255,0.18)'}
        />
      ))}
    </div>
  );
}

/** The clock: a dot for each beat in the bank, in bars of four. */
function BeatBank({ beatsLeft }: { beatsLeft: number }) {
  const low = beatsLeft <= LOW_BEATS;
  return (
    <div
      role="progressbar"
      aria-label="Beats left"
      aria-valuemin={0}
      aria-valuemax={MAX_BEATS}
      aria-valuenow={beatsLeft}
      className="flex items-center"
    >
      {Array.from({ length: MAX_BEATS }, (_, i) => (
        <span
          key={i}
          className="h-2.5 w-2.5 rounded-full transition-colors duration-150"
          style={{
            backgroundColor:
              i < beatsLeft
                ? low
                  ? '#f87171'
                  : 'rgba(255,255,255,0.7)'
                : 'rgba(255,255,255,0.08)',
            marginRight: i === MAX_BEATS - 1 ? 0 : (i + 1) % 4 === 0 ? 9 : 3,
          }}
        />
      ))}
    </div>
  );
}

export default function ToneTrial({
  onCorrect,
  onWrong,
  onRestart,
}: ToneTrialProps) {
  const [instrument, setInstrument] = useArcadeInstrument();
  const guitar = instrument === 'guitar';
  const [bpm, setBpm] = useState(DEFAULT_BPM);
  // Start draws the first challenge.
  const [state, dispatch] = useReducer(
    trialReducer,
    undefined,
    initialTrialState,
  );

  // The piano's engines load from the start screen; the guitar's voice from
  // the Start click. The count-in waits until they can sound, so the clock
  // never runs over a silent board.
  const { ready: pianoReady } = useGameAudio(
    guitar ? NO_ENGINES : CHORD_PRESS_ENGINES,
  );
  const {
    ready: guitarReady,
    load: loadGuitar,
    pluck,
  } = useArcadeGuitarVoice();
  const audioReady = guitar ? guitarReady : pianoReady;

  // Decode the clicks up front, so the first beat isn't a synth fallback.
  // The trial keeps its own beat (the bank is gameplay); the metronome only
  // sounds it.
  useEffect(() => {
    void audioEngine.metronome.preload();
  }, []);

  // The interval reads the state it ticks from here.
  const stateRef = useRef(state);
  useLayoutEffect(() => {
    stateRef.current = state;
  });

  const running = clockRuns(state) && (state.phase !== 'countIn' || audioReady);
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      audioEngine.metronome.click(
        undefined,
        nextBeatIsDownbeat(stateRef.current),
      );
      dispatch({ type: 'beat' });
    }, 60_000 / bpm);
    return () => window.clearInterval(timer);
  }, [running, bpm]);

  // A solved challenge shows a moment, then the next one, drawn at random.
  useEffect(() => {
    if (state.phase !== 'playing' || !state.advancing) return;
    const timer = window.setTimeout(
      () => dispatch({ type: 'next', activity: pickActivity() }),
      ADVANCE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [state.phase, state.advancing]);

  // An answer counts only while a challenge is up: not once the trial is
  // over, nor between a solve and the next challenge.
  const handleWrong = useCallback(() => {
    if (!answering(stateRef.current)) return;
    dispatch({ type: 'wrong' });
    onWrong?.();
  }, [onWrong]);

  const handleSolved = useCallback(() => {
    if (!answering(stateRef.current)) return;
    dispatch({ type: 'solved', bpm });
    onCorrect?.();
  }, [bpm, onCorrect]);

  const start = () => {
    // Inside the click, so the browser lets the audio start.
    void startTone();
    if (guitar) loadGuitar();
    onRestart?.();
    dispatch({ type: 'start', activity: pickActivity() });
  };

  const activityProps = {
    guitar,
    onWrong: handleWrong,
    onSolved: handleSolved,
  };

  const body = (() => {
    if (state.phase === 'ready') {
      return (
        <ArcadeStartScreen
          instrument={instrument}
          onInstrumentChange={setInstrument}
          prompt="Name, play and connect chords against the clock"
          onStart={start}
        >
          <div className="flex flex-col items-center gap-2">
            <MicroLabel>Tempo — {bpm} pts per correct</MicroLabel>
            {/* The Studio's own tempo control, in the pill it sits in there. */}
            <TempoControl
              value={bpm}
              min={MIN_BPM}
              max={MAX_BPM}
              onSet={setBpm}
              className={PILL_ZONE}
            />
          </div>
          <p className="m-0 max-w-md text-center text-sm leading-relaxed text-white/55">
            Each challenge is Board Choice, Chord Press or Chord Connection, at
            random. Answer it right to move on. The trial ends when the beats
            run out, or on the third wrong answer.
          </p>
        </ArcadeStartScreen>
      );
    }

    if (state.phase === 'over') {
      return (
        <div
          data-trial-over
          className="flex min-h-0 flex-1 flex-col items-center justify-center gap-5 px-6"
        >
          <p className="m-0 text-2xl font-extrabold uppercase tracking-[0.12em] text-[#e8e8f0]">
            {state.end === 'strikes' ? 'Three Strikes' : 'Time’s Up'}
          </p>
          <p className="m-0 text-3xl font-extrabold tabular-nums text-[#e8e8f0]">
            {state.score}
            <span className="ml-1.5 text-sm font-semibold text-white/50">
              pts
            </span>
          </p>
          <p className="m-0 text-sm text-white/50">
            {state.solved} solved • {bpm} BPM • {guitar ? 'Guitar' : 'Piano'}
          </p>
          <div className="flex gap-3">
            <button type="button" className={BTN} onClick={start}>
              Play Again
            </button>
            <button
              type="button"
              className={BTN}
              onClick={() => dispatch({ type: 'reset' })}
            >
              Change Settings
            </button>
          </div>
        </div>
      );
    }

    const { activity, id } = state.challenge;
    return (
      <div className="flex min-h-0 flex-1 flex-col items-center gap-6 overflow-y-auto px-6 pb-10 pt-6">
        <BeatBank beatsLeft={state.beatsLeft} />
        {state.phase === 'countIn' ? (
          <div className="flex flex-1 items-center justify-center">
            {audioReady ? (
              <p
                data-count-in
                className="m-0 text-6xl font-extrabold tabular-nums text-[#e8e8f0]"
              >
                {state.countInBeat || ''}
              </p>
            ) : (
              <MicroLabel>Loading sounds…</MicroLabel>
            )}
          </div>
        ) : activity === 'boardChoice' ? (
          <BoardChoiceTrial key={id} {...activityProps} />
        ) : activity === 'chordPress' ? (
          <ChordPressTrial key={id} {...activityProps} pluck={pluck} />
        ) : (
          <ChordConnectionTrial key={id} {...activityProps} />
        )}
      </div>
    );
  })();

  return (
    <div className="flex h-full min-h-0 w-full flex-col">
      <ArcadeGameHeader
        title="Tone Trial"
        stats={[
          { label: 'Score', value: state.score },
          {
            label: 'Lives',
            value: <Lives left={MAX_STRIKES - state.strikes} />,
          },
        ]}
      />
      {body}
    </div>
  );
}
