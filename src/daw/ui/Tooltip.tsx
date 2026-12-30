import {
  createContext,
  useContext,
  type ReactElement,
  type ReactNode,
} from 'react';
import {
  Tooltip as KitTooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/components/utilities';
import { Kbd } from './Kbd';
import { OVERLAY_MOTION, TYPE_CLASS } from './styles';

/** A tip opens after this much hover; once one has shown, the next at once. */
const DELAY_MS = 400;
const SKIP_DELAY_MS = 300;
/** The gap between a control and its tip. */
export const TIP_GAP_PX = 6;

const InGroup = createContext(false);

/**
 * One tooltip timing for everything inside it: the editor, the gallery.
 * Once a tip has shown, the next one opens at once as the pointer moves
 * along a toolbar, instead of after another 400 ms at every button.
 */
export function TooltipGroup({ children }: { children: ReactNode }) {
  return (
    <TooltipProvider delayDuration={DELAY_MS} skipDelayDuration={SKIP_DELAY_MS}>
      <InGroup.Provider value>{children}</InGroup.Provider>
    </TooltipProvider>
  );
}

export interface TooltipProps {
  /** The tip. For an icon button this is its label. */
  content: ReactNode;
  /** A shortcut shown after the tip. */
  shortcut?: string;
  side?: 'top' | 'right' | 'bottom' | 'left';
  /** How far from the control the tip opens, in px (6 by default). */
  sideOffset?: number;
  /** Render the child alone, without a tip. */
  disabled?: boolean;
  /**
   * Keep the tip closed while true, as during a drag on the control.
   * Unlike `disabled`, the child stays mounted, so a pointer it has
   * captured stays with it.
   */
  suppress?: boolean;
  /** One element that takes a ref and pointer and focus handlers. */
  children: ReactElement;
}

/**
 * A hover and focus tip on the shared Radix kit: it opens after 400 ms of
 * hover, at once on keyboard focus, and closes on Escape or a click. Inside
 * a TooltipGroup it shares the group's timing; outside one (a portal, a page
 * without a group) it brings its own.
 *
 * Radix reads an open tip to screen readers as the control's description.
 * When the tip only repeats the control's name (an icon button's label),
 * that would read the name twice ('Undo, button, Undo'), so the tip then
 * describes only its shortcut, or nothing.
 *
 * The trigger also carries the tip as `data-hint` (with ' · ' and the
 * shortcut), which the bottom rail's hint line reads (shell/help/hintSource.ts),
 * so a tip is written once. A `data-hint` on the child itself wins.
 */
export function Tooltip({
  content,
  shortcut,
  side = 'top',
  sideOffset = TIP_GAP_PX,
  disabled = false,
  suppress = false,
  children,
}: TooltipProps) {
  const inGroup = useContext(InGroup);
  if (disabled) return children;

  const name = (children.props as { 'aria-label'?: unknown })['aria-label'];
  const repeatsName = typeof content === 'string' && content === name;
  const hint =
    typeof content === 'string' && content.trim()
      ? shortcut
        ? `${content} · ${shortcut}`
        : content
      : undefined;
  const tip = (
    <KitTooltip {...(suppress ? { open: false } : {})}>
      <TooltipTrigger
        asChild
        data-hint={hint}
        {...(repeatsName && !shortcut ? { 'aria-describedby': undefined } : {})}
      >
        {children}
      </TooltipTrigger>
      <TooltipContent
        side={side}
        sideOffset={sideOffset}
        collisionPadding={8}
        aria-label={
          repeatsName && shortcut ? `Shortcut ${shortcut}` : undefined
        }
        className={cn(
          'z-[var(--daw-z-tooltip)] flex min-h-9 items-center gap-3 rounded-[var(--daw-radius-md)] border-0 bg-daw-float px-3 py-2 text-daw-text [box-shadow:var(--daw-shadow-menu)]',
          OVERLAY_MOTION.fast,
          TYPE_CLASS.item,
        )}
      >
        {content}
        {shortcut && (
          <Kbd className="h-[18px] rounded-[var(--daw-radius-sm)] border-daw-edge px-1.5 uppercase">
            {shortcut}
          </Kbd>
        )}
      </TooltipContent>
    </KitTooltip>
  );
  return inGroup ? (
    tip
  ) : (
    <TooltipProvider delayDuration={DELAY_MS} skipDelayDuration={SKIP_DELAY_MS}>
      {tip}
    </TooltipProvider>
  );
}
