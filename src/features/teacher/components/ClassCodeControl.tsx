import { Copy, KeyRound, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/components/utilities';
import { Button } from '@/daw/ui/Button';
import { IconButton } from '@/daw/ui/IconButton';
import { formatCountdown, useClassCode } from '@/hooks/data';

const copyCode = async (code: string) => {
  try {
    await navigator.clipboard.writeText(code);
    toast.success(`Copied class code ${code}`);
  } catch {
    toast.error('Could not copy — clipboard blocked');
  }
};

/**
 * The class code on a teacher's class page: "Create Classroom Code" until
 * there is one; then the code itself, with its countdown, in the button's
 * place for the 10 minutes it lasts, and "Regenerate Code" underneath (a new
 * code; the old one stops working at once). Students type the code on the
 * student sign-up, or in Join a class from their account (see useClassCode).
 *
 * Only the owner and editor co-teachers can make codes (`canManage`); anyone
 * else on the page just sees a live one.
 */
export const ClassCodeControl = ({
  classroomId,
  canManage,
  className,
}: {
  classroomId: string;
  canManage: boolean;
  className?: string;
}) => {
  const { live, create, isCreating, error } = useClassCode(classroomId);
  const failed = error && (
    <p role="alert" className="text-[0.75rem] text-danger-lighter">
      Couldn’t make a code. Please try again.
    </p>
  );

  if (!live) {
    if (!canManage) return null;
    return (
      <div className={cn('flex flex-col items-stretch gap-1.5', className)}>
        <Button
          variant="primary"
          size="lg"
          disabled={isCreating}
          onClick={create}
        >
          <KeyRound aria-hidden />
          {isCreating ? 'Creating…' : 'Create Classroom Code'}
        </Button>
        {failed}
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col items-stretch gap-2', className)}>
      <div
        role="group"
        aria-label="Class code"
        className="flex flex-col gap-0.5 rounded-2xl border border-white/10 bg-white/[0.04] py-2 pl-4 pr-2"
      >
        <div className="flex items-center justify-between gap-4 pr-2 text-[0.75rem] text-daw-text-3">
          <span>Class code</span>
          <span className="tabular-nums">
            Expires in{' '}
            <time dateTime={live.expiresAt.toISOString()}>
              {formatCountdown(live.secondsLeft)}
            </time>
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          {/* Two groups of four, as students type it. */}
          <span className="font-mono text-[1.75rem] leading-tight tracking-[0.16em] text-daw-text">
            {live.code.slice(0, 4)}
            <span aria-hidden className="inline-block w-2" />
            {live.code.slice(4)}
          </span>
          <IconButton
            label={`Copy class code ${live.code}`}
            icon={<Copy />}
            onClick={() => void copyCode(live.code)}
          />
        </div>
      </div>
      {canManage && (
        <Button size="lg" disabled={isCreating} onClick={create}>
          <RefreshCw aria-hidden />
          {isCreating ? 'Regenerating…' : 'Regenerate Code'}
        </Button>
      )}
      {failed}
    </div>
  );
};
