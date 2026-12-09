import { useLayoutEffect, type RefObject } from 'react';

/**
 * Keeps what the teacher just clicked where it was on screen when the page
 * re-flows around it (owner, 2026-12-09). Opening the Inspector takes 24rem
 * from the stage, which can switch the dashboard's layout: the lists move
 * under the hero, the week moves down. Without this the lesson or the piece
 * of work that was clicked jumps away from the pointer.
 *
 * The last thing clicked inside `root` is the anchor. When `root` changes
 * width, the stage is scrolled by however far the anchor moved, in the same
 * frame (a ResizeObserver runs before paint), so the anchor holds still and
 * the rest of the page moves around it.
 */
export const useAnchoredReflow = (root: RefObject<HTMLElement | null>) => {
  useLayoutEffect(() => {
    const el = root.current;
    // The stage scrolls, not the window.
    const stage = el?.closest<HTMLElement>('#office-stage');
    if (!el || !stage || typeof ResizeObserver === 'undefined') return;

    let anchor: { node: Element; top: number } | null = null;
    let width = el.clientWidth;

    const onClick = (e: MouseEvent) => {
      const node = (e.target as Element | null)?.closest('a, button');
      anchor = node ? { node, top: node.getBoundingClientRect().top } : null;
    };
    // The teacher scrolled on: the anchor is wherever they left it.
    const onScroll = () => {
      if (anchor?.node.isConnected) {
        anchor.top = anchor.node.getBoundingClientRect().top;
      }
    };
    const observer = new ResizeObserver(() => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      if (!anchor?.node.isConnected) return;
      const moved = anchor.node.getBoundingClientRect().top - anchor.top;
      if (Math.abs(moved) > 1) stage.scrollTop += moved;
    });

    el.addEventListener('click', onClick, true);
    stage.addEventListener('scroll', onScroll, { passive: true });
    observer.observe(el);
    return () => {
      el.removeEventListener('click', onClick, true);
      stage.removeEventListener('scroll', onScroll);
      observer.disconnect();
    };
  }, [root]);
};
