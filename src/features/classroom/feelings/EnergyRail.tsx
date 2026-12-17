import { useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { cn } from '@/components/utilities';
import type { StudentLanguage } from '../types';
import { FeelingFace } from './FeelingFace';
import {
  ENERGY_GRADIENT,
  energyColor,
  energyEmotion,
  energyWord,
} from './feelings';

/**
 * The energy check-in (owner, 2026-11-10): one slider, low energy on the left
 * to high on the right, cool colours to greens to warm. Sleek (owner,
 * 2026-12-09, after a Dribbble slider): one thick rounded track in the key
 * colours, all of them shown the whole time (owner), and a white knob with
 * the colour it sits on at its centre. No words or marks on it: the
 * feeling's face and name
 * revealed over the grip as a student slides onto it.
 *
 *   - a student: drags it (or uses the arrow keys) to where they are;
 *   - the teacher, on Present: drags it to show the room their own feeling
 *     (the arrow keys stay with the lesson there, `keyboard={false}`);
 *   - the room's screen and the editor: the whole track, no knob;
 *   - the teacher: each student a dot on the rim (Rule 2: never projected).
 *
 * Sized in em, so it takes its size from where it sits (a slide's type, or
 * the teacher's panel).
 */

const say = (
  text: { en: string; es?: string | undefined },
  language: StudentLanguage,
) => (language === 'es' && text.es ? text.es : text.en);

const STEP = 5;

export const EnergyRail = ({
  value = null,
  onChange,
  disabled = false,
  points,
  language = 'en',
  keyboard = true,
  className,
}: {
  /** Where the grip is, 0–100; null before a student has moved it. */
  value?: number | null;
  /** A student's slider; without it the rail is a picture. */
  onChange?: (value: number) => void;
  disabled?: boolean;
  /** The teacher's view: each student where they put it. */
  points?: readonly { value: number; name: string }[];
  language?: StudentLanguage;
  /**
   * Whether the grip takes the arrow keys. Not on Present, where the arrows
   * move the lesson (owner, 2026-11-10).
   */
  keyboard?: boolean;
  className?: string;
}) => {
  const railRef = useRef<HTMLDivElement>(null);
  const live = Boolean(onChange) && !disabled;

  const setFrom = (clientX: number) => {
    const rect = railRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || !onChange) return;
    const share = (clientX - rect.left) / rect.width;
    onChange(Math.round(Math.min(1, Math.max(0, share)) * 100));
  };
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!live) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setFrom(e.clientX);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!live || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    setFrom(e.clientX);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!live || !onChange) return;
    const at = value ?? 50;
    const next =
      e.key === 'ArrowLeft' || e.key === 'ArrowDown'
        ? at - STEP
        : e.key === 'ArrowRight' || e.key === 'ArrowUp'
          ? at + STEP
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? 100
              : null;
    if (next === null) return;
    e.preventDefault();
    e.stopPropagation();
    onChange(Math.min(100, Math.max(0, next)));
  };

  const shown = value ?? 50;
  // Nothing is revealed until a student has moved the grip.
  const emotion = onChange && value !== null ? energyEmotion(value) : null;

  return (
    <div
      data-energy-rail=""
      className={cn('flex w-full select-none flex-col', className)}
    >
      {/* The feeling the grip is on, over it; its room kept from the start
          so nothing moves when it appears. Clamped clear of the ends. */}
      {onChange && (
        <div aria-hidden className="relative h-[2.7em]">
          {emotion && (
            <div
              key={emotion.id}
              data-energy-emotion={emotion.id}
              className="absolute bottom-[-0.55em] z-10 flex -translate-x-1/2 flex-col items-center gap-[0.25em] duration-150 animate-in fade-in zoom-in-90 motion-reduce:zoom-in-100"
              style={{ left: `clamp(2.6em, ${shown}%, calc(100% - 2.6em))` }}
            >
              <FeelingFace
                face={emotion.face}
                color={energyColor(shown)}
                className="size-[1.9em]"
              />
              <span className="whitespace-nowrap text-[0.8em] leading-none text-white">
                {say(emotion.word, language)}
              </span>
            </div>
          )}
        </div>
      )}

      {/* The rail: the track. */}
      <div
        ref={railRef}
        className={cn(
          'relative h-[2.2em] touch-none',
          live && 'cursor-pointer',
        )}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-[0.3em] h-[0.48em] rounded-full"
          style={{ background: ENERGY_GRADIENT }}
        />

        {/* The teacher's view: every student on the rim. */}
        {points?.map((p, i) => (
          <span
            key={`${p.name}-${i}`}
            title={`${p.name}: ${say(energyWord(p.value), language)}`}
            className="absolute bottom-[0.54em] size-[0.6em] -translate-x-1/2 translate-y-1/2 rounded-full ring-2 ring-[#141418]"
            style={{ left: `${p.value}%`, background: energyColor(p.value) }}
          />
        ))}

        {/* A student's grip. */}
        {onChange && (
          <button
            type="button"
            role="slider"
            aria-label="How much energy you have"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={shown}
            aria-valuetext={say(energyWord(shown), language)}
            disabled={disabled}
            onKeyDown={keyboard ? onKeyDown : undefined}
            className={cn(
              'absolute bottom-[0.54em] flex size-[1.3em] -translate-x-1/2 translate-y-1/2 items-center justify-center rounded-full bg-white shadow-[0_0_0_0.25em_rgba(255,255,255,0.12),0_2px_8px_rgba(0,0,0,0.45)] transition-[opacity,scale] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#141418]',
              value === null && 'opacity-70',
              live && 'hover:scale-110',
            )}
            style={{ left: `${shown}%` }}
          >
            <span
              aria-hidden
              className="size-[0.6em] rounded-full transition-colors duration-150"
              style={{ background: energyColor(shown) }}
            />
          </button>
        )}
      </div>
    </div>
  );
};
