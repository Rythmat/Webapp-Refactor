import { toast } from 'sonner';

// ── A toast from the Office (owner, 2026-12-09) ────────────────────────────
// The app's toaster draws in the system font, a medium weight and a white
// action button. Raised from the Office that breaks three of its rules at
// once: the face, the weight, and a second white pill beside the hero's.
// These are the same toasts in the Office's terms: Glacial, regular, and a
// quiet pill for the action.

const FACE = "'Glacial Indifference', system-ui, sans-serif";

const LOOK = {
  style: { fontFamily: FACE },
  classNames: {
    title: '!font-normal !text-[0.8125rem] !leading-[1.125rem]',
    description: '!font-normal',
    actionButton:
      '!h-7 !rounded-full !bg-daw-pill-on !px-3 !text-[0.75rem] !font-normal !text-daw-text',
  },
} as const;

/**
 * Says what just happened, with a way to take it back (`undo`) or to go and
 * see it (`action`) when there is one.
 */
export const officeToast = (
  message: string,
  options?: {
    tone?: 'success' | 'error';
    undo?: () => void;
    action?: { label: string; onClick: () => void };
  },
) => {
  const raise =
    options?.tone === 'success'
      ? toast.success
      : options?.tone === 'error'
        ? toast.error
        : toast;
  return raise(message, {
    ...LOOK,
    action: options?.undo
      ? { label: 'Undo', onClick: options.undo }
      : options?.action,
  });
};
