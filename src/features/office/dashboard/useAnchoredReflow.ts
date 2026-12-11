import { useLayoutEffect, type RefObject } from 'react';

/**
 * Keeps what the teacher just clicked where it was on screen when the page
 * re-flows around it (owner, 2026-12-09). Opening the Inspector takes
 * 24.5rem from the stage, which can switch the dashboard's layout: the lists
 * move under the hero, the week changes form. Without this the lesson or the
 * piece of work that was clicked jumps away from the pointer.
 *
 * The last link or button clicked inside `root` is the anchor (a press of
 * Enter on a link is a click too). When `root` changes width, the stage is
 * scrolled by however far the anchor moved, in the same frame (a
 * ResizeObserver runs before paint), so the anchor holds still and the rest
 * of the page moves around it.
 *
 * Three things undid a simpler version, and are handled here:
 * - the browser's own scroll anchoring fires a scroll event before the
 *   observer, which used to re-read the anchor's place from the new layout:
 *   the anchor's place is not re-read while the page is settling;
 * - the week changes form a render after the width changes, with no width
 *   change of its own: for a short while after a width change, any change of
 *   size is pinned too;
 * - a change of form draws the week's lessons afresh, so the clicked chip is
 *   gone: its twin is found by its link, within the same section (the hero
 *   links to today's lesson with the same address).
 */
export const useAnchoredReflow = (root: RefObject<HTMLElement | null>) => {
  useLayoutEffect(() => {
    const el = root.current;
    // The stage scrolls, not the window.
    const stage = el?.closest<HTMLElement>('#office-stage');
    if (!el || !stage || typeof ResizeObserver === 'undefined') return;

    let anchor: {
      node: Element;
      top: number;
      href: string | null;
      within: Element;
    } | null = null;
    let width = el.clientWidth;
    let settleUntil = 0;

    const find = () => {
      if (!anchor) return null;
      if (anchor.node.isConnected) return anchor.node;
      const again =
        anchor.href && anchor.within.isConnected
          ? anchor.within.querySelector(`a[href="${CSS.escape(anchor.href)}"]`)
          : null;
      if (again) anchor.node = again;
      return again;
    };

    const onClick = (e: MouseEvent) => {
      const node = (e.target as Element | null)?.closest('a, button');
      anchor = node
        ? {
            node,
            top: node.getBoundingClientRect().top,
            href: node.getAttribute('href'),
            within: node.closest('section') ?? el,
          }
        : null;
    };
    // The teacher scrolled on: the anchor is wherever they left it. Not
    // while the page is re-flowing: that scroll is the layout's, not theirs.
    const onScroll = () => {
      if (el.clientWidth !== width || performance.now() < settleUntil) return;
      const node = find();
      if (node && anchor) anchor.top = node.getBoundingClientRect().top;
    };
    const observer = new ResizeObserver(() => {
      if (el.clientWidth !== width) {
        width = el.clientWidth;
        settleUntil = performance.now() + 300;
      } else if (performance.now() >= settleUntil) {
        // A change of height alone (a list unfolding): the teacher's doing.
        return;
      }
      const node = find();
      if (!node || !anchor) return;
      const moved = node.getBoundingClientRect().top - anchor.top;
      if (Math.abs(moved) > 1) stage.scrollTop += moved;
    });

    el.addEventListener('click', onClick, true);
    stage.addEventListener('scroll', onScroll, {
      passive: true,
      capture: true,
    });
    observer.observe(el);
    return () => {
      el.removeEventListener('click', onClick, true);
      stage.removeEventListener('scroll', onScroll, { capture: true });
      observer.disconnect();
    };
  }, [root]);
};
