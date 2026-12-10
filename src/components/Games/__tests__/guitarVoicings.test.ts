import { describe, expect, it } from 'vitest';
import {
  GAME_BOARD_FRETS,
  guitarVoicing,
  rootPositionShape,
  searchVoicing,
  voicingWindow,
  type ArcadeChordType,
  type GuitarNote,
} from '../guitarVoicings';

const INTERVALS: Record<ArcadeChordType, number[]> = {
  maj: [0, 4, 7],
  min: [0, 3, 7],
  dim: [0, 3, 6],
  aug: [0, 4, 8],
  '7': [0, 4, 7, 10],
  maj7: [0, 4, 7, 11],
  min7: [0, 3, 7, 10],
};
const TYPES = Object.keys(INTERVALS) as ArcadeChordType[];
const mod12 = (n: number) => ((n % 12) + 12) % 12;
const pcsOf = (rootPc: number, type: ArcadeChordType) =>
  INTERVALS[type].map((i) => mod12(rootPc + i));
const bassOf = (notes: GuitarNote[]) =>
  mod12(Math.min(...notes.map((n) => n.midi)));
const soundingPcs = (notes: GuitarNote[]) =>
  [...new Set(notes.map((n) => mod12(n.midi)))].sort((a, b) => a - b);

describe('the chord games’ guitar voicings', () => {
  it('has a root-position box for every root and quality the games use', () => {
    for (let root = 0; root < 12; root++) {
      for (const type of TYPES) {
        const shape = rootPositionShape(root, type);
        expect(shape, `${root} ${type}`).not.toBeNull();
        expect(bassOf(shape!), `${root} ${type} bass`).toBe(root);
        // Every chord tone sounds (a box may leave the 5th out, never more).
        const have = new Set(shape!.map((n) => mod12(n.midi)));
        const need = pcsOf(root, type).filter(
          (pc) => pc !== mod12(root + 7) || type === 'maj' || type === 'min',
        );
        for (const pc of need)
          expect(have.has(pc), `${root} ${type}`).toBe(true);
        for (const pc of have)
          expect(pcsOf(root, type), `${root} ${type}`).toContain(pc);
      }
    }
  });

  it('voices every inversion with its own bass, each tone once, in one hand', () => {
    for (let root = 0; root < 12; root++) {
      for (const type of TYPES) {
        const pcs = pcsOf(root, type);
        for (const bass of pcs) {
          const notes = searchVoicing(pcs, bass);
          const label = `${root} ${type} over ${bass}`;
          expect(notes, label).not.toBeNull();
          expect(bassOf(notes!), label).toBe(bass);
          expect(soundingPcs(notes!), label).toEqual(
            [...pcs].sort((a, b) => a - b),
          );
          expect(notes!.length, label).toBe(pcs.length);
          // Neighbouring strings, one note each.
          const strings = notes!.map((n) => n.position.string).sort();
          strings.forEach((s, i) => i && expect(s - strings[i - 1]).toBe(1));
          const fretted = notes!
            .map((n) => n.position.fret)
            .filter((f) => f > 0);
          // Four frets; five only for a maj7 over its 3rd (drop 2's reach).
          const reach = type === 'maj7' && bass === mod12(root + 4) ? 4 : 3;
          expect(
            Math.max(...fretted) - Math.min(...fretted),
            label,
          ).toBeLessThanOrEqual(reach);
        }
      }
    }
  });

  it('uses the root-position box unless asked to search', () => {
    const cMajor = pcsOf(0, 'maj');
    const box = guitarVoicing({ pcs: cMajor, rootPc: 0, type: 'maj' });
    // Open C: X-3-2-0-1-0.
    expect(box!.map((n) => n.position.fret)).toEqual([3, 2, 0, 1, 0]);
    const searched = guitarVoicing({
      pcs: cMajor,
      rootPc: 0,
      type: 'maj',
      searched: true,
    });
    expect(searched).toHaveLength(3);
    // An inversion is always searched: C over E.
    const firstInversion = guitarVoicing({
      pcs: cMajor,
      rootPc: 0,
      type: 'maj',
      bassPc: 4,
    });
    expect(bassOf(firstInversion!)).toBe(4);
  });

  it('draws a voicing from the nut when it sits low, else from a fret below', () => {
    const openC = rootPositionShape(0, 'maj')!;
    expect(voicingWindow(openC)).toEqual({ min: 0, max: GAME_BOARD_FRETS - 1 });
    const at = (fret: number): GuitarNote[] => [
      { midi: 0, position: { string: 4, fret } },
      { midi: 0, position: { string: 3, fret: fret + 2 } },
    ];
    expect(voicingWindow(at(7))).toEqual({ min: 6, max: 10 });
    expect(voicingWindow(at(2))).toEqual({ min: 0, max: 4 });
  });
});
