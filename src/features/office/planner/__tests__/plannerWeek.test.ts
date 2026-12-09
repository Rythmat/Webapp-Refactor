import { describe, expect, it } from 'vitest';
import {
  afterEmptyWeek,
  agendaDays,
  plannerDays,
  plannerForm,
  plannerLabel,
  weekFromParam,
  weekParamFor,
} from '../plannerWeek';

const TODAY = new Date(2026, 10, 11); // Wednesday 11 Nov 2026

describe('the Planner week', () => {
  it('runs Monday to Sunday, weekend last', () => {
    const days = plannerDays(new Date(2026, 10, 11));
    expect(days.map((d) => d.iso)).toEqual([
      '2026-11-09',
      '2026-11-10',
      '2026-11-11',
      '2026-11-12',
      '2026-11-13',
      '2026-11-14',
      '2026-11-15',
    ]);
    expect(days.map((d) => d.weekend)).toEqual([
      false,
      false,
      false,
      false,
      false,
      true,
      true,
    ]);
  });

  it('reads the week from the URL, else this week', () => {
    expect(weekFromParam('2026-12-02', TODAY).getDate()).toBe(29); // its Sunday
    expect(weekFromParam(null, TODAY).getDate()).toBe(8);
    expect(weekFromParam('nonsense', TODAY).getDate()).toBe(8);
  });

  it('labels the week, across a month too', () => {
    expect(plannerLabel(plannerDays(new Date(2026, 10, 25)))).toBe(
      'Nov 23 – 29, 2026',
    );
    expect(plannerLabel(plannerDays(new Date(2026, 11, 2)))).toBe(
      'Nov 30 – Dec 6, 2026',
    );
    expect(plannerLabel(plannerDays(new Date(2026, 10, 11)))).toBe(
      'Nov 9 – 15, 2026',
    );
  });
});

describe('finding a date’s week', () => {
  it('gives the ?week= whose Monday to Sunday holds the date', () => {
    for (const iso of [
      '2026-12-14',
      '2026-12-17',
      '2026-12-19',
      '2026-12-20',
    ]) {
      const param = weekParamFor(iso);
      expect(param).toBe('2026-12-13');
      const days = plannerDays(weekFromParam(param, TODAY));
      expect(days.map((d) => d.iso)).toContain(iso);
    }
    expect(weekParamFor('2026-12-21')).toBe('2026-12-20');
  });
});

describe('the week’s form', () => {
  it('follows the week’s own width', () => {
    expect(plannerForm(66)).toBe('grid');
    expect(plannerForm(46)).toBe('grid');
    // A 1280 laptop with the Inspector open: the days keep their width.
    expect(plannerForm(42)).toBe('stacked');
    expect(plannerForm(34)).toBe('stacked');
    expect(plannerForm(20)).toBe('agenda');
  });
});

describe('agendaDays', () => {
  const days = plannerDays(new Date(2026, 10, 11));
  const lessons = [
    { id: 'a', date: '2026-11-10' },
    { id: 'b', date: '2026-11-13' },
    { id: 'c', date: '2026-11-13' },
    { id: 'next-week', date: '2026-11-17' },
  ];

  it('lists the days with lessons, and today', () => {
    const agenda = agendaDays(days, lessons, '2026-11-11');
    expect(agenda.map((d) => [d.iso, d.lessons.map((l) => l.id)])).toEqual([
      ['2026-11-10', ['a']],
      ['2026-11-11', []],
      ['2026-11-13', ['b', 'c']],
    ]);
  });

  it('leaves today out of another week', () => {
    expect(agendaDays(days, [], '2026-12-01')).toEqual([]);
  });
});

describe('afterEmptyWeek', () => {
  const days = plannerDays(new Date(2026, 10, 11)); // Nov 9 – 15

  it('says nothing for a class with a lesson in the week', () => {
    expect(afterEmptyWeek(['2026-11-12', '2026-11-20'], days)).toBeUndefined();
  });

  it('points an empty week at the class’s next lesson', () => {
    expect(
      afterEmptyWeek(['2026-11-02', '2026-11-24', '2026-11-18'], days),
    ).toBe('2026-11-18');
  });

  it('has nowhere to point when nothing follows', () => {
    expect(afterEmptyWeek(['2026-11-02'], days)).toBeNull();
    expect(afterEmptyWeek([], days)).toBeNull();
  });
});
