/**
 * SlideThumbnail — a true, pixel-faithful shrink of a slide for the filmstrip,
 * rendered through the shared `SlideRenderer` inside the `DeckPreview`
 * 1280×720 transform-scale box. Carries the phase accent, selection ring, a
 * dangling-interaction badge, and Duplicate / Delete controls that show on
 * hover and whenever keyboard focus is inside the thumbnail.
 */
import { AlertTriangle, Copy, Trash2 } from 'lucide-react';
import { FOCUS_RING } from '@/daw/ui/styles';
import { SlideRenderer } from '../../slides/SlideRenderer';
import type { Slide } from '../../slides/types';
import type { Interaction } from '../../types';

interface SlideThumbnailProps {
  slide: Slide;
  index: number;
  selected: boolean;
  /** The slide's resolved student responses, shown read-only on the thumbnail. */
  interactions?: Interaction[];
  dangling: boolean;
  canDelete: boolean;
  onSelect: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

export const SlideThumbnail = ({
  slide,
  index,
  selected,
  interactions,
  dangling,
  canDelete,
  onSelect,
  onDuplicate,
  onDelete,
}: SlideThumbnailProps) => {
  return (
    <div className="group relative flex w-40 shrink-0 flex-col gap-1">
      <button
        type="button"
        onClick={onSelect}
        aria-label={`Slide ${index + 1}`}
        aria-pressed={selected}
        className={`relative overflow-hidden rounded-lg border bg-daw-surface-1 transition-colors ${
          selected
            ? 'border-white ring-2 ring-white/60'
            : 'border-white/10 hover:border-white/30'
        }`}
      >
        <div
          className="presentation-root relative aspect-[16/9] w-full overflow-hidden"
          data-age="high"
        >
          {/*
            The filmstrip renders through the SAME path the class does, so a
            thumbnail cannot show something the projector will not. It used to
            go through `slideToPresentContent` → block mode, which ignores
            `presetId` entirely — so every preset-authored slide was previewed
            in the wrong zones.
          */}
          <SlideRenderer
            still
            slide={slide}
            surface="present"
            language="en"
            interactions={interactions ?? []}
          />
        </div>
        <span className="absolute bottom-1 left-1 rounded bg-black/80 px-1.5 text-[0.6875rem] font-bold tabular-nums text-white/80">
          {index + 1}
        </span>
        {dangling && (
          <span
            className="absolute right-1 top-1 rounded-full bg-amber-500/90 p-0.5 text-black"
            title="References a missing interaction"
          >
            <AlertTriangle className="h-3 w-3" />
          </span>
        )}
      </button>

      <div className="flex items-center justify-end gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
        <button
          type="button"
          onClick={onDuplicate}
          aria-label="Duplicate slide"
          className={`rounded-full p-1 text-white/50 hover:bg-white/5 hover:text-white ${FOCUS_RING}`}
        >
          <Copy className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={onDelete}
          disabled={!canDelete}
          aria-label="Delete slide"
          className={`rounded-full p-1 text-white/50 hover:bg-white/5 hover:text-white disabled:opacity-30 ${FOCUS_RING}`}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
