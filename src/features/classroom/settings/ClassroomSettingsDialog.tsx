/**
 * ClassroomSettingsDialog — teacher/tenant config for the Classroom feature:
 * the school calendar (holidays + breaks), the four Atlas module URLs,
 * IMPACT-values visibility, localContext mode + tenant text, the class's age
 * preset and language, and plan export/restore ("Download my plan"). Reachable
 * from the Calendar header.
 */
import { CalendarClock, Download, Upload, X } from 'lucide-react';
import { useRef } from 'react';
import { toast } from 'sonner';
import { useMe } from '@/hooks/data';
import type { StudentLanguage } from '../types';
import {
  exportTeacherBackup,
  parseTeacherBackup,
  restoreTeacherBackup,
} from './planBackup';
import {
  useTeacherConfig,
  type AtlasModule,
  type LocalContextMode,
} from './useTeacherConfig';

const exportPlan = async (userId: string | null) => {
  try {
    // Async on purpose: the annual plan and published days live in IndexedDB,
    // and a synchronous read before hydration silently returns an empty store.
    const backup = await exportTeacherBackup(userId);
    const count = Object.keys(backup.stores).length;
    if (count === 0) {
      toast.error('Nothing to back up yet.');
      return;
    }
    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'atlas-classroom-plan.json';
    a.click();
    URL.revokeObjectURL(url);
    toast.success(
      `Downloaded ${count} store${count === 1 ? '' : 's'}, including your school calendar`,
    );
  } catch {
    toast.error('Could not build a backup');
  }
};

const restorePlan = async (userId: string | null, file: File) => {
  try {
    const backup = parseTeacherBackup(await file.text());
    const { restored, skipped } = await restoreTeacherBackup(userId, backup);
    if (restored.length === 0) {
      toast.error('That backup contained nothing this version can restore.');
      return;
    }
    toast.success(
      `Restored ${restored.length} store${restored.length === 1 ? '' : 's'}${
        skipped.length ? ` (${skipped.length} unknown skipped)` : ''
      } — reload to refresh`,
    );
  } catch (err) {
    toast.error(
      err instanceof Error ? err.message : 'Could not read that file',
    );
  }
};

const MODULES: AtlasModule[] = ['globe', 'learn', 'studio', 'arcade'];
const LOCAL_MODES: LocalContextMode[] = ['show', 'hide', 'replace'];

interface ClassroomSettingsDialogProps {
  /** Scopes per-section settings (age preset, language, IMPACT toggle). */
  classroomId: string;
  onClose: () => void;
  /** Open the school-calendar editor (holidays + breaks). */
  onOpenSchoolCalendar: () => void;
}

export const ClassroomSettingsDialog = ({
  classroomId,
  onClose,
  onOpenSchoolCalendar,
}: ClassroomSettingsDialogProps) => {
  const { config, setConfig, setClassroomConfig } =
    useTeacherConfig(classroomId);
  const { data: me } = useMe();
  // Published days are a PER-USER store; backing up under the wrong scope
  // would produce a file that restores into a different bucket.
  const userId = me?.id ?? null;
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="flex max-h-[85vh] w-full max-w-lg flex-col gap-5 overflow-y-auto rounded-2xl border border-white/10 bg-neutral-950 p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-white">
            Classroom settings
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-full text-white/50 hover:bg-white/5 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <section className="flex flex-col gap-3">
          <span className="text-xs uppercase tracking-wider text-white/40">
            Calendar
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onOpenSchoolCalendar}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 text-xs text-white/70 transition-colors hover:border-white/25 hover:text-white"
              title="Edit school calendar (holidays + breaks)"
            >
              <CalendarClock className="h-3.5 w-3.5" />
              School calendar
            </button>
          </div>
        </section>

        {/* Module URLs */}
        <section className="flex flex-col gap-2">
          <span className="text-xs uppercase tracking-wider text-white/40">
            Atlas module links
          </span>
          {MODULES.map((m) => (
            <label key={m} className="flex items-center gap-2 text-xs">
              <span className="w-16 shrink-0 capitalize text-white/60">
                {m}
              </span>
              <input
                value={config.moduleUrls[m]}
                onChange={(e) =>
                  setConfig({
                    moduleUrls: { ...config.moduleUrls, [m]: e.target.value },
                  })
                }
                placeholder={`/${m}`}
                className="flex-1 rounded-md border border-white/10 bg-white/[0.02] px-2 py-1 text-white placeholder:text-white/30 focus:border-white/25 focus:outline-none"
              />
            </label>
          ))}
        </section>

        {/* Display toggles */}
        <section className="flex flex-col gap-3">
          <span className="text-xs uppercase tracking-wider text-white/40">
            Display
          </span>
          <label className="flex items-center justify-between gap-2 text-sm text-white/70">
            Show IMPACT values
            <input
              type="checkbox"
              checked={config.impactVisible}
              onChange={(e) => setConfig({ impactVisible: e.target.checked })}
              className="size-4 accent-white"
            />
          </label>
          <label className="flex items-center justify-between gap-2 text-sm text-white/70">
            Local context
            <select
              value={config.localContextMode}
              onChange={(e) =>
                setConfig({
                  localContextMode: e.target.value as LocalContextMode,
                })
              }
              className="rounded-md border border-white/10 bg-[#1a1a1c] px-2 py-1 text-xs text-white focus:border-white/25 focus:outline-none"
            >
              {LOCAL_MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </label>
          {config.localContextMode === 'replace' && (
            <textarea
              value={config.tenantLocalContext}
              onChange={(e) =>
                setConfig({ tenantLocalContext: e.target.value })
              }
              placeholder="Your local scene to use instead of the Denver examples…"
              rows={2}
              className="w-full resize-y rounded-md border border-white/10 bg-white/[0.02] px-2 py-1 text-xs text-white placeholder:text-white/30 focus:border-white/25 focus:outline-none"
            />
          )}
          <label className="flex items-center justify-between gap-2 text-sm text-white/70">
            Age preset for this class
            <select
              value={config.agePresetDefault}
              onChange={(e) =>
                // PER SECTION, not tenant-wide: a teacher with a middle-school
                // and a college section wants different type scales, which is
                // exactly what AgePreset is for.
                setClassroomConfig({
                  agePresetDefault: e.target
                    .value as typeof config.agePresetDefault,
                })
              }
              className="rounded-md border border-white/10 bg-[#1a1a1c] px-2 py-1 text-xs text-white focus:border-white/25 focus:outline-none"
            >
              <option value="middle">Middle</option>
              <option value="high">High</option>
              <option value="college">College</option>
            </select>
          </label>
          <label className="flex items-center justify-between gap-2 text-sm text-white/70">
            Language for this class
            <select
              value={config.language}
              onChange={(e) =>
                // Per section: the class's one language (owner, 2026-11-10),
                // which Present, the projector and the live session read.
                setClassroomConfig({
                  language: e.target.value as StudentLanguage,
                })
              }
              className="rounded-md border border-white/10 bg-[#1a1a1c] px-2 py-1 text-xs text-white focus:border-white/25 focus:outline-none"
            >
              <option value="en">English</option>
              <option value="es">Spanish (Español)</option>
              <option value="both">English and Spanish</option>
            </select>
          </label>
          <p className="text-xs text-white/40">
            The slides speak it in Present, on the projector and in the live
            session.
          </p>
        </section>

        {/* Backup */}
        <section className="flex flex-col gap-2">
          <span className="text-xs uppercase tracking-wider text-white/40">
            Backup
          </span>
          <p className="text-xs text-white/40">
            Everything lives in this browser. Download a copy weekly.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => void exportPlan(userId)}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 hover:border-white/25 hover:text-white"
            >
              <Download className="h-4 w-4" />
              Download my plan
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 hover:border-white/25 hover:text-white"
            >
              <Upload className="h-4 w-4" />
              Restore…
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void restorePlan(userId, f);
                e.target.value = '';
              }}
            />
          </div>
        </section>
      </div>
    </div>
  );
};
