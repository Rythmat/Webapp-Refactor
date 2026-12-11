import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// The Office's house rules, held by a test (owner, 2026-12-09) on the
// Office's own two tabs and the frame they sit in: the dashboard, the
// Lessons tab, the rails, and the recipes they share. The class's own pages
// are not covered: they were out of scope and still use the kit's bold.

const OFFICE = join(process.cwd(), 'src/features/office');

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory())
      return entry.name === '__tests__' ? [] : walk(path);
    return /\.(tsx?|css)$/.test(entry.name) ? [path] : [];
  });

const FILES = [
  ...walk(join(OFFICE, 'dashboard')),
  ...walk(join(OFFICE, 'planner')),
  ...walk(join(OFFICE, 'review')),
  ...walk(join(OFFICE, 'classes')),
  ...walk(join(OFFICE, 'ui')),
  ...walk(join(OFFICE, 'frame')),
  // What a click on the dashboard or the Lessons tab opens.
  join(OFFICE, 'inspector/WorkInspector.tsx'),
  join(OFFICE, 'inspector/OfficeInspector.tsx'),
  join(OFFICE, 'inspector/LessonInspector.tsx'),
  join(OFFICE, 'inspector/TeachLessonForm.tsx'),
  join(OFFICE, 'lessons/LessonsPage.tsx'),
  join(OFFICE, 'lessons/AssignLessonMenu.tsx'),
  join(OFFICE, 'palette/OfficeCommandPalette.tsx'),
];

/** The source without its comments, which may name what is banned. */
const code = (file: string) =>
  readFileSync(file, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|\s)\/\/.*$/gm, '$1');

const offenders = (banned: RegExp) =>
  FILES.flatMap((file) => {
    const hit = code(file).match(banned);
    return hit ? [`${file.slice(OFFICE.length + 1)}: ${hit[0]}`] : [];
  });

describe('the Office’s house rules', () => {
  it('covers the dashboard and its frame', () => {
    expect(FILES.length).toBeGreaterThan(20);
  });

  it('never sets Glacial bold (it ships 400 and 700 only)', () => {
    expect(
      offenders(
        /font-(semibold|bold|extrabold|black)\b|fontWeight[:=]\s*["'{]?(bold|[6-9]00)\b|font-weight:\s*(bold|[6-9]00)\b/,
      ),
    ).toEqual([]);
  });

  it('keeps to the app’s face: no font-sans (the system font), mono or serif', () => {
    expect(offenders(/\bfont-(sans|mono|serif)\b/)).toEqual([]);
  });

  it('does not lean on tabular-nums, which Glacial does not have', () => {
    expect(offenders(/\btabular-nums\b/)).toEqual([]);
  });

  it('sizes type and space in rem, not px (the app’s root is 110%)', () => {
    // Hairlines, rings and shadows may be px; type, spacing and sizes may not.
    expect(
      offenders(
        /\b(text|leading|gap|p[xytblr]?|m[xytblr]?|w|h|size|min-w|min-h|max-w|max-h|top|left|right|bottom|inset|rounded)-\[\d+(\.\d+)?px\]/,
      ),
    ).toEqual([]);
  });

  it('uses no brand yellow', () => {
    expect(offenders(/#ffcc33|\byellow-\d{2,3}\b/i)).toEqual([]);
  });
});
