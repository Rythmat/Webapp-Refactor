import type { Feature } from 'geojson';
import { useMemo } from 'react';
import { cn } from '@/components/utilities';
import { LessonThumb } from '@/features/classroom/plan/LessonThumb';
import { publishDay } from '@/features/classroom/publish/publishDay';
import { SlideRenderer } from '@/features/classroom/slides/SlideRenderer';
import {
  isStarterInteraction,
  isUngeneratedCortexDeck,
} from '@/features/classroom/slides/cortex';
import {
  interactionsForSlide,
  slideInteractionIds,
} from '@/features/classroom/slides/deck';
import type { Day } from '@/features/classroom/types';

/**
 * The first slide that is the lesson's own. Every lesson opens on the same
 * feelings check-in, so its very first slide says nothing about which lesson
 * this is; and a lesson whose deck is still the blank starter has no slide
 * of its own at all.
 */
const ownSlide = (day: Day) => {
  const deck = day.deck;
  if (!deck || isUngeneratedCortexDeck(deck)) return undefined;
  return deck.slides.find((slide) => {
    const ids = slideInteractionIds(slide);
    return ids.length === 0 || !ids.every((id) => isStarterInteraction({ id }));
  });
};

/**
 * A lesson as a picture of itself (owner, 2026-12-09): its first slide that
 * is its own, drawn by the renderer the class sees, not a cover standing in
 * for it. A lesson with no slide of its own yet shows its thumbnail, cropped
 * to the same frame. A picture only: its words and headings stay out of the
 * page's outline, and it keeps its own type weights (.office-slide).
 */
export const LessonStill = ({
  day,
  countryFeatures,
  songsReady,
  className,
}: {
  day: Day;
  countryFeatures: Feature[] | null;
  songsReady: boolean;
  className?: string;
}) => {
  const slide = useMemo(() => ownSlide(day), [day]);
  // The student-safe projection the class would get: what the slides draw.
  const snapshot = useMemo(
    () => (slide ? publishDay(day) : null),
    [day, slide],
  );
  return (
    <div
      aria-hidden
      className={cn(
        'office-slide relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-white/[0.06] bg-daw-bg',
        className,
      )}
    >
      {slide && snapshot ? (
        <SlideRenderer
          still
          slide={slide}
          surface="present"
          language="en"
          interactions={interactionsForSlide(snapshot, slide)}
        />
      ) : (
        // The square thumbnail, as wide as the frame and centred in it.
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2">
          <LessonThumb
            day={day}
            countryFeatures={countryFeatures}
            songsReady={songsReady}
          />
        </div>
      )}
    </div>
  );
};
