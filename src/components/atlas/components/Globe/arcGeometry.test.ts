import type { Feature, LineString } from 'geojson';
import { describe, expect, it } from 'vitest';
import {
  ARC_RISE,
  ARC_STRIDE,
  arcBuffers,
  arcHeight,
  arcLines,
  elevationAt,
  parseColor,
  pickArc,
  projectArcPoint,
  rampAt,
  toMercator,
  type ArcProjection,
} from './arcGeometry';
import { greatCircle } from './mapGeometry';
import type { LinkProps } from './networkFeatures';

const line = (
  id: string,
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
  side: 'in' | 'out' = 'out',
): Feature<LineString, LinkProps> => ({
  type: 'Feature',
  id,
  geometry: { type: 'LineString', coordinates: greatCircle(from, to, 16) },
  properties: {
    id,
    side,
    w: 3,
    color: 'rgba(255, 0, 0, 0.5)',
    weight: 4,
    title: id,
    detail: '',
    place: '',
    eventId: '',
  },
});

const memphis = { lat: 35.15, lng: -90.05 };
const la = { lat: 34.05, lng: -118.24 };
const nyc = { lat: 40.71, lng: -74.0 };

describe('flight paths', () => {
  it('climbs with its length, within bounds', () => {
    expect(arcHeight(10)).toBe(ARC_RISE.minM);
    expect(arcHeight(1_000_000)).toBeCloseTo(1_000_000 * ARC_RISE.share);
    expect(arcHeight(1e9)).toBe(ARC_RISE.maxM);
  });

  it('leaves the ground, peaks at the middle and comes back down', () => {
    const [arc] = arcLines([line('a', memphis, la)], [], () => [0]);
    const heights = arc.points.map((p) => p[2]);
    expect(heights[0]).toBeCloseTo(0);
    expect(heights.at(-1)).toBeCloseTo(0);
    expect(Math.max(...heights)).toBeCloseTo(heights[8]);
    expect(heights[8]).toBeGreaterThan(heights[4]);
    expect(elevationAt(0.5, 100)).toBeCloseTo(100);
  });

  it('marks weak ties, keeps the draw plan and spreads the comets', () => {
    const arcs = arcLines(
      [line('a', memphis, la)],
      [line('b', memphis, nyc)],
      (lengths) => lengths.map((_, i) => i * 100),
    );
    expect(arcs.map((a) => [a.id, a.dotted, a.delay])).toEqual([
      ['a', false, 0],
      ['b', true, 100],
    ]);
    expect(arcs[0].phase).not.toBe(arcs[1].phase);
  });

  it('puts points in web mercator', () => {
    expect(toMercator([0, 0])).toEqual([0.5, 0.5]);
    expect(toMercator([180, 0])[0]).toBe(1);
    // Past the antimeridian, it carries on rather than wrapping.
    expect(toMercator([190, 0])[0]).toBeGreaterThan(1);
  });
});

describe('the arc buffers', () => {
  it('makes two vertices a point and two triangles a segment', () => {
    const arcs = arcLines([line('a', memphis, la)], [], () => [0]);
    const ramp: [number, number, number, number][] = [
      [0, 0, 1, 1],
      [1, 1, 1, 1],
    ];
    const { vertices, indices } = arcBuffers(arcs, { in: ramp, out: ramp });
    const points = arcs[0].points.length;
    expect(vertices.length).toBe(points * 2 * ARC_STRIDE);
    expect(indices.length).toBe((points - 1) * 6);
  });

  it('reads the map’s colours and walks a ramp', () => {
    expect(parseColor('#ff0000')).toEqual([1, 0, 0, 1]);
    expect(parseColor('rgba(0, 255, 0, 0.5)')).toEqual([0, 1, 0, 0.5]);
    const ramp: [number, number, number, number][] = [
      [0, 0, 0, 1],
      [1, 1, 1, 1],
    ];
    expect(rampAt(ramp, 0.5)).toEqual([0.5, 0.5, 0.5, 1]);
    expect(rampAt(ramp, 2)).toEqual([1, 1, 1, 1]);
  });
});

describe('picking an arc', () => {
  // A flat projection: mercator x, y straight onto a 1000 px square.
  const flat: ArcProjection = {
    globe: false,
    mainMatrix: [2, 0, 0, 0, 0, -2, 0, 0, 0, 0, 1, 0, -1, 1, 0, 1],
    fallbackMatrix: [],
    clippingPlane: [0, 0, 0, 0],
    transition: 0,
    width: 1000,
    height: 1000,
    lift: 0,
  };

  it('projects a point to the screen', () => {
    const at = projectArcPoint([0.5, 0.5, 0], flat)!;
    expect(at.x).toBeCloseTo(500);
    expect(at.y).toBeCloseTo(500);
    const lifted = projectArcPoint([0.5, 0.5, 0], { ...flat, lift: 20 })!;
    expect(lifted.y).toBeCloseTo(480);
  });

  it('finds the arc under the pointer, and none away from it', () => {
    const arcs = arcLines([line('a', memphis, la)], [], () => [0]);
    const mid = projectArcPoint(arcs[0].points[8], flat)!;
    expect(pickArc(arcs, mid, flat)?.id).toBe('a');
    expect(pickArc(arcs, { x: mid.x, y: mid.y + 200 }, flat)).toBeNull();
  });
});
