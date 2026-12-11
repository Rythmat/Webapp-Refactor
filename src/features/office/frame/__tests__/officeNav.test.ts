import { describe, expect, it } from 'vitest';
import { OFFICE_LIBRARY_ENABLED } from '../../officeFlags';
import {
  isOfficeFramePath,
  isOfficePresentPath,
  newClassHref,
  officeNav,
  officeSectionHref,
  officeSectionId,
  retiredOfficeHref,
  switchClassHref,
} from '../officeNav';

describe('officeNav', () => {
  it('is null outside the Office', () => {
    expect(officeNav('/learn')).toBeNull();
    expect(officeNav('/officehours')).toBeNull();
    expect(officeNav('/')).toBeNull();
  });

  it('opens on the Office dashboard', () => {
    for (const path of ['/office', '/office/']) {
      const nav = officeNav(path);
      expect(nav?.scope).toBe('office');
      expect(nav?.active).toBe('today');
    }
    expect(officeNav('/office')?.tabs[0]).toMatchObject({
      id: 'today',
      label: 'Office',
      to: '/office',
    });
  });

  it('names the Office pages, never as a classroom', () => {
    expect(officeNav('/office/lessons')).toMatchObject({
      scope: 'office',
      active: 'lessons',
    });
    expect(officeNav('/office/library')?.active).toBe('library');
  });

  it('has two pages, and the Library while it is switched on', () => {
    const ids = officeNav('/office')?.tabs.map((t) => t.id);
    expect(ids).toEqual(
      OFFICE_LIBRARY_ENABLED
        ? ['today', 'lessons', 'library']
        : ['today', 'lessons'],
    );
  });

  it('reads a retired page as the Office, never as a classroom', () => {
    for (const path of [
      '/office/classes',
      '/office/planner',
      '/office/review',
    ]) {
      expect(officeNav(path)).toMatchObject({
        scope: 'office',
        active: 'today',
      });
    }
  });

  it('keeps a Lessons-tab lesson’s editor under the Lessons tab', () => {
    expect(officeNav('/office/lessons/plan/builtin-mj-producer')).toMatchObject(
      { scope: 'office', active: 'lessons' },
    );
    // Present takes the whole window, as every class's does.
    expect(
      isOfficeFramePath('/office/lessons/present/builtin-mj-producer'),
    ).toBe(false);
    expect(
      isOfficePresentPath('/office/lessons/present/builtin-mj-producer'),
    ).toBe(true);
  });

  it('gives a class its own tabs, each linking inside it', () => {
    const nav = officeNav('/office/c1');
    expect(nav).toMatchObject({ scope: 'class', classroomId: 'c1' });
    expect(nav?.active).toBe('overview');
    expect(nav?.tabs.map((t) => t.id)).toEqual([
      'overview',
      'plan',
      'assignments',
      'students',
      'progress',
    ]);
    for (const tab of nav?.tabs ?? []) expect(tab.to).toMatch(/^\/office\/c1/);
  });

  it('files deep pages under their tab', () => {
    const active = (p: string) => officeNav(p)?.active;
    expect(active('/office/c1/plan')).toBe('plan');
    expect(active('/office/c1/plan/annual')).toBe('plan');
    expect(active('/office/c1/plan/d1')).toBe('plan');
    expect(active('/office/c1/plan/d1/preview')).toBe('plan');
    expect(active('/office/c1/assignments/a1/progress')).toBe('assignments');
    expect(active('/office/c1/students')).toBe('students');
    expect(active('/office/c1/grades')).toBe('progress');
    expect(active('/office/c1/progress')).toBe('progress');
    expect(active('/office/c1/sessions/s1')).toBe('overview');
    expect(active('/office/c1/reports')).toBe('overview');
  });
});

describe('the dashboard’s sections', () => {
  it('links to a section by its anchor', () => {
    expect(officeSectionHref('week')).toBe('/office#week');
    expect(officeSectionHref('classes')).toBe('/office#classes');
    expect(officeSectionId('review')).toBe('office-review');
    expect(newClassHref()).toBe('/office?new=1');
  });
});

describe('retiredOfficeHref', () => {
  it('sends Classes to its section, keeping New class', () => {
    expect(retiredOfficeHref('classes')).toBe('/office#classes');
    expect(retiredOfficeHref('classes', '?new=1')).toBe(
      '/office?new=1#classes',
    );
  });

  it('sends the Planner to the week, keeping the week and the Inspector', () => {
    expect(retiredOfficeHref('planner', '?week=2026-11-08')).toBe(
      '/office?week=2026-11-08#week',
    );
    expect(
      retiredOfficeHref('planner', '?week=2026-11-08&inspect=lesson%3Ac1%2Fd1'),
    ).toBe('/office?week=2026-11-08&inspect=lesson%3Ac1%2Fd1#week');
  });

  it('opens Review’s selected work in the Inspector', () => {
    expect(retiredOfficeHref('review')).toBe('/office#review');
    expect(retiredOfficeHref('review', '?item=c1/a1/e1')).toBe(
      '/office?inspect=work%3Ac1%2Fa1%2Fe1#review',
    );
    // A selection it cannot read is dropped, not passed on.
    expect(retiredOfficeHref('review', '?item=c1/a1')).toBe('/office#review');
  });
});

describe('isOfficeFramePath', () => {
  it('frames the Office and its classes', () => {
    expect(isOfficeFramePath('/office')).toBe(true);
    expect(isOfficeFramePath('/office/lessons')).toBe(true);
    expect(isOfficeFramePath('/office/c1/plan/d1')).toBe(true);
    expect(isOfficeFramePath('/office/c1/sessions/s1')).toBe(true);
  });

  it('leaves the projected surfaces the whole screen', () => {
    expect(isOfficeFramePath('/office/c1/present/d1')).toBe(false);
    expect(isOfficeFramePath('/office/c1/sessions/s1/projector')).toBe(false);
  });

  it('is false elsewhere', () => {
    expect(isOfficeFramePath('/teacher')).toBe(false);
    expect(isOfficeFramePath('/classrooms/c1')).toBe(false);
  });
});

describe('isOfficePresentPath', () => {
  it('is Present only', () => {
    expect(isOfficePresentPath('/office/c1/present/d1')).toBe(true);
    expect(isOfficePresentPath('/office/c1/plan/d1')).toBe(false);
    expect(isOfficePresentPath('/office/c1/sessions/s1/projector')).toBe(false);
  });
});

describe('switchClassHref', () => {
  it('keeps the tab the teacher is on', () => {
    expect(switchClassHref('/office/c1/progress', 'c2')).toBe(
      '/office/c2/progress',
    );
    expect(switchClassHref('/office/c1/students', 'c2')).toBe(
      '/office/c2/students',
    );
    expect(switchClassHref('/office/c1', 'c2')).toBe('/office/c2');
  });

  it('gives a deep page way to its tab', () => {
    expect(switchClassHref('/office/c1/plan/d1', 'c2')).toBe('/office/c2/plan');
    expect(switchClassHref('/office/c1/assignments/a1/progress', 'c2')).toBe(
      '/office/c2/assignments',
    );
    expect(switchClassHref('/office/c1/sessions/s1', 'c2')).toBe('/office/c2');
  });

  it('opens a class on its Overview from the Office’s own pages', () => {
    expect(switchClassHref('/office', 'c2')).toBe('/office/c2');
    expect(switchClassHref('/office/lessons', 'c2')).toBe('/office/c2');
  });
});
