import { createLinkDefinition } from '@/util/createLinkDefinition';
import { createRouteDefinition } from '@/util/createRouteDefinition';

export const WildcardRoute = {
  /**
   * The root route for the wildcard.
   */
  root: createRouteDefinition('*'),
};

/**
 * The public marketing landing page, served at the site root for logged-out
 * visitors (authenticated users are redirected to their home surface).
 */
export const LandingRoutes = {
  root: createRouteDefinition('/'),
};

const marketingPrefix = '/features';

/**
 * Public marketing pages (renders for logged-out and logged-in visitors). Module
 * pages live under `/features/*` because `/studio`, `/learn`, `/arcade`, `/globe`
 * are taken by the authenticated app.
 */
export const MarketingRoutes = {
  studio: createRouteDefinition('/studio', { prefix: marketingPrefix }),
  learn: createRouteDefinition('/learn', { prefix: marketingPrefix }),
  arcade: createRouteDefinition('/arcade', { prefix: marketingPrefix }),
  globe: createRouteDefinition('/globe', { prefix: marketingPrefix }),
};

const authPrefix = '/auth';

/**
 * The routes for the authentication process.
 */
export const AuthRoutes = {
  /**
   * The root route for the authentication process.
   */
  root: createRouteDefinition(authPrefix),

  /**
   * The route to sign in.
   */
  signIn: createRouteDefinition('/sign-in', { prefix: authPrefix }),

  /**
   * The route to create an account with an email and password (our own form;
   * the account is created in Auth0 from the page).
   */
  signUp: createRouteDefinition('/sign-up', { prefix: authPrefix }),

  /**
   * OAuth callback route used by Auth0 redirect processing.
   */
  callback: createRouteDefinition('/callback', { prefix: authPrefix }),

  /**
   * The route to join as a student.
   * @param code Caller can pass a code to be injected into the query params.
   */
  signUpAsStudent: createRouteDefinition<void, { code?: string }>(
    '/join/student',
    { prefix: authPrefix },
  ),

  /**
   * The route to join as a teacher.
   * @param code Caller can pass a code to be injected into the path params.
   */
  signUpAsTeacher: createRouteDefinition<{ code: string }>(
    '/join/teacher/:code',
    { prefix: authPrefix },
  ),

  /**
   * The route to request a password reset.
   */
  forgotPassword: createRouteDefinition('/forgot-password', {
    prefix: authPrefix,
  }),

  /**
   * The route to reset a password using a token.
   * Expects a `token` query parameter.
   */
  resetPassword: createRouteDefinition<void, { token?: string }>(
    '/reset-password',
    { prefix: authPrefix },
  ),
};

const adminPrefix = '/console';

/**
 * The Table's query: search, sort, filters and status. The same on a table
 * and on an open row, so opening a row keeps the table as it was.
 */
type TableQuery = { q?: string; sort?: string; f?: string; status?: string };

/**
 * Cortex's query (the graph of the Atlas), the same on the graph and on a
 * row opened beside it, so opening a row keeps the graph as it was.
 *
 *  - `focus` — the item a local graph is centred on; without it the page
 *    shows the whole Atlas (the global graph);
 *  - `depth` — how many steps the local graph walks out, 1 to 5, left out
 *    when it is 1;
 *  - `list` — `1` while the accessible List view shows instead of the map;
 *  - `node` — an item with no row in the Table (a vibe, an era, a teach
 *    day), open beside the graph read-only.
 *
 * Old links may still say `hops`, which is read as `depth`, and `off`, `on`,
 * `guesses`, `unconfirmed` or `hubs`, which mean nothing now; the graph
 * reads past them and drops them the first time it changes the URL
 * (features/admin/content/graph/map/useGraphUrlState.ts). None of these
 * names is one the Table's query uses, so a row panel reading its own
 * never finds the graph's there.
 */
type GraphQuery = {
  focus?: string;
  depth?: string;
  list?: string;
  node?: string;
};

/**
 * Tesseract's query (the map of progression openings), the same on the map
 * and on a row opened beside it:
 *
 *  - `key` — the major key chords are named and coloured in (`Eb`), left
 *    out for C;
 *  - `notation` — `hybrid` or `roman` to name chords that way, left out for
 *    the map's default, Jazz letter names;
 *  - `list` — `1` while the accessible list shows instead of the map;
 *  - `depth` — how many chords deep the trees show (`1` to `7`, or `all`),
 *    always written by the map, so a URL it wrote is never bare;
 *  - `open`, `fold` — the openings opened beyond that depth and folded
 *    within it, comma-separated (`1 major7|2 minor7`).
 *
 * A bare URL restores the last view the browser showed. None of these is a
 * name the Table's query uses
 * (features/admin/content/graph/tesseract/tesseractLinks.ts).
 */
type TesseractQuery = {
  key?: string;
  notation?: string;
  list?: string;
  depth?: string;
  open?: string;
  fold?: string;
};

export const AdminRoutes = {
  /**
   * The root route for the admin console.
   */
  root: createRouteDefinition(adminPrefix),

  /**
   * The route to the users page: all users + subscription status, with
   * insider (free) access managed from the Subscription column. Takes
   * `?subscription=` to open filtered.
   */
  users: createRouteDefinition('/users', { prefix: adminPrefix }),

  /**
   * Legacy: redirects to the users page filtered to insider access.
   */
  freeAccess: createRouteDefinition('/free-access', { prefix: adminPrefix }),

  /**
   * Telemetry overview dashboard.
   */
  telemetry: createRouteDefinition('/telemetry', { prefix: adminPrefix }),

  /**
   * API performance telemetry dashboard.
   */
  telemetryApi: createRouteDefinition('/telemetry/api', {
    prefix: adminPrefix,
  }),

  /**
   * Routing analytics dashboard.
   */
  telemetryRouting: createRouteDefinition('/telemetry/routing', {
    prefix: adminPrefix,
  }),

  /**
   * Audio/keyboard analytics dashboard.
   */
  telemetryAudio: createRouteDefinition('/telemetry/audio', {
    prefix: adminPrefix,
  }),

  /**
   * Product funnel / learning analytics dashboard.
   */
  telemetryProduct: createRouteDefinition('/telemetry/product', {
    prefix: adminPrefix,
  }),

  /**
   * Recent errors / failures dashboard.
   */
  telemetryErrors: createRouteDefinition('/telemetry/errors', {
    prefix: adminPrefix,
  }),

  /**
   * Database query attribution (pg_stat_statements) dashboard.
   */
  telemetryDatabase: createRouteDefinition('/telemetry/database', {
    prefix: adminPrefix,
  }),

  /**
   * Content — the app as students see it, mirrored inside the console. Any
   * app path appended to it is that page (`/console/content/songs/africa`);
   * see features/admin/content/mirror/mirrorPaths.ts.
   */
  content: createRouteDefinition('/content', { prefix: adminPrefix }),

  /**
   * Content records — the table of one kind (globe_event, song, …). Under
   * `records/` so a kind's name can never shadow an app segment in the mirror.
   */
  contentKind: createRouteDefinition<{ kind: string }, { q?: string }>(
    '/content/records/:kind',
    { prefix: adminPrefix },
  ),

  /**
   * Content back office — editor for one item. `id` is 'new' when creating.
   */
  contentItem: createRouteDefinition<{ kind: string; id: string }>(
    '/content/records/:kind/:id',
    { prefix: adminPrefix },
  ),

  /**
   * Content back office — the visual lesson editor for one genre's course.
   *
   * Separate from `contentItem` because a course spans several content items
   * (one per level) and is addressed by genre rather than by item id.
   */
  lessonCourse: createRouteDefinition<{ genre: string }, { level?: string }>(
    '/lessons/:genre',
    { prefix: adminPrefix },
  ),

  /**
   * Publishing — the review queue, per-kind publish and "publish everything
   * that changed". Replaces the old /console/releases page.
   */
  contentPublishing: createRouteDefinition('/content/publishing', {
    prefix: adminPrefix,
  }),

  /** Publishing — release history: restore and cancel. */
  contentPublishingHistory: createRouteDefinition(
    '/content/publishing/history',
    { prefix: adminPrefix },
  ),

  /**
   * Publishing — bring the repo's chord charts into the store. Temporary: a
   * migration that hides once the store matches the repo. Replaces the old
   * /console/import-songs page.
   */
  contentPublishingImport: createRouteDefinition('/content/publishing/import', {
    prefix: adminPrefix,
  }),

  /**
   * Cortex — the console's section for the Atlas as a graph and as tables
   * (owner, 1 Oct 2026: the sidebar's "Table" renamed "Cortex", and the
   * mind map renamed "Cortex" too). Its home, and the section's default
   * view, is the graph: the whole Atlas as one map, or with
   * `?focus=song:africa` the local graph around one item (`&depth=2` to walk
   * further out). The tables stay at their own `/console/table/…` URLs,
   * inside the same section. The graph used to live at
   * `/console/content/graph`; those links redirect here, query and all.
   */
  cortex: createRouteDefinition<void, GraphQuery>('/cortex', {
    prefix: adminPrefix,
  }),

  /**
   * Cortex with an item's Table row open beside the graph (a dot clicked).
   * A child of the graph's route, so the map stays mounted while rows open
   * and close; the row lives in the path so that leaving it with unsaved
   * edits is caught by the unsaved-changes guard, as in the Table. The
   * static `integrity` and `links` pages are one segment shorter, so they
   * never read as a row.
   */
  cortexRow: createRouteDefinition<{ table: string; row: string }, GraphQuery>(
    '/cortex/:table/:row',
    { prefix: adminPrefix },
  ),

  /** Cortex — integrity: coverage and every problem row. */
  cortexIntegrity: createRouteDefinition<
    void,
    { check?: string; severity?: string }
  >('/cortex/integrity', { prefix: adminPrefix }),

  /** Cortex — link the songs' artist names to records, in bulk. */
  cortexLinks: createRouteDefinition('/cortex/links', {
    prefix: adminPrefix,
  }),

  /**
   * Cortex — Tesseract (owner, 1 Oct 2026): the map of progression
   * openings, one tidy tree per starting chord, named and coloured in the
   * key the query picks. Its own pill, second in the Cortex bar. Static and
   * one segment long, so it is never read as `cortexRow`.
   */
  cortexTesseract: createRouteDefinition<void, TesseractQuery>(
    '/cortex/tesseract',
    { prefix: adminPrefix },
  ),

  /**
   * Tesseract with a progression's Table row open beside the map (an end
   * clicked). A child of the map's route, so the map stays mounted while
   * rows open and close, as Cortex's does.
   */
  cortexTesseractRow: createRouteDefinition<
    { table: string; row: string },
    TesseractQuery
  >('/cortex/tesseract/:table/:row', { prefix: adminPrefix }),

  /**
   * Where the graph lived before it became Cortex. Only the route tree uses
   * it, to send old links (bookmarks, review notes) on to `cortex`.
   */
  legacyGraph: createRouteDefinition('/content/graph', {
    prefix: adminPrefix,
  }),

  /**
   * The Atlas's vocabularies — genres, instruments, and the globe tags nothing
   * has placed yet. Read-only; these lists live in code. Beside the records
   * because that is what they are: the fixed lists records point at.
   */
  contentVocabulary: createRouteDefinition('/content/records/vocabulary', {
    prefix: adminPrefix,
  }),

  /**
   * The Table — the Atlas as rows and columns, one table per category
   * (artists, songs, genres…), inside the Cortex section beside the graph,
   * not under the mirror. The bare URL names no table and opens the
   * section's default view, the graph (`cortex`), its query kept; a link
   * meant for a table uses `tableList`.
   */
  table: createRouteDefinition('/table', { prefix: adminPrefix }),

  /**
   * The Table — one table (`artists`, `records`, `years`…; the ids are in
   * features/admin/table/tablePaths.ts). The query holds the search, sort,
   * filters and status, so a table can be linked as it was left.
   */
  tableList: createRouteDefinition<{ table: string }, TableQuery>(
    '/table/:table',
    { prefix: adminPrefix },
  ),

  /**
   * The Table — one table with a row open. The row lives in the path so that
   * leaving it with unsaved edits is caught by the unsaved-changes guard, and
   * Back closes it. A second generator rather than an optional `:row?`, which
   * would print an absent row as "undefined"; the route tree matches both
   * with one `:table/:row?` so the table keeps its scroll when the row changes.
   */
  tableRow: createRouteDefinition<{ table: string; row: string }, TableQuery>(
    '/table/:table/:row',
    { prefix: adminPrefix },
  ),

  /**
   * Drum Grooves designer — the step-sequenced grooves activity backing tracks,
   * Practice Tracks and the Studio's Grooves tab play. Saving writes repo
   * files (dev server only).
   */
  drumGrooves: createRouteDefinition('/grooves', { prefix: adminPrefix }),

  /** Drum Grooves designer — one groove. */
  drumGroove: createRouteDefinition<{ id: string }>('/grooves/:id', {
    prefix: adminPrefix,
  }),

  /**
   * Bass Lines — chord-relative bass line templates (from ICP Studio), heard
   * over a chart and a drum groove. Saving writes repo files (dev server only).
   */
  bassLines: createRouteDefinition('/bass-lines', { prefix: adminPrefix }),

  /** Bass Lines — one line's editor. */
  bassLine: createRouteDefinition<{ id: string }>('/bass-lines/:id', {
    prefix: adminPrefix,
  }),

  /**
   * Chord Comping — rhythms of chord hits, voiced over any progression and
   * heard with a drum groove. Saving writes repo files (dev server only).
   */
  chordComping: createRouteDefinition('/comping', { prefix: adminPrefix }),

  /**
   * Bands — a lesson style's rhythm section as one item: drums, bass,
   * comping and any keyboard or guitar layers, heard layered over a chart and
   * paired with lesson styles. Saving writes repo files (dev server only).
   */
  bands: createRouteDefinition('/bands', { prefix: adminPrefix }),

  /**
   * Players — the people in the bands, one per instrument per genre to start,
   * each with the grooves, lines, patterns and parts they play.
   */
  players: createRouteDefinition('/players', { prefix: adminPrefix }),

  /** Players — one player. */
  player: createRouteDefinition<{ id: string }>('/players/:id', {
    prefix: adminPrefix,
  }),

  /** Bands — one band's editor. */
  band: createRouteDefinition<{ id: string }>('/bands/:id', {
    prefix: adminPrefix,
  }),

  /** Chord Comping — one pattern's editor. */
  chordCompingPattern: createRouteDefinition<{ id: string }>('/comping/:id', {
    prefix: adminPrefix,
  }),

  /**
   * Parts Library — instrumental parts (piano, bass, guitar…) lessons and the
   * Studio draw on, drum grooves listed alongside. Saving writes repo files
   * (dev server only).
   */
  parts: createRouteDefinition('/parts', { prefix: adminPrefix }),

  /** Parts Library — one part's editor. */
  part: createRouteDefinition<{ id: string }>('/parts/:id', {
    prefix: adminPrefix,
  }),

  /**
   * Music Literacy — the call-and-response lessons on scale degrees (Part 1,
   * Part 2…): the words, the call and the response of every step. Saving
   * writes repo files (dev server) or the content API once it serves them.
   */
  musicLiteracy: createRouteDefinition('/music-literacy', {
    prefix: adminPrefix,
  }),

  /**
   * Music Literacy — one lesson's editor. `?roll=<step>:<segment>` opens a
   * step's words, call or response in the piano roll and staff.
   */
  musicLiteracyLesson: createRouteDefinition<{ id: string }, { roll?: string }>(
    '/music-literacy/:id',
    { prefix: adminPrefix },
  ),

  /**
   * Studio lessons — the Production lessons the Studio's lesson layer runs,
   * the code's and the console's: list, New lesson, and each one's editor.
   * Saving writes repo files (dev server).
   */
  studioLessons: createRouteDefinition('/studio-lessons', {
    prefix: adminPrefix,
  }),

  /** Studio lessons — one lesson's editor. `?step=<id>` opens that step. */
  studioLesson: createRouteDefinition<{ id: string }, { step?: string }>(
    '/studio-lessons/:id',
    { prefix: adminPrefix },
  ),

  /**
   * Parts editor on a lesson step's notes: piano roll / staff, then commit
   * back to the lesson. `index` is the step's position in its section.
   */
  lessonPart: createRouteDefinition<
    { genre: string; level: string },
    { section?: string; index?: string; hands?: string; variant?: string }
  >('/parts/lesson/:genre/:level', { prefix: adminPrefix }),
};

/**
 * The routes for the teacher. `root`/`classrooms` keep the `/teacher` prefix;
 * every per-classroom page lives under the Office, keyed by classroom id
 * (`/office/:classroomId/...`), so the Office and its classrooms share one URL
 * space.
 */
const teacherPrefix = '/teacher';
const officePrefix = '/office';

export const TeacherRoutes = {
  /**
   * The root route for the teacher — now the Teacher Dashboard.
   */
  root: createRouteDefinition(teacherPrefix),

  /**
   * Alias for the dashboard landing (same URL as `root`).
   */
  dashboard: createRouteDefinition(teacherPrefix),

  /**
   * Classroom picker + create/edit/delete/share (doubles as the "all
   * classrooms" selector that a teacher with 2+ classrooms lands on).
   */
  classrooms: createRouteDefinition('/classrooms', {
    prefix: teacherPrefix,
  }),

  /**
   * Retired per-classroom URL space (`/teacher/classroom/:classroomId/*`).
   * Router-only: it redirects to the same page under `/office/:classroomId`.
   */
  legacyClassroom: createRouteDefinition<{
    classroomId: string;
  }>('/classroom/:classroomId/*', {
    prefix: teacherPrefix,
  }),

  /**
   * Per-classroom teacher dashboard. Teachers navigate here from a card on
   * the Office (or directly if they own exactly one classroom).
   */
  classroomDashboard: createRouteDefinition<{
    classroomId: string;
  }>('/:classroomId', {
    prefix: officePrefix,
  }),

  /**
   * The People tab — Teachers, Students, and the Gradebook.
   */
  students: createRouteDefinition<{
    classroomId: string;
  }>('/:classroomId/students', {
    prefix: officePrefix,
  }),

  /** Plan Days overview — the teacher's list of authored Days. */
  plan: createRouteDefinition<{
    classroomId: string;
  }>('/:classroomId/plan', {
    prefix: officePrefix,
  }),

  /** Interactive-session deck wizard — template-first slide deck setup.
   *  Static segment outranks dayEditor's `:dayId` param in route matching. */
  deckWizard: createRouteDefinition<{
    classroomId: string;
  }>('/:classroomId/plan/live-deck', {
    prefix: officePrefix,
  }),

  /** Day editor — authoring surface for a single Day. */
  dayEditor: createRouteDefinition<{
    classroomId: string;
    dayId: string;
  }>('/:classroomId/plan/:dayId', {
    prefix: officePrefix,
  }),

  /** Retired (owner, 2026-11-12): redirects to the Day's editor. */
  dayPreview: createRouteDefinition<{
    classroomId: string;
    dayId: string;
  }>('/:classroomId/plan/:dayId/preview', {
    prefix: officePrefix,
  }),

  /** Calendar — the classroom's scheduled lessons by month / week. */
  annualPlan: createRouteDefinition<{
    classroomId: string;
  }>('/:classroomId/plan/annual', {
    prefix: officePrefix,
  }),

  /** Presentation Mode — the projected board for a Day. */
  present: createRouteDefinition<{
    classroomId: string;
    dayId: string;
  }>('/:classroomId/present/:dayId', {
    prefix: officePrefix,
  }),

  /** Teacher's assignments list for a classroom. */
  assignments: createRouteDefinition<{
    classroomId: string;
  }>('/:classroomId/assignments', {
    prefix: officePrefix,
  }),

  /** Teacher progress grid for a single assignment. */
  assignmentProgress: createRouteDefinition<{
    classroomId: string;
    assignmentId: string;
  }>('/:classroomId/assignments/:assignmentId/progress', {
    prefix: officePrefix,
  }),

  /**
   * Progress — the class's students against its lessons and assignments
   * (the Gradebook's home since the Office overhaul, 2026-11-09).
   */
  progress: createRouteDefinition<{
    classroomId: string;
  }>('/:classroomId/progress', {
    prefix: officePrefix,
  }),

  /** Retired Grades tab — redirects to `progress`. */
  grades: createRouteDefinition<{
    classroomId: string;
  }>('/:classroomId/grades', {
    prefix: officePrefix,
  }),

  /** Teacher live-session dashboard. */
  session: createRouteDefinition<{
    classroomId: string;
    sessionId: string;
  }>('/:classroomId/sessions/:sessionId', {
    prefix: officePrefix,
  }),

  /** Anonymized projector overlay during a live session. */
  projector: createRouteDefinition<{
    classroomId: string;
    sessionId: string;
  }>('/:classroomId/sessions/:sessionId/projector', {
    prefix: officePrefix,
  }),

  /** Teacher-only post-session report. */
  report: createRouteDefinition<{
    classroomId: string;
    sessionId: string;
  }>('/:classroomId/sessions/:sessionId/report', {
    prefix: officePrefix,
  }),

  /** Teacher-only index of ended-session reports. */
  reports: createRouteDefinition<{
    classroomId: string;
  }>('/:classroomId/reports', {
    prefix: officePrefix,
  }),
};

/**
 * Teacher "Office" — the teacher's LMS in the Studio frame (owner,
 * 2026-11-09). Its static pages outrank `/office/:classroomId` in matching.
 */
export const OfficeRoutes = {
  /**
   * The Office: one dashboard (owner, 2026-12-09) — the next class, what
   * needs the teacher, work to review, the week across every class, and the
   * classes themselves.
   */
  root: createRouteDefinition(officePrefix),
  /** The lessons ready to teach (built in: Michael Jackson · Producer). */
  lessons: createRouteDefinition('/lessons', { prefix: officePrefix }),
  /** Saved lessons, seeds, activities, learning goals and themes. */
  library: createRouteDefinition('/library', { prefix: officePrefix }),
};

/**
 * The Office pages the dashboard absorbed (owner, 2026-12-09). Nothing links
 * here any more: the paths stay only so old links and bookmarks redirect to
 * the section that replaced them (`retiredOfficeHref`).
 */
export const RetiredOfficeRoutes = {
  /** Was every class the teacher runs: now the dashboard's Classes. */
  classes: createRouteDefinition('/classes', { prefix: officePrefix }),
  /** Was the week across every class: now the dashboard's week. */
  planner: createRouteDefinition('/planner', { prefix: officePrefix }),
  /** Was the work waiting for the teacher: now the dashboard's inbox. */
  review: createRouteDefinition('/review', { prefix: officePrefix }),
};

/**
 * The routes for the classroom.
 */
const classroomPrefix = '/classrooms';

export const ClassroomRoutes = {
  /**
   * The root route for the classroom.
   */
  root: createRouteDefinition(classroomPrefix),

  /**
   * The route to the classroom picker page.
   */
  picker: createRouteDefinition('/', { prefix: classroomPrefix }),

  /**
   * The route to the classroom collection page.
   */
  home: createRouteDefinition<{
    classroomId: string;
  }>('/:classroomId', {
    prefix: classroomPrefix,
  }),

  /**
   * The route to the classroom collection page.
   */
  collection: createRouteDefinition<{
    classroomId: string;
    collectionId: string;
  }>('/:classroomId/collections/:collectionId', {
    prefix: classroomPrefix,
  }),

  /**
   * The route to the classroom lesson page.
   */
  lesson: createRouteDefinition<{
    classroomId: string;
    collectionId: string;
    lessonId: string;
  }>('/:classroomId/collections/:collectionId/lessons/:lessonId', {
    prefix: classroomPrefix,
  }),

  /**
   * Student and teacher assignments list for a classroom. This URL is the
   * student's view; the teacher's mirror lives at `TeacherRoutes.assignments`.
   */
  assignments: createRouteDefinition<{
    classroomId: string;
  }>('/:classroomId/assignments', {
    prefix: classroomPrefix,
  }),

  /**
   * Student-paced walk of an assignment whose kind is 'day' — renders the
   * PublishedDay snapshot with `InteractionInput` bindings.
   */
  assignmentDayRun: createRouteDefinition<{
    classroomId: string;
    assignmentId: string;
  }>('/:classroomId/assignments/:assignmentId/run', {
    prefix: classroomPrefix,
  }),

  /**
   * Read-only view for assignments whose kind is 'instructions' — student
   * marks it done manually.
   */
  assignmentInstructions: createRouteDefinition<{
    classroomId: string;
    assignmentId: string;
  }>('/:classroomId/assignments/:assignmentId/instructions', {
    prefix: classroomPrefix,
  }),

  /** Student live-session view. */
  live: createRouteDefinition<{
    classroomId: string;
    sessionId: string;
  }>('/:classroomId/live/:sessionId', {
    prefix: classroomPrefix,
  }),
};

const legalPrefix = '/documents';
export const LegalRoutes = {
  /**
   * The root route for the legal documents.
   */
  root: createRouteDefinition(legalPrefix),

  /**
   * The route to the privacy policy.
   */
  privacyPolicy: createRouteDefinition('/privacy', { prefix: legalPrefix }),

  /**
   * The route to the terms of service.
   */
  termsOfService: createRouteDefinition('/terms', { prefix: legalPrefix }),

  /**
   * The route to the licensing policy.
   */
  licensing: createRouteDefinition('/licensing', { prefix: legalPrefix }),
};

export const ExternalLinks = {
  LandingPage: createLinkDefinition('https://musicatlas.io'),
};

const studioPrefix = '/studio';

export const StudioRoutes = {
  root: createRouteDefinition(studioPrefix),

  picker: createRouteDefinition('/', { prefix: studioPrefix }),

  /**
   * The DAW editor: `/studio` itself (owner, 2026-10-24; the Studio Dashboard
   * and its Templates / Demos tabs are gone). The old `/studio/editor`
   * forwards here with its query, so links and bookmarks still open.
   */
  editor: createRouteDefinition(studioPrefix),

  /** Where the editor used to live, kept only to forward old links. */
  legacyEditor: createRouteDefinition('/editor', { prefix: studioPrefix }),

  /** The Production tab — step-by-step DAW lessons, each opening the editor. */
  production: createRouteDefinition('/production', { prefix: studioPrefix }),

  /**
   * The editor alone, framed in a lesson's Group Practice slide
   * (slides/studio): a tutorial, and the class's follow params.
   */
  slide: createRouteDefinition<
    void,
    {
      tutorial: string;
      follow?: string;
      session?: string;
      lead?: string;
      watch?: string;
      activityRef?: string;
    }
  >('/slide', { prefix: studioPrefix }),
};

const gamesPrefix = '/arcade';

export const GameRoutes = {
  root: createRouteDefinition(gamesPrefix),

  picker: createRouteDefinition('/', { prefix: gamesPrefix }),

  chroma: createRouteDefinition('/chroma', { prefix: gamesPrefix }),

  boardChoice: createRouteDefinition('/board-choice', { prefix: gamesPrefix }),

  chordConnection: createRouteDefinition('/chord-connection', {
    prefix: gamesPrefix,
  }),

  chordPress: createRouteDefinition('/chord-press', { prefix: gamesPrefix }),

  playAlong: createRouteDefinition('/play-along', { prefix: gamesPrefix }),

  foli: createRouteDefinition('/foli', { prefix: gamesPrefix }),

  majorArcanum: createRouteDefinition('/major-arcanum', {
    prefix: gamesPrefix,
  }),

  constellations: createRouteDefinition('/constellations', {
    prefix: gamesPrefix,
  }),

  grooveLab: createRouteDefinition('/groove-lab', { prefix: gamesPrefix }),

  waveSculptor: createRouteDefinition('/wave-sculptor', {
    prefix: gamesPrefix,
  }),

  harmonicStrings: createRouteDefinition('/harmonic-strings', {
    prefix: gamesPrefix,
  }),

  signalFlow: createRouteDefinition('/signal-flow', {
    prefix: gamesPrefix,
  }),

  echo: createRouteDefinition('/echo', { prefix: gamesPrefix }),

  jamLobby: createRouteDefinition('/jam', { prefix: gamesPrefix }),

  jamLocal: createRouteDefinition('/jam/local', { prefix: gamesPrefix }),

  jamRoom: createRouteDefinition<{ roomId: string }>('/jam/:roomId', {
    prefix: gamesPrefix,
  }),
};

const homePrefix = '/home';

export const ProfileRoutes = {
  root: createRouteDefinition(homePrefix),

  profile: createRouteDefinition('/user', { prefix: homePrefix }),

  awards: createRouteDefinition('/user/awards', { prefix: homePrefix }),

  settings: createRouteDefinition('/user/settings', { prefix: homePrefix }),

  settingsSection: createRouteDefinition<{ section: string }>(
    '/user/settings/:section',
    { prefix: homePrefix },
  ),

  plan: createRouteDefinition('/user/plan', { prefix: homePrefix }),
};

const userPrefix = '/user';

export const UserRoutes = {
  root: createRouteDefinition(userPrefix),
};

const settingsPrefix = '/settings';

export const SettingsRoutes = {
  root: createRouteDefinition(settingsPrefix),

  section: createRouteDefinition<{ section: string }>('/:section', {
    prefix: settingsPrefix,
  }),
};

/**
 * The Learn onboarding (owner, 2026-11-04): what they play, how much they
 * know, what they love, why they're here, how often. `?edit=1` opens it with
 * their answers to change; `&step=` on one question.
 */
export const WelcomeRoutes = {
  root: createRouteDefinition<
    void,
    { edit?: string; step?: string; continue?: string }
  >('/welcome'),
};

const learnPrefix = '/learn';

/** A Theory lesson's chapter: O(verview) on keyboard, A Melody, B Chords,
 *  D Practice Track (C is the genre flows', which guitar is built on). A
 *  chapter the lesson lacks opens its first. */
export type LearnSection = 'O' | 'A' | 'B' | 'C' | 'D';

export const LearnRoutes = {
  /**
   * Learn: shelves of courses and songs in Suno's layout (owner,
   * 2026-11-04), a topic at a time. `?i=keyboard|guitar|bass|ukulele|audio`
   * picks it, `&c=<section>` opens a section's courses whole, `?q=` searches.
   */
  root: createRouteDefinition(learnPrefix),

  // The instrument is the first segment: /learn/keyboard/… and
  // /learn/guitar/…. Theory tiles go by their slug ('ionian', 'ionian#5',
  // encoded here). The tabs' pages (/learn/keyboard/songs…) are static, so
  // they outrank '/:mode'; so do 'relative', 'parallel' and 'genre' (the
  // genre courses, /learn/keyboard/genre/pop).

  /** The Learn page on keyboard (owner, 2026-10-24). */
  keyboard: createRouteDefinition('/keyboard', { prefix: learnPrefix }),

  /** Learn → Audio: not tied to an instrument, so no instrument segment. */
  audio: createRouteDefinition('/audio', { prefix: learnPrefix }),

  /** A course's page: its lessons in order. Static anatomy paths outrank it. */
  audioCourse: createRouteDefinition<{ module: string }>('/audio/:module', {
    prefix: learnPrefix,
  }),

  /**
   * A lab in the Audio section, opening where the student left off;
   * `?topic=<id>&step=predict|reveal|try` opens any of it.
   */
  audioLesson: createRouteDefinition<
    { module: string; lesson: string },
    { topic?: string; step?: 'predict' | 'reveal' | 'try' }
  >('/audio/:module/:lesson', { prefix: learnPrefix }),

  /**
   * Audio → Piano Anatomy; `?tab=build`, `?kind=upright` and `?part=<term>`
   * open any of it. Static, so it outranks '/audio/:module/:lesson'. Every
   * lesson under /audio/anatomy moved from Technique (anatomyMoves.ts).
   */
  pianoAnatomy: createRouteDefinition<
    void,
    { tab?: 'build'; kind?: 'upright'; part?: string }
  >('/audio/anatomy/piano', { prefix: learnPrefix }),

  /** A trial song lesson, registered in DEV only. Static, like Piano Anatomy. */
  linusAndLucy: createRouteDefinition('/keyboard/technique/linus-and-lucy', {
    prefix: learnPrefix,
  }),

  /** Audio → Keyboard Anatomy; `?tab=build`, `?part=<term>`. Static. */
  keyboardAnatomy: createRouteDefinition<
    void,
    { tab?: 'build'; part?: string }
  >('/audio/anatomy/keyboard', { prefix: learnPrefix }),

  /** Audio → Synth Anatomy; `?tab=build`, `?part=<term>`. Static. */
  synthAnatomy: createRouteDefinition<void, { tab?: 'build'; part?: string }>(
    '/audio/anatomy/synth',
    { prefix: learnPrefix },
  ),

  /** Audio → Headphone Anatomy. */
  headphoneAnatomy: createRouteDefinition<
    void,
    { tab?: 'build'; part?: string }
  >('/audio/anatomy/headphones', { prefix: learnPrefix }),

  /** Audio → Microphone Anatomy. */
  microphoneAnatomy: createRouteDefinition<
    void,
    { tab?: 'build'; part?: string }
  >('/audio/anatomy/microphone', { prefix: learnPrefix }),

  /** Audio → Combo Amp Anatomy. */
  comboAmpAnatomy: createRouteDefinition<
    void,
    { tab?: 'build'; kind?: 'solid-state'; part?: string }
  >('/audio/anatomy/combo-amp', { prefix: learnPrefix }),

  /** A Theory tile's keyboard overview: the keys. */
  keyboardOverview: createRouteDefinition<{
    mode: string;
  }>('/keyboard/:mode', { prefix: learnPrefix }),

  /** A key's keyboard lesson; `?section=O|A|B` opens that chapter. */
  keyboardLesson: createRouteDefinition<
    { mode: string; key: string },
    { section?: LearnSection }
  >('/keyboard/:mode/:key', { prefix: learnPrefix }),

  /** A genre course's overview, on keyboard (was /curriculum/:genre). */
  genreCourse: createRouteDefinition<{
    genre: string;
  }>('/keyboard/genre/:genre', { prefix: learnPrefix }),

  /** A genre course's level; `?section=A|B|C|D` opens that chapter. */
  genreLesson: createRouteDefinition<
    { genre: string; level: string },
    { section?: LearnSection }
  >('/keyboard/genre/:genre/:level', { prefix: learnPrefix }),

  /** The seven diatonic modes of one major key, on keyboard. */
  relativeOverview: createRouteDefinition<{
    key: string;
  }>('/keyboard/relative/:key', { prefix: learnPrefix }),

  /** The seven diatonic modes on one tonic, on keyboard. */
  parallelOverview: createRouteDefinition<{
    key: string;
  }>('/keyboard/parallel/:key', { prefix: learnPrefix }),

  /** The Learn page on guitar (owner, 2026-10-24). */
  guitar: createRouteDefinition('/guitar', { prefix: learnPrefix }),

  /**
   * Audio → Guitar Anatomy; `?tab=build`, `?kind=acoustic` and
   * `?part=<term>` open any of it.
   */
  guitarAnatomy: createRouteDefinition<
    void,
    { tab?: 'build'; kind?: 'acoustic'; part?: string }
  >('/audio/anatomy/guitar', { prefix: learnPrefix }),

  /**
   * Technique → Guitar Harmonics; `?tab=ratios|geometry|play` opens that
   * activity. Static, so it outranks the lessons' '/guitar/:mode/:key'.
   */
  guitarHarmonics: createRouteDefinition<
    void,
    { tab?: 'ratios' | 'geometry' | 'play' }
  >('/guitar/technique/harmonics', { prefix: learnPrefix }),

  /**
   * The seven modes of one major key on guitar: its seven positions on the
   * neck, named Ionian … Locrian. Static 'relative', so it outranks
   * '/guitar/:mode/:key'.
   */
  guitarRelativeOverview: createRouteDefinition<{
    key: string;
  }>('/guitar/relative/:key', { prefix: learnPrefix }),

  /** A Theory tile's guitar overview: the keys, the scale box. */
  guitarOverview: createRouteDefinition<{
    mode: string;
  }>('/guitar/:mode', { prefix: learnPrefix }),

  /**
   * A key's guitar lesson; `?section=A|B|D` opens that chapter, `O` (a
   * diatonic mode's default) its Overview.
   */
  guitarLesson: createRouteDefinition<
    { mode: string; key: string },
    { section?: LearnSection }
  >('/guitar/:mode/:key', { prefix: learnPrefix }),

  /** The Learn page on bass: Theory, from The Bass Atlas (2026-10-27). */
  bass: createRouteDefinition('/bass', { prefix: learnPrefix }),

  /**
   * Audio → Bass Anatomy; `?tab=build`, `?kind=acoustic` and
   * `?part=<term>` open any of it.
   */
  bassAnatomy: createRouteDefinition<
    void,
    { tab?: 'build'; kind?: 'acoustic'; part?: string }
  >('/audio/anatomy/bass', { prefix: learnPrefix }),

  /** A Theory tile's bass overview: the keys. */
  bassOverview: createRouteDefinition<{
    mode: string;
  }>('/bass/:mode', { prefix: learnPrefix }),

  /** A key's bass lesson; `?section=A|B|D` opens that chapter. */
  bassLesson: createRouteDefinition<
    { mode: string; key: string },
    { section?: LearnSection }
  >('/bass/:mode/:key', { prefix: learnPrefix }),

  /** The Learn page on ukulele: Theory, from The Ukulele Atlas (2026-10-27). */
  ukulele: createRouteDefinition('/ukulele', { prefix: learnPrefix }),

  /**
   * Audio → Ukulele Anatomy; `?tab=build` and `?part=<term>` open any of it.
   */
  ukuleleAnatomy: createRouteDefinition<void, { tab?: 'build'; part?: string }>(
    '/audio/anatomy/ukulele',
    { prefix: learnPrefix },
  ),

  /** A Theory tile's ukulele overview: the keys. */
  ukuleleOverview: createRouteDefinition<{
    mode: string;
  }>('/ukulele/:mode', { prefix: learnPrefix }),

  /** A key's ukulele lesson; `?section=A|B|D` opens that chapter. */
  ukuleleLesson: createRouteDefinition<
    { mode: string; key: string },
    { section?: LearnSection }
  >('/ukulele/:mode/:key', { prefix: learnPrefix }),
};

const connectPrefix = '/connect';

export const ConnectRoutes = {
  root: createRouteDefinition(connectPrefix),
};

const libraryPrefix = '/library';

/**
 * The Library (owner, 2026-11-11, Samply's): the student's Studio sessions,
 * heard without opening the Studio, and their projects, folders of
 * sessions. A session opens in the Studio: it has no page of its own
 * here. `q` searches.
 */
export const LibraryRoutes = {
  root: createRouteDefinition<void, { q?: string }>(libraryPrefix),
  /** A project: a folder of sessions. */
  project: createRouteDefinition<{ projectId: string }>(
    '/projects/:projectId',
    {
      prefix: libraryPrefix,
    },
  ),
};

const globePrefix = '/globe';

/**
 * The Globe: the interactive map and its timeline, one full-window page
 * (owner, 2026-10-29; the /atlas dashboard and its addresses are gone).
 */
export const GlobeRoutes = {
  root: createRouteDefinition(globePrefix),
  /** The Globe's map alone, framed in a lesson slide (slides/globe). */
  slide: createRouteDefinition<
    void,
    { path?: string; at?: string; left?: string; foot?: string }
  >(`${globePrefix}/slide`),
};

const songsPrefix = '/songs';

export const SongRoutes = {
  root: createRouteDefinition(songsPrefix),
  // The static segments must be declared — and registered — before the
  // `:songId` route, or it swallows them.
  setLists: createRouteDefinition('/setlists', { prefix: songsPrefix }),
  setList: createRouteDefinition<{ setListId: string }>(
    '/setlists/:setListId',
    {
      prefix: songsPrefix,
    },
  ),
  setListPrint: createRouteDefinition<{ setListId: string }>(
    '/setlists/:setListId/print',
    { prefix: songsPrefix },
  ),
  song: createRouteDefinition<{ songId: string }>('/:songId', {
    prefix: songsPrefix,
  }),
};

const searchPrefix = '/search';

/**
 * Global content search page. `q` deep-links a query (e.g. `/search?q=redbone`).
 */
export const SearchRoutes = {
  root: createRouteDefinition<void, { q?: string }>(searchPrefix),
};

const curriculumPrefix = '/curriculum';

export const CurriculumRoutes = {
  root: createRouteDefinition(curriculumPrefix),

  /** Piano Fundamentals' course page (Learn → Technique). */
  pianoFundamentals: createRouteDefinition('/piano-fundamentals', {
    prefix: curriculumPrefix,
  }),

  /** A lesson of the Piano Fundamentals course (owner, 2026-11-05). */
  fundamentalsLesson: createRouteDefinition<{ lessonId: string }>(
    '/piano-fundamentals/:lessonId',
    { prefix: curriculumPrefix },
  ),

  /** The old course's sections (1–7): they redirect to its lessons. */
  fundamentalsSection: createRouteDefinition<{ sectionId: string }>(
    '/piano-fundamentals/:sectionId',
    { prefix: curriculumPrefix },
  ),

  appliedTheoryFundamentals: createRouteDefinition(
    '/applied-theory-fundamentals',
    { prefix: curriculumPrefix },
  ),

  appliedTheoryFundamentalsLesson: createRouteDefinition<{ key: string }>(
    '/applied-theory-fundamentals/:key',
    { prefix: curriculumPrefix },
  ),

  // Legacy: guitar lived here as a twin of Applied Theory Fundamentals. It is
  // now Learn → Theory → Ionian (Major) on guitar (LearnRoutes.guitarOverview /
  // guitarLesson); these paths only redirect there, so old links keep
  // working.
  guitarAppliedTheoryFundamentals: createRouteDefinition(
    '/guitar/applied-theory-fundamentals',
    { prefix: curriculumPrefix },
  ),

  guitarAppliedTheoryFundamentalsLesson: createRouteDefinition<{
    key: string;
  }>('/guitar/applied-theory-fundamentals/:key', {
    prefix: curriculumPrefix,
  }),

  // Music Literacy: call-and-response lessons on scale degrees (Learn →
  // Start Here).
  musicLiteracy: createRouteDefinition('/music-literacy', {
    prefix: curriculumPrefix,
  }),

  /**
   * Part 3, Hear It with Your Band: a Band plays the student's progression
   * in the Studio. A static segment, so it ranks above a lesson's ':id'.
   */
  musicLiteracyBand: createRouteDefinition(
    '/music-literacy/hear-it-with-your-band',
    { prefix: curriculumPrefix },
  ),

  /** A lesson; `?step=<tag>` opens it on that step (Continue). */
  musicLiteracyLesson: createRouteDefinition<{ id: string }, { step?: string }>(
    '/music-literacy/:id',
    { prefix: curriculumPrefix },
  ),
};
