import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { cn } from '@/components/utilities';
import { Button } from '@/daw/ui/Button';
import { FOCUS_RING, TYPE_CLASS } from '@/daw/ui/styles';
import { Tooltip } from '@/daw/ui/Tooltip';
import { createTapTempo } from './tapTempo';
import { pastSlop, startTempoDrag, type TempoDrag } from './tempoDrag';

// ── The tempo control ───────────────────────────────────────────────────────
//
// The Studio's tempo as one control any page can show, so every tempo looks
// and works alike (owner, 2026-12-29): the Studio's top bar (TempoField,
// over the store, its undo and the transport) and the start screens of
// Board Choice and Tone Trial (their own state, 60–120). It holds no tempo
// of its own: the page passes the value and hears each change.
//
// Drag it (right or up raises it; the length of the screen is 120 BPM;
// tempoDrag), or click and type a BPM (Enter or leaving the field sets it),
// ↑ ↓ step it, and Tap sets it from four taps or more. Every value it sends
// is a whole BPM within min–max. A click focuses the field with its number
// selected, to type over; while it has focus it is a plain text box, and a
// press in it places the caret.

export interface TempoControlProps {
  /** The tempo to show: during a drag, the value the drag sent last. */
  value: number;
  min: number;
  max: number;
  /** A typed or tapped tempo. */
  onSet(bpm: number): void;
  /** A drag starts: the press has moved past the slop. */
  onDragStart?(): void;
  /** Each tempo a drag reaches; `onSet` when not given. */
  onDrag?(bpm: number): void;
  /** The drag lets go, or loses its pointer. */
  onDragEnd?(): void;
  /** A narrow window's: the number only, no 'BPM' and no Tap. */
  compact?: boolean;
  /**
   * What a lesson's spotlight points at ('transport-bpm' in the Studio):
   * given as the attribute itself, which the anchor test reads from source.
   */
  'data-tutorial-id'?: string;
  /** The field's id. */
  inputId?: string;
  /** For the control's row, such as the pill it sits in. */
  className?: string;
}

/** A press on the tempo, until it lets go: a click, or a drag once it moves. */
interface TempoPress {
  pointerId: number;
  x: number;
  y: number;
  /** Set once the press moves past the slop (tempoDrag). */
  drag: TempoDrag | null;
}

export function TempoControl({
  value,
  min,
  max,
  onSet,
  onDragStart,
  onDrag,
  onDragEnd,
  compact = false,
  'data-tutorial-id': tutorialId,
  inputId,
  className,
}: TempoControlProps) {
  const clamp = (bpm: number) => Math.min(max, Math.max(min, Math.round(bpm)));

  // Local text, so the student can clear the field and type a new tempo.
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  const commit = () => {
    const typed = parseInt(text, 10);
    const next = Number.isNaN(typed) ? value : clamp(typed);
    if (next !== value) onSet(next);
    setText(String(next));
  };
  const tapper = useMemo(() => createTapTempo(), []);
  const [tapping, setTapping] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const press = useRef<TempoPress | null>(null);
  const [dragging, setDragging] = useState(false);
  /**
   * From a press handled here to its click: the mouse-down that follows it
   * must not focus the field or start a text selection.
   */
  const pressed = useRef(false);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    pressed.current = false;
    if (e.button !== 0 || press.current) return;
    // Typing: a press places the caret or selects, as in any text box.
    if (document.activeElement === inputRef.current) return;
    // Not prevented here, so the tooltip still hears the press; the
    // mouse-down is (onMouseDown).
    e.currentTarget.setPointerCapture?.(e.pointerId);
    pressed.current = true;
    press.current = {
      pointerId: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      drag: null,
    };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (!p || e.pointerId !== p.pointerId) return;
    if (!p.drag) {
      if (!pastSlop(e.clientX - p.x, e.clientY - p.y)) return;
      p.drag = startTempoDrag({ bpm: value, x: p.x, y: p.y }, { min, max });
      setDragging(true);
      onDragStart?.();
    }
    (onDrag ?? onSet)(
      p.drag.move(e.clientX, e.clientY, {
        width: window.innerWidth,
        height: window.innerHeight,
      }),
    );
  };

  const endPress = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (!p || e.pointerId !== p.pointerId) return null;
    press.current = null;
    if (p.drag) {
      setDragging(false);
      onDragEnd?.();
    }
    return p;
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = endPress(e);
    if (!p || p.drag) return;
    // A click: type a new tempo over the old one.
    inputRef.current?.focus();
    inputRef.current?.select();
  };

  return (
    <div
      data-tutorial-id={tutorialId}
      role="group"
      aria-label="Tempo"
      className={cn('flex items-center gap-1', className)}
    >
      <Tooltip
        content="Tempo in beats per minute: drag to change it, or click to type"
        side="bottom"
        suppress={dragging}
      >
        {/* Not a <label>: its click would focus the field after a drag. A
            click focuses it on release instead (onPointerUp). */}
        <div
          data-testid="tempo-drag"
          data-dragging={dragging || undefined}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          // A cancelled or stolen pointer keeps the tempo the drag reached.
          onPointerCancel={endPress}
          onLostPointerCapture={endPress}
          onMouseDown={(e) => {
            if (pressed.current) e.preventDefault();
          }}
          onClick={() => {
            pressed.current = false;
          }}
          className={cn(
            'flex h-7 cursor-ew-resize touch-none items-center gap-1 rounded-[var(--daw-radius-sm)] px-1 hover:bg-daw-hover focus-within:cursor-auto',
            dragging && 'bg-daw-hover',
          )}
        >
          <input
            ref={inputRef}
            id={inputId}
            data-testid="tempo-input"
            type="number"
            min={min}
            max={max}
            inputMode="numeric"
            aria-label="Tempo in beats per minute"
            value={dragging ? String(value) : text}
            onChange={(e) => setText(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                commit();
                e.currentTarget.blur();
              }
            }}
            className={cn(
              TYPE_CLASS.body,
              'h-6 w-10 cursor-ew-resize rounded-[var(--daw-radius-sm)] bg-transparent text-right font-bold tabular-nums text-daw-text outline-none [appearance:textfield] focus:cursor-text focus:bg-daw-surface-2 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
              FOCUS_RING,
            )}
          />
          {compact ? null : (
            <span className={cn(TYPE_CLASS.label, 'text-daw-text-3')}>BPM</span>
          )}
        </div>
      </Tooltip>
      {compact ? null : (
        <Button
          size="sm"
          variant="ghost"
          aria-label="Tap tempo: tap in time, four taps or more"
          data-active={tapping || undefined}
          className={
            tapping ? 'bg-daw-selected text-daw-text' : 'text-daw-text-2'
          }
          onClick={() => {
            const next = tapper.tap(performance.now());
            setTapping(true);
            if (next !== null) onSet(clamp(next));
          }}
          onBlur={() => {
            tapper.reset();
            setTapping(false);
          }}
        >
          Tap
        </Button>
      )}
    </div>
  );
}
