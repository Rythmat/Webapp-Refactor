import { useRef, type CSSProperties, type KeyboardEvent } from 'react';
import { MicroLabel } from '@/components/kit';
import { KEY_RAINBOW_COLORS } from '@/features/landing/rainbow';
import { ARCADE_INSTRUMENTS, type ArcadeInstrument } from './arcadeInstrument';

// ── Instrument picker ──────────────────────────────────────────────────────
// The piano and the guitar side by side on a chord game's start screen. The
// card under the pointer (or keyboard focus) lights from behind; the chosen
// one keeps a softer glow and a lit edge. A radio group: arrow keys move the
// choice, as they would between radio buttons.

/** Each instrument's backlight: a key colour (arcadeGlow's rainbow). */
const GLOW: Record<ArcadeInstrument, string> = {
  // D♭'s sky blue, cool like the keys.
  piano: KEY_RAINBOW_COLORS[7],
  // D's amber, warm like the wood.
  guitar: KEY_RAINBOW_COLORS[2],
};

const LABEL: Record<ArcadeInstrument, string> = {
  piano: 'Piano',
  guitar: 'Guitar',
};

/** Ten white keys, C to E, with their five-and-two black keys. */
function PianoArt() {
  const left = 6;
  const keyW = 14.8;
  const top = 12;
  const keyH = 42;
  // Black keys sit on the boundary after these white keys (C D _ F G A _ C D).
  const blackAfter = [1, 2, 4, 5, 6, 8, 9];
  return (
    <svg
      viewBox="0 0 160 64"
      className="h-16 w-40"
      fill="none"
      stroke="currentColor"
      aria-hidden
    >
      <rect
        x={left - 2}
        y={top - 6}
        width={keyW * 10 + 4}
        height={keyH + 8}
        rx={4}
        strokeWidth={1.4}
      />
      {Array.from({ length: 10 }, (_, i) => (
        <rect
          key={`w${i}`}
          x={left + i * keyW}
          y={top}
          width={keyW}
          height={keyH}
          rx={1.5}
          strokeWidth={1}
        />
      ))}
      {blackAfter.map((i) => (
        <rect
          key={`b${i}`}
          x={left + i * keyW - 4.5}
          y={top}
          width={9}
          height={25}
          rx={1.2}
          fill="currentColor"
          stroke="none"
        />
      ))}
    </svg>
  );
}

/** An acoustic guitar lying on its back, headstock to the right. */
function GuitarArt() {
  // The body's outline, top half then its mirror (y → 64 − y) back round.
  const body =
    'M8 32 C8 18 18 10 30 10 C40 10 44 19 50 19 C55 19 58 15 66 15 ' +
    'C75 15 81 21 81 27 L81 37 C81 43 75 49 66 49 C58 49 55 45 50 45 ' +
    'C44 45 40 54 30 54 C18 54 8 46 8 32 Z';
  const frets = [88, 95, 101, 107, 112, 117, 122, 126, 130, 134];
  const pegs = [143, 148, 153];
  return (
    <svg
      viewBox="0 0 160 64"
      className="h-16 w-40"
      fill="none"
      stroke="currentColor"
      aria-hidden
    >
      <path d={body} strokeWidth={1.4} />
      <circle cx={61} cy={32} r={6.5} strokeWidth={1.2} />
      <rect
        x={21}
        y={25}
        width={4}
        height={14}
        rx={1}
        fill="currentColor"
        stroke="none"
      />
      <rect x={81} y={28.5} width={57} height={7} strokeWidth={1.1} />
      {frets.map((x) => (
        <line
          key={x}
          x1={x}
          x2={x}
          y1={28.5}
          y2={35.5}
          strokeWidth={0.7}
          opacity={0.7}
        />
      ))}
      <path d="M138 28.5 L157 25 L157 39 L138 35.5 Z" strokeWidth={1.2} />
      {pegs.map((x, i) => (
        <g key={x} fill="currentColor" stroke="none">
          <circle cx={x} cy={25.6 - i * 0.6 - 2.4} r={1.4} />
          <circle cx={x} cy={38.4 + i * 0.6 + 2.4} r={1.4} />
        </g>
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <line
          key={`s${i}`}
          x1={23}
          x2={140}
          y1={29.5 + i}
          y2={29.5 + i}
          strokeWidth={0.35}
          opacity={0.85}
        />
      ))}
    </svg>
  );
}

export interface ArcadeInstrumentPickerProps {
  value: ArcadeInstrument;
  onChange: (instrument: ArcadeInstrument) => void;
}

export function ArcadeInstrumentPicker({
  value,
  onChange,
}: ArcadeInstrumentPickerProps) {
  const buttons = useRef<Partial<Record<ArcadeInstrument, HTMLButtonElement>>>(
    {},
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step =
      event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? 1
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
          ? -1
          : 0;
    if (!step) return;
    event.preventDefault();
    const at = ARCADE_INSTRUMENTS.indexOf(value);
    const next =
      ARCADE_INSTRUMENTS[
        (at + step + ARCADE_INSTRUMENTS.length) % ARCADE_INSTRUMENTS.length
      ];
    onChange(next);
    buttons.current[next]?.focus();
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <MicroLabel>Instrument</MicroLabel>
      <div
        role="radiogroup"
        aria-label="Instrument"
        className="flex items-stretch gap-5"
        onKeyDown={handleKeyDown}
      >
        {ARCADE_INSTRUMENTS.map((instrument) => {
          const on = instrument === value;
          const glow = GLOW[instrument];
          return (
            <button
              key={instrument}
              ref={(node) => {
                if (node) buttons.current[instrument] = node;
              }}
              type="button"
              role="radio"
              aria-checked={on}
              tabIndex={on ? 0 : -1}
              data-instrument={instrument}
              onClick={() => onChange(instrument)}
              className="group relative isolate flex w-48 flex-col items-center gap-3 rounded-2xl px-4 pb-4 pt-5 outline-none"
              style={{ '--glow': glow } as CSSProperties}
            >
              {/* The backlight: a blurred pool of the instrument's colour
                  behind the card, so it spills out round the card's edge. */}
              <span
                aria-hidden
                data-backlight
                className={`pointer-events-none absolute -inset-8 -z-10 rounded-[2.5rem] blur-2xl transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 ${
                  on ? 'opacity-45' : 'opacity-0'
                }`}
                style={{
                  background:
                    'radial-gradient(closest-side, var(--glow), transparent)',
                }}
              />
              {/* The card's face, over the light; its edge catches the
                  light on hover. */}
              <span
                aria-hidden
                className={`absolute inset-0 rounded-2xl border bg-[#141417] transition-[border-color,box-shadow] duration-300 group-hover:shadow-[0_0_28px_-2px_var(--glow)] group-focus-visible:shadow-[0_0_28px_-2px_var(--glow)] ${
                  on
                    ? 'border-[color:var(--glow)]'
                    : 'border-white/10 group-hover:border-white/25'
                }`}
              />
              <span
                className={`relative transition-colors duration-200 ${
                  on
                    ? 'text-white'
                    : 'text-white/45 group-hover:text-white/90 group-focus-visible:text-white/90'
                }`}
              >
                {instrument === 'piano' ? <PianoArt /> : <GuitarArt />}
              </span>
              <span
                className={`relative text-sm font-semibold uppercase tracking-[0.2em] transition-colors duration-200 ${
                  on ? 'text-white' : 'text-white/55 group-hover:text-white'
                }`}
              >
                {LABEL[instrument]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
