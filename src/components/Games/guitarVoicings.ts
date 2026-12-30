// ── Chord games on guitar: where a chord sits on the neck ──────────────────
// Tone Trial's Board Choice and Chord Connection draw each chord on a neck
// instead of a keyboard. A root-position chord takes the box a guitarist reaches for first:
// its open chord, else the movable barre or grip the Songs page plays
// (lib/guitar/songChords). An inversion — or a chord those boxes don't cover
// — is found by search, the way inversions are taught on guitar: one chord
// tone per string on a set of neighbouring strings, the asked-for note
// lowest, everything fretted inside a four-fret hand (five for a maj7 over
// its 3rd, low on the neck, which needs the reach).

import type { FretMarker } from '@/components/guitar/types';
import {
  formatNoteName,
  MIDI_ROOT_TO_KEY,
} from '@/curriculum/engine/genreGeneration/enharmonicEngine';
import { midiAt, shapeNotes, type FretWindow } from '@/lib/guitar/fretboard';
import { resolveSongChords } from '@/lib/guitar/songChords';
import type { FretPosition, GuitarStringNumber } from '@/lib/guitar/types';

export type ArcadeChordType =
  | 'maj'
  | 'min'
  | 'dim'
  | 'aug'
  | '7'
  | 'maj7'
  | 'min7';

/** One sounding string of a voicing. */
export interface GuitarNote {
  midi: number;
  position: FretPosition;
}

const mod12 = (n: number) => ((n % 12) + 12) % 12;

/** Roots as parseSongChord reads them (ASCII is fine for lookup). */
const ROOT_NAMES = [
  'C',
  'Db',
  'D',
  'Eb',
  'E',
  'F',
  'F#',
  'G',
  'Ab',
  'A',
  'Bb',
  'B',
] as const;

/** Each game chord type as a song chord name writes it. */
const SUFFIX: Record<ArcadeChordType, string> = {
  maj: '',
  min: 'm',
  dim: 'dim',
  aug: 'aug',
  '7': '7',
  maj7: 'maj7',
  min7: 'm7',
};

const rootShapes = new Map<string, GuitarNote[] | null>();

/**
 * The box a guitarist plays a root-position chord with: the open chord when
 * there is one, else the Songs page's movable grip. Null if neither covers it.
 */
export function rootPositionShape(
  rootPc: number,
  type: ArcadeChordType,
): GuitarNote[] | null {
  const name = `${ROOT_NAMES[mod12(rootPc)]}${SUFFIX[type]}`;
  if (!rootShapes.has(name)) {
    const resolved = resolveSongChords([name]).get(name);
    rootShapes.set(name, resolved ? shapeNotes(resolved.shape.frets) : null);
  }
  return rootShapes.get(name) ?? null;
}

/**
 * The neighbouring strings a three- or four-note chord is searched on, low
 * string first, most taught first: triads on the top and middle sets, four-
 * note chords on the top four strings, then the sets below.
 */
const STRING_SETS: Readonly<Record<number, readonly GuitarStringNumber[][]>> = {
  3: [
    [4, 3, 2],
    [3, 2, 1],
    [5, 4, 3],
    [6, 5, 4],
  ],
  4: [
    [4, 3, 2, 1],
    [5, 4, 3, 2],
    [6, 5, 4, 3],
  ],
};

/** Fretted notes stay within four frets: the hand doesn't stretch further… */
const HAND_SPAN = 3;
/**
 * …unless no string set holds the chord that way: a maj7 with its 3rd in the
 * bass (drop 2, the maj7 a half step under the root) needs a five-fret reach.
 */
const STRETCH_SPAN = 4;
/** The search stays below the twelfth fret, where the boards are drawn. */
const SEARCH_TOP = 12;
/** An open string rings only in an open-position grip (fretted notes ≤ 4). */
const OPEN_POSITION_TOP = 4;

/**
 * A voicing of `pcs` with `bassPc` lowest: each chord tone once, on
 * neighbouring strings, inside a four-fret hand (five if it must). Null for a
 * chord that isn't three or four notes, or that no string set can hold.
 */
export function searchVoicing(
  pcs: readonly number[],
  bassPc: number,
): GuitarNote[] | null {
  const tones = [...new Set(pcs.map(mod12))];
  const sets = STRING_SETS[tones.length];
  const bass = mod12(bassPc);
  if (!sets || !tones.includes(bass)) return null;
  return (
    searchWithin(sets, tones, bass, HAND_SPAN) ??
    searchWithin(sets, tones, bass, STRETCH_SPAN)
  );
}

function searchWithin(
  sets: readonly GuitarStringNumber[][],
  tones: readonly number[],
  bassPc: number,
  maxSpan: number,
): GuitarNote[] | null {
  const pick: { best: { notes: GuitarNote[]; cost: number[] } | null } = {
    best: null,
  };
  sets.forEach((strings, rank) => {
    const picked: number[] = [];
    const walk = (i: number, used: ReadonlySet<number>) => {
      if (i === strings.length) {
        const notes = strings.map((string, j) => ({
          midi: midiAt(string, picked[j]),
          position: { string, fret: picked[j] },
        }));
        const lowest = Math.min(...notes.map((n) => n.midi));
        if (mod12(lowest) !== bassPc) return;
        const fretted = picked.filter((f) => f > 0);
        const hasOpen = fretted.length < picked.length;
        if (hasOpen && Math.max(0, ...fretted) > OPEN_POSITION_TOP) return;
        const span = fretted.length
          ? Math.max(...fretted) - Math.min(...fretted)
          : 0;
        // Most-taught string set, then no open strings (a movable shape),
        // then the smallest stretch, then the lowest position.
        const cost = [rank, hasOpen ? 1 : 0, span, Math.min(...picked)];
        if (!pick.best || lexLess(cost, pick.best.cost)) {
          pick.best = { notes, cost };
        }
        return;
      }
      for (let fret = 0; fret <= SEARCH_TOP; fret++) {
        const pc = mod12(midiAt(strings[i], fret));
        if (!tones.includes(pc) || used.has(pc)) continue;
        picked[i] = fret;
        const fretted = picked.slice(0, i + 1).filter((f) => f > 0);
        if (
          fretted.length &&
          Math.max(...fretted) - Math.min(...fretted) > maxSpan
        ) {
          continue;
        }
        walk(i + 1, new Set([...used, pc]));
      }
    };
    walk(0, new Set());
  });
  return pick.best?.notes ?? null;
}

function lexLess(a: readonly number[], b: readonly number[]): boolean {
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return a[i] < b[i];
  }
  return false;
}

/**
 * A chord's guitar voicing for the games: its root-position box, or (for an
 * inversion, or with `searched` so a round's boards all look alike) the
 * searched string-set voicing with `bassPc` lowest.
 */
export function guitarVoicing({
  pcs,
  rootPc,
  type,
  bassPc = rootPc,
  searched = false,
}: {
  pcs: readonly number[];
  rootPc?: number;
  type?: ArcadeChordType;
  bassPc?: number;
  searched?: boolean;
}): GuitarNote[] | null {
  const bass = bassPc ?? rootPc;
  if (bass === undefined) return null;
  if (
    !searched &&
    rootPc !== undefined &&
    type !== undefined &&
    mod12(bass) === mod12(rootPc)
  ) {
    const shape = rootPositionShape(rootPc, type);
    if (shape) return shape;
  }
  return searchVoicing(pcs, bass);
}

/** Frets every game board draws, so the boards of a round are one size. */
export const GAME_BOARD_FRETS = 5;

/**
 * The window a voicing is drawn in: from the nut when it rings an open string
 * or sits in the first two frets, else from the fret below its lowest note;
 * GAME_BOARD_FRETS wide unless the grip itself is wider.
 */
export function voicingWindow(notes: readonly GuitarNote[]): FretWindow {
  const frets = notes.map((n) => n.position.fret);
  const fretted = frets.filter((f) => f > 0);
  const lo = fretted.length ? Math.min(...fretted) : 0;
  const hi = fretted.length ? Math.max(...fretted) : 0;
  if (frets.some((f) => f === 0) || lo <= 2) {
    return { min: 0, max: Math.max(GAME_BOARD_FRETS - 1, hi) };
  }
  const min = lo - 1;
  return { min, max: Math.max(min + GAME_BOARD_FRETS - 1, hi) };
}

/** A note's name as the app spells a key centre ('D♭', 'F♯'). */
export const pcName = (pc: number) =>
  formatNoteName(MIDI_ROOT_TO_KEY[mod12(pc)]);

/**
 * A voicing as board markers, all one role. Each marker's label is its note
 * name: read aloud, and drawn only where the board shows names.
 */
export function voicingMarkers(
  notes: readonly GuitarNote[],
  role: FretMarker['role'] = 'target',
  name: (pc: number) => string = pcName,
): FretMarker[] {
  return notes.map((n) => ({
    string: n.position.string,
    fret: n.position.fret,
    midi: n.midi,
    label: name(mod12(n.midi)),
    role,
  }));
}
