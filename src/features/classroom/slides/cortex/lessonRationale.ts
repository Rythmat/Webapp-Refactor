import type { PhaseKey } from '../../phases';
import type { CellRationale, LocalizedText } from '../../types';
import { GROUP_ROLES, type GroupChoice, type GroupRole } from './types';

/**
 * The teacher's side of a Cortex lesson: for each part, the Activity Bank
 * activities it really runs and how it is assessed. The process steps follow
 * the Daily Plan Template in the owner's Pedagogy Knowledge Base ("Lesson
 * Planning Templates", read 2026-11-10).
 *
 * The generator writes no objectives (CLOs) and no standards codes. It used
 * to tag every lesson with the same twelve Activity Bank CLOs and eight
 * Ensemble codes, whatever the lesson was about: the Michael Jackson lesson
 * carried a montuno-and-clave objective (DPS rubric audit, 2026-12-11).
 * Objectives and codes are the teacher's to add until each lesson is written
 * with its own. Activity refs name only what the part does, and each
 * assessment line says what the class actually leaves behind.
 *
 * All of it lives in the cells' rationale, which never reaches a student
 * (`publishDay` drops every rationale key). Nothing here is on a slide.
 */

export interface PartRationale {
  /** Activity Bank ids (`content/canonical/raw/activities.ts`). */
  activityRefs: string[];
  assessment: LocalizedText;
}

const GROUP: Readonly<Record<GroupRole, PartRationale>> = {
  // Producers work through a style's mixing tutorial together in the Studio.
  producer: {
    activityRefs: ['producing'],
    assessment: {
      en: 'The tutorial steps each student finished with the class.',
      es: 'Los pasos del tutorial que cada estudiante terminó con la clase.',
    },
  },
  // Performers play the music together.
  performer: {
    activityRefs: ['instrumental-technique', 'group-performance'],
    assessment: {
      en: 'The lesson steps each student finished with the class.',
      es: 'Los pasos de la lección que cada estudiante terminó con la clase.',
    },
  },
  // Promoters trace the music's places and history.
  promoter: {
    activityRefs: ['historical-connections'],
    assessment: {
      en: 'The places each student visited with the class; the connections they found.',
      es: 'Los lugares que cada estudiante visitó con la clase; las conexiones que encontró.',
    },
  },
};

/**
 * The class's vote (owner, 2026-11-16): the three roles' activities, since
 * any of them may run.
 */
const VOTE: PartRationale = {
  activityRefs: [...new Set(GROUP_ROLES.flatMap((r) => GROUP[r].activityRefs))],
  assessment: {
    en: 'The class’s vote; the steps each student finished in the Group Project it chose.',
    es: 'El voto de la clase; los pasos que cada estudiante terminó en el proyecto grupal elegido.',
  },
};

/** Each part's rationale, by the phase cell it lives in. */
export const lessonRationale = (
  role: GroupChoice,
): Readonly<Record<PhaseKey, PartRationale>> => ({
  // Connect and the Showcase share the first phase.
  connectRegulate: {
    activityRefs: ['community-check-in'],
    assessment: {
      en: 'Observation notes on the check-in; the class’s answers to the listening questions.',
      es: 'Notas de observación del registro de emociones; las respuestas de la clase a las preguntas de escucha.',
    },
  },
  groupPractice: role === 'vote' ? VOTE : GROUP[role],
  creativeProjects: {
    activityRefs: [],
    assessment: {
      en: 'Each student’s project, made in the Studio or another place they chose.',
      es: 'El proyecto de cada estudiante, hecho en el Studio o en otro lugar que eligió.',
    },
  },
  presentPerform: {
    activityRefs: [],
    assessment: {
      en: 'The project each student hands in, and what they write about it.',
      es: 'El proyecto que entrega cada estudiante y lo que escribe sobre él.',
    },
  },
  respondReflectReset: {
    activityRefs: ['self-reflection-planning', 'reset-the-space'],
    assessment: {
      en: 'Reflection: each student’s exit answer, saved.',
      es: 'Reflexión: la respuesta de salida de cada estudiante, guardada.',
    },
  },
});

const union = (a: readonly string[], b: readonly string[]): string[] => [
  ...new Set([...a, ...b]),
];

/**
 * A cell's rationale with a part's added: the teacher's own entries kept,
 * the lesson's activities joined to them, and the assessment filled only
 * where the teacher left it empty.
 */
export const withPartRationale = (
  rationale: CellRationale,
  part: PartRationale,
): CellRationale => ({
  ...rationale,
  activityRefs: union(rationale.activityRefs ?? [], part.activityRefs),
  assessment:
    rationale.assessment && rationale.assessment.en.trim() !== ''
      ? rationale.assessment
      : part.assessment,
});
