import type { Feature } from 'geojson';
import { useMemo } from 'react';
import { cn } from '@/components/utilities';
import { LessonThumb } from '@/features/classroom/plan/LessonThumb';
import { publishDay } from '@/features/classroom/publish/publishDay';
import { SlideRenderer } from '@/features/classroom/slides/SlideRenderer';
import { interactionsForSlide } from '@/features/classroom/slides/deck';
import type { Day } from '@/features/classroom/types';

/**
 * A lesson as its real opening slide, drawn by the renderer the class sees
 * (as the Inspector shows it), not a cover standing in for it. A lesson with
 * no slides yet falls back to its thumbnail, centred in the same frame.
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
  const firstSlide = day.deck?.slides[0];
  // The student-safe projection the class would get: what the slides draw.
  const snapshot = useMemo(
    () => (firstSlide ? publishDay(day) : null),
    [day, firstSlide],
  );
  return (
    <div
      className={cn(
        'relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-white/[0.06] bg-[#101012]',
        className,
      )}
    >
      {firstSlide && snapshot ? (
        <SlideRenderer
          still
          slide={firstSlide}
          surface="present"
          language="en"
          interactions={interactionsForSlide(snapshot, firstSlide)}
        />
      ) : (
        <div className="absolute inset-y-0 left-1/2 aspect-square -translate-x-1/2">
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
