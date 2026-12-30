import { useId, useRef, useState } from 'react';
import { cn } from '@/components/utilities';
import { CircleOfFifths } from '@/daw/components/Prism/CircleOfFifths';
import { useContinuousControl } from '@/daw/hooks/useContinuousControl';
import { previewTempo } from '@/daw/hooks/useTransport';
import { useStore } from '@/daw/store';
import { Check, X } from 'lucide-react';
import { Button } from '@/daw/ui/Button';
import { IconButton } from '@/daw/ui/IconButton';
import { PopoverClose } from '@/daw/ui/Popover';
import { FOCUS_RING, TRANSITION, TYPE_CLASS } from '@/daw/ui/styles';
import { TempoControl } from './TempoControl';

// ── The song's key, metre and tempo controls (2.5, B4a) ────────────────────
//
// The Song popover's parts, split up when the song moved to the bottom rail
// (owner, 2026-10-16, after Soundtrap's): the circle of fifths with its mode
// list for the Key popover (the chord lane's key chip opens it too), the
// time signature menu (seven common ones and two boxes for a custom one,
// laid out as the floating frame's time signature menu), and the
// tempo as an inline field, dragged or typed, with Tap (TempoControl, which
// Board Choice shows too). 'transport-bpm' stays on the tempo, as lessons
// name it. The circle is the Prism panel's own, still in its old look until
// the harmony polish (data-ds="legacy").

/**
 * The time signatures the menu lists (owner, 2026-10-21): any other is a
 * custom one, typed into the two boxes under them.
 */
export const METRES: ReadonlyArray<readonly [number, number]> = [
  [2, 4],
  [3, 4],
  [4, 4],
  [5, 4],
  [6, 4],
  [7, 4],
  [12, 8],
];

/** The beat notes a custom time signature may have (the store's own). */
const BEAT_NOTES = [2, 4, 8, 16];

export const MIN_BPM = 40;
export const MAX_BPM = 300;

function SectionLabel({ children }: { children: string }) {
  return (
    <div className={cn(TYPE_CLASS.micro, 'mb-1.5 text-daw-text-3')}>
      {children}
    </div>
  );
}

/** The Key popover's body: the circle and its modes, and Done. */
export function KeyCircle({ onDone }: { onDone(): void }) {
  return (
    <div className="flex flex-col gap-3">
      <SectionLabel>Key</SectionLabel>
      <div data-ds="legacy" className="self-center">
        <CircleOfFifths size={200} />
      </div>
      <Button variant="primary" className="self-end" onClick={onDone}>
        Done
      </Button>
    </div>
  );
}

/**
 * The time signature menu, laid out as the floating frame's (owner,
 * 2026-10-21): a small 'Time signature' heading with a close button, one
 * 40 px row per common time signature, and two empty boxes at the bottom
 * for a custom one.
 *
 * The rows are a listbox: one tab stop, ↑ ↓ Home End move between rows,
 * Enter or a click picks. The current row carries a check, not only a
 * lighter fill. The custom boxes set it on Enter, on ✓, or as focus leaves
 * them with both valid (1 to 32 beats; a beat note of 2, 4, 8 or 16), and
 * say what is wrong under them.
 */
export function MetreChoices({ onPicked }: { onPicked?(): void }) {
  const numerator = useStore((s) => s.timeSignatureNumerator);
  const denominator = useStore((s) => s.timeSignatureDenominator);
  const setTimeSignature = useStore((s) => s.setTimeSignature);
  const [beats, setBeats] = useState('');
  const [note, setNote] = useState('');
  const current = METRES.findIndex(
    ([n, d]) => n === numerator && d === denominator,
  );
  const [focusIndex, setFocusIndex] = useState(Math.max(0, current));
  const rows = useRef<Array<HTMLButtonElement | null>>([]);
  const errorId = useId();
  const pick = (n: number, d: number) => {
    setTimeSignature(n, d);
    onPicked?.();
  };
  const beatsN = Number(beats);
  const noteN = Number(note);
  const beatsOk = Number.isInteger(beatsN) && beatsN >= 1 && beatsN <= 32;
  const noteOk = BEAT_NOTES.includes(noteN);
  const beatsBad = beats !== '' && !beatsOk;
  const noteBad = note !== '' && !noteOk;
  const setCustom = () => {
    if (beatsOk && noteOk) pick(beatsN, noteN);
  };
  const move = (to: number) => {
    const next = (to + METRES.length) % METRES.length;
    setFocusIndex(next);
    rows.current[next]?.focus();
  };
  const box = (bad: boolean) =>
    cn(
      'h-8 w-10 rounded-[var(--daw-radius-md)] border bg-transparent px-1 text-center text-daw-text placeholder:text-daw-text-3',
      bad ? 'border-daw-danger-text' : 'border-daw-outline',
      TYPE_CLASS.item,
      TRANSITION,
      FOCUS_RING,
    );
  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between pb-1 pl-4 pr-2 pt-2">
        <span className={cn(TYPE_CLASS.label, 'text-daw-text-2')}>
          Time signature
        </span>
        <PopoverClose asChild>
          <IconButton
            label="Close"
            icon={<X />}
            variant="bare"
            size="sm"
            noTooltip
          />
        </PopoverClose>
      </div>
      <div
        role="listbox"
        aria-label="Time signature"
        className="flex flex-col"
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') move(focusIndex + 1);
          else if (e.key === 'ArrowUp') move(focusIndex - 1);
          else if (e.key === 'Home') move(0);
          else if (e.key === 'End') move(METRES.length - 1);
          else return;
          e.preventDefault();
        }}
      >
        {METRES.map(([n, d], i) => {
          const active = i === current;
          return (
            <button
              key={`${n}/${d}`}
              ref={(el) => {
                rows.current[i] = el;
              }}
              type="button"
              role="option"
              aria-selected={active}
              tabIndex={i === focusIndex ? 0 : -1}
              onFocus={() => setFocusIndex(i)}
              onClick={() => pick(n, d)}
              className={cn(
                'flex h-10 items-center justify-between px-4 text-left text-daw-text hover:bg-daw-menu-hover',
                active && 'bg-daw-chip font-bold',
                TYPE_CLASS.item,
                TRANSITION,
                FOCUS_RING,
                // Inside the card's edge, so the ring is never clipped.
                'focus-visible:-outline-offset-2',
              )}
            >
              {n}/{d}
              {active ? <Check aria-hidden className="size-4" /> : null}
            </button>
          );
        })}
      </div>
      <div
        role="group"
        aria-label="Custom time signature"
        className="flex flex-col gap-1 border-t border-daw-edge px-4 py-2.5"
        onBlur={(e) => {
          // Focus left both boxes: set it if both hold a valid value.
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setCustom();
          }
        }}
      >
        <div className="flex items-center gap-1.5">
          <input
            inputMode="numeric"
            aria-label="Custom: beats in a bar"
            aria-invalid={beatsBad || undefined}
            aria-describedby={beatsBad || noteBad ? errorId : undefined}
            value={beats}
            onChange={(e) => setBeats(e.target.value.replace(/[^0-9]/g, ''))}
            onKeyDown={(e) => {
              if (e.key === 'Enter') setCustom();
            }}
            maxLength={2}
            data-testid="metre-custom-beats"
            className={box(beatsBad)}
          />
          <span aria-hidden className={cn(TYPE_CLASS.item, 'text-daw-text-3')}>
            /
          </span>
          <input
            inputMode="numeric"
            aria-label="Custom: beat note"
            aria-invalid={noteBad || undefined}
            aria-describedby={beatsBad || noteBad ? errorId : undefined}
            value={note}
            onChange={(e) => setNote(e.target.value.replace(/[^0-9]/g, ''))}
            onKeyDown={(e) => {
              if (e.key === 'Enter') setCustom();
            }}
            maxLength={2}
            data-testid="metre-custom-note"
            className={box(noteBad)}
          />
          <IconButton
            label="Set this time signature"
            icon={<Check />}
            variant="bare"
            size="md"
            disabled={!beatsOk || !noteOk}
            onClick={setCustom}
            data-testid="metre-custom-set"
          />
        </div>
        {beatsBad || noteBad ? (
          <span
            id={errorId}
            role="alert"
            className={cn(TYPE_CLASS.label, 'text-daw-danger-text')}
          >
            {beatsBad ? '1 to 32 beats' : 'Beat note: 2, 4, 8 or 16'}
          </span>
        ) : null}
      </div>
    </div>
  );
}

/**
 * The Studio's tempo, inline in the top bar: the shared TempoControl over
 * the store. A drag is heard as it moves (the transport) and written to the
 * store once, on release, as one undo step (useContinuousControl), as the
 * practice screen's tempo slider is; a typed or tapped tempo is written at
 * once.
 */
export function TempoField({
  compact = false,
}: {
  /** A narrow window's: the number only, no 'BPM' and no Tap. */
  compact?: boolean;
} = {}) {
  const bpm = useStore((s) => s.bpm);
  const setBpm = useStore((s) => s.setBpm);
  const tempo = useContinuousControl({
    value: bpm,
    preview: previewTempo,
    commit: (value) => useStore.getState().setBpm(value),
    label: 'Change tempo',
  });
  return (
    <TempoControl
      value={tempo.value}
      min={MIN_BPM}
      max={MAX_BPM}
      onSet={setBpm}
      onDragStart={tempo.begin}
      onDrag={tempo.change}
      onDragEnd={tempo.end}
      compact={compact}
      data-tutorial-id="transport-bpm"
      inputId="bpm-input"
    />
  );
}
