import { Copy } from 'lucide-react';
import QRCodeImport from 'react-qr-code';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { AuthRoutes } from '@/constants/routes';
import { useClassCode } from '@/hooks/data';
import { ClassCodeControl } from './ClassCodeControl';

// Vite's CJS interop hands back the module namespace instead of the default
// export for react-qr-code 2.x — unwrap defensively so both shapes render.
const QRCode = ((QRCodeImport as unknown as { default?: unknown }).default ??
  QRCodeImport) as React.ComponentType<{ size?: number; value: string }>;

interface InviteStudentDialogProps {
  classroomId: string;
  /** Owner or editor co-teacher: may make the class code. */
  canManage: boolean;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * Invite students: the class code (made here or on the class page; it lasts
 * 10 minutes), and while it's live a join link and QR code that open the
 * student sign-up with the code filled in.
 */
export const InviteStudentDialog = ({
  classroomId,
  canManage,
  isOpen,
  onOpenChange,
}: InviteStudentDialogProps) => {
  const { live } = useClassCode(classroomId);

  const url = new URL(window.location.href);
  url.pathname = AuthRoutes.signUpAsStudent();
  url.search = '';
  url.hash = '';
  if (live) url.searchParams.set('code', live.code);
  const link = url.toString();

  const handleCopyLink = () => {
    navigator.clipboard.writeText(link);
    toast.success('Join link copied to clipboard');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-white/[0.06] bg-[#141416] text-white sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-white">Invite Students</DialogTitle>
          <DialogDescription className="text-white/60">
            Students join with a class code. Each code works for 10 minutes.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-6 py-4">
          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-medium text-white/85">Class Code</h3>
            <ClassCodeControl classroomId={classroomId} canManage={canManage} />
            {!live && !canManage && (
              <p className="text-xs text-white/50">
                No class code right now. The class’s teacher can make one.
              </p>
            )}
          </div>

          {live ? (
            <>
              <div className="flex flex-col gap-2">
                <h3 className="text-sm font-medium text-white/85">Join Link</h3>
                <div className="flex items-center gap-2">
                  <Input
                    readOnly
                    value={link}
                    className="border-white/10 bg-white/[0.02] text-xs text-white placeholder:text-white/40 focus-visible:border-white/25 focus-visible:ring-0"
                  />
                  <Button
                    size="icon"
                    variant="outline"
                    className="rounded-full border-white/10 bg-transparent text-white/80 hover:bg-white/[0.04] hover:text-white"
                    onClick={handleCopyLink}
                    aria-label="Copy join link"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-xs text-white/50">
                  Opens the student sign-up with the code filled in. It stops
                  working with the code.
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <h3 className="text-sm font-medium text-white/85">QR Code</h3>
                <div className="flex justify-center rounded-xl bg-white p-4">
                  <QRCode size={180} value={link} />
                </div>
                <p className="text-xs text-white/50">
                  Students can scan this to join directly.
                </p>
              </div>
            </>
          ) : (
            canManage && (
              <p className="text-xs text-white/50">
                Create a code to get a join link and QR code too.
              </p>
            )
          )}

          <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
            <h3 className="mb-2 text-sm font-medium text-white/85">
              Instructions for Students
            </h3>
            <ol className="list-decimal pl-5 text-sm text-white/70">
              <li>Go to Music Atlas and choose &quot;Join for Free&quot;</li>
              <li>Click &quot;I am a student&quot;</li>
              <li>Type the class code</li>
              <li>Pick a username and password: that&apos;s how they log in</li>
            </ol>
            <p className="mt-2 text-xs text-white/50">
              Students who already have an account join from their Classes page
              with the same code.
            </p>
          </div>
        </div>

        <div className="flex justify-end">
          <DialogClose asChild>
            <Button className="rounded-full bg-white text-black hover:bg-white/85">
              Done
            </Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
};
