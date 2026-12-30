/* eslint-disable */
/* tslint:disable */
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

export type DeleteApiAdminContentItemsByIdData = any;

export interface DeleteApiAdminContentItemsByIdParams {
  force?: string;
  id: string;
}

export type DeleteApiAdminFreeAccessByIdData = any;

export interface DeleteApiStudioProjectsByIdData {
  deletedAt: Date;
  id: string;
}

export type DeleteAuthSessionData = any;

export interface DeleteClassroomsByIdStudentsByStudentIdData {
  id: string;
  removed: boolean;
  removedAt: Date;
}

export interface DeleteClassroomsByIdTeachersByTeacherIdData {
  removed: true;
  teacherId: string;
}

export interface DeleteCollectionsByIdData {
  deletedCollectionId: string;
  success: boolean;
}

export interface DeleteRoomsByIdData {
  closedAt: (Date) | null;
  id: string;
  status: string;
}

export interface DeleteStudentsByIdData {
  id: string;
  removed: boolean;
  removedAt: Date;
}

export interface DeleteTeachersByIdData {
  id: string;
  removed: boolean;
  removedAt: Date;
}

export interface DeleteTeachersInvitationsByIdData {
  id: string;
  revoked: boolean;
}

export type GetApiAdminContentCapabilitiesData = any;

export type GetApiAdminContentDerivationHealthData = any;

export type GetApiAdminContentExportData = any;

export interface GetApiAdminContentExportParams {
  cursor?: string;
  kind:
    | 'globe_event'
    | 'globe_city'
    | 'song'
    | 'artist_location'
    | 'activity_flow'
    | 'fundamentals_flow'
    | 'artist'
    | 'release'
    | 'studio'
    | 'label'
    | 'genre'
    | 'subgenre'
    | 'instrument'
    | 'chord_progression';
  limit?: string;
  omit?: string;
  view?: string;
}

export type GetApiAdminContentItemsByIdData = any;

export type GetApiAdminContentItemsData = any;

export type GetApiAdminContentItemsLookupData = any;

export interface GetApiAdminContentItemsLookupParams {
  kind:
    | 'globe_event'
    | 'globe_city'
    | 'song'
    | 'artist_location'
    | 'activity_flow'
    | 'fundamentals_flow'
    | 'artist'
    | 'release'
    | 'studio'
    | 'label'
    | 'genre'
    | 'subgenre'
    | 'instrument'
    | 'chord_progression';
  /** @minLength 1 */
  slug: string;
}

export interface GetApiAdminContentItemsParams {
  cursor?: string;
  kind:
    | 'globe_event'
    | 'globe_city'
    | 'song'
    | 'artist_location'
    | 'activity_flow'
    | 'fundamentals_flow'
    | 'artist'
    | 'release'
    | 'studio'
    | 'label'
    | 'genre'
    | 'subgenre'
    | 'instrument'
    | 'chord_progression';
  /** @pattern ^[1-9][0-9]*$ */
  limit?: string;
  search?: string;
  status?: 'draft' | 'published' | 'archived';
}

export type GetApiAdminContentOverviewData = any;

export type GetApiAdminContentPendingData = any;

export interface GetApiAdminContentPendingParams {
  kind?:
    | 'globe_event'
    | 'globe_city'
    | 'song'
    | 'artist_location'
    | 'activity_flow'
    | 'fundamentals_flow'
    | 'artist'
    | 'release'
    | 'studio'
    | 'label'
    | 'genre'
    | 'subgenre'
    | 'instrument'
    | 'chord_progression';
}

export type GetApiAdminContentReleasesData = any;

export interface GetApiAdminContentReleasesParams {
  kind?:
    | 'globe_event'
    | 'globe_city'
    | 'song'
    | 'artist_location'
    | 'activity_flow'
    | 'fundamentals_flow'
    | 'artist'
    | 'release'
    | 'studio'
    | 'label'
    | 'genre'
    | 'subgenre'
    | 'instrument'
    | 'chord_progression';
}

export type GetApiAdminContentTemplateByKindData = any;

export interface GetApiAdminContentTemplateByKindParams {
  kind:
    | 'globe_event'
    | 'globe_city'
    | 'song'
    | 'artist_location'
    | 'activity_flow'
    | 'fundamentals_flow'
    | 'artist'
    | 'release'
    | 'studio'
    | 'label'
    | 'genre'
    | 'subgenre'
    | 'instrument'
    | 'chord_progression';
  slug?: string;
}

export type GetApiAdminContentValidateByKindData = any;

export type GetApiAdminDatabaseQueryDeltaData = any;

export interface GetApiAdminDatabaseQueryDeltaParams {
  includeInternal?: string;
  limit?: string;
}

export type GetApiAdminDatabaseQueryStatsData = any;

export interface GetApiAdminDatabaseQueryStatsParams {
  includeInternal?: string;
  limit?: string;
}

export type GetApiAdminFreeAccessData = any;

export type GetApiAdminTelemetryApiPerformanceData = any;

export interface GetApiAdminTelemetryApiPerformanceParams {
  from?: string;
  method?: string;
  route?: string;
  statusClass?: string;
  to?: string;
}

export type GetApiAdminTelemetryAudioData = any;

export interface GetApiAdminTelemetryAudioParams {
  from?: string;
  to?: string;
}

export type GetApiAdminTelemetryErrorsData = any;

export interface GetApiAdminTelemetryErrorsParams {
  category?: string;
  from?: string;
  limit?: string;
  to?: string;
}

export type GetApiAdminTelemetryOverviewData = any;

export interface GetApiAdminTelemetryOverviewParams {
  from?: string;
  to?: string;
}

export type GetApiAdminTelemetryProductFunnelData = any;

export interface GetApiAdminTelemetryProductFunnelParams {
  from?: string;
  to?: string;
}

export type GetApiAdminTelemetryRoutingData = any;

export interface GetApiAdminTelemetryRoutingParams {
  from?: string;
  to?: string;
}

export type GetApiAdminUsersData = any;

export interface GetApiAdminUsersParams {
  role?: 'admin' | 'teacher' | 'student' | 'editor' | 'artist';
  search?: string;
}

export type GetApiBillingConfigData = any;

export type GetApiBillingCreditsBalanceData = any;

export type GetApiBillingSubscriptionData = any;

export interface GetApiBioData {
  /** @maxItems 64 */
  focus: string[];
  /** @maxItems 64 */
  genres: string[];
  /** @maxItems 64 */
  instruments: string[];
  visibility: 'public' | 'private';
}

export type GetApiCronCleanupContentBundlesData = any;

export type GetApiCronCleanupPendingAssetsData = any;

export type GetApiCronCleanupTelemetryData = any;

export type GetApiCronCloseStaleRoomsData = any;

export type GetApiExperienceBoostData = any;

export type GetApiExperienceSummaryData = any;

export interface GetApiExperienceSummaryParams {
  days?: string | number;
}

export type GetApiGameOptionsData = any;

export type GetApiMeSubscriptionData = any;

export type GetApiProgressLessonData = any;

export interface GetApiProgressLessonParams {
  lessonId: string;
  lessonVersion: string | number;
}

export type GetApiProgressSummaryData = any;

export interface GetApiStudioAssetsByIdUrlData {
  expiresAt: Date;
  url: string;
}

export interface GetApiStudioProjectsByIdData {
  bpm: number;
  collaborators: string[];
  composerName: string | null;
  createdAt: Date;
  id: string;
  libraryGenre: string | null;
  libraryInstruments: string[];
  libraryStatus: string | null;
  name: string;
  prism: {
    genre: string;
    rhythmName: string;
    rootNote: number | null;
    swing: number;
  };
  tracks: {
    activeEffects: string[];
    audioClips: {
      assetId: string;
      duration: number;
      fadeInTicks?: number;
      fadeOutTicks?: number;
      gain?: number;
      offsetSeconds?: number;
      startTick: number;
    }[] &
      {
        assetId: string;
        duration: number;
        fadeInTicks: number;
        fadeOutTicks: number;
        gain: number;
        id: string;
        offsetSeconds: number;
        startTick: number;
      }[];
    color: string;
    id: string;
    instrument: string;
    midiClips: {
      events: {
        channels: number[];
        durations: number[];
        notes: number[];
        startTickDeltas: number[];
        velocities: number[];
      };
      id: string;
      name?: string;
      startTick: number;
    }[];
    mute: boolean;
    name: string;
    ordinal: number;
    pan: number;
    settings?: {
      drumPads?: any;
      effects?: any;
      gmProgram?: number;
      guitarChain?: any;
      vocalChain?: any;
    };
    solo: boolean;
    type: 'midi' | 'audio';
    volume: number;
  }[];
  updatedAt: Date;
}

export type GetApiStudioProjectsData = {
  bpm: number;
  collaborators: string[];
  composerName: string | null;
  createdAt: Date;
  id: string;
  libraryGenre: string | null;
  libraryInstruments: string[];
  libraryStatus: string | null;
  name: string;
  updatedAt: Date;
}[];

export interface GetApiStudioTurnCredentialsData {
  expiresAt: Date;
  iceServers: {
    credential?: string;
    urls: string | string[];
    username?: string;
  }[];
}

export type GetAtlasCitiesData = any;

export type GetAtlasErasData = any;

export type GetAtlasEventsData = any;

export interface GetAtlasEventsParams {
  limit?: string | number;
}

export type GetAtlasModulesData = any;

export type GetAtlasRegionsData = any;

export type GetAtlasSearchData = any;

export interface GetAtlasSearchParams {
  q: string;
}

export interface GetAuthMeData {
  auth0Sub: string | null;
  avatarConfig: null;
  avatarUrl: string | null;
  birthDate: (Date) | null;
  createdAt: Date;
  email: string | null;
  fullName: string | null;
  id: string;
  nickname: string;
  organizations: {
    createdAt: Date;
    id: string;
    organization: {
      auth0OrgId: string | null;
      id: string;
      name: string;
      slug: string | null;
    };
    organizationId: string;
    role: string;
    status: string;
    updatedAt: Date;
  }[];
  role: string;
  school: string | null;
  updatedAt: Date;
  username: string | null;
}

export type GetAuthSessionEventsData = any;

export type GetClassroomsByIdAssignmentsByAssignmentIdProgressData = {
  artifactRef: null;
  assignmentId: string;
  enrollmentId: string;
  status: 'not_started' | 'in_progress' | 'done';
  updatedAt: Date;
}[];

export type GetClassroomsByIdAssignmentsData = {
  atlasRef: null;
  classroomId: string;
  createdAt: Date;
  dueAt: (Date) | null;
  id: string;
  instructions: string | null;
  kind: 'day' | 'atlas' | 'instructions';
  publishedDayId: string | null;
  status: 'open' | 'closed';
  title: string;
}[];

export interface GetClassroomsByIdData {
  code: string;
  codeExpiresAt: (Date) | null;
  description?: string | null;
  id: string;
  name: string;
  teacherName: string;
  year: number;
}

export type GetClassroomsByIdEnrollmentsData = {
  accountId: string;
  approvedAt: (Date) | null;
  classroomId: string;
  displayName: string;
  id: string;
  joinedAt: Date;
  removedAt: (Date) | null;
  status: 'pending' | 'active' | 'removed';
}[];

export interface GetClassroomsByIdEnrollmentsParams {
  id: string;
  status?: 'all' | 'pending' | 'active' | 'removed';
}

export interface GetClassroomsByIdSessionsBySessionIdData {
  classroomId: string;
  code: string;
  endedAt: (Date) | null;
  id: string;
  publishedDayId: string;
  startedAt: Date;
  state: any;
  status: 'live' | 'ended';
  teacherId: string;
}

export interface GetClassroomsByIdTeachersData {
  owner: {
    email: string | null;
    fullName: string | null;
    nickname: string;
    teacherId: string;
  };
  teachers: {
    createdAt: Date;
    email: string | null;
    fullName: string | null;
    id: string;
    nickname: string;
    role: 'viewer' | 'editor';
    teacherId: string;
    username: string | null;
  }[];
}

export type GetClassroomsData = {
  closedAt?: (Date) | null;
  code: string;
  createdAt: Date;
  description?: string | null;
  id: string;
  name: string;
  studentCount: number;
  teacherId: string;
  year: number;
}[];

export interface GetClassroomsDetailsByCodeData {
  code: string;
  description?: string | null;
  name: string;
  teacherName: string;
  year: number;
}

export interface GetClassroomsParams {
  status?: 'all' | 'open' | 'closed';
}

export interface GetCollectionsByIdData {
  color: string | null;
  createdAt: Date;
  description: string | null;
  id: string;
  name: string;
  updatedAt: Date;
}

export type GetCollectionsData = {
  color: string | null;
  createdAt: Date;
  description: string | null;
  id: string;
  name: string;
  updatedAt: Date;
}[];

export type GetNotesData = {
  key: string;
  midi: number;
  noteName: string;
  noteNameFlat: string | null;
  noteNameSharp: string | null;
  octave: number;
  offset: number;
}[];

export interface GetPrismChordsByNameData {
  chord: number[];
}

export interface GetPrismChordsData {
  chords: string[];
}

export interface GetPrismChordsProgressionsData {
  keys: string[];
}

export interface GetPrismContoursStartData {
  contours: object;
}

export interface GetPrismDrumsGroovesData {
  grooves: object;
}

export interface GetPrismIntervalsData {
  intervals: object;
}

export interface GetPrismModesByModeChordsData {
  chords: object;
}

export interface GetPrismModesByModeChordsDataData {
  chords: object;
}

export interface GetPrismModesByModeData {
  steps: number[];
}

export interface GetPrismModesData {
  modes: object;
}

export interface GetPrismModesFamilyByFamilyData {
  modes: object;
}

export interface GetPrismModesFamilyData {
  families: ('diatonic' | 'harmonic minor' | 'melodic minor' | 'harmonic major' | 'double harmonic')[];
}

export interface GetPrismRhythmsBassData {
  bassRhythms: object;
}

export interface GetPrismRhythmsPhrasesData {
  phrases: object;
}

export interface GetPrismRhythmsStylingData {
  styling: object;
}

export interface GetPrismScaleDegreesData {
  scaleDegrees: string[];
}

export interface GetRoomsByIdOrCodeData {
  code: string;
  createdAt: Date;
  hostId: string;
  hostName: string;
  id: string;
  maxParticipants: number;
  name: string;
  partykitHost: string;
  partykitRoom: string;
  status: string;
  type: string;
}

export type GetRoomsData = {
  code: string;
  createdAt: Date;
  hostId: string;
  hostName: string;
  id: string;
  name: string;
  status: string;
  type: string;
}[];

export interface GetRoomsParams {
  status?: 'active' | 'closed';
  type?: 'daw' | 'jam';
}

export interface GetStudentsByIdData {
  birthDate: (Date) | null;
  classroomCount: number;
  createdAt: Date;
  email: string | null;
  fullName: string | null;
  id: string;
  nickname: string;
  removedAt: (Date) | null;
  school: string | null;
  updatedAt: Date;
  username: string | null;
}

export type GetStudentsData = {
  avatarConfig?: null;
  classroomCount: number;
  classroomStudentId?: string;
  createdAt: Date;
  email: string | null;
  id: string;
  joinedAt?: Date;
  nickname: string;
  removedAt?: (Date) | null;
  removedFromClassroom?: (Date) | null;
  school: string | null;
  username: string | null;
}[];

export interface GetStudentsParams {
  classroomId?: string;
  name?: string;
  status?: 'all' | 'active' | 'removed';
  username?: string;
}

export type GetTeachersData = {
  classroomCount: number;
  createdAt: Date;
  email: string | null;
  fullName: string | null;
  id: string;
  nickname: string;
  removedAt?: (Date) | null;
  school: string | null;
}[];

export interface GetTeachersInvitationsByCodeData {
  code: string;
  createdAt: Date;
  email: string;
  expiresAt?: (Date) | null;
  id: string;
  viewCount: number;
}

export type GetTeachersInvitationsData = {
  code: string;
  consumedAt?: (Date) | null;
  createdAt: Date;
  email: string;
  expiresAt?: (Date) | null;
  id: string;
  lastViewedAt?: (Date) | null;
  viewCount: number;
}[];

export interface GetTeachersInvitationsParams {
  status?: 'all' | 'active' | 'expired' | 'consumed';
}

export interface GetTeachersParams {
  email?: string;
  name?: string;
  status?: 'all' | 'active' | 'removed';
}

export type PatchApiAdminFreeAccessByIdData = any;

export interface PatchApiAdminFreeAccessByIdPayload {
  duration: 'perpetual' | 'temporary';
  expiresAt?: string | null;
}

export type PatchApiAdminUsersByIdRoleData = any;

export interface PatchApiAdminUsersByIdRolePayload {
  role: 'teacher' | 'student' | 'editor' | 'artist';
}

export type PatchApiGameOptionsByGameData = any;

export interface PatchApiGameOptionsByGamePayload {
  options: object;
}

export type PatchApiProgressActivityData = any;

export interface PatchApiProgressActivityPayload {
  activityDefId: string;
  activityInstanceId: string;
  attemptsDelta?: number;
  lessonId: string;
  lessonVersion: number;
  mode: string;
  resumePayloadJson?: any;
  root: string;
  score?: number | null;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
}

export type PatchApiProgressLessonStateData = any;

export interface PatchApiProgressLessonStatePayload {
  currentActivityInstanceId: string | null;
  lessonId: string;
  lessonVersion: number;
}

export interface PatchApiStudioProjectsByIdMetaData {
  collaborators: string[];
  libraryGenre: string | null;
  libraryInstruments: string[];
  libraryStatus: string | null;
}

export interface PatchApiStudioProjectsByIdMetaPayload {
  /** @maxItems 64 */
  collaborators?: string[];
  libraryGenre?: string | null;
  /** @maxItems 10 */
  libraryInstruments?: string[];
  libraryStatus?: string | null;
}

export interface PatchClassroomsByIdAssignmentsByAssignmentIdData {
  atlasRef: null;
  classroomId: string;
  createdAt: Date;
  dueAt: (Date) | null;
  id: string;
  instructions: string | null;
  kind: 'day' | 'atlas' | 'instructions';
  publishedDayId: string | null;
  status: 'open' | 'closed';
  title: string;
}

export interface PatchClassroomsByIdAssignmentsByAssignmentIdPayload {
  dueAt?: string | null;
  instructions?: string | null;
  status?: 'open' | 'closed';
  /** @minLength 1 */
  title?: string;
}

export interface PatchClassroomsByIdData {
  code: string;
  description: string | null;
  id: string;
  name: string;
  teacherId: string;
  updatedAt: Date;
  year: number;
}

export interface PatchClassroomsByIdEnrollmentsByEnrollmentIdData {
  accountId: string;
  approvedAt: (Date) | null;
  classroomId: string;
  displayName: string;
  id: string;
  joinedAt: Date;
  removedAt: (Date) | null;
  status: 'pending' | 'active' | 'removed';
}

export interface PatchClassroomsByIdEnrollmentsByEnrollmentIdPayload {
  displayName?: string;
  status: 'active' | 'removed';
}

export interface PatchClassroomsByIdPayload {
  description?: string | null;
  name?: string;
  year?: number;
}

export interface PatchClassroomsByIdSessionsBySessionIdData {
  classroomId: string;
  code: string;
  endedAt: (Date) | null;
  id: string;
  publishedDayId: string;
  startedAt: Date;
  state: any;
  status: 'live' | 'ended';
  teacherId: string;
}

export interface PatchClassroomsByIdSessionsBySessionIdPayload {
  state?: {
    /** @min -1 */
    interactionIndex?: string | number;
    locked?: boolean;
    mode?: 'teacher_paced' | 'student_paced';
    phase?: 'connectRegulate' | 'groupPractice' | 'creativeProjects' | 'presentPerform' | 'respondReflectReset';
    share?: {
      interactionId: string;
      on: boolean;
    } | null;
  };
  status?: 'live' | 'ended';
}

export interface PatchClassroomsByIdStudentsByStudentIdRestoreData {
  id: string;
  restored: boolean;
}

export interface PatchClassroomsByIdTeachersByTeacherIdData {
  createdAt: Date;
  email: string | null;
  fullName: string | null;
  id: string;
  nickname: string;
  role: 'viewer' | 'editor';
  teacherId: string;
  username: string | null;
}

export interface PatchClassroomsByIdTeachersByTeacherIdPayload {
  role: 'viewer' | 'editor';
}

export interface PatchCollectionsByIdData {
  color: string | null;
  createdAt: Date;
  description: string | null;
  id: string;
  name: string;
  updatedAt: Date;
}

export interface PatchCollectionsByIdPayload {
  color?: string;
  description?: string | null;
  name?: string;
}

export interface PatchStudentsByIdData {
  birthDate: (Date) | null;
  email: string | null;
  fullName: string | null;
  id: string;
  nickname: string;
  school: string | null;
  updatedAt: Date;
  username: string | null;
}

export interface PatchStudentsByIdPayload {
  birthDate?: (Date) | null;
  fullName?: string | null;
  nickname?: string;
  school?: string | null;
  username?: string | null;
}

export interface PatchStudentsByIdRestoreData {
  id: string;
  restored: boolean;
}

export interface PatchTeachersByIdRestoreData {
  id: string;
  restored: boolean;
}

export type PostApiAdminContentItemsByIdApproveData = any;

export type PostApiAdminContentItemsByIdDiscardEditData = any;

export type PostApiAdminContentItemsByIdRejectData = any;

export interface PostApiAdminContentItemsByIdRejectPayload {
  /** @minLength 1 */
  note: string;
}

export type PostApiAdminContentReleasesByIdActivateData = any;

export type PostApiAdminContentReleasesByIdCancelData = any;

export type PostApiAdminContentReleasesByIdPartsByPartData = any;

export type PostApiAdminContentReleasesData = any;

export interface PostApiAdminContentReleasesPayload {
  kind:
    | 'globe_event'
    | 'globe_city'
    | 'song'
    | 'artist_location'
    | 'activity_flow'
    | 'fundamentals_flow'
    | 'artist'
    | 'release'
    | 'studio'
    | 'label'
    | 'genre'
    | 'subgenre'
    | 'instrument'
    | 'chord_progression';
}

export type PostApiAdminContentRollbackData = any;

export interface PostApiAdminContentRollbackPayload {
  kind:
    | 'globe_event'
    | 'globe_city'
    | 'song'
    | 'artist_location'
    | 'activity_flow'
    | 'fundamentals_flow'
    | 'artist'
    | 'release'
    | 'studio'
    | 'label'
    | 'genre'
    | 'subgenre'
    | 'instrument'
    | 'chord_progression';
  version: number;
}

export type PostApiAdminDatabaseSnapshotData = any;

export type PostApiAdminFreeAccessData = any;

export interface PostApiAdminFreeAccessPayload {
  duration?: 'perpetual' | 'temporary';
  expiresAt?: string | null;
  type: 'email' | 'domain';
  /** @minLength 1 */
  value: string;
}

export type PostApiBillingCreateCheckoutSessionData = any;

export type PostApiBillingCreatePortalSessionData = any;

export type PostApiBillingCreditsConsumeData = any;

export type PostApiBioListData = object;

export interface PostApiBioListPayload {
  /** @maxItems 500 */
  ids: string[];
}

export type PostApiChallengesBoostClaimData = any;

export type PostApiChallengesByIdCompleteData = any;

export interface PostApiChallengesByIdCompletePayload {
  evidence?: any;
}

export type PostApiChallengesListData = any;

export interface PostApiChallengesListPayload {
  profile?: {
    focus?: string[];
    genres?: {
      display: string;
      key: string;
      slug: string;
    }[];
  };
}

export type PostApiExperienceArcadeData = any;

export type PostApiExperienceAwardData = any;

export interface PostApiExperienceAwardPayload {
  amount?: string | number;
  /** @minLength 1 */
  source: string;
}

export type PostApiExperienceBoostData = any;

export interface PostApiExperienceBoostPayload {
  durationMs: string | number;
  multiplier: string | number;
}

export type PostApiExperienceLessonActivityData = any;

export interface PostApiExperienceLessonActivityPayload {
  activityId: string;
}

export type PostApiExperienceLessonData = any;

export interface PostApiExperienceLessonPayload {
  lessonId: string;
}

export type PostApiStripeWebhookData = any;

export type PostApiStripeWebhookPayload = string;

export type PostApiStudioAnalyzeVideoData = any;

export interface PostApiStudioAnalyzeVideoPayload {
  keyframes: any[];
}

export interface PostApiStudioAssetsByIdFinalizeData {
  checksumSha256: string | null;
  bucketKey: string;
  channels: number | null;
  contentType: string;
  createdAt: Date;
  durationSeconds: number;
  id: string;
  originalName: string | null;
  projectId: string | null;
  sampleRate: number | null;
  sizeBytes: number;
  source: 'recording' | 'upload' | 'ai_generated' | 'freesound';
  sourceUrl: string | null;
  uploadStatus: 'pending' | 'ready' | 'failed';
}

export interface PostApiStudioAssetsByIdFinalizePayload {
  channels?: number;
  durationSeconds: number;
  sampleRate?: number;
}

export interface PostApiStudioAssetsData {
  assetId: string;
  bucketKey: string;
  expiresAt: Date;
  maxUploadBytes: number;
  signedUploadUrl: string;
}

export interface PostApiStudioAssetsPayload {
  checksumSha256?: string;
  contentType: string;
  originalName?: string;
  projectId: string;
  sizeBytes: number;
  source: 'recording' | 'upload' | 'ai_generated' | 'freesound';
  sourceUrl?: string;
}

export interface PostApiStudioAssetsStatusData {
  missing: string[];
  notReady: string[];
}

export interface PostApiStudioAssetsStatusPayload {
  assetIds: string[];
}

export type PostApiStudioCurateSoundsData = any;

export type PostApiStudioCurateSoundsPayload = any;

export type PostApiStudioGenerateScoreData = any;

export type PostApiStudioGenerateScorePayload = any;

export type PostApiStudioGenerateTrackData = any;

export interface PostApiStudioGenerateTrackPayload {
  context?: any;
  prompt: string;
  trackType: 'audio' | 'midi';
}

export interface PostApiStudioProjectsByIdCleanupPendingAssetsData {
  bucketDeleteFailures: number;
  deletedRows: number;
}

export interface PostApiStudioProjectsData {
  bpm: number;
  collaborators: string[];
  composerName: string | null;
  createdAt: Date;
  id: string;
  libraryGenre: string | null;
  libraryInstruments: string[];
  libraryStatus: string | null;
  name: string;
  prism: {
    genre: string;
    rhythmName: string;
    rootNote: number | null;
    swing: number;
  };
  tracks: {
    activeEffects: string[];
    audioClips: {
      assetId: string;
      duration: number;
      fadeInTicks?: number;
      fadeOutTicks?: number;
      gain?: number;
      offsetSeconds?: number;
      startTick: number;
    }[] &
      {
        assetId: string;
        duration: number;
        fadeInTicks: number;
        fadeOutTicks: number;
        gain: number;
        id: string;
        offsetSeconds: number;
        startTick: number;
      }[];
    color: string;
    id: string;
    instrument: string;
    midiClips: {
      events: {
        channels: number[];
        durations: number[];
        notes: number[];
        startTickDeltas: number[];
        velocities: number[];
      };
      id: string;
      name?: string;
      startTick: number;
    }[];
    mute: boolean;
    name: string;
    ordinal: number;
    pan: number;
    settings?: {
      drumPads?: any;
      effects?: any;
      gmProgram?: number;
      guitarChain?: any;
      vocalChain?: any;
    };
    solo: boolean;
    type: 'midi' | 'audio';
    volume: number;
  }[];
  updatedAt: Date;
}

export interface PostApiStudioProjectsPayload {
  bpm: number;
  composerName?: string | null;
  name: string;
  prism: {
    genre: string;
    rhythmName: string;
    rootNote: number | null;
    swing: number;
  };
  tracks: {
    activeEffects: string[];
    audioClips: {
      assetId: string;
      duration: number;
      fadeInTicks?: number;
      fadeOutTicks?: number;
      gain?: number;
      offsetSeconds?: number;
      startTick: number;
    }[];
    color: string;
    instrument: string;
    midiClips: {
      events: {
        channels: number[];
        durations: number[];
        notes: number[];
        startTickDeltas: number[];
        velocities: number[];
      };
      id: string;
      name?: string;
      startTick: number;
    }[];
    mute: boolean;
    name: string;
    pan: number;
    settings?: {
      drumPads?: any;
      effects?: any;
      gmProgram?: number;
      guitarChain?: any;
      vocalChain?: any;
    };
    solo: boolean;
    type: 'midi' | 'audio';
    volume: number;
  }[];
}

export type PostApiStudioReplicateGenerateData = any;

export type PostApiStudioReplicateGeneratePayload = any;

export type PostApiStudioSearchSfxData = any;

export interface PostApiStudioSearchSfxPayload {
  limit?: number;
  query: string;
}

export type PostApiTelemetryIngestData = any;

export interface PostApiTelemetryIngestPayload {
  /** @maxItems 100 */
  events: {
    activityId?: string | null;
    anonymousId?: string | null;
    attributesJson?: object | null;
    category: 'api' | 'audio' | 'routing' | 'product';
    durationMs?: number | null;
    errorMessage?: string | null;
    errorName?: string | null;
    /**
     * @minLength 1
     * @maxLength 200
     */
    eventName: string;
    lessonId?: string | null;
    method?: string | null;
    route?: string | null;
    sessionId?: string | null;
    spanId?: string | null;
    statusCode?: number | null;
    success?: boolean | null;
    timestamp?: string;
    traceId?: string | null;
  }[];
}

export type PostAtlasAiAnalyzeData = any;

export interface PostAtlasAiAnalyzePayload {
  city?: string;
  genres?: string[];
  localResults?: {
    genre: string[];
    title: string;
    year: number;
  }[];
  query: string;
  year?: number;
}

export type PostAtlasParseQueryData = any;

export interface PostAtlasParseQueryPayload {
  query: string;
}

export interface PostAuthCompleteSignupStudentData {
  classroomId: string;
  ok: true;
  role: 'student';
}

export interface PostAuthCompleteSignupStudentPayload {
  birthDate: Date;
  code: string;
  nickname: string;
  username: string;
}

export interface PostAuthCompleteSignupTeacherData {
  ok: true;
  role: 'teacher';
}

export interface PostAuthCompleteSignupTeacherPayload {
  code: string;
  fullName: string;
  nickname: string;
}

export type PostAuthSessionData = any;

export interface PostAuthSessionPayload {
  token: string;
}

export interface PostClassroomsByIdAssignmentsByAssignmentIdProgressData {
  artifactRef: null;
  assignmentId: string;
  enrollmentId: string;
  status: 'not_started' | 'in_progress' | 'done';
  updatedAt: Date;
}

export interface PostClassroomsByIdAssignmentsByAssignmentIdProgressPayload {
  artifactRef?: {
    deepLink: string;
    module: 'learn' | 'studio' | 'globe' | 'arcade';
    preview?: string | null;
  } | null;
  status: 'not_started' | 'in_progress' | 'done';
}

export interface PostClassroomsByIdAssignmentsData {
  atlasRef: null;
  classroomId: string;
  createdAt: Date;
  dueAt: (Date) | null;
  id: string;
  instructions: string | null;
  kind: 'day' | 'atlas' | 'instructions';
  publishedDayId: string | null;
  status: 'open' | 'closed';
  title: string;
}

export interface PostClassroomsByIdAssignmentsPayload {
  atlasRef?: {
    activityRef: string;
    expects: 'completion' | 'score' | 'artifact';
    module: 'learn' | 'studio' | 'globe' | 'arcade';
  } | null;
  dueAt?: string | null;
  instructions?: string | null;
  kind: 'day' | 'atlas' | 'instructions';
  publishedDayId?: string | null;
  /** @minLength 1 */
  title: string;
}

export interface PostClassroomsByIdPublishData {
  classroomId: string;
  id: string;
  publishedAt: Date;
  snapshot: any;
  sourceRef: string | null;
  teacherId: string;
}

export interface PostClassroomsByIdPublishPayload {
  agePreset?: string;
  languages?: string[];
  snapshot: any;
  sourceRef?: string | null;
}

export interface PostClassroomsByIdSessionsBySessionIdAuthorizeData {
  displayName: string | null;
  enrollmentId: string | null;
  role: 'teacher' | 'student' | 'projector';
  session: {
    classroomId: string;
    code: string;
    endedAt: (Date) | null;
    id: string;
    publishedDayId: string;
    startedAt: Date;
    state: any;
    status: 'live' | 'ended';
    teacherId: string;
  };
  userId: string;
}

export interface PostClassroomsByIdSessionsBySessionIdAuthorizePayload {
  role?: 'teacher' | 'student' | 'projector';
  token: string;
}

export interface PostClassroomsByIdSessionsBySessionIdResponsesData {
  assignmentId: string | null;
  createdAt: Date;
  enrollmentId: string;
  id: string;
  interactionId: string;
  payload: any;
  sessionId: string | null;
}

export interface PostClassroomsByIdSessionsBySessionIdResponsesPayload {
  assignmentId?: string | null;
  interactionId: string;
  payload: any;
}

export interface PostClassroomsByIdSessionsData {
  classroomId: string;
  code: string;
  endedAt: (Date) | null;
  id: string;
  publishedDayId: string;
  startedAt: Date;
  state: any;
  status: 'live' | 'ended';
  teacherId: string;
}

export interface PostClassroomsByIdSessionsPayload {
  mode?: 'teacher_paced' | 'student_paced';
  publishedDayId: string;
}

export interface PostClassroomsByIdCodeData {
  code: string;
  expiresAt: Date;
}

export interface PostClassroomsByIdTeachersData {
  createdAt: Date;
  email: string | null;
  fullName: string | null;
  id: string;
  nickname: string;
  role: 'viewer' | 'editor';
  teacherId: string;
  username: string | null;
}

export interface PostClassroomsByIdTeachersPayload {
  email: string;
  role?: 'viewer' | 'editor';
}

export interface PostClassroomsData {
  code: string;
  createdAt: Date;
  description?: string | null;
  id: string;
  name: string;
  teacherId: string;
  year: number;
}

export interface PostClassroomsJoinData {
  classroomId: string;
  classroomName: string;
  id: string;
  joined: boolean;
}

export interface PostClassroomsJoinPayload {
  code: string;
}

export interface PostClassroomsPayload {
  description?: string;
  name: string;
  year: number;
}

export interface PostCollectionsData {
  color: string | null;
  createdAt: Date;
  description: string | null;
  id: string;
  name: string;
  updatedAt: Date;
}

export interface PostCollectionsPayload {
  color?: string;
  description?: string | null;
  name: string;
}

export type PostMspResponseData = any;

export interface PostMspResponsePayload {
  interactionId?: string;
  payload: any;
}

export interface PostMspTokenData {
  msp: string;
}

export interface PostMspTokenPayload {
  ctx: {
    assignmentId?: string | null;
    interactionId?: string | null;
    sessionId?: string | null;
  };
  expects: 'completion' | 'score' | 'artifact';
  return?: string;
  student: string;
}

export interface PostRoomsData {
  code: string;
  createdAt: Date;
  hostId: string;
  id: string;
  maxParticipants: number;
  name: string;
  partykitHost: string;
  partykitRoom: string;
  status: string;
  type: string;
}

export interface PostRoomsJoinData {
  code: string;
  hostId: string;
  hostName: string;
  id: string;
  name: string;
  partykitHost: string;
  partykitRoom: string;
  type: string;
}

export interface PostRoomsJoinPayload {
  /**
   * @minLength 1
   * @maxLength 8
   */
  code: string;
}

export interface PostRoomsPayload {
  /**
   * @min 0
   * @max 50
   */
  maxParticipants?: number;
  /**
   * @minLength 1
   * @maxLength 120
   */
  name: string;
  type: 'daw' | 'jam';
}

export interface PostRoomsRegisterData {
  id: string;
}

export interface PostRoomsRegisterPayload {
  hostId: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  roomKey: string;
  type: 'daw' | 'jam';
}

export interface PostRoomsWebhookHostDisconnectedData {
  closedAt: (Date) | null;
  id: string;
  status: string;
}

export interface PostRoomsWebhookHostDisconnectedPayload {
  roomId: string;
}

export interface PostTeachersInvitationsData {
  code: string;
  createdAt: Date;
  email: string;
  expiresAt?: (Date) | null;
  id: string;
}

export interface PostTeachersInvitationsPayload {
  email: string;
}

export type PutApiAdminContentItemsData = any;

export interface PutApiAdminContentItemsPayload {
  body: any;
  create?: boolean;
  /** @min 0 */
  expectedRevision?: string | number;
  kind:
    | 'globe_event'
    | 'globe_city'
    | 'song'
    | 'artist_location'
    | 'activity_flow'
    | 'fundamentals_flow'
    | 'artist'
    | 'release'
    | 'studio'
    | 'label'
    | 'genre'
    | 'subgenre'
    | 'instrument'
    | 'chord_progression';
  note?: string;
  overrides?: any;
  /** @minLength 1 */
  slug: string;
  status?: 'draft' | 'published' | 'archived';
}

export interface PutApiBioData {
  /** @maxItems 64 */
  focus: string[];
  /** @maxItems 64 */
  genres: string[];
  /** @maxItems 64 */
  instruments: string[];
  visibility: 'public' | 'private';
}

export interface PutApiBioPayload {
  /** @maxItems 64 */
  focus: string[];
  /** @maxItems 64 */
  genres: string[];
  /** @maxItems 64 */
  instruments: string[];
  visibility: 'public' | 'private';
}

export interface PutApiStudioProjectsByIdData {
  bpm: number;
  collaborators: string[];
  composerName: string | null;
  createdAt: Date;
  id: string;
  libraryGenre: string | null;
  libraryInstruments: string[];
  libraryStatus: string | null;
  name: string;
  prism: {
    genre: string;
    rhythmName: string;
    rootNote: number | null;
    swing: number;
  };
  tracks: {
    activeEffects: string[];
    audioClips: {
      assetId: string;
      duration: number;
      fadeInTicks?: number;
      fadeOutTicks?: number;
      gain?: number;
      offsetSeconds?: number;
      startTick: number;
    }[] &
      {
        assetId: string;
        duration: number;
        fadeInTicks: number;
        fadeOutTicks: number;
        gain: number;
        id: string;
        offsetSeconds: number;
        startTick: number;
      }[];
    color: string;
    id: string;
    instrument: string;
    midiClips: {
      events: {
        channels: number[];
        durations: number[];
        notes: number[];
        startTickDeltas: number[];
        velocities: number[];
      };
      id: string;
      name?: string;
      startTick: number;
    }[];
    mute: boolean;
    name: string;
    ordinal: number;
    pan: number;
    settings?: {
      drumPads?: any;
      effects?: any;
      gmProgram?: number;
      guitarChain?: any;
      vocalChain?: any;
    };
    solo: boolean;
    type: 'midi' | 'audio';
    volume: number;
  }[];
  updatedAt: Date;
}

export interface PutApiStudioProjectsByIdPayload {
  bpm: number;
  composerName?: string | null;
  name: string;
  prism: {
    genre: string;
    rhythmName: string;
    rootNote: number | null;
    swing: number;
  };
  tracks: {
    activeEffects: string[];
    audioClips: {
      assetId: string;
      duration: number;
      fadeInTicks?: number;
      fadeOutTicks?: number;
      gain?: number;
      offsetSeconds?: number;
      startTick: number;
    }[];
    color: string;
    instrument: string;
    midiClips: {
      events: {
        channels: number[];
        durations: number[];
        notes: number[];
        startTickDeltas: number[];
        velocities: number[];
      };
      id: string;
      name?: string;
      startTick: number;
    }[];
    mute: boolean;
    name: string;
    pan: number;
    settings?: {
      drumPads?: any;
      effects?: any;
      gmProgram?: number;
      guitarChain?: any;
      vocalChain?: any;
    };
    solo: boolean;
    type: 'midi' | 'audio';
    volume: number;
  }[];
}

export interface PutAuthMeAvatarConfigData {
  avatarConfig: any;
}

export interface PutAuthMeAvatarConfigPayload {
  /**
   * @min 2
   * @max 8
   */
  cellSize: number;
  /**
   * @min -30
   * @max 30
   */
  hueShift: number;
  isGradient: boolean;
  /**
   * @min -20
   * @max 20
   */
  lightnessShift: number;
  noiseType: 'simplex' | 'diagonal' | 'circle' | 'sinCos' | 'line';
  orientation: 'pointy' | 'flat';
  /**
   * @min 0
   * @max 199
   */
  paletteIndex: number;
  paletteOverride?: string[];
  /**
   * @min -20
   * @max 20
   */
  saturationShift: number;
  seed: number;
  /**
   * @min 5
   * @max 20
   */
  zoom: number;
}

export namespace Auth {
  /**
   * No description
   * @tags Auth
   * @name DeleteAuthSession
   * @request DELETE:/auth/session
   * @response `200` `DeleteAuthSessionData`
   */
  export namespace DeleteAuthSession {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = DeleteAuthSessionData;
  }

  /**
   * No description
   * @tags Auth
   * @name GetAuthMe
   * @request GET:/auth/me
   * @response `200` `GetAuthMeData`
   */
  export namespace GetAuthMe {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetAuthMeData;
  }

  /**
   * No description
   * @tags Auth
   * @name GetAuthSessionEvents
   * @request GET:/auth/session/events
   * @response `200` `GetAuthSessionEventsData`
   */
  export namespace GetAuthSessionEvents {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetAuthSessionEventsData;
  }

  /**
   * No description
   * @tags Auth
   * @name PostAuthCompleteSignupStudent
   * @request POST:/auth/complete-signup/student
   * @response `200` `PostAuthCompleteSignupStudentData`
   */
  export namespace PostAuthCompleteSignupStudent {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostAuthCompleteSignupStudentPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostAuthCompleteSignupStudentData;
  }

  /**
   * No description
   * @tags Auth
   * @name PostAuthCompleteSignupTeacher
   * @request POST:/auth/complete-signup/teacher
   * @response `200` `PostAuthCompleteSignupTeacherData`
   */
  export namespace PostAuthCompleteSignupTeacher {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostAuthCompleteSignupTeacherPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostAuthCompleteSignupTeacherData;
  }

  /**
   * No description
   * @tags Auth
   * @name PostAuthSession
   * @request POST:/auth/session
   * @response `200` `PostAuthSessionData`
   */
  export namespace PostAuthSession {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostAuthSessionPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostAuthSessionData;
  }

  /**
   * No description
   * @tags Auth
   * @name PutAuthMeAvatarConfig
   * @request PUT:/auth/me/avatar-config
   * @response `200` `PutAuthMeAvatarConfigData`
   */
  export namespace PutAuthMeAvatarConfig {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PutAuthMeAvatarConfigPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PutAuthMeAvatarConfigData;
  }
}

export namespace Atlas {
  /**
   * No description
   * @tags Atlas
   * @name GetAtlasCities
   * @request GET:/atlas/cities
   * @response `200` `GetAtlasCitiesData`
   */
  export namespace GetAtlasCities {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetAtlasCitiesData;
  }

  /**
   * No description
   * @tags Atlas
   * @name GetAtlasEras
   * @request GET:/atlas/eras
   * @response `200` `GetAtlasErasData`
   */
  export namespace GetAtlasEras {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetAtlasErasData;
  }

  /**
   * No description
   * @tags Atlas
   * @name GetAtlasEvents
   * @request GET:/atlas/events
   * @response `200` `GetAtlasEventsData`
   */
  export namespace GetAtlasEvents {
    export type RequestParams = {};
    export type RequestQuery = {
      limit?: string | number;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetAtlasEventsData;
  }

  /**
   * No description
   * @tags Atlas
   * @name GetAtlasModules
   * @request GET:/atlas/modules
   * @response `200` `GetAtlasModulesData`
   */
  export namespace GetAtlasModules {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetAtlasModulesData;
  }

  /**
   * No description
   * @tags Atlas
   * @name GetAtlasRegions
   * @request GET:/atlas/regions
   * @response `200` `GetAtlasRegionsData`
   */
  export namespace GetAtlasRegions {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetAtlasRegionsData;
  }

  /**
   * No description
   * @tags Atlas
   * @name GetAtlasSearch
   * @request GET:/atlas/search
   * @response `200` `GetAtlasSearchData`
   */
  export namespace GetAtlasSearch {
    export type RequestParams = {};
    export type RequestQuery = {
      q: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetAtlasSearchData;
  }

  /**
   * No description
   * @tags Atlas
   * @name PostAtlasAiAnalyze
   * @request POST:/atlas/ai/analyze
   * @response `200` `PostAtlasAiAnalyzeData`
   */
  export namespace PostAtlasAiAnalyze {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostAtlasAiAnalyzePayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostAtlasAiAnalyzeData;
  }

  /**
   * No description
   * @tags Atlas
   * @name PostAtlasParseQuery
   * @request POST:/atlas/parse-query
   * @response `200` `PostAtlasParseQueryData`
   */
  export namespace PostAtlasParseQuery {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostAtlasParseQueryPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostAtlasParseQueryData;
  }
}

export namespace Billing {
  /**
   * No description
   * @tags Billing
   * @name GetApiBillingConfig
   * @request GET:/api/billing/config
   * @response `200` `GetApiBillingConfigData`
   */
  export namespace GetApiBillingConfig {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiBillingConfigData;
  }

  /**
   * No description
   * @tags Billing
   * @name GetApiBillingCreditsBalance
   * @request GET:/api/billing/credits/balance
   * @response `200` `GetApiBillingCreditsBalanceData`
   */
  export namespace GetApiBillingCreditsBalance {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiBillingCreditsBalanceData;
  }

  /**
   * No description
   * @tags Billing
   * @name GetApiBillingSubscription
   * @request GET:/api/billing/subscription
   * @response `200` `GetApiBillingSubscriptionData`
   */
  export namespace GetApiBillingSubscription {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiBillingSubscriptionData;
  }

  /**
   * No description
   * @tags Billing
   * @name PostApiBillingCreditsConsume
   * @request POST:/api/billing/credits/consume
   * @response `200` `PostApiBillingCreditsConsumeData`
   */
  export namespace PostApiBillingCreditsConsume {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiBillingCreditsConsumeData;
  }
}

export namespace Stripe {
  /**
   * @description Creates a Stripe Checkout session in subscription mode for the authenticated user. Finds or creates the Stripe customer automatically.
   * @tags Stripe
   * @name PostApiBillingCreateCheckoutSession
   * @summary Create Stripe Checkout subscription session
   * @request POST:/api/billing/create-checkout-session
   * @secure
   * @response `200` `PostApiBillingCreateCheckoutSessionData`
   */
  export namespace PostApiBillingCreateCheckoutSession {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiBillingCreateCheckoutSessionData;
  }

  /**
   * @description Creates a Stripe Billing Portal session so the authenticated user can manage their subscription, payment methods, and invoices.
   * @tags Stripe
   * @name PostApiBillingCreatePortalSession
   * @summary Create Stripe Billing Portal session
   * @request POST:/api/billing/create-portal-session
   * @secure
   * @response `200` `PostApiBillingCreatePortalSessionData`
   */
  export namespace PostApiBillingCreatePortalSession {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiBillingCreatePortalSessionData;
  }

  /**
   * @description Stripe webhook endpoint. Raw body is required for signature verification. Do not add JSON middleware to this route.
   * @tags Stripe
   * @name PostApiStripeWebhook
   * @summary Stripe webhook
   * @request POST:/api/stripe/webhook
   * @response `200` `PostApiStripeWebhookData`
   */
  export namespace PostApiStripeWebhook {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostApiStripeWebhookPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiStripeWebhookData;
  }
}

export namespace Me {
  /**
   * @description Returns billing and subscription state for the authenticated user. hasPaidAccess is true for active/trialing subscriptions.
   * @tags Me
   * @name GetApiMeSubscription
   * @summary Get current user subscription status
   * @request GET:/api/me/subscription
   * @secure
   * @response `200` `GetApiMeSubscriptionData`
   */
  export namespace GetApiMeSubscription {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiMeSubscriptionData;
  }
}

export namespace Admin {
  /**
   * No description
   * @tags Admin
   * @name DeleteApiAdminFreeAccessById
   * @request DELETE:/api/admin/free-access/{id}
   * @response `200` `DeleteApiAdminFreeAccessByIdData`
   */
  export namespace DeleteApiAdminFreeAccessById {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = DeleteApiAdminFreeAccessByIdData;
  }

  /**
   * No description
   * @tags Admin, Database
   * @name GetApiAdminDatabaseQueryDelta
   * @request GET:/api/admin/database/query-delta
   * @response `200` `GetApiAdminDatabaseQueryDeltaData`
   */
  export namespace GetApiAdminDatabaseQueryDelta {
    export type RequestParams = {};
    export type RequestQuery = {
      includeInternal?: string;
      limit?: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiAdminDatabaseQueryDeltaData;
  }

  /**
   * No description
   * @tags Admin, Database
   * @name GetApiAdminDatabaseQueryStats
   * @request GET:/api/admin/database/query-stats
   * @response `200` `GetApiAdminDatabaseQueryStatsData`
   */
  export namespace GetApiAdminDatabaseQueryStats {
    export type RequestParams = {};
    export type RequestQuery = {
      includeInternal?: string;
      limit?: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiAdminDatabaseQueryStatsData;
  }

  /**
   * No description
   * @tags Admin
   * @name GetApiAdminFreeAccess
   * @request GET:/api/admin/free-access
   * @response `200` `GetApiAdminFreeAccessData`
   */
  export namespace GetApiAdminFreeAccess {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiAdminFreeAccessData;
  }

  /**
   * No description
   * @tags Admin, Telemetry
   * @name GetApiAdminTelemetryApiPerformance
   * @request GET:/api/admin/telemetry/api-performance
   * @response `200` `GetApiAdminTelemetryApiPerformanceData`
   */
  export namespace GetApiAdminTelemetryApiPerformance {
    export type RequestParams = {};
    export type RequestQuery = {
      from?: string;
      method?: string;
      route?: string;
      statusClass?: string;
      to?: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiAdminTelemetryApiPerformanceData;
  }

  /**
   * No description
   * @tags Admin, Telemetry
   * @name GetApiAdminTelemetryAudio
   * @request GET:/api/admin/telemetry/audio
   * @response `200` `GetApiAdminTelemetryAudioData`
   */
  export namespace GetApiAdminTelemetryAudio {
    export type RequestParams = {};
    export type RequestQuery = {
      from?: string;
      to?: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiAdminTelemetryAudioData;
  }

  /**
   * No description
   * @tags Admin, Telemetry
   * @name GetApiAdminTelemetryErrors
   * @request GET:/api/admin/telemetry/errors
   * @response `200` `GetApiAdminTelemetryErrorsData`
   */
  export namespace GetApiAdminTelemetryErrors {
    export type RequestParams = {};
    export type RequestQuery = {
      category?: string;
      from?: string;
      limit?: string;
      to?: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiAdminTelemetryErrorsData;
  }

  /**
   * No description
   * @tags Admin, Telemetry
   * @name GetApiAdminTelemetryOverview
   * @request GET:/api/admin/telemetry/overview
   * @response `200` `GetApiAdminTelemetryOverviewData`
   */
  export namespace GetApiAdminTelemetryOverview {
    export type RequestParams = {};
    export type RequestQuery = {
      from?: string;
      to?: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiAdminTelemetryOverviewData;
  }

  /**
   * No description
   * @tags Admin, Telemetry
   * @name GetApiAdminTelemetryProductFunnel
   * @request GET:/api/admin/telemetry/product-funnel
   * @response `200` `GetApiAdminTelemetryProductFunnelData`
   */
  export namespace GetApiAdminTelemetryProductFunnel {
    export type RequestParams = {};
    export type RequestQuery = {
      from?: string;
      to?: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiAdminTelemetryProductFunnelData;
  }

  /**
   * No description
   * @tags Admin, Telemetry
   * @name GetApiAdminTelemetryRouting
   * @request GET:/api/admin/telemetry/routing
   * @response `200` `GetApiAdminTelemetryRoutingData`
   */
  export namespace GetApiAdminTelemetryRouting {
    export type RequestParams = {};
    export type RequestQuery = {
      from?: string;
      to?: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiAdminTelemetryRoutingData;
  }

  /**
   * No description
   * @tags Admin
   * @name GetApiAdminUsers
   * @request GET:/api/admin/users
   * @response `200` `GetApiAdminUsersData`
   */
  export namespace GetApiAdminUsers {
    export type RequestParams = {};
    export type RequestQuery = {
      role?: 'admin' | 'teacher' | 'student' | 'editor' | 'artist';
      search?: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiAdminUsersData;
  }

  /**
   * No description
   * @tags Admin
   * @name PatchApiAdminFreeAccessById
   * @request PATCH:/api/admin/free-access/{id}
   * @response `200` `PatchApiAdminFreeAccessByIdData`
   */
  export namespace PatchApiAdminFreeAccessById {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = PatchApiAdminFreeAccessByIdPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PatchApiAdminFreeAccessByIdData;
  }

  /**
   * No description
   * @tags Admin
   * @name PatchApiAdminUsersByIdRole
   * @request PATCH:/api/admin/users/{id}/role
   * @response `200` `PatchApiAdminUsersByIdRoleData`
   */
  export namespace PatchApiAdminUsersByIdRole {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = PatchApiAdminUsersByIdRolePayload;
    export type RequestHeaders = {};
    export type ResponseBody = PatchApiAdminUsersByIdRoleData;
  }

  /**
   * No description
   * @tags Admin, Database
   * @name PostApiAdminDatabaseSnapshot
   * @request POST:/api/admin/database/snapshot
   * @response `200` `PostApiAdminDatabaseSnapshotData`
   */
  export namespace PostApiAdminDatabaseSnapshot {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiAdminDatabaseSnapshotData;
  }

  /**
   * No description
   * @tags Admin
   * @name PostApiAdminFreeAccess
   * @request POST:/api/admin/free-access
   * @response `200` `PostApiAdminFreeAccessData`
   */
  export namespace PostApiAdminFreeAccess {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostApiAdminFreeAccessPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiAdminFreeAccessData;
  }
}

export namespace Content {
  /**
   * No description
   * @tags Content
   * @name DeleteApiAdminContentItemsById
   * @request DELETE:/api/admin/content/items/{id}
   * @response `200` `DeleteApiAdminContentItemsByIdData`
   */
  export namespace DeleteApiAdminContentItemsById {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {
      force?: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = DeleteApiAdminContentItemsByIdData;
  }

  /**
   * No description
   * @tags Content
   * @name GetApiAdminContentCapabilities
   * @request GET:/api/admin/content/capabilities
   * @response `200` `GetApiAdminContentCapabilitiesData`
   */
  export namespace GetApiAdminContentCapabilities {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiAdminContentCapabilitiesData;
  }

  /**
   * No description
   * @tags Content
   * @name GetApiAdminContentDerivationHealth
   * @request GET:/api/admin/content/derivation-health
   * @response `200` `GetApiAdminContentDerivationHealthData`
   */
  export namespace GetApiAdminContentDerivationHealth {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiAdminContentDerivationHealthData;
  }

  /**
   * No description
   * @tags Content
   * @name GetApiAdminContentExport
   * @request GET:/api/admin/content/export
   * @response `200` `GetApiAdminContentExportData`
   */
  export namespace GetApiAdminContentExport {
    export type RequestParams = {};
    export type RequestQuery = {
      cursor?: string;
      kind:
        | 'globe_event'
        | 'globe_city'
        | 'song'
        | 'artist_location'
        | 'activity_flow'
        | 'fundamentals_flow'
        | 'artist'
        | 'release'
        | 'studio'
        | 'label'
        | 'genre'
        | 'subgenre'
        | 'instrument'
        | 'chord_progression';
      limit?: string;
      omit?: string;
      view?: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiAdminContentExportData;
  }

  /**
   * No description
   * @tags Content
   * @name GetApiAdminContentItems
   * @request GET:/api/admin/content/items
   * @response `200` `GetApiAdminContentItemsData`
   */
  export namespace GetApiAdminContentItems {
    export type RequestParams = {};
    export type RequestQuery = {
      cursor?: string;
      kind:
        | 'globe_event'
        | 'globe_city'
        | 'song'
        | 'artist_location'
        | 'activity_flow'
        | 'fundamentals_flow'
        | 'artist'
        | 'release'
        | 'studio'
        | 'label'
        | 'genre'
        | 'subgenre'
        | 'instrument'
        | 'chord_progression';
      /** @pattern ^[1-9][0-9]*$ */
      limit?: string;
      search?: string;
      status?: 'draft' | 'published' | 'archived';
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiAdminContentItemsData;
  }

  /**
   * No description
   * @tags Content
   * @name GetApiAdminContentItemsById
   * @request GET:/api/admin/content/items/{id}
   * @response `200` `GetApiAdminContentItemsByIdData`
   */
  export namespace GetApiAdminContentItemsById {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiAdminContentItemsByIdData;
  }

  /**
   * No description
   * @tags Content
   * @name GetApiAdminContentItemsLookup
   * @request GET:/api/admin/content/items/lookup
   * @response `200` `GetApiAdminContentItemsLookupData`
   */
  export namespace GetApiAdminContentItemsLookup {
    export type RequestParams = {};
    export type RequestQuery = {
      kind:
        | 'globe_event'
        | 'globe_city'
        | 'song'
        | 'artist_location'
        | 'activity_flow'
        | 'fundamentals_flow'
        | 'artist'
        | 'release'
        | 'studio'
        | 'label'
        | 'genre'
        | 'subgenre'
        | 'instrument'
        | 'chord_progression';
      /** @minLength 1 */
      slug: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiAdminContentItemsLookupData;
  }

  /**
   * No description
   * @tags Content
   * @name GetApiAdminContentOverview
   * @request GET:/api/admin/content/overview
   * @response `200` `GetApiAdminContentOverviewData`
   */
  export namespace GetApiAdminContentOverview {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiAdminContentOverviewData;
  }

  /**
   * No description
   * @tags Content
   * @name GetApiAdminContentPending
   * @request GET:/api/admin/content/pending
   * @response `200` `GetApiAdminContentPendingData`
   */
  export namespace GetApiAdminContentPending {
    export type RequestParams = {};
    export type RequestQuery = {
      kind?:
        | 'globe_event'
        | 'globe_city'
        | 'song'
        | 'artist_location'
        | 'activity_flow'
        | 'fundamentals_flow'
        | 'artist'
        | 'release'
        | 'studio'
        | 'label'
        | 'genre'
        | 'subgenre'
        | 'instrument'
        | 'chord_progression';
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiAdminContentPendingData;
  }

  /**
   * No description
   * @tags Content
   * @name GetApiAdminContentReleases
   * @request GET:/api/admin/content/releases
   * @response `200` `GetApiAdminContentReleasesData`
   */
  export namespace GetApiAdminContentReleases {
    export type RequestParams = {};
    export type RequestQuery = {
      kind?:
        | 'globe_event'
        | 'globe_city'
        | 'song'
        | 'artist_location'
        | 'activity_flow'
        | 'fundamentals_flow'
        | 'artist'
        | 'release'
        | 'studio'
        | 'label'
        | 'genre'
        | 'subgenre'
        | 'instrument'
        | 'chord_progression';
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiAdminContentReleasesData;
  }

  /**
   * No description
   * @tags Content
   * @name GetApiAdminContentTemplateByKind
   * @request GET:/api/admin/content/template/{kind}
   * @response `200` `GetApiAdminContentTemplateByKindData`
   */
  export namespace GetApiAdminContentTemplateByKind {
    export type RequestParams = {
      kind:
        | 'globe_event'
        | 'globe_city'
        | 'song'
        | 'artist_location'
        | 'activity_flow'
        | 'fundamentals_flow'
        | 'artist'
        | 'release'
        | 'studio'
        | 'label'
        | 'genre'
        | 'subgenre'
        | 'instrument'
        | 'chord_progression';
    };
    export type RequestQuery = {
      slug?: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiAdminContentTemplateByKindData;
  }

  /**
   * No description
   * @tags Content
   * @name GetApiAdminContentValidateByKind
   * @request GET:/api/admin/content/validate/{kind}
   * @response `200` `GetApiAdminContentValidateByKindData`
   */
  export namespace GetApiAdminContentValidateByKind {
    export type RequestParams = {
      kind:
        | 'globe_event'
        | 'globe_city'
        | 'song'
        | 'artist_location'
        | 'activity_flow'
        | 'fundamentals_flow'
        | 'artist'
        | 'release'
        | 'studio'
        | 'label'
        | 'genre'
        | 'subgenre'
        | 'instrument'
        | 'chord_progression';
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiAdminContentValidateByKindData;
  }

  /**
   * No description
   * @tags Content
   * @name PostApiAdminContentItemsByIdApprove
   * @request POST:/api/admin/content/items/{id}/approve
   * @response `200` `PostApiAdminContentItemsByIdApproveData`
   */
  export namespace PostApiAdminContentItemsByIdApprove {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiAdminContentItemsByIdApproveData;
  }

  /**
   * No description
   * @tags Content
   * @name PostApiAdminContentItemsByIdDiscardEdit
   * @request POST:/api/admin/content/items/{id}/discard-edit
   * @response `200` `PostApiAdminContentItemsByIdDiscardEditData`
   */
  export namespace PostApiAdminContentItemsByIdDiscardEdit {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiAdminContentItemsByIdDiscardEditData;
  }

  /**
   * No description
   * @tags Content
   * @name PostApiAdminContentItemsByIdReject
   * @request POST:/api/admin/content/items/{id}/reject
   * @response `200` `PostApiAdminContentItemsByIdRejectData`
   */
  export namespace PostApiAdminContentItemsByIdReject {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = PostApiAdminContentItemsByIdRejectPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiAdminContentItemsByIdRejectData;
  }

  /**
   * No description
   * @tags Content
   * @name PostApiAdminContentReleases
   * @request POST:/api/admin/content/releases
   * @response `200` `PostApiAdminContentReleasesData`
   */
  export namespace PostApiAdminContentReleases {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostApiAdminContentReleasesPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiAdminContentReleasesData;
  }

  /**
   * No description
   * @tags Content
   * @name PostApiAdminContentReleasesByIdActivate
   * @request POST:/api/admin/content/releases/{id}/activate
   * @response `200` `PostApiAdminContentReleasesByIdActivateData`
   */
  export namespace PostApiAdminContentReleasesByIdActivate {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiAdminContentReleasesByIdActivateData;
  }

  /**
   * No description
   * @tags Content
   * @name PostApiAdminContentReleasesByIdCancel
   * @request POST:/api/admin/content/releases/{id}/cancel
   * @response `200` `PostApiAdminContentReleasesByIdCancelData`
   */
  export namespace PostApiAdminContentReleasesByIdCancel {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiAdminContentReleasesByIdCancelData;
  }

  /**
   * No description
   * @tags Content
   * @name PostApiAdminContentReleasesByIdPartsByPart
   * @request POST:/api/admin/content/releases/{id}/parts/{part}
   * @response `200` `PostApiAdminContentReleasesByIdPartsByPartData`
   */
  export namespace PostApiAdminContentReleasesByIdPartsByPart {
    export type RequestParams = {
      id: string;
      part: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiAdminContentReleasesByIdPartsByPartData;
  }

  /**
   * No description
   * @tags Content
   * @name PostApiAdminContentRollback
   * @request POST:/api/admin/content/rollback
   * @response `200` `PostApiAdminContentRollbackData`
   */
  export namespace PostApiAdminContentRollback {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostApiAdminContentRollbackPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiAdminContentRollbackData;
  }

  /**
   * No description
   * @tags Content
   * @name PutApiAdminContentItems
   * @request PUT:/api/admin/content/items
   * @response `200` `PutApiAdminContentItemsData`
   */
  export namespace PutApiAdminContentItems {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PutApiAdminContentItemsPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PutApiAdminContentItemsData;
  }
}

export namespace Telemetry {
  /**
   * No description
   * @tags Telemetry
   * @name PostApiTelemetryIngest
   * @request POST:/api/telemetry/ingest
   * @response `200` `PostApiTelemetryIngestData`
   */
  export namespace PostApiTelemetryIngest {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostApiTelemetryIngestPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiTelemetryIngestData;
  }
}

export namespace Classrooms {
  /**
   * No description
   * @tags Classrooms
   * @name DeleteClassroomsByIdStudentsByStudentId
   * @request DELETE:/classrooms/{id}/students/{studentId}
   * @response `200` `DeleteClassroomsByIdStudentsByStudentIdData`
   */
  export namespace DeleteClassroomsByIdStudentsByStudentId {
    export type RequestParams = {
      id: string;
      studentId: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = DeleteClassroomsByIdStudentsByStudentIdData;
  }

  /**
   * No description
   * @tags Classrooms
   * @name DeleteClassroomsByIdTeachersByTeacherId
   * @request DELETE:/classrooms/{id}/teachers/{teacherId}
   * @response `200` `DeleteClassroomsByIdTeachersByTeacherIdData`
   */
  export namespace DeleteClassroomsByIdTeachersByTeacherId {
    export type RequestParams = {
      id: string;
      teacherId: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = DeleteClassroomsByIdTeachersByTeacherIdData;
  }

  /**
   * No description
   * @tags Classrooms
   * @name GetClassrooms
   * @request GET:/classrooms
   * @response `200` `GetClassroomsData`
   */
  export namespace GetClassrooms {
    export type RequestParams = {};
    export type RequestQuery = {
      status?: 'all' | 'open' | 'closed';
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetClassroomsData;
  }

  /**
   * No description
   * @tags Classrooms
   * @name GetClassroomsById
   * @request GET:/classrooms/{id}
   * @response `200` `GetClassroomsByIdData`
   */
  export namespace GetClassroomsById {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetClassroomsByIdData;
  }

  /**
   * No description
   * @tags Classrooms
   * @name GetClassroomsByIdAssignments
   * @request GET:/classrooms/{id}/assignments
   * @response `200` `GetClassroomsByIdAssignmentsData`
   */
  export namespace GetClassroomsByIdAssignments {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetClassroomsByIdAssignmentsData;
  }

  /**
   * No description
   * @tags Classrooms
   * @name GetClassroomsByIdAssignmentsByAssignmentIdProgress
   * @request GET:/classrooms/{id}/assignments/{assignmentId}/progress
   * @response `200` `GetClassroomsByIdAssignmentsByAssignmentIdProgressData`
   */
  export namespace GetClassroomsByIdAssignmentsByAssignmentIdProgress {
    export type RequestParams = {
      assignmentId: string;
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetClassroomsByIdAssignmentsByAssignmentIdProgressData;
  }

  /**
   * No description
   * @tags Classrooms
   * @name GetClassroomsByIdEnrollments
   * @request GET:/classrooms/{id}/enrollments
   * @response `200` `GetClassroomsByIdEnrollmentsData`
   */
  export namespace GetClassroomsByIdEnrollments {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {
      status?: 'all' | 'pending' | 'active' | 'removed';
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetClassroomsByIdEnrollmentsData;
  }

  /**
   * No description
   * @tags Classrooms
   * @name GetClassroomsByIdSessionsBySessionId
   * @request GET:/classrooms/{id}/sessions/{sessionId}
   * @response `200` `GetClassroomsByIdSessionsBySessionIdData`
   */
  export namespace GetClassroomsByIdSessionsBySessionId {
    export type RequestParams = {
      id: string;
      sessionId: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetClassroomsByIdSessionsBySessionIdData;
  }

  /**
   * No description
   * @tags Classrooms
   * @name GetClassroomsByIdTeachers
   * @request GET:/classrooms/{id}/teachers
   * @response `200` `GetClassroomsByIdTeachersData`
   */
  export namespace GetClassroomsByIdTeachers {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetClassroomsByIdTeachersData;
  }

  /**
   * No description
   * @tags Classrooms
   * @name GetClassroomsDetailsByCode
   * @request GET:/classrooms/details/{code}
   * @response `200` `GetClassroomsDetailsByCodeData`
   */
  export namespace GetClassroomsDetailsByCode {
    export type RequestParams = {
      code: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetClassroomsDetailsByCodeData;
  }

  /**
   * No description
   * @tags Classrooms
   * @name PatchClassroomsById
   * @request PATCH:/classrooms/{id}
   * @response `200` `PatchClassroomsByIdData`
   */
  export namespace PatchClassroomsById {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = PatchClassroomsByIdPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PatchClassroomsByIdData;
  }

  /**
   * No description
   * @tags Classrooms
   * @name PatchClassroomsByIdAssignmentsByAssignmentId
   * @request PATCH:/classrooms/{id}/assignments/{assignmentId}
   * @response `200` `PatchClassroomsByIdAssignmentsByAssignmentIdData`
   */
  export namespace PatchClassroomsByIdAssignmentsByAssignmentId {
    export type RequestParams = {
      assignmentId: string;
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = PatchClassroomsByIdAssignmentsByAssignmentIdPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PatchClassroomsByIdAssignmentsByAssignmentIdData;
  }

  /**
   * No description
   * @tags Classrooms
   * @name PatchClassroomsByIdEnrollmentsByEnrollmentId
   * @request PATCH:/classrooms/{id}/enrollments/{enrollmentId}
   * @response `200` `PatchClassroomsByIdEnrollmentsByEnrollmentIdData`
   */
  export namespace PatchClassroomsByIdEnrollmentsByEnrollmentId {
    export type RequestParams = {
      enrollmentId: string;
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = PatchClassroomsByIdEnrollmentsByEnrollmentIdPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PatchClassroomsByIdEnrollmentsByEnrollmentIdData;
  }

  /**
   * No description
   * @tags Classrooms
   * @name PatchClassroomsByIdSessionsBySessionId
   * @request PATCH:/classrooms/{id}/sessions/{sessionId}
   * @response `200` `PatchClassroomsByIdSessionsBySessionIdData`
   */
  export namespace PatchClassroomsByIdSessionsBySessionId {
    export type RequestParams = {
      id: string;
      sessionId: string;
    };
    export type RequestQuery = {};
    export type RequestBody = PatchClassroomsByIdSessionsBySessionIdPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PatchClassroomsByIdSessionsBySessionIdData;
  }

  /**
   * No description
   * @tags Classrooms
   * @name PatchClassroomsByIdStudentsByStudentIdRestore
   * @request PATCH:/classrooms/{id}/students/{studentId}/restore
   * @response `200` `PatchClassroomsByIdStudentsByStudentIdRestoreData`
   */
  export namespace PatchClassroomsByIdStudentsByStudentIdRestore {
    export type RequestParams = {
      id: string;
      studentId: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = PatchClassroomsByIdStudentsByStudentIdRestoreData;
  }

  /**
   * No description
   * @tags Classrooms
   * @name PatchClassroomsByIdTeachersByTeacherId
   * @request PATCH:/classrooms/{id}/teachers/{teacherId}
   * @response `200` `PatchClassroomsByIdTeachersByTeacherIdData`
   */
  export namespace PatchClassroomsByIdTeachersByTeacherId {
    export type RequestParams = {
      id: string;
      teacherId: string;
    };
    export type RequestQuery = {};
    export type RequestBody = PatchClassroomsByIdTeachersByTeacherIdPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PatchClassroomsByIdTeachersByTeacherIdData;
  }

  /**
   * No description
   * @tags Classrooms
   * @name PostClassrooms
   * @request POST:/classrooms
   * @response `200` `PostClassroomsData`
   */
  export namespace PostClassrooms {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostClassroomsPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostClassroomsData;
  }

  /**
   * No description
   * @tags Classrooms
   * @name PostClassroomsByIdAssignments
   * @request POST:/classrooms/{id}/assignments
   * @response `200` `PostClassroomsByIdAssignmentsData`
   */
  export namespace PostClassroomsByIdAssignments {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = PostClassroomsByIdAssignmentsPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostClassroomsByIdAssignmentsData;
  }

  /**
   * No description
   * @tags Classrooms
   * @name PostClassroomsByIdAssignmentsByAssignmentIdProgress
   * @request POST:/classrooms/{id}/assignments/{assignmentId}/progress
   * @response `200` `PostClassroomsByIdAssignmentsByAssignmentIdProgressData`
   */
  export namespace PostClassroomsByIdAssignmentsByAssignmentIdProgress {
    export type RequestParams = {
      assignmentId: string;
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = PostClassroomsByIdAssignmentsByAssignmentIdProgressPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostClassroomsByIdAssignmentsByAssignmentIdProgressData;
  }

  /**
   * No description
   * @tags Classrooms
   * @name PostClassroomsByIdPublish
   * @request POST:/classrooms/{id}/publish
   * @response `200` `PostClassroomsByIdPublishData`
   */
  export namespace PostClassroomsByIdPublish {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = PostClassroomsByIdPublishPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostClassroomsByIdPublishData;
  }

  /**
   * No description
   * @tags Classrooms
   * @name PostClassroomsByIdSessions
   * @request POST:/classrooms/{id}/sessions
   * @response `200` `PostClassroomsByIdSessionsData`
   */
  export namespace PostClassroomsByIdSessions {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = PostClassroomsByIdSessionsPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostClassroomsByIdSessionsData;
  }

  /**
   * No description
   * @tags Classrooms
   * @name PostClassroomsByIdSessionsBySessionIdAuthorize
   * @request POST:/classrooms/{id}/sessions/{sessionId}/authorize
   * @response `200` `PostClassroomsByIdSessionsBySessionIdAuthorizeData`
   */
  export namespace PostClassroomsByIdSessionsBySessionIdAuthorize {
    export type RequestParams = {
      id: string;
      sessionId: string;
    };
    export type RequestQuery = {};
    export type RequestBody = PostClassroomsByIdSessionsBySessionIdAuthorizePayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostClassroomsByIdSessionsBySessionIdAuthorizeData;
  }

  /**
   * No description
   * @tags Classrooms
   * @name PostClassroomsByIdSessionsBySessionIdResponses
   * @request POST:/classrooms/{id}/sessions/{sessionId}/responses
   * @response `200` `PostClassroomsByIdSessionsBySessionIdResponsesData`
   */
  export namespace PostClassroomsByIdSessionsBySessionIdResponses {
    export type RequestParams = {
      id: string;
      sessionId: string;
    };
    export type RequestQuery = {};
    export type RequestBody = PostClassroomsByIdSessionsBySessionIdResponsesPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostClassroomsByIdSessionsBySessionIdResponsesData;
  }

  /**
   * No description
   * @tags Classrooms
   * @name PostClassroomsByIdCode
   * @request POST:/classrooms/{id}/code
   * @response `200` `PostClassroomsByIdCodeData`
   */
  export namespace PostClassroomsByIdCode {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = PostClassroomsByIdCodeData;
  }

  /**
   * No description
   * @tags Classrooms
   * @name PostClassroomsByIdTeachers
   * @request POST:/classrooms/{id}/teachers
   * @response `200` `PostClassroomsByIdTeachersData`
   */
  export namespace PostClassroomsByIdTeachers {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = PostClassroomsByIdTeachersPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostClassroomsByIdTeachersData;
  }

  /**
   * No description
   * @tags Classrooms
   * @name PostClassroomsJoin
   * @request POST:/classrooms/join
   * @response `200` `PostClassroomsJoinData`
   */
  export namespace PostClassroomsJoin {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostClassroomsJoinPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostClassroomsJoinData;
  }
}

export namespace Msp {
  /**
   * No description
   * @tags MSP
   * @name PostMspResponse
   * @request POST:/msp/response
   * @response `200` `PostMspResponseData`
   */
  export namespace PostMspResponse {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostMspResponsePayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostMspResponseData;
  }

  /**
   * No description
   * @tags MSP
   * @name PostMspToken
   * @request POST:/msp/token
   * @response `200` `PostMspTokenData`
   */
  export namespace PostMspToken {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostMspTokenPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostMspTokenData;
  }
}

export namespace Collections {
  /**
   * No description
   * @tags Collections
   * @name DeleteCollectionsById
   * @request DELETE:/collections/{id}
   * @response `200` `DeleteCollectionsByIdData`
   */
  export namespace DeleteCollectionsById {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = DeleteCollectionsByIdData;
  }

  /**
   * No description
   * @tags Collections
   * @name GetCollections
   * @request GET:/collections
   * @response `200` `GetCollectionsData`
   */
  export namespace GetCollections {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetCollectionsData;
  }

  /**
   * No description
   * @tags Collections
   * @name GetCollectionsById
   * @request GET:/collections/{id}
   * @response `200` `GetCollectionsByIdData`
   */
  export namespace GetCollectionsById {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetCollectionsByIdData;
  }

  /**
   * No description
   * @tags Collections
   * @name PatchCollectionsById
   * @request PATCH:/collections/{id}
   * @response `200` `PatchCollectionsByIdData`
   */
  export namespace PatchCollectionsById {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = PatchCollectionsByIdPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PatchCollectionsByIdData;
  }

  /**
   * No description
   * @tags Collections
   * @name PostCollections
   * @request POST:/collections
   * @response `200` `PostCollectionsData`
   */
  export namespace PostCollections {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostCollectionsPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostCollectionsData;
  }
}

export namespace Teachers {
  /**
   * No description
   * @tags Teachers
   * @name DeleteTeachersById
   * @request DELETE:/teachers/{id}
   * @response `200` `DeleteTeachersByIdData`
   */
  export namespace DeleteTeachersById {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = DeleteTeachersByIdData;
  }

  /**
   * No description
   * @tags Teachers, Invitations
   * @name DeleteTeachersInvitationsById
   * @request DELETE:/teachers/invitations/{id}
   * @response `200` `DeleteTeachersInvitationsByIdData`
   */
  export namespace DeleteTeachersInvitationsById {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = DeleteTeachersInvitationsByIdData;
  }

  /**
   * No description
   * @tags Teachers
   * @name GetTeachers
   * @request GET:/teachers
   * @response `200` `GetTeachersData`
   */
  export namespace GetTeachers {
    export type RequestParams = {};
    export type RequestQuery = {
      email?: string;
      name?: string;
      status?: 'all' | 'active' | 'removed';
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetTeachersData;
  }

  /**
   * No description
   * @tags Teachers, Invitations
   * @name GetTeachersInvitations
   * @request GET:/teachers/invitations
   * @response `200` `GetTeachersInvitationsData`
   */
  export namespace GetTeachersInvitations {
    export type RequestParams = {};
    export type RequestQuery = {
      status?: 'all' | 'active' | 'expired' | 'consumed';
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetTeachersInvitationsData;
  }

  /**
   * No description
   * @tags Teachers, Invitations
   * @name GetTeachersInvitationsByCode
   * @request GET:/teachers/invitations/{code}
   * @response `200` `GetTeachersInvitationsByCodeData`
   */
  export namespace GetTeachersInvitationsByCode {
    export type RequestParams = {
      code: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetTeachersInvitationsByCodeData;
  }

  /**
   * No description
   * @tags Teachers
   * @name PatchTeachersByIdRestore
   * @request PATCH:/teachers/{id}/restore
   * @response `200` `PatchTeachersByIdRestoreData`
   */
  export namespace PatchTeachersByIdRestore {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = PatchTeachersByIdRestoreData;
  }

  /**
   * @description Creates a new teacher invitation
   * @tags Teachers, Invitations
   * @name PostTeachersInvitations
   * @request POST:/teachers/invitations
   * @response `200` `PostTeachersInvitationsData`
   */
  export namespace PostTeachersInvitations {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostTeachersInvitationsPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostTeachersInvitationsData;
  }
}

export namespace Notes {
  /**
   * No description
   * @tags Notes
   * @name GetNotes
   * @request GET:/notes
   * @response `200` `GetNotesData`
   */
  export namespace GetNotes {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetNotesData;
  }
}

export namespace Progress {
  /**
   * No description
   * @tags Progress
   * @name GetApiProgressLesson
   * @request GET:/api/progress/lesson
   * @response `200` `GetApiProgressLessonData`
   */
  export namespace GetApiProgressLesson {
    export type RequestParams = {};
    export type RequestQuery = {
      lessonId: string;
      lessonVersion: string | number;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiProgressLessonData;
  }

  /**
   * No description
   * @tags Progress
   * @name GetApiProgressSummary
   * @request GET:/api/progress/summary
   * @response `200` `GetApiProgressSummaryData`
   */
  export namespace GetApiProgressSummary {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiProgressSummaryData;
  }

  /**
   * No description
   * @tags Progress
   * @name PatchApiProgressActivity
   * @request PATCH:/api/progress/activity
   * @response `200` `PatchApiProgressActivityData`
   */
  export namespace PatchApiProgressActivity {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PatchApiProgressActivityPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PatchApiProgressActivityData;
  }

  /**
   * No description
   * @tags Progress
   * @name PatchApiProgressLessonState
   * @request PATCH:/api/progress/lessonState
   * @response `200` `PatchApiProgressLessonStateData`
   */
  export namespace PatchApiProgressLessonState {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PatchApiProgressLessonStatePayload;
    export type RequestHeaders = {};
    export type ResponseBody = PatchApiProgressLessonStateData;
  }
}

export namespace Experience {
  /**
   * No description
   * @tags Experience
   * @name GetApiExperienceBoost
   * @request GET:/api/experience/boost
   * @response `200` `GetApiExperienceBoostData`
   */
  export namespace GetApiExperienceBoost {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiExperienceBoostData;
  }

  /**
   * No description
   * @tags Experience
   * @name GetApiExperienceSummary
   * @request GET:/api/experience/summary
   * @response `200` `GetApiExperienceSummaryData`
   */
  export namespace GetApiExperienceSummary {
    export type RequestParams = {};
    export type RequestQuery = {
      days?: string | number;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiExperienceSummaryData;
  }

  /**
   * No description
   * @tags Experience
   * @name PostApiExperienceArcade
   * @request POST:/api/experience/arcade
   * @response `200` `PostApiExperienceArcadeData`
   */
  export namespace PostApiExperienceArcade {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiExperienceArcadeData;
  }

  /**
   * No description
   * @tags Experience
   * @name PostApiExperienceAward
   * @request POST:/api/experience/award
   * @response `200` `PostApiExperienceAwardData`
   */
  export namespace PostApiExperienceAward {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostApiExperienceAwardPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiExperienceAwardData;
  }

  /**
   * No description
   * @tags Experience
   * @name PostApiExperienceBoost
   * @request POST:/api/experience/boost
   * @response `200` `PostApiExperienceBoostData`
   */
  export namespace PostApiExperienceBoost {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostApiExperienceBoostPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiExperienceBoostData;
  }

  /**
   * No description
   * @tags Experience
   * @name PostApiExperienceLesson
   * @request POST:/api/experience/lesson
   * @response `200` `PostApiExperienceLessonData`
   */
  export namespace PostApiExperienceLesson {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostApiExperienceLessonPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiExperienceLessonData;
  }

  /**
   * No description
   * @tags Experience
   * @name PostApiExperienceLessonActivity
   * @request POST:/api/experience/lesson-activity
   * @response `200` `PostApiExperienceLessonActivityData`
   */
  export namespace PostApiExperienceLessonActivity {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostApiExperienceLessonActivityPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiExperienceLessonActivityData;
  }
}

export namespace Challenges {
  /**
   * No description
   * @tags Challenges
   * @name PostApiChallengesBoostClaim
   * @request POST:/api/challenges/boost/claim
   * @response `200` `PostApiChallengesBoostClaimData`
   */
  export namespace PostApiChallengesBoostClaim {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiChallengesBoostClaimData;
  }

  /**
   * No description
   * @tags Challenges
   * @name PostApiChallengesByIdComplete
   * @request POST:/api/challenges/{id}/complete
   * @response `200` `PostApiChallengesByIdCompleteData`
   */
  export namespace PostApiChallengesByIdComplete {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = PostApiChallengesByIdCompletePayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiChallengesByIdCompleteData;
  }

  /**
   * No description
   * @tags Challenges
   * @name PostApiChallengesList
   * @request POST:/api/challenges/list
   * @response `200` `PostApiChallengesListData`
   */
  export namespace PostApiChallengesList {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostApiChallengesListPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiChallengesListData;
  }
}

export namespace GameOptions {
  /**
   * No description
   * @tags Game Options
   * @name GetApiGameOptions
   * @request GET:/api/game-options
   * @response `200` `GetApiGameOptionsData`
   */
  export namespace GetApiGameOptions {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiGameOptionsData;
  }

  /**
   * No description
   * @tags Game Options
   * @name PatchApiGameOptionsByGame
   * @request PATCH:/api/game-options/{game}
   * @response `200` `PatchApiGameOptionsByGameData`
   */
  export namespace PatchApiGameOptionsByGame {
    export type RequestParams = {
      game: string;
    };
    export type RequestQuery = {};
    export type RequestBody = PatchApiGameOptionsByGamePayload;
    export type RequestHeaders = {};
    export type ResponseBody = PatchApiGameOptionsByGameData;
  }
}

export namespace Bio {
  /**
   * No description
   * @tags Bio
   * @name GetApiBio
   * @request GET:/api/bio
   * @response `200` `GetApiBioData`
   */
  export namespace GetApiBio {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiBioData;
  }

  /**
   * No description
   * @tags Bio
   * @name PostApiBioList
   * @request POST:/api/bio/list
   * @response `200` `PostApiBioListData`
   */
  export namespace PostApiBioList {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostApiBioListPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiBioListData;
  }

  /**
   * No description
   * @tags Bio
   * @name PutApiBio
   * @request PUT:/api/bio
   * @response `200` `PutApiBioData`
   */
  export namespace PutApiBio {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PutApiBioPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PutApiBioData;
  }
}

export namespace Students {
  /**
   * No description
   * @tags Students
   * @name DeleteStudentsById
   * @request DELETE:/students/{id}
   * @response `200` `DeleteStudentsByIdData`
   */
  export namespace DeleteStudentsById {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = DeleteStudentsByIdData;
  }

  /**
   * No description
   * @tags Students
   * @name GetStudents
   * @request GET:/students
   * @response `200` `GetStudentsData`
   */
  export namespace GetStudents {
    export type RequestParams = {};
    export type RequestQuery = {
      classroomId?: string;
      name?: string;
      status?: 'all' | 'active' | 'removed';
      username?: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetStudentsData;
  }

  /**
   * No description
   * @tags Students
   * @name GetStudentsById
   * @request GET:/students/{id}
   * @response `200` `GetStudentsByIdData`
   */
  export namespace GetStudentsById {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetStudentsByIdData;
  }

  /**
   * No description
   * @tags Students
   * @name PatchStudentsById
   * @request PATCH:/students/{id}
   * @response `200` `PatchStudentsByIdData`
   */
  export namespace PatchStudentsById {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = PatchStudentsByIdPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PatchStudentsByIdData;
  }

  /**
   * No description
   * @tags Students
   * @name PatchStudentsByIdRestore
   * @request PATCH:/students/{id}/restore
   * @response `200` `PatchStudentsByIdRestoreData`
   */
  export namespace PatchStudentsByIdRestore {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = PatchStudentsByIdRestoreData;
  }
}

export namespace Music {
  /**
   * No description
   * @tags Music
   * @name GetPrismChords
   * @request GET:/prism/chords
   * @response `200` `GetPrismChordsData`
   */
  export namespace GetPrismChords {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetPrismChordsData;
  }

  /**
   * No description
   * @tags Music
   * @name GetPrismChordsByName
   * @request GET:/prism/chords/{name}
   * @response `200` `GetPrismChordsByNameData`
   */
  export namespace GetPrismChordsByName {
    export type RequestParams = {
      name:
        | 'major'
        | 'major (♭5)'
        | 'minor'
        | 'minor (♭5)'
        | 'augmented'
        | 'diminished'
        | 'suspended 2'
        | 'quartal'
        | 'suspended 4'
        | 'major 4'
        | 'minor 4'
        | 'suspended (#4)'
        | 'suspended (♭2)'
        | 'suspended (♭2♭5)'
        | 'suspended 2(♭5)'
        | 'suspended 2(♭5) add 6'
        | 'suspended 2(♭5) add 6(♭9)'
        | 'major 6'
        | 'minor 6'
        | 'minor 6 add ♭9'
        | 'diminished 7'
        | 'diminished 7(♭9)'
        | 'minor 7(♭5)'
        | 'diminished major 7'
        | 'diminished major 9'
        | 'dominant 7'
        | 'dominant 9'
        | 'major 7'
        | 'major 7(#5)'
        | 'major 7(♭5)'
        | 'major 7(♭9)'
        | 'major 7(#9)'
        | 'major 7(#5#9)'
        | 'minor 7'
        | 'minor 7(#5)'
        | 'minor 7(♭9)'
        | 'minor 7(♭5♭9)'
        | 'minor major 7'
        | 'dominant 7 suspended 2'
        | 'dominant 7 suspended 4'
        | 'major 7 suspended 2'
        | 'major 7 suspended 4'
        | 'dominant 7(♭5)'
        | 'dominant 7(#5)'
        | 'dominant 7(#9)'
        | 'dominant 7(#5#9)'
        | 'major (add 2)'
        | 'major (add 4)'
        | 'dominant 7(#11)'
        | 'major/5'
        | 'major/4'
        | 'major/3'
        | 'dominant 7(♭9)'
        | 'dominant 7(#5♭9)'
        | 'dominant 7(♭5♭9)'
        | 'major/6'
        | 'major 7(#11)'
        | 'major/1'
        | 'minor 6/5'
        | 'minor 6/♭3'
        | 'minor 7(♭5)/4'
        | 'major 7/5'
        | 'major/#5'
        | 'major/7'
        | 'minor 7(♭5)/5'
        | 'minor 6/♭6'
        | 'major 9'
        | 'major 9(#5)'
        | 'minor 9'
        | 'minor 9(♭5)'
        | 'major 6/9'
        | 'minor 6/9'
        | 'diminished 7(add 9)'
        | 'dominant 9 suspended 4'
        | 'dominant (♭9) suspended 4'
        | 'minor major 9'
        | 'diminished 6/9'
        | 'dominant 9(#5)'
        | 'Add2'
        | 'Add4'
        | 'b7dominant7#11'
        | 'diminished7'
        | 'diminished7b9'
        | 'diminishedmajor7'
        | 'dominant7'
        | 'dominant7#11'
        | 'dominant7#5'
        | 'dominant7#5#9'
        | 'dominant7#5b9'
        | 'dominant7#9'
        | 'dominant7b5'
        | 'dominant7b9'
        | 'dominant7sus2'
        | 'dominant7sus4'
        | 'dominant9'
        | 'dominant9#5'
        | 'major4'
        | 'major6'
        | 'major6add9'
        | 'major7'
        | 'major7#11'
        | 'major7#5'
        | 'major7#5#9'
        | 'major7#9'
        | 'major7/5'
        | 'major7b5'
        | 'major7diminished'
        | 'major7sus2'
        | 'major7sus4'
        | 'major9'
        | 'major9#5'
        | 'minor4'
        | 'minor6'
        | 'minor6/5'
        | 'minor6/♭3'
        | 'minor6/♭6'
        | 'minor6add9'
        | 'minor7'
        | 'minor7#5'
        | 'minor7b5'
        | 'minor7b5/4'
        | 'minor7b5/5'
        | 'minor7b5b9'
        | 'minor7b9'
        | 'minor9'
        | 'minor9b5'
        | 'minormajor7'
        | 'minormajor9'
        | 'sus#4'
        | 'sus2'
        | 'sus4'
        | 'susb2'
        | 'susb2b5';
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetPrismChordsByNameData;
  }

  /**
   * No description
   * @tags Music
   * @name GetPrismChordsProgressions
   * @request GET:/prism/chords/progressions
   * @response `200` `GetPrismChordsProgressionsData`
   */
  export namespace GetPrismChordsProgressions {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetPrismChordsProgressionsData;
  }

  /**
   * No description
   * @tags Music
   * @name GetPrismContoursStart
   * @request GET:/prism/contours/start
   * @response `200` `GetPrismContoursStartData`
   */
  export namespace GetPrismContoursStart {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetPrismContoursStartData;
  }

  /**
   * No description
   * @tags Music
   * @name GetPrismDrumsGrooves
   * @request GET:/prism/drums/grooves
   * @response `200` `GetPrismDrumsGroovesData`
   */
  export namespace GetPrismDrumsGrooves {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetPrismDrumsGroovesData;
  }

  /**
   * No description
   * @tags Music
   * @name GetPrismIntervals
   * @request GET:/prism/intervals
   * @response `200` `GetPrismIntervalsData`
   */
  export namespace GetPrismIntervals {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetPrismIntervalsData;
  }

  /**
   * No description
   * @tags Music
   * @name GetPrismModes
   * @request GET:/prism/modes
   * @response `200` `GetPrismModesData`
   */
  export namespace GetPrismModes {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetPrismModesData;
  }

  /**
   * No description
   * @tags Music
   * @name GetPrismModesByMode
   * @request GET:/prism/modes/{mode}
   * @response `200` `GetPrismModesByModeData`
   */
  export namespace GetPrismModesByMode {
    export type RequestParams = {
      mode:
        | 'ionian'
        | 'dorian'
        | 'phrygian'
        | 'lydian'
        | 'mixolydian'
        | 'aeolian'
        | 'locrian'
        | 'harmonicminor'
        | 'locriannat6'
        | 'ionian#5'
        | 'dorian#4'
        | 'phrygiandominant'
        | 'lydian#2'
        | 'altereddiminished'
        | 'melodicminor'
        | 'dorian♭2'
        | 'lydianaugmented'
        | 'lydiandominant'
        | 'mixolydiannat6'
        | 'locriannat2'
        | 'altereddominant'
        | 'harmonicmajor'
        | 'dorian♭5'
        | 'altereddominantnat5'
        | 'melodicminor#4'
        | 'mixolydian♭2'
        | 'lydianaugmented#2'
        | 'locrian𝄫7'
        | 'doubleharmonicmajor'
        | 'lydian#2#6'
        | 'ultraphrygian'
        | 'doubleharmonicminor'
        | 'oriental'
        | 'ionian#2#5'
        | 'locrian𝄫3𝄫7'
        | 'majorblues'
        | 'minorblues'
        | 'bebopdominant'
        | 'halfwholediminished'
        | 'wholehalfdiminished'
        | 'messiaen'
        | 'wholetone'
        | 'majorpentatonic'
        | 'minorpentatonic';
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetPrismModesByModeData;
  }

  /**
   * No description
   * @tags Music
   * @name GetPrismModesByModeChords
   * @request GET:/prism/modes/{mode}/chords
   * @response `200` `GetPrismModesByModeChordsData`
   */
  export namespace GetPrismModesByModeChords {
    export type RequestParams = {
      mode:
        | 'ionian'
        | 'dorian'
        | 'phrygian'
        | 'lydian'
        | 'mixolydian'
        | 'aeolian'
        | 'locrian'
        | 'harmonicminor'
        | 'locriannat6'
        | 'ionian#5'
        | 'dorian#4'
        | 'phrygiandominant'
        | 'lydian#2'
        | 'altereddiminished'
        | 'melodicminor'
        | 'dorian♭2'
        | 'lydianaugmented'
        | 'lydiandominant'
        | 'mixolydiannat6'
        | 'locriannat2'
        | 'altereddominant'
        | 'harmonicmajor'
        | 'dorian♭5'
        | 'altereddominantnat5'
        | 'melodicminor#4'
        | 'mixolydian♭2'
        | 'lydianaugmented#2'
        | 'locrian𝄫7'
        | 'doubleharmonicmajor'
        | 'lydian#2#6'
        | 'ultraphrygian'
        | 'doubleharmonicminor'
        | 'oriental'
        | 'ionian#2#5'
        | 'locrian𝄫3𝄫7';
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetPrismModesByModeChordsData;
  }

  /**
   * No description
   * @tags Music
   * @name GetPrismModesByModeChordsData
   * @request GET:/prism/modes/{mode}/chords/data
   * @response `200` `GetPrismModesByModeChordsDataData`
   */
  export namespace GetPrismModesByModeChordsData {
    export type RequestParams = {
      mode:
        | 'ionian'
        | 'dorian'
        | 'phrygian'
        | 'lydian'
        | 'mixolydian'
        | 'aeolian'
        | 'locrian'
        | 'harmonicminor'
        | 'locriannat6'
        | 'ionian#5'
        | 'dorian#4'
        | 'phrygiandominant'
        | 'lydian#2'
        | 'altereddiminished'
        | 'melodicminor'
        | 'dorian♭2'
        | 'lydianaugmented'
        | 'lydiandominant'
        | 'mixolydiannat6'
        | 'locriannat2'
        | 'altereddominant'
        | 'harmonicmajor'
        | 'dorian♭5'
        | 'altereddominantnat5'
        | 'melodicminor#4'
        | 'mixolydian♭2'
        | 'lydianaugmented#2'
        | 'locrian𝄫7'
        | 'doubleharmonicmajor'
        | 'lydian#2#6'
        | 'ultraphrygian'
        | 'doubleharmonicminor'
        | 'oriental'
        | 'ionian#2#5'
        | 'locrian𝄫3𝄫7';
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetPrismModesByModeChordsDataData;
  }

  /**
   * No description
   * @tags Music
   * @name GetPrismModesFamily
   * @request GET:/prism/modes/family
   * @response `200` `GetPrismModesFamilyData`
   */
  export namespace GetPrismModesFamily {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetPrismModesFamilyData;
  }

  /**
   * No description
   * @tags Music
   * @name GetPrismModesFamilyByFamily
   * @request GET:/prism/modes/family/{family}
   * @response `200` `GetPrismModesFamilyByFamilyData`
   */
  export namespace GetPrismModesFamilyByFamily {
    export type RequestParams = {
      family: 'diatonic' | 'harmonic minor' | 'melodic minor' | 'harmonic major' | 'double harmonic';
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetPrismModesFamilyByFamilyData;
  }

  /**
   * No description
   * @tags Music
   * @name GetPrismRhythms
   * @request GET:/prism/rhythms
   * @response `melodies` `object`
   * @response `chords` `object`
   */
  export namespace GetPrismRhythms {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = any;
  }

  /**
   * No description
   * @tags Music
   * @name GetPrismRhythmsBass
   * @request GET:/prism/rhythms/bass
   * @response `200` `GetPrismRhythmsBassData`
   */
  export namespace GetPrismRhythmsBass {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetPrismRhythmsBassData;
  }

  /**
   * No description
   * @tags Music
   * @name GetPrismRhythmsPhrases
   * @request GET:/prism/rhythms/phrases
   * @response `200` `GetPrismRhythmsPhrasesData`
   */
  export namespace GetPrismRhythmsPhrases {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetPrismRhythmsPhrasesData;
  }

  /**
   * No description
   * @tags Music
   * @name GetPrismRhythmsStyling
   * @request GET:/prism/rhythms/styling
   * @response `200` `GetPrismRhythmsStylingData`
   */
  export namespace GetPrismRhythmsStyling {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetPrismRhythmsStylingData;
  }

  /**
   * No description
   * @tags Music
   * @name GetPrismScaleDegrees
   * @request GET:/prism/scale-degrees
   * @response `200` `GetPrismScaleDegreesData`
   */
  export namespace GetPrismScaleDegrees {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetPrismScaleDegreesData;
  }
}

export namespace Studio {
  /**
   * No description
   * @tags Studio
   * @name GetApiStudioTurnCredentials
   * @request GET:/api/studio/turn/credentials
   * @response `200` `GetApiStudioTurnCredentialsData`
   */
  export namespace GetApiStudioTurnCredentials {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiStudioTurnCredentialsData;
  }

  /**
   * No description
   * @tags Studio
   * @name PostApiStudioAnalyzeVideo
   * @request POST:/api/studio/analyze-video
   * @response `200` `PostApiStudioAnalyzeVideoData`
   */
  export namespace PostApiStudioAnalyzeVideo {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostApiStudioAnalyzeVideoPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiStudioAnalyzeVideoData;
  }

  /**
   * No description
   * @tags Studio
   * @name PostApiStudioCurateSounds
   * @request POST:/api/studio/curate-sounds
   * @response `200` `PostApiStudioCurateSoundsData`
   */
  export namespace PostApiStudioCurateSounds {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostApiStudioCurateSoundsPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiStudioCurateSoundsData;
  }

  /**
   * No description
   * @tags Studio
   * @name PostApiStudioGenerateScore
   * @request POST:/api/studio/generate-score
   * @response `200` `PostApiStudioGenerateScoreData`
   */
  export namespace PostApiStudioGenerateScore {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostApiStudioGenerateScorePayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiStudioGenerateScoreData;
  }

  /**
   * No description
   * @tags Studio
   * @name PostApiStudioGenerateTrack
   * @request POST:/api/studio/generate-track
   * @response `200` `PostApiStudioGenerateTrackData`
   */
  export namespace PostApiStudioGenerateTrack {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostApiStudioGenerateTrackPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiStudioGenerateTrackData;
  }

  /**
   * No description
   * @tags Studio
   * @name PostApiStudioReplicateGenerate
   * @request POST:/api/studio/replicate-generate
   * @response `200` `PostApiStudioReplicateGenerateData`
   */
  export namespace PostApiStudioReplicateGenerate {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostApiStudioReplicateGeneratePayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiStudioReplicateGenerateData;
  }

  /**
   * No description
   * @tags Studio
   * @name PostApiStudioSearchSfx
   * @request POST:/api/studio/search-sfx
   * @response `200` `PostApiStudioSearchSfxData`
   */
  export namespace PostApiStudioSearchSfx {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostApiStudioSearchSfxPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiStudioSearchSfxData;
  }
}

export namespace StudioProjects {
  /**
   * No description
   * @tags Studio Projects
   * @name DeleteApiStudioProjectsById
   * @request DELETE:/api/studio/projects/{id}
   * @response `200` `DeleteApiStudioProjectsByIdData`
   */
  export namespace DeleteApiStudioProjectsById {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = DeleteApiStudioProjectsByIdData;
  }

  /**
   * No description
   * @tags Studio Projects
   * @name GetApiStudioProjects
   * @request GET:/api/studio/projects
   * @response `200` `GetApiStudioProjectsData`
   */
  export namespace GetApiStudioProjects {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiStudioProjectsData;
  }

  /**
   * No description
   * @tags Studio Projects
   * @name GetApiStudioProjectsById
   * @request GET:/api/studio/projects/{id}
   * @response `200` `GetApiStudioProjectsByIdData`
   */
  export namespace GetApiStudioProjectsById {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiStudioProjectsByIdData;
  }

  /**
   * No description
   * @tags Studio Projects
   * @name PatchApiStudioProjectsByIdMeta
   * @request PATCH:/api/studio/projects/{id}/meta
   * @response `200` `PatchApiStudioProjectsByIdMetaData`
   */
  export namespace PatchApiStudioProjectsByIdMeta {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = PatchApiStudioProjectsByIdMetaPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PatchApiStudioProjectsByIdMetaData;
  }

  /**
   * No description
   * @tags Studio Projects
   * @name PostApiStudioProjects
   * @request POST:/api/studio/projects
   * @response `200` `PostApiStudioProjectsData`
   */
  export namespace PostApiStudioProjects {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostApiStudioProjectsPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiStudioProjectsData;
  }

  /**
   * No description
   * @tags Studio Projects
   * @name PostApiStudioProjectsByIdCleanupPendingAssets
   * @request POST:/api/studio/projects/{id}/cleanup-pending-assets
   * @response `200` `PostApiStudioProjectsByIdCleanupPendingAssetsData`
   */
  export namespace PostApiStudioProjectsByIdCleanupPendingAssets {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiStudioProjectsByIdCleanupPendingAssetsData;
  }

  /**
   * No description
   * @tags Studio Projects
   * @name PutApiStudioProjectsById
   * @request PUT:/api/studio/projects/{id}
   * @response `200` `PutApiStudioProjectsByIdData`
   */
  export namespace PutApiStudioProjectsById {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = PutApiStudioProjectsByIdPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PutApiStudioProjectsByIdData;
  }
}

export namespace StudioAssets {
  /**
   * No description
   * @tags Studio Assets
   * @name GetApiStudioAssetsByIdUrl
   * @request GET:/api/studio/assets/{id}/url
   * @response `200` `GetApiStudioAssetsByIdUrlData`
   */
  export namespace GetApiStudioAssetsByIdUrl {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiStudioAssetsByIdUrlData;
  }

  /**
   * No description
   * @tags Studio Assets
   * @name PostApiStudioAssets
   * @request POST:/api/studio/assets
   * @response `200` `PostApiStudioAssetsData`
   */
  export namespace PostApiStudioAssets {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostApiStudioAssetsPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiStudioAssetsData;
  }

  /**
   * No description
   * @tags Studio Assets
   * @name PostApiStudioAssetsByIdFinalize
   * @request POST:/api/studio/assets/{id}/finalize
   * @response `200` `PostApiStudioAssetsByIdFinalizeData`
   */
  export namespace PostApiStudioAssetsByIdFinalize {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = PostApiStudioAssetsByIdFinalizePayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiStudioAssetsByIdFinalizeData;
  }

  /**
   * No description
   * @tags Studio Assets
   * @name PostApiStudioAssetsStatus
   * @request POST:/api/studio/assets/status
   * @response `200` `PostApiStudioAssetsStatusData`
   */
  export namespace PostApiStudioAssetsStatus {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostApiStudioAssetsStatusPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostApiStudioAssetsStatusData;
  }
}

export namespace Rooms {
  /**
   * No description
   * @tags Rooms
   * @name DeleteRoomsById
   * @request DELETE:/rooms/{id}
   * @response `200` `DeleteRoomsByIdData`
   */
  export namespace DeleteRoomsById {
    export type RequestParams = {
      id: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = DeleteRoomsByIdData;
  }

  /**
   * No description
   * @tags Rooms
   * @name GetRooms
   * @request GET:/rooms
   * @response `200` `GetRoomsData`
   */
  export namespace GetRooms {
    export type RequestParams = {};
    export type RequestQuery = {
      status?: 'active' | 'closed';
      type?: 'daw' | 'jam';
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetRoomsData;
  }

  /**
   * No description
   * @tags Rooms
   * @name GetRoomsByIdOrCode
   * @request GET:/rooms/{idOrCode}
   * @response `200` `GetRoomsByIdOrCodeData`
   */
  export namespace GetRoomsByIdOrCode {
    export type RequestParams = {
      idOrCode: string;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetRoomsByIdOrCodeData;
  }

  /**
   * No description
   * @tags Rooms
   * @name PostRooms
   * @request POST:/rooms
   * @response `200` `PostRoomsData`
   */
  export namespace PostRooms {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostRoomsPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostRoomsData;
  }

  /**
   * No description
   * @tags Rooms
   * @name PostRoomsJoin
   * @request POST:/rooms/join
   * @response `200` `PostRoomsJoinData`
   */
  export namespace PostRoomsJoin {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostRoomsJoinPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostRoomsJoinData;
  }

  /**
   * No description
   * @tags Rooms
   * @name PostRoomsRegister
   * @request POST:/rooms/register
   * @response `200` `PostRoomsRegisterData`
   */
  export namespace PostRoomsRegister {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostRoomsRegisterPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostRoomsRegisterData;
  }

  /**
   * No description
   * @tags Rooms
   * @name PostRoomsWebhookHostDisconnected
   * @request POST:/rooms/webhook/host-disconnected
   * @response `200` `PostRoomsWebhookHostDisconnectedData`
   */
  export namespace PostRoomsWebhookHostDisconnected {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = PostRoomsWebhookHostDisconnectedPayload;
    export type RequestHeaders = {};
    export type ResponseBody = PostRoomsWebhookHostDisconnectedData;
  }
}

export namespace Cron {
  /**
   * No description
   * @tags Cron
   * @name GetApiCronCleanupContentBundles
   * @request GET:/api/cron/cleanup-content-bundles
   * @response `200` `GetApiCronCleanupContentBundlesData`
   */
  export namespace GetApiCronCleanupContentBundles {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiCronCleanupContentBundlesData;
  }

  /**
   * No description
   * @tags Cron
   * @name GetApiCronCleanupPendingAssets
   * @request GET:/api/cron/cleanup-pending-assets
   * @response `200` `GetApiCronCleanupPendingAssetsData`
   */
  export namespace GetApiCronCleanupPendingAssets {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiCronCleanupPendingAssetsData;
  }

  /**
   * No description
   * @tags Cron
   * @name GetApiCronCleanupTelemetry
   * @request GET:/api/cron/cleanup-telemetry
   * @response `200` `GetApiCronCleanupTelemetryData`
   */
  export namespace GetApiCronCleanupTelemetry {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiCronCleanupTelemetryData;
  }

  /**
   * No description
   * @tags Cron
   * @name GetApiCronCloseStaleRooms
   * @request GET:/api/cron/close-stale-rooms
   * @response `200` `GetApiCronCloseStaleRoomsData`
   */
  export namespace GetApiCronCloseStaleRooms {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GetApiCronCloseStaleRoomsData;
  }
}

import type { AxiosInstance, AxiosRequestConfig, HeadersDefaults, ResponseType } from 'axios';
import axios from 'axios';

export type QueryParamsType = Record<string | number, any>;

export interface FullRequestParams extends Omit<AxiosRequestConfig, 'data' | 'params' | 'url' | 'responseType'> {
  /** set parameter to `true` for call `securityWorker` for this request */
  secure?: boolean;
  /** request path */
  path: string;
  /** content type of request body */
  type?: ContentType;
  /** query params */
  query?: QueryParamsType;
  /** format of response (i.e. response.json() -> format: "json") */
  format?: ResponseType;
  /** request body */
  body?: unknown;
}

export type RequestParams = Omit<FullRequestParams, 'body' | 'method' | 'query' | 'path'>;

export interface ApiConfig<SecurityDataType = unknown> extends Omit<AxiosRequestConfig, 'data' | 'cancelToken'> {
  securityWorker?: (
    securityData: SecurityDataType | null,
  ) => Promise<AxiosRequestConfig | void> | AxiosRequestConfig | void;
  secure?: boolean;
  format?: ResponseType;
}

export enum ContentType {
  Json = 'application/json',
  FormData = 'multipart/form-data',
  UrlEncoded = 'application/x-www-form-urlencoded',
  Text = 'text/plain',
}

export class HttpClient<SecurityDataType = unknown> {
  public instance: AxiosInstance;
  private securityData: SecurityDataType | null = null;
  private securityWorker?: ApiConfig<SecurityDataType>['securityWorker'];
  private secure?: boolean;
  private format?: ResponseType;

  constructor({ securityWorker, secure, format, ...axiosConfig }: ApiConfig<SecurityDataType> = {}) {
    this.instance = axios.create({ ...axiosConfig, baseURL: axiosConfig.baseURL || '' });
    this.secure = secure;
    this.format = format;
    this.securityWorker = securityWorker;
  }

  public setSecurityData = (data: SecurityDataType | null) => {
    this.securityData = data;
  };

  protected mergeRequestParams(params1: AxiosRequestConfig, params2?: AxiosRequestConfig): AxiosRequestConfig {
    const method = params1.method || (params2 && params2.method);

    return {
      ...this.instance.defaults,
      ...params1,
      ...(params2 || {}),
      headers: {
        ...((method && this.instance.defaults.headers[method.toLowerCase() as keyof HeadersDefaults]) || {}),
        ...(params1.headers || {}),
        ...((params2 && params2.headers) || {}),
      },
    };
  }

  protected stringifyFormItem(formItem: unknown) {
    if (typeof formItem === 'object' && formItem !== null) {
      return JSON.stringify(formItem);
    } else {
      return `${formItem}`;
    }
  }

  protected createFormData(input: Record<string, unknown>): FormData {
    if (input instanceof FormData) {
      return input;
    }
    return Object.keys(input || {}).reduce((formData, key) => {
      const property = input[key];
      const propertyContent: any[] = property instanceof Array ? property : [property];

      for (const formItem of propertyContent) {
        const isFileType = formItem instanceof Blob || formItem instanceof File;
        formData.append(key, isFileType ? formItem : this.stringifyFormItem(formItem));
      }

      return formData;
    }, new FormData());
  }

  public request = async <T = any, _E = any>({
    secure,
    path,
    type,
    query,
    format,
    body,
    ...params
  }: FullRequestParams): Promise<T> => {
    const secureParams =
      ((typeof secure === 'boolean' ? secure : this.secure) &&
        this.securityWorker &&
        (await this.securityWorker(this.securityData))) ||
      {};
    const requestParams = this.mergeRequestParams(params, secureParams);
    const responseFormat = format || this.format || undefined;

    if (type === ContentType.FormData && body && body !== null && typeof body === 'object') {
      body = this.createFormData(body as Record<string, unknown>);
    }

    if (type === ContentType.Text && body && body !== null && typeof body !== 'string') {
      body = JSON.stringify(body);
    }

    return this.instance
      .request({
        ...requestParams,
        headers: {
          ...(requestParams.headers || {}),
          ...(type ? { 'Content-Type': type } : {}),
        },
        params: query,
        responseType: responseFormat,
        data: body,
        url: path,
      })
      .then((response) => response.data);
  };
}

/**
 * @title Music Atlas API
 * @version 0.1.0
 *
 * API for the Music Atlas app
 */
export class Api<SecurityDataType extends unknown> {
  http: HttpClient<SecurityDataType>;

  constructor(http: HttpClient<SecurityDataType>) {
    this.http = http;
  }

  auth = {
    /**
     * No description
     *
     * @tags Auth
     * @name DeleteAuthSession
     * @request DELETE:/auth/session
     * @response `200` `DeleteAuthSessionData`
     */
    deleteAuthSession: (params: RequestParams = {}) =>
      this.http.request<DeleteAuthSessionData, any>({
        path: `/auth/session`,
        method: 'DELETE',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Auth
     * @name GetAuthMe
     * @request GET:/auth/me
     * @response `200` `GetAuthMeData`
     */
    getAuthMe: (params: RequestParams = {}) =>
      this.http.request<GetAuthMeData, any>({
        path: `/auth/me`,
        method: 'GET',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Auth
     * @name GetAuthSessionEvents
     * @request GET:/auth/session/events
     * @response `200` `GetAuthSessionEventsData`
     */
    getAuthSessionEvents: (params: RequestParams = {}) =>
      this.http.request<GetAuthSessionEventsData, any>({
        path: `/auth/session/events`,
        method: 'GET',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Auth
     * @name PostAuthCompleteSignupStudent
     * @request POST:/auth/complete-signup/student
     * @response `200` `PostAuthCompleteSignupStudentData`
     */
    postAuthCompleteSignupStudent: (data: PostAuthCompleteSignupStudentPayload, params: RequestParams = {}) =>
      this.http.request<PostAuthCompleteSignupStudentData, any>({
        path: `/auth/complete-signup/student`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Auth
     * @name PostAuthCompleteSignupTeacher
     * @request POST:/auth/complete-signup/teacher
     * @response `200` `PostAuthCompleteSignupTeacherData`
     */
    postAuthCompleteSignupTeacher: (data: PostAuthCompleteSignupTeacherPayload, params: RequestParams = {}) =>
      this.http.request<PostAuthCompleteSignupTeacherData, any>({
        path: `/auth/complete-signup/teacher`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Auth
     * @name PostAuthSession
     * @request POST:/auth/session
     * @response `200` `PostAuthSessionData`
     */
    postAuthSession: (data: PostAuthSessionPayload, params: RequestParams = {}) =>
      this.http.request<PostAuthSessionData, any>({
        path: `/auth/session`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Auth
     * @name PutAuthMeAvatarConfig
     * @request PUT:/auth/me/avatar-config
     * @response `200` `PutAuthMeAvatarConfigData`
     */
    putAuthMeAvatarConfig: (data: PutAuthMeAvatarConfigPayload, params: RequestParams = {}) =>
      this.http.request<PutAuthMeAvatarConfigData, any>({
        path: `/auth/me/avatar-config`,
        method: 'PUT',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),
  };
  atlas = {
    /**
     * No description
     *
     * @tags Atlas
     * @name GetAtlasCities
     * @request GET:/atlas/cities
     * @response `200` `GetAtlasCitiesData`
     */
    getAtlasCities: (params: RequestParams = {}) =>
      this.http.request<GetAtlasCitiesData, any>({
        path: `/atlas/cities`,
        method: 'GET',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Atlas
     * @name GetAtlasEras
     * @request GET:/atlas/eras
     * @response `200` `GetAtlasErasData`
     */
    getAtlasEras: (params: RequestParams = {}) =>
      this.http.request<GetAtlasErasData, any>({
        path: `/atlas/eras`,
        method: 'GET',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Atlas
     * @name GetAtlasEvents
     * @request GET:/atlas/events
     * @response `200` `GetAtlasEventsData`
     */
    getAtlasEvents: (query: GetAtlasEventsParams, params: RequestParams = {}) =>
      this.http.request<GetAtlasEventsData, any>({
        path: `/atlas/events`,
        method: 'GET',
        query: query,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Atlas
     * @name GetAtlasModules
     * @request GET:/atlas/modules
     * @response `200` `GetAtlasModulesData`
     */
    getAtlasModules: (params: RequestParams = {}) =>
      this.http.request<GetAtlasModulesData, any>({
        path: `/atlas/modules`,
        method: 'GET',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Atlas
     * @name GetAtlasRegions
     * @request GET:/atlas/regions
     * @response `200` `GetAtlasRegionsData`
     */
    getAtlasRegions: (params: RequestParams = {}) =>
      this.http.request<GetAtlasRegionsData, any>({
        path: `/atlas/regions`,
        method: 'GET',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Atlas
     * @name GetAtlasSearch
     * @request GET:/atlas/search
     * @response `200` `GetAtlasSearchData`
     */
    getAtlasSearch: (query: GetAtlasSearchParams, params: RequestParams = {}) =>
      this.http.request<GetAtlasSearchData, any>({
        path: `/atlas/search`,
        method: 'GET',
        query: query,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Atlas
     * @name PostAtlasAiAnalyze
     * @request POST:/atlas/ai/analyze
     * @response `200` `PostAtlasAiAnalyzeData`
     */
    postAtlasAiAnalyze: (data: PostAtlasAiAnalyzePayload, params: RequestParams = {}) =>
      this.http.request<PostAtlasAiAnalyzeData, any>({
        path: `/atlas/ai/analyze`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Atlas
     * @name PostAtlasParseQuery
     * @request POST:/atlas/parse-query
     * @response `200` `PostAtlasParseQueryData`
     */
    postAtlasParseQuery: (data: PostAtlasParseQueryPayload, params: RequestParams = {}) =>
      this.http.request<PostAtlasParseQueryData, any>({
        path: `/atlas/parse-query`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        ...params,
      }),
  };
  billing = {
    /**
     * No description
     *
     * @tags Billing
     * @name GetApiBillingConfig
     * @request GET:/api/billing/config
     * @response `200` `GetApiBillingConfigData`
     */
    getApiBillingConfig: (params: RequestParams = {}) =>
      this.http.request<GetApiBillingConfigData, any>({
        path: `/api/billing/config`,
        method: 'GET',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Billing
     * @name GetApiBillingCreditsBalance
     * @request GET:/api/billing/credits/balance
     * @response `200` `GetApiBillingCreditsBalanceData`
     */
    getApiBillingCreditsBalance: (params: RequestParams = {}) =>
      this.http.request<GetApiBillingCreditsBalanceData, any>({
        path: `/api/billing/credits/balance`,
        method: 'GET',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Billing
     * @name GetApiBillingSubscription
     * @request GET:/api/billing/subscription
     * @response `200` `GetApiBillingSubscriptionData`
     */
    getApiBillingSubscription: (params: RequestParams = {}) =>
      this.http.request<GetApiBillingSubscriptionData, any>({
        path: `/api/billing/subscription`,
        method: 'GET',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Billing
     * @name PostApiBillingCreditsConsume
     * @request POST:/api/billing/credits/consume
     * @response `200` `PostApiBillingCreditsConsumeData`
     */
    postApiBillingCreditsConsume: (params: RequestParams = {}) =>
      this.http.request<PostApiBillingCreditsConsumeData, any>({
        path: `/api/billing/credits/consume`,
        method: 'POST',
        ...params,
      }),
  };
  stripe = {
    /**
     * @description Creates a Stripe Checkout session in subscription mode for the authenticated user. Finds or creates the Stripe customer automatically.
     *
     * @tags Stripe
     * @name PostApiBillingCreateCheckoutSession
     * @summary Create Stripe Checkout subscription session
     * @request POST:/api/billing/create-checkout-session
     * @secure
     * @response `200` `PostApiBillingCreateCheckoutSessionData`
     */
    postApiBillingCreateCheckoutSession: (params: RequestParams = {}) =>
      this.http.request<PostApiBillingCreateCheckoutSessionData, any>({
        path: `/api/billing/create-checkout-session`,
        method: 'POST',
        secure: true,
        ...params,
      }),

    /**
     * @description Creates a Stripe Billing Portal session so the authenticated user can manage their subscription, payment methods, and invoices.
     *
     * @tags Stripe
     * @name PostApiBillingCreatePortalSession
     * @summary Create Stripe Billing Portal session
     * @request POST:/api/billing/create-portal-session
     * @secure
     * @response `200` `PostApiBillingCreatePortalSessionData`
     */
    postApiBillingCreatePortalSession: (params: RequestParams = {}) =>
      this.http.request<PostApiBillingCreatePortalSessionData, any>({
        path: `/api/billing/create-portal-session`,
        method: 'POST',
        secure: true,
        ...params,
      }),

    /**
     * @description Stripe webhook endpoint. Raw body is required for signature verification. Do not add JSON middleware to this route.
     *
     * @tags Stripe
     * @name PostApiStripeWebhook
     * @summary Stripe webhook
     * @request POST:/api/stripe/webhook
     * @response `200` `PostApiStripeWebhookData`
     */
    postApiStripeWebhook: (data: PostApiStripeWebhookPayload, params: RequestParams = {}) =>
      this.http.request<PostApiStripeWebhookData, any>({
        path: `/api/stripe/webhook`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        ...params,
      }),
  };
  me = {
    /**
     * @description Returns billing and subscription state for the authenticated user. hasPaidAccess is true for active/trialing subscriptions.
     *
     * @tags Me
     * @name GetApiMeSubscription
     * @summary Get current user subscription status
     * @request GET:/api/me/subscription
     * @secure
     * @response `200` `GetApiMeSubscriptionData`
     */
    getApiMeSubscription: (params: RequestParams = {}) =>
      this.http.request<GetApiMeSubscriptionData, any>({
        path: `/api/me/subscription`,
        method: 'GET',
        secure: true,
        ...params,
      }),
  };
  admin = {
    /**
     * No description
     *
     * @tags Admin
     * @name DeleteApiAdminFreeAccessById
     * @request DELETE:/api/admin/free-access/{id}
     * @response `200` `DeleteApiAdminFreeAccessByIdData`
     */
    deleteApiAdminFreeAccessById: (id: string, params: RequestParams = {}) =>
      this.http.request<DeleteApiAdminFreeAccessByIdData, any>({
        path: `/api/admin/free-access/${id}`,
        method: 'DELETE',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin, Database
     * @name GetApiAdminDatabaseQueryDelta
     * @request GET:/api/admin/database/query-delta
     * @response `200` `GetApiAdminDatabaseQueryDeltaData`
     */
    getApiAdminDatabaseQueryDelta: (query: GetApiAdminDatabaseQueryDeltaParams, params: RequestParams = {}) =>
      this.http.request<GetApiAdminDatabaseQueryDeltaData, any>({
        path: `/api/admin/database/query-delta`,
        method: 'GET',
        query: query,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin, Database
     * @name GetApiAdminDatabaseQueryStats
     * @request GET:/api/admin/database/query-stats
     * @response `200` `GetApiAdminDatabaseQueryStatsData`
     */
    getApiAdminDatabaseQueryStats: (query: GetApiAdminDatabaseQueryStatsParams, params: RequestParams = {}) =>
      this.http.request<GetApiAdminDatabaseQueryStatsData, any>({
        path: `/api/admin/database/query-stats`,
        method: 'GET',
        query: query,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin
     * @name GetApiAdminFreeAccess
     * @request GET:/api/admin/free-access
     * @response `200` `GetApiAdminFreeAccessData`
     */
    getApiAdminFreeAccess: (params: RequestParams = {}) =>
      this.http.request<GetApiAdminFreeAccessData, any>({
        path: `/api/admin/free-access`,
        method: 'GET',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin, Telemetry
     * @name GetApiAdminTelemetryApiPerformance
     * @request GET:/api/admin/telemetry/api-performance
     * @response `200` `GetApiAdminTelemetryApiPerformanceData`
     */
    getApiAdminTelemetryApiPerformance: (query: GetApiAdminTelemetryApiPerformanceParams, params: RequestParams = {}) =>
      this.http.request<GetApiAdminTelemetryApiPerformanceData, any>({
        path: `/api/admin/telemetry/api-performance`,
        method: 'GET',
        query: query,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin, Telemetry
     * @name GetApiAdminTelemetryAudio
     * @request GET:/api/admin/telemetry/audio
     * @response `200` `GetApiAdminTelemetryAudioData`
     */
    getApiAdminTelemetryAudio: (query: GetApiAdminTelemetryAudioParams, params: RequestParams = {}) =>
      this.http.request<GetApiAdminTelemetryAudioData, any>({
        path: `/api/admin/telemetry/audio`,
        method: 'GET',
        query: query,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin, Telemetry
     * @name GetApiAdminTelemetryErrors
     * @request GET:/api/admin/telemetry/errors
     * @response `200` `GetApiAdminTelemetryErrorsData`
     */
    getApiAdminTelemetryErrors: (query: GetApiAdminTelemetryErrorsParams, params: RequestParams = {}) =>
      this.http.request<GetApiAdminTelemetryErrorsData, any>({
        path: `/api/admin/telemetry/errors`,
        method: 'GET',
        query: query,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin, Telemetry
     * @name GetApiAdminTelemetryOverview
     * @request GET:/api/admin/telemetry/overview
     * @response `200` `GetApiAdminTelemetryOverviewData`
     */
    getApiAdminTelemetryOverview: (query: GetApiAdminTelemetryOverviewParams, params: RequestParams = {}) =>
      this.http.request<GetApiAdminTelemetryOverviewData, any>({
        path: `/api/admin/telemetry/overview`,
        method: 'GET',
        query: query,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin, Telemetry
     * @name GetApiAdminTelemetryProductFunnel
     * @request GET:/api/admin/telemetry/product-funnel
     * @response `200` `GetApiAdminTelemetryProductFunnelData`
     */
    getApiAdminTelemetryProductFunnel: (query: GetApiAdminTelemetryProductFunnelParams, params: RequestParams = {}) =>
      this.http.request<GetApiAdminTelemetryProductFunnelData, any>({
        path: `/api/admin/telemetry/product-funnel`,
        method: 'GET',
        query: query,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin, Telemetry
     * @name GetApiAdminTelemetryRouting
     * @request GET:/api/admin/telemetry/routing
     * @response `200` `GetApiAdminTelemetryRoutingData`
     */
    getApiAdminTelemetryRouting: (query: GetApiAdminTelemetryRoutingParams, params: RequestParams = {}) =>
      this.http.request<GetApiAdminTelemetryRoutingData, any>({
        path: `/api/admin/telemetry/routing`,
        method: 'GET',
        query: query,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin
     * @name GetApiAdminUsers
     * @request GET:/api/admin/users
     * @response `200` `GetApiAdminUsersData`
     */
    getApiAdminUsers: (query: GetApiAdminUsersParams, params: RequestParams = {}) =>
      this.http.request<GetApiAdminUsersData, any>({
        path: `/api/admin/users`,
        method: 'GET',
        query: query,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin
     * @name PatchApiAdminFreeAccessById
     * @request PATCH:/api/admin/free-access/{id}
     * @response `200` `PatchApiAdminFreeAccessByIdData`
     */
    patchApiAdminFreeAccessById: (id: string, data: PatchApiAdminFreeAccessByIdPayload, params: RequestParams = {}) =>
      this.http.request<PatchApiAdminFreeAccessByIdData, any>({
        path: `/api/admin/free-access/${id}`,
        method: 'PATCH',
        body: data,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin
     * @name PatchApiAdminUsersByIdRole
     * @request PATCH:/api/admin/users/{id}/role
     * @response `200` `PatchApiAdminUsersByIdRoleData`
     */
    patchApiAdminUsersByIdRole: (id: string, data: PatchApiAdminUsersByIdRolePayload, params: RequestParams = {}) =>
      this.http.request<PatchApiAdminUsersByIdRoleData, any>({
        path: `/api/admin/users/${id}/role`,
        method: 'PATCH',
        body: data,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin, Database
     * @name PostApiAdminDatabaseSnapshot
     * @request POST:/api/admin/database/snapshot
     * @response `200` `PostApiAdminDatabaseSnapshotData`
     */
    postApiAdminDatabaseSnapshot: (params: RequestParams = {}) =>
      this.http.request<PostApiAdminDatabaseSnapshotData, any>({
        path: `/api/admin/database/snapshot`,
        method: 'POST',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Admin
     * @name PostApiAdminFreeAccess
     * @request POST:/api/admin/free-access
     * @response `200` `PostApiAdminFreeAccessData`
     */
    postApiAdminFreeAccess: (data: PostApiAdminFreeAccessPayload, params: RequestParams = {}) =>
      this.http.request<PostApiAdminFreeAccessData, any>({
        path: `/api/admin/free-access`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        ...params,
      }),
  };
  content = {
    /**
     * No description
     *
     * @tags Content
     * @name DeleteApiAdminContentItemsById
     * @request DELETE:/api/admin/content/items/{id}
     * @response `200` `DeleteApiAdminContentItemsByIdData`
     */
    deleteApiAdminContentItemsById: (
      { id, ...query }: DeleteApiAdminContentItemsByIdParams,
      params: RequestParams = {},
    ) =>
      this.http.request<DeleteApiAdminContentItemsByIdData, any>({
        path: `/api/admin/content/items/${id}`,
        method: 'DELETE',
        query: query,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Content
     * @name GetApiAdminContentCapabilities
     * @request GET:/api/admin/content/capabilities
     * @response `200` `GetApiAdminContentCapabilitiesData`
     */
    getApiAdminContentCapabilities: (params: RequestParams = {}) =>
      this.http.request<GetApiAdminContentCapabilitiesData, any>({
        path: `/api/admin/content/capabilities`,
        method: 'GET',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Content
     * @name GetApiAdminContentDerivationHealth
     * @request GET:/api/admin/content/derivation-health
     * @response `200` `GetApiAdminContentDerivationHealthData`
     */
    getApiAdminContentDerivationHealth: (params: RequestParams = {}) =>
      this.http.request<GetApiAdminContentDerivationHealthData, any>({
        path: `/api/admin/content/derivation-health`,
        method: 'GET',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Content
     * @name GetApiAdminContentExport
     * @request GET:/api/admin/content/export
     * @response `200` `GetApiAdminContentExportData`
     */
    getApiAdminContentExport: (query: GetApiAdminContentExportParams, params: RequestParams = {}) =>
      this.http.request<GetApiAdminContentExportData, any>({
        path: `/api/admin/content/export`,
        method: 'GET',
        query: query,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Content
     * @name GetApiAdminContentItems
     * @request GET:/api/admin/content/items
     * @response `200` `GetApiAdminContentItemsData`
     */
    getApiAdminContentItems: (query: GetApiAdminContentItemsParams, params: RequestParams = {}) =>
      this.http.request<GetApiAdminContentItemsData, any>({
        path: `/api/admin/content/items`,
        method: 'GET',
        query: query,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Content
     * @name GetApiAdminContentItemsById
     * @request GET:/api/admin/content/items/{id}
     * @response `200` `GetApiAdminContentItemsByIdData`
     */
    getApiAdminContentItemsById: (id: string, params: RequestParams = {}) =>
      this.http.request<GetApiAdminContentItemsByIdData, any>({
        path: `/api/admin/content/items/${id}`,
        method: 'GET',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Content
     * @name GetApiAdminContentItemsLookup
     * @request GET:/api/admin/content/items/lookup
     * @response `200` `GetApiAdminContentItemsLookupData`
     */
    getApiAdminContentItemsLookup: (query: GetApiAdminContentItemsLookupParams, params: RequestParams = {}) =>
      this.http.request<GetApiAdminContentItemsLookupData, any>({
        path: `/api/admin/content/items/lookup`,
        method: 'GET',
        query: query,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Content
     * @name GetApiAdminContentOverview
     * @request GET:/api/admin/content/overview
     * @response `200` `GetApiAdminContentOverviewData`
     */
    getApiAdminContentOverview: (params: RequestParams = {}) =>
      this.http.request<GetApiAdminContentOverviewData, any>({
        path: `/api/admin/content/overview`,
        method: 'GET',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Content
     * @name GetApiAdminContentPending
     * @request GET:/api/admin/content/pending
     * @response `200` `GetApiAdminContentPendingData`
     */
    getApiAdminContentPending: (query: GetApiAdminContentPendingParams, params: RequestParams = {}) =>
      this.http.request<GetApiAdminContentPendingData, any>({
        path: `/api/admin/content/pending`,
        method: 'GET',
        query: query,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Content
     * @name GetApiAdminContentReleases
     * @request GET:/api/admin/content/releases
     * @response `200` `GetApiAdminContentReleasesData`
     */
    getApiAdminContentReleases: (query: GetApiAdminContentReleasesParams, params: RequestParams = {}) =>
      this.http.request<GetApiAdminContentReleasesData, any>({
        path: `/api/admin/content/releases`,
        method: 'GET',
        query: query,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Content
     * @name GetApiAdminContentTemplateByKind
     * @request GET:/api/admin/content/template/{kind}
     * @response `200` `GetApiAdminContentTemplateByKindData`
     */
    getApiAdminContentTemplateByKind: (
      { kind, ...query }: GetApiAdminContentTemplateByKindParams,
      params: RequestParams = {},
    ) =>
      this.http.request<GetApiAdminContentTemplateByKindData, any>({
        path: `/api/admin/content/template/${kind}`,
        method: 'GET',
        query: query,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Content
     * @name GetApiAdminContentValidateByKind
     * @request GET:/api/admin/content/validate/{kind}
     * @response `200` `GetApiAdminContentValidateByKindData`
     */
    getApiAdminContentValidateByKind: (
      kind:
        | 'globe_event'
        | 'globe_city'
        | 'song'
        | 'artist_location'
        | 'activity_flow'
        | 'fundamentals_flow'
        | 'artist'
        | 'release'
        | 'studio'
        | 'label'
        | 'genre'
        | 'subgenre'
        | 'instrument'
        | 'chord_progression',
      params: RequestParams = {},
    ) =>
      this.http.request<GetApiAdminContentValidateByKindData, any>({
        path: `/api/admin/content/validate/${kind}`,
        method: 'GET',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Content
     * @name PostApiAdminContentItemsByIdApprove
     * @request POST:/api/admin/content/items/{id}/approve
     * @response `200` `PostApiAdminContentItemsByIdApproveData`
     */
    postApiAdminContentItemsByIdApprove: (id: string, params: RequestParams = {}) =>
      this.http.request<PostApiAdminContentItemsByIdApproveData, any>({
        path: `/api/admin/content/items/${id}/approve`,
        method: 'POST',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Content
     * @name PostApiAdminContentItemsByIdDiscardEdit
     * @request POST:/api/admin/content/items/{id}/discard-edit
     * @response `200` `PostApiAdminContentItemsByIdDiscardEditData`
     */
    postApiAdminContentItemsByIdDiscardEdit: (id: string, params: RequestParams = {}) =>
      this.http.request<PostApiAdminContentItemsByIdDiscardEditData, any>({
        path: `/api/admin/content/items/${id}/discard-edit`,
        method: 'POST',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Content
     * @name PostApiAdminContentItemsByIdReject
     * @request POST:/api/admin/content/items/{id}/reject
     * @response `200` `PostApiAdminContentItemsByIdRejectData`
     */
    postApiAdminContentItemsByIdReject: (
      id: string,
      data: PostApiAdminContentItemsByIdRejectPayload,
      params: RequestParams = {},
    ) =>
      this.http.request<PostApiAdminContentItemsByIdRejectData, any>({
        path: `/api/admin/content/items/${id}/reject`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Content
     * @name PostApiAdminContentReleases
     * @request POST:/api/admin/content/releases
     * @response `200` `PostApiAdminContentReleasesData`
     */
    postApiAdminContentReleases: (data: PostApiAdminContentReleasesPayload, params: RequestParams = {}) =>
      this.http.request<PostApiAdminContentReleasesData, any>({
        path: `/api/admin/content/releases`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Content
     * @name PostApiAdminContentReleasesByIdActivate
     * @request POST:/api/admin/content/releases/{id}/activate
     * @response `200` `PostApiAdminContentReleasesByIdActivateData`
     */
    postApiAdminContentReleasesByIdActivate: (id: string, params: RequestParams = {}) =>
      this.http.request<PostApiAdminContentReleasesByIdActivateData, any>({
        path: `/api/admin/content/releases/${id}/activate`,
        method: 'POST',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Content
     * @name PostApiAdminContentReleasesByIdCancel
     * @request POST:/api/admin/content/releases/{id}/cancel
     * @response `200` `PostApiAdminContentReleasesByIdCancelData`
     */
    postApiAdminContentReleasesByIdCancel: (id: string, params: RequestParams = {}) =>
      this.http.request<PostApiAdminContentReleasesByIdCancelData, any>({
        path: `/api/admin/content/releases/${id}/cancel`,
        method: 'POST',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Content
     * @name PostApiAdminContentReleasesByIdPartsByPart
     * @request POST:/api/admin/content/releases/{id}/parts/{part}
     * @response `200` `PostApiAdminContentReleasesByIdPartsByPartData`
     */
    postApiAdminContentReleasesByIdPartsByPart: (id: string, part: string, params: RequestParams = {}) =>
      this.http.request<PostApiAdminContentReleasesByIdPartsByPartData, any>({
        path: `/api/admin/content/releases/${id}/parts/${part}`,
        method: 'POST',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Content
     * @name PostApiAdminContentRollback
     * @request POST:/api/admin/content/rollback
     * @response `200` `PostApiAdminContentRollbackData`
     */
    postApiAdminContentRollback: (data: PostApiAdminContentRollbackPayload, params: RequestParams = {}) =>
      this.http.request<PostApiAdminContentRollbackData, any>({
        path: `/api/admin/content/rollback`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Content
     * @name PutApiAdminContentItems
     * @request PUT:/api/admin/content/items
     * @response `200` `PutApiAdminContentItemsData`
     */
    putApiAdminContentItems: (data: PutApiAdminContentItemsPayload, params: RequestParams = {}) =>
      this.http.request<PutApiAdminContentItemsData, any>({
        path: `/api/admin/content/items`,
        method: 'PUT',
        body: data,
        type: ContentType.Json,
        ...params,
      }),
  };
  telemetry = {
    /**
     * No description
     *
     * @tags Telemetry
     * @name PostApiTelemetryIngest
     * @request POST:/api/telemetry/ingest
     * @response `200` `PostApiTelemetryIngestData`
     */
    postApiTelemetryIngest: (data: PostApiTelemetryIngestPayload, params: RequestParams = {}) =>
      this.http.request<PostApiTelemetryIngestData, any>({
        path: `/api/telemetry/ingest`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        ...params,
      }),
  };
  classrooms = {
    /**
     * No description
     *
     * @tags Classrooms
     * @name DeleteClassroomsByIdStudentsByStudentId
     * @request DELETE:/classrooms/{id}/students/{studentId}
     * @response `200` `DeleteClassroomsByIdStudentsByStudentIdData`
     */
    deleteClassroomsByIdStudentsByStudentId: (id: string, studentId: string, params: RequestParams = {}) =>
      this.http.request<DeleteClassroomsByIdStudentsByStudentIdData, any>({
        path: `/classrooms/${id}/students/${studentId}`,
        method: 'DELETE',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Classrooms
     * @name DeleteClassroomsByIdTeachersByTeacherId
     * @request DELETE:/classrooms/{id}/teachers/{teacherId}
     * @response `200` `DeleteClassroomsByIdTeachersByTeacherIdData`
     */
    deleteClassroomsByIdTeachersByTeacherId: (id: string, teacherId: string, params: RequestParams = {}) =>
      this.http.request<DeleteClassroomsByIdTeachersByTeacherIdData, any>({
        path: `/classrooms/${id}/teachers/${teacherId}`,
        method: 'DELETE',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Classrooms
     * @name GetClassrooms
     * @request GET:/classrooms
     * @response `200` `GetClassroomsData`
     */
    getClassrooms: (query: GetClassroomsParams, params: RequestParams = {}) =>
      this.http.request<GetClassroomsData, any>({
        path: `/classrooms`,
        method: 'GET',
        query: query,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Classrooms
     * @name GetClassroomsById
     * @request GET:/classrooms/{id}
     * @response `200` `GetClassroomsByIdData`
     */
    getClassroomsById: (id: string, params: RequestParams = {}) =>
      this.http.request<GetClassroomsByIdData, any>({
        path: `/classrooms/${id}`,
        method: 'GET',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Classrooms
     * @name GetClassroomsByIdAssignments
     * @request GET:/classrooms/{id}/assignments
     * @response `200` `GetClassroomsByIdAssignmentsData`
     */
    getClassroomsByIdAssignments: (id: string, params: RequestParams = {}) =>
      this.http.request<GetClassroomsByIdAssignmentsData, any>({
        path: `/classrooms/${id}/assignments`,
        method: 'GET',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Classrooms
     * @name GetClassroomsByIdAssignmentsByAssignmentIdProgress
     * @request GET:/classrooms/{id}/assignments/{assignmentId}/progress
     * @response `200` `GetClassroomsByIdAssignmentsByAssignmentIdProgressData`
     */
    getClassroomsByIdAssignmentsByAssignmentIdProgress: (
      id: string,
      assignmentId: string,
      params: RequestParams = {},
    ) =>
      this.http.request<GetClassroomsByIdAssignmentsByAssignmentIdProgressData, any>({
        path: `/classrooms/${id}/assignments/${assignmentId}/progress`,
        method: 'GET',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Classrooms
     * @name GetClassroomsByIdEnrollments
     * @request GET:/classrooms/{id}/enrollments
     * @response `200` `GetClassroomsByIdEnrollmentsData`
     */
    getClassroomsByIdEnrollments: ({ id, ...query }: GetClassroomsByIdEnrollmentsParams, params: RequestParams = {}) =>
      this.http.request<GetClassroomsByIdEnrollmentsData, any>({
        path: `/classrooms/${id}/enrollments`,
        method: 'GET',
        query: query,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Classrooms
     * @name GetClassroomsByIdSessionsBySessionId
     * @request GET:/classrooms/{id}/sessions/{sessionId}
     * @response `200` `GetClassroomsByIdSessionsBySessionIdData`
     */
    getClassroomsByIdSessionsBySessionId: (id: string, sessionId: string, params: RequestParams = {}) =>
      this.http.request<GetClassroomsByIdSessionsBySessionIdData, any>({
        path: `/classrooms/${id}/sessions/${sessionId}`,
        method: 'GET',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Classrooms
     * @name GetClassroomsByIdTeachers
     * @request GET:/classrooms/{id}/teachers
     * @response `200` `GetClassroomsByIdTeachersData`
     */
    getClassroomsByIdTeachers: (id: string, params: RequestParams = {}) =>
      this.http.request<GetClassroomsByIdTeachersData, any>({
        path: `/classrooms/${id}/teachers`,
        method: 'GET',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Classrooms
     * @name GetClassroomsDetailsByCode
     * @request GET:/classrooms/details/{code}
     * @response `200` `GetClassroomsDetailsByCodeData`
     */
    getClassroomsDetailsByCode: (code: string, params: RequestParams = {}) =>
      this.http.request<GetClassroomsDetailsByCodeData, any>({
        path: `/classrooms/details/${code}`,
        method: 'GET',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Classrooms
     * @name PatchClassroomsById
     * @request PATCH:/classrooms/{id}
     * @response `200` `PatchClassroomsByIdData`
     */
    patchClassroomsById: (id: string, data: PatchClassroomsByIdPayload, params: RequestParams = {}) =>
      this.http.request<PatchClassroomsByIdData, any>({
        path: `/classrooms/${id}`,
        method: 'PATCH',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Classrooms
     * @name PatchClassroomsByIdAssignmentsByAssignmentId
     * @request PATCH:/classrooms/{id}/assignments/{assignmentId}
     * @response `200` `PatchClassroomsByIdAssignmentsByAssignmentIdData`
     */
    patchClassroomsByIdAssignmentsByAssignmentId: (
      id: string,
      assignmentId: string,
      data: PatchClassroomsByIdAssignmentsByAssignmentIdPayload,
      params: RequestParams = {},
    ) =>
      this.http.request<PatchClassroomsByIdAssignmentsByAssignmentIdData, any>({
        path: `/classrooms/${id}/assignments/${assignmentId}`,
        method: 'PATCH',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Classrooms
     * @name PatchClassroomsByIdEnrollmentsByEnrollmentId
     * @request PATCH:/classrooms/{id}/enrollments/{enrollmentId}
     * @response `200` `PatchClassroomsByIdEnrollmentsByEnrollmentIdData`
     */
    patchClassroomsByIdEnrollmentsByEnrollmentId: (
      id: string,
      enrollmentId: string,
      data: PatchClassroomsByIdEnrollmentsByEnrollmentIdPayload,
      params: RequestParams = {},
    ) =>
      this.http.request<PatchClassroomsByIdEnrollmentsByEnrollmentIdData, any>({
        path: `/classrooms/${id}/enrollments/${enrollmentId}`,
        method: 'PATCH',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Classrooms
     * @name PatchClassroomsByIdSessionsBySessionId
     * @request PATCH:/classrooms/{id}/sessions/{sessionId}
     * @response `200` `PatchClassroomsByIdSessionsBySessionIdData`
     */
    patchClassroomsByIdSessionsBySessionId: (
      id: string,
      sessionId: string,
      data: PatchClassroomsByIdSessionsBySessionIdPayload,
      params: RequestParams = {},
    ) =>
      this.http.request<PatchClassroomsByIdSessionsBySessionIdData, any>({
        path: `/classrooms/${id}/sessions/${sessionId}`,
        method: 'PATCH',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Classrooms
     * @name PatchClassroomsByIdStudentsByStudentIdRestore
     * @request PATCH:/classrooms/{id}/students/{studentId}/restore
     * @response `200` `PatchClassroomsByIdStudentsByStudentIdRestoreData`
     */
    patchClassroomsByIdStudentsByStudentIdRestore: (id: string, studentId: string, params: RequestParams = {}) =>
      this.http.request<PatchClassroomsByIdStudentsByStudentIdRestoreData, any>({
        path: `/classrooms/${id}/students/${studentId}/restore`,
        method: 'PATCH',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Classrooms
     * @name PatchClassroomsByIdTeachersByTeacherId
     * @request PATCH:/classrooms/{id}/teachers/{teacherId}
     * @response `200` `PatchClassroomsByIdTeachersByTeacherIdData`
     */
    patchClassroomsByIdTeachersByTeacherId: (
      id: string,
      teacherId: string,
      data: PatchClassroomsByIdTeachersByTeacherIdPayload,
      params: RequestParams = {},
    ) =>
      this.http.request<PatchClassroomsByIdTeachersByTeacherIdData, any>({
        path: `/classrooms/${id}/teachers/${teacherId}`,
        method: 'PATCH',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Classrooms
     * @name PostClassrooms
     * @request POST:/classrooms
     * @response `200` `PostClassroomsData`
     */
    postClassrooms: (data: PostClassroomsPayload, params: RequestParams = {}) =>
      this.http.request<PostClassroomsData, any>({
        path: `/classrooms`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Classrooms
     * @name PostClassroomsByIdAssignments
     * @request POST:/classrooms/{id}/assignments
     * @response `200` `PostClassroomsByIdAssignmentsData`
     */
    postClassroomsByIdAssignments: (
      id: string,
      data: PostClassroomsByIdAssignmentsPayload,
      params: RequestParams = {},
    ) =>
      this.http.request<PostClassroomsByIdAssignmentsData, any>({
        path: `/classrooms/${id}/assignments`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Classrooms
     * @name PostClassroomsByIdAssignmentsByAssignmentIdProgress
     * @request POST:/classrooms/{id}/assignments/{assignmentId}/progress
     * @response `200` `PostClassroomsByIdAssignmentsByAssignmentIdProgressData`
     */
    postClassroomsByIdAssignmentsByAssignmentIdProgress: (
      id: string,
      assignmentId: string,
      data: PostClassroomsByIdAssignmentsByAssignmentIdProgressPayload,
      params: RequestParams = {},
    ) =>
      this.http.request<PostClassroomsByIdAssignmentsByAssignmentIdProgressData, any>({
        path: `/classrooms/${id}/assignments/${assignmentId}/progress`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Classrooms
     * @name PostClassroomsByIdPublish
     * @request POST:/classrooms/{id}/publish
     * @response `200` `PostClassroomsByIdPublishData`
     */
    postClassroomsByIdPublish: (id: string, data: PostClassroomsByIdPublishPayload, params: RequestParams = {}) =>
      this.http.request<PostClassroomsByIdPublishData, any>({
        path: `/classrooms/${id}/publish`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Classrooms
     * @name PostClassroomsByIdSessions
     * @request POST:/classrooms/{id}/sessions
     * @response `200` `PostClassroomsByIdSessionsData`
     */
    postClassroomsByIdSessions: (id: string, data: PostClassroomsByIdSessionsPayload, params: RequestParams = {}) =>
      this.http.request<PostClassroomsByIdSessionsData, any>({
        path: `/classrooms/${id}/sessions`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Classrooms
     * @name PostClassroomsByIdSessionsBySessionIdAuthorize
     * @request POST:/classrooms/{id}/sessions/{sessionId}/authorize
     * @response `200` `PostClassroomsByIdSessionsBySessionIdAuthorizeData`
     */
    postClassroomsByIdSessionsBySessionIdAuthorize: (
      id: string,
      sessionId: string,
      data: PostClassroomsByIdSessionsBySessionIdAuthorizePayload,
      params: RequestParams = {},
    ) =>
      this.http.request<PostClassroomsByIdSessionsBySessionIdAuthorizeData, any>({
        path: `/classrooms/${id}/sessions/${sessionId}/authorize`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Classrooms
     * @name PostClassroomsByIdSessionsBySessionIdResponses
     * @request POST:/classrooms/{id}/sessions/{sessionId}/responses
     * @response `200` `PostClassroomsByIdSessionsBySessionIdResponsesData`
     */
    postClassroomsByIdSessionsBySessionIdResponses: (
      id: string,
      sessionId: string,
      data: PostClassroomsByIdSessionsBySessionIdResponsesPayload,
      params: RequestParams = {},
    ) =>
      this.http.request<PostClassroomsByIdSessionsBySessionIdResponsesData, any>({
        path: `/classrooms/${id}/sessions/${sessionId}/responses`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Classrooms
     * @name PostClassroomsByIdCode
     * @request POST:/classrooms/{id}/code
     * @response `200` `PostClassroomsByIdCodeData`
     */
    postClassroomsByIdCode: (id: string, params: RequestParams = {}) =>
      this.http.request<PostClassroomsByIdCodeData, any>({
        path: `/classrooms/${id}/code`,
        method: 'POST',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Classrooms
     * @name PostClassroomsByIdTeachers
     * @request POST:/classrooms/{id}/teachers
     * @response `200` `PostClassroomsByIdTeachersData`
     */
    postClassroomsByIdTeachers:(id: string, data: PostClassroomsByIdTeachersPayload, params: RequestParams = {}) =>
      this.http.request<PostClassroomsByIdTeachersData, any>({
        path: `/classrooms/${id}/teachers`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Classrooms
     * @name PostClassroomsJoin
     * @request POST:/classrooms/join
     * @response `200` `PostClassroomsJoinData`
     */
    postClassroomsJoin: (data: PostClassroomsJoinPayload, params: RequestParams = {}) =>
      this.http.request<PostClassroomsJoinData, any>({
        path: `/classrooms/join`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),
  };
  msp = {
    /**
     * No description
     *
     * @tags MSP
     * @name PostMspResponse
     * @request POST:/msp/response
     * @response `200` `PostMspResponseData`
     */
    postMspResponse: (data: PostMspResponsePayload, params: RequestParams = {}) =>
      this.http.request<PostMspResponseData, any>({
        path: `/msp/response`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @tags MSP
     * @name PostMspToken
     * @request POST:/msp/token
     * @response `200` `PostMspTokenData`
     */
    postMspToken: (data: PostMspTokenPayload, params: RequestParams = {}) =>
      this.http.request<PostMspTokenData, any>({
        path: `/msp/token`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),
  };
  collections = {
    /**
     * No description
     *
     * @tags Collections
     * @name DeleteCollectionsById
     * @request DELETE:/collections/{id}
     * @response `200` `DeleteCollectionsByIdData`
     */
    deleteCollectionsById: (id: string, params: RequestParams = {}) =>
      this.http.request<DeleteCollectionsByIdData, any>({
        path: `/collections/${id}`,
        method: 'DELETE',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Collections
     * @name GetCollections
     * @request GET:/collections
     * @response `200` `GetCollectionsData`
     */
    getCollections: (params: RequestParams = {}) =>
      this.http.request<GetCollectionsData, any>({
        path: `/collections`,
        method: 'GET',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Collections
     * @name GetCollectionsById
     * @request GET:/collections/{id}
     * @response `200` `GetCollectionsByIdData`
     */
    getCollectionsById: (id: string, params: RequestParams = {}) =>
      this.http.request<GetCollectionsByIdData, any>({
        path: `/collections/${id}`,
        method: 'GET',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Collections
     * @name PatchCollectionsById
     * @request PATCH:/collections/{id}
     * @response `200` `PatchCollectionsByIdData`
     */
    patchCollectionsById: (id: string, data: PatchCollectionsByIdPayload, params: RequestParams = {}) =>
      this.http.request<PatchCollectionsByIdData, any>({
        path: `/collections/${id}`,
        method: 'PATCH',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Collections
     * @name PostCollections
     * @request POST:/collections
     * @response `200` `PostCollectionsData`
     */
    postCollections: (data: PostCollectionsPayload, params: RequestParams = {}) =>
      this.http.request<PostCollectionsData, any>({
        path: `/collections`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),
  };
  teachers = {
    /**
     * No description
     *
     * @tags Teachers
     * @name DeleteTeachersById
     * @request DELETE:/teachers/{id}
     * @response `200` `DeleteTeachersByIdData`
     */
    deleteTeachersById: (id: string, params: RequestParams = {}) =>
      this.http.request<DeleteTeachersByIdData, any>({
        path: `/teachers/${id}`,
        method: 'DELETE',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Teachers, Invitations
     * @name DeleteTeachersInvitationsById
     * @request DELETE:/teachers/invitations/{id}
     * @response `200` `DeleteTeachersInvitationsByIdData`
     */
    deleteTeachersInvitationsById: (id: string, params: RequestParams = {}) =>
      this.http.request<DeleteTeachersInvitationsByIdData, any>({
        path: `/teachers/invitations/${id}`,
        method: 'DELETE',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Teachers
     * @name GetTeachers
     * @request GET:/teachers
     * @response `200` `GetTeachersData`
     */
    getTeachers: (query: GetTeachersParams, params: RequestParams = {}) =>
      this.http.request<GetTeachersData, any>({
        path: `/teachers`,
        method: 'GET',
        query: query,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Teachers, Invitations
     * @name GetTeachersInvitations
     * @request GET:/teachers/invitations
     * @response `200` `GetTeachersInvitationsData`
     */
    getTeachersInvitations: (query: GetTeachersInvitationsParams, params: RequestParams = {}) =>
      this.http.request<GetTeachersInvitationsData, any>({
        path: `/teachers/invitations`,
        method: 'GET',
        query: query,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Teachers, Invitations
     * @name GetTeachersInvitationsByCode
     * @request GET:/teachers/invitations/{code}
     * @response `200` `GetTeachersInvitationsByCodeData`
     */
    getTeachersInvitationsByCode: (code: string, params: RequestParams = {}) =>
      this.http.request<GetTeachersInvitationsByCodeData, any>({
        path: `/teachers/invitations/${code}`,
        method: 'GET',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Teachers
     * @name PatchTeachersByIdRestore
     * @request PATCH:/teachers/{id}/restore
     * @response `200` `PatchTeachersByIdRestoreData`
     */
    patchTeachersByIdRestore: (id: string, params: RequestParams = {}) =>
      this.http.request<PatchTeachersByIdRestoreData, any>({
        path: `/teachers/${id}/restore`,
        method: 'PATCH',
        format: 'json',
        ...params,
      }),

    /**
     * @description Creates a new teacher invitation
     *
     * @tags Teachers, Invitations
     * @name PostTeachersInvitations
     * @request POST:/teachers/invitations
     * @response `200` `PostTeachersInvitationsData`
     */
    postTeachersInvitations: (data: PostTeachersInvitationsPayload, params: RequestParams = {}) =>
      this.http.request<PostTeachersInvitationsData, any>({
        path: `/teachers/invitations`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),
  };
  notes = {
    /**
     * No description
     *
     * @tags Notes
     * @name GetNotes
     * @request GET:/notes
     * @response `200` `GetNotesData`
     */
    getNotes: (params: RequestParams = {}) =>
      this.http.request<GetNotesData, any>({
        path: `/notes`,
        method: 'GET',
        format: 'json',
        ...params,
      }),
  };
  progress = {
    /**
     * No description
     *
     * @tags Progress
     * @name GetApiProgressLesson
     * @request GET:/api/progress/lesson
     * @response `200` `GetApiProgressLessonData`
     */
    getApiProgressLesson: (query: GetApiProgressLessonParams, params: RequestParams = {}) =>
      this.http.request<GetApiProgressLessonData, any>({
        path: `/api/progress/lesson`,
        method: 'GET',
        query: query,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Progress
     * @name GetApiProgressSummary
     * @request GET:/api/progress/summary
     * @response `200` `GetApiProgressSummaryData`
     */
    getApiProgressSummary: (params: RequestParams = {}) =>
      this.http.request<GetApiProgressSummaryData, any>({
        path: `/api/progress/summary`,
        method: 'GET',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Progress
     * @name PatchApiProgressActivity
     * @request PATCH:/api/progress/activity
     * @response `200` `PatchApiProgressActivityData`
     */
    patchApiProgressActivity: (data: PatchApiProgressActivityPayload, params: RequestParams = {}) =>
      this.http.request<PatchApiProgressActivityData, any>({
        path: `/api/progress/activity`,
        method: 'PATCH',
        body: data,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Progress
     * @name PatchApiProgressLessonState
     * @request PATCH:/api/progress/lessonState
     * @response `200` `PatchApiProgressLessonStateData`
     */
    patchApiProgressLessonState: (data: PatchApiProgressLessonStatePayload, params: RequestParams = {}) =>
      this.http.request<PatchApiProgressLessonStateData, any>({
        path: `/api/progress/lessonState`,
        method: 'PATCH',
        body: data,
        type: ContentType.Json,
        ...params,
      }),
  };
  experience = {
    /**
     * No description
     *
     * @tags Experience
     * @name GetApiExperienceBoost
     * @request GET:/api/experience/boost
     * @response `200` `GetApiExperienceBoostData`
     */
    getApiExperienceBoost: (params: RequestParams = {}) =>
      this.http.request<GetApiExperienceBoostData, any>({
        path: `/api/experience/boost`,
        method: 'GET',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Experience
     * @name GetApiExperienceSummary
     * @request GET:/api/experience/summary
     * @response `200` `GetApiExperienceSummaryData`
     */
    getApiExperienceSummary: (query: GetApiExperienceSummaryParams, params: RequestParams = {}) =>
      this.http.request<GetApiExperienceSummaryData, any>({
        path: `/api/experience/summary`,
        method: 'GET',
        query: query,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Experience
     * @name PostApiExperienceArcade
     * @request POST:/api/experience/arcade
     * @response `200` `PostApiExperienceArcadeData`
     */
    postApiExperienceArcade: (params: RequestParams = {}) =>
      this.http.request<PostApiExperienceArcadeData, any>({
        path: `/api/experience/arcade`,
        method: 'POST',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Experience
     * @name PostApiExperienceAward
     * @request POST:/api/experience/award
     * @response `200` `PostApiExperienceAwardData`
     */
    postApiExperienceAward: (data: PostApiExperienceAwardPayload, params: RequestParams = {}) =>
      this.http.request<PostApiExperienceAwardData, any>({
        path: `/api/experience/award`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Experience
     * @name PostApiExperienceBoost
     * @request POST:/api/experience/boost
     * @response `200` `PostApiExperienceBoostData`
     */
    postApiExperienceBoost: (data: PostApiExperienceBoostPayload, params: RequestParams = {}) =>
      this.http.request<PostApiExperienceBoostData, any>({
        path: `/api/experience/boost`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Experience
     * @name PostApiExperienceLesson
     * @request POST:/api/experience/lesson
     * @response `200` `PostApiExperienceLessonData`
     */
    postApiExperienceLesson: (data: PostApiExperienceLessonPayload, params: RequestParams = {}) =>
      this.http.request<PostApiExperienceLessonData, any>({
        path: `/api/experience/lesson`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Experience
     * @name PostApiExperienceLessonActivity
     * @request POST:/api/experience/lesson-activity
     * @response `200` `PostApiExperienceLessonActivityData`
     */
    postApiExperienceLessonActivity: (data: PostApiExperienceLessonActivityPayload, params: RequestParams = {}) =>
      this.http.request<PostApiExperienceLessonActivityData, any>({
        path: `/api/experience/lesson-activity`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        ...params,
      }),
  };
  challenges = {
    /**
     * No description
     *
     * @tags Challenges
     * @name PostApiChallengesBoostClaim
     * @request POST:/api/challenges/boost/claim
     * @response `200` `PostApiChallengesBoostClaimData`
     */
    postApiChallengesBoostClaim: (params: RequestParams = {}) =>
      this.http.request<PostApiChallengesBoostClaimData, any>({
        path: `/api/challenges/boost/claim`,
        method: 'POST',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Challenges
     * @name PostApiChallengesByIdComplete
     * @request POST:/api/challenges/{id}/complete
     * @response `200` `PostApiChallengesByIdCompleteData`
     */
    postApiChallengesByIdComplete: (
      id: string,
      data: PostApiChallengesByIdCompletePayload,
      params: RequestParams = {},
    ) =>
      this.http.request<PostApiChallengesByIdCompleteData, any>({
        path: `/api/challenges/${id}/complete`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Challenges
     * @name PostApiChallengesList
     * @request POST:/api/challenges/list
     * @response `200` `PostApiChallengesListData`
     */
    postApiChallengesList: (data: PostApiChallengesListPayload, params: RequestParams = {}) =>
      this.http.request<PostApiChallengesListData, any>({
        path: `/api/challenges/list`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        ...params,
      }),
  };
  gameOptions = {
    /**
     * No description
     *
     * @tags Game Options
     * @name GetApiGameOptions
     * @request GET:/api/game-options
     * @response `200` `GetApiGameOptionsData`
     */
    getApiGameOptions: (params: RequestParams = {}) =>
      this.http.request<GetApiGameOptionsData, any>({
        path: `/api/game-options`,
        method: 'GET',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Game Options
     * @name PatchApiGameOptionsByGame
     * @request PATCH:/api/game-options/{game}
     * @response `200` `PatchApiGameOptionsByGameData`
     */
    patchApiGameOptionsByGame: (game: string, data: PatchApiGameOptionsByGamePayload, params: RequestParams = {}) =>
      this.http.request<PatchApiGameOptionsByGameData, any>({
        path: `/api/game-options/${game}`,
        method: 'PATCH',
        body: data,
        type: ContentType.Json,
        ...params,
      }),
  };
  bio = {
    /**
     * No description
     *
     * @tags Bio
     * @name GetApiBio
     * @request GET:/api/bio
     * @response `200` `GetApiBioData`
     */
    getApiBio: (params: RequestParams = {}) =>
      this.http.request<GetApiBioData, any>({
        path: `/api/bio`,
        method: 'GET',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Bio
     * @name PostApiBioList
     * @request POST:/api/bio/list
     * @response `200` `PostApiBioListData`
     */
    postApiBioList: (data: PostApiBioListPayload, params: RequestParams = {}) =>
      this.http.request<PostApiBioListData, any>({
        path: `/api/bio/list`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Bio
     * @name PutApiBio
     * @request PUT:/api/bio
     * @response `200` `PutApiBioData`
     */
    putApiBio: (data: PutApiBioPayload, params: RequestParams = {}) =>
      this.http.request<PutApiBioData, any>({
        path: `/api/bio`,
        method: 'PUT',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),
  };
  students = {
    /**
     * No description
     *
     * @tags Students
     * @name DeleteStudentsById
     * @request DELETE:/students/{id}
     * @response `200` `DeleteStudentsByIdData`
     */
    deleteStudentsById: (id: string, params: RequestParams = {}) =>
      this.http.request<DeleteStudentsByIdData, any>({
        path: `/students/${id}`,
        method: 'DELETE',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Students
     * @name GetStudents
     * @request GET:/students
     * @response `200` `GetStudentsData`
     */
    getStudents: (query: GetStudentsParams, params: RequestParams = {}) =>
      this.http.request<GetStudentsData, any>({
        path: `/students`,
        method: 'GET',
        query: query,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Students
     * @name GetStudentsById
     * @request GET:/students/{id}
     * @response `200` `GetStudentsByIdData`
     */
    getStudentsById: (id: string, params: RequestParams = {}) =>
      this.http.request<GetStudentsByIdData, any>({
        path: `/students/${id}`,
        method: 'GET',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Students
     * @name PatchStudentsById
     * @request PATCH:/students/{id}
     * @response `200` `PatchStudentsByIdData`
     */
    patchStudentsById: (id: string, data: PatchStudentsByIdPayload, params: RequestParams = {}) =>
      this.http.request<PatchStudentsByIdData, any>({
        path: `/students/${id}`,
        method: 'PATCH',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Students
     * @name PatchStudentsByIdRestore
     * @request PATCH:/students/{id}/restore
     * @response `200` `PatchStudentsByIdRestoreData`
     */
    patchStudentsByIdRestore: (id: string, params: RequestParams = {}) =>
      this.http.request<PatchStudentsByIdRestoreData, any>({
        path: `/students/${id}/restore`,
        method: 'PATCH',
        format: 'json',
        ...params,
      }),
  };
  music = {
    /**
     * No description
     *
     * @tags Music
     * @name GetPrismChords
     * @request GET:/prism/chords
     * @response `200` `GetPrismChordsData`
     */
    getPrismChords: (params: RequestParams = {}) =>
      this.http.request<GetPrismChordsData, any>({
        path: `/prism/chords`,
        method: 'GET',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Music
     * @name GetPrismChordsByName
     * @request GET:/prism/chords/{name}
     * @response `200` `GetPrismChordsByNameData`
     */
    getPrismChordsByName: (
      name:
        | 'major'
        | 'major (♭5)'
        | 'minor'
        | 'minor (♭5)'
        | 'augmented'
        | 'diminished'
        | 'suspended 2'
        | 'quartal'
        | 'suspended 4'
        | 'major 4'
        | 'minor 4'
        | 'suspended (#4)'
        | 'suspended (♭2)'
        | 'suspended (♭2♭5)'
        | 'suspended 2(♭5)'
        | 'suspended 2(♭5) add 6'
        | 'suspended 2(♭5) add 6(♭9)'
        | 'major 6'
        | 'minor 6'
        | 'minor 6 add ♭9'
        | 'diminished 7'
        | 'diminished 7(♭9)'
        | 'minor 7(♭5)'
        | 'diminished major 7'
        | 'diminished major 9'
        | 'dominant 7'
        | 'dominant 9'
        | 'major 7'
        | 'major 7(#5)'
        | 'major 7(♭5)'
        | 'major 7(♭9)'
        | 'major 7(#9)'
        | 'major 7(#5#9)'
        | 'minor 7'
        | 'minor 7(#5)'
        | 'minor 7(♭9)'
        | 'minor 7(♭5♭9)'
        | 'minor major 7'
        | 'dominant 7 suspended 2'
        | 'dominant 7 suspended 4'
        | 'major 7 suspended 2'
        | 'major 7 suspended 4'
        | 'dominant 7(♭5)'
        | 'dominant 7(#5)'
        | 'dominant 7(#9)'
        | 'dominant 7(#5#9)'
        | 'major (add 2)'
        | 'major (add 4)'
        | 'dominant 7(#11)'
        | 'major/5'
        | 'major/4'
        | 'major/3'
        | 'dominant 7(♭9)'
        | 'dominant 7(#5♭9)'
        | 'dominant 7(♭5♭9)'
        | 'major/6'
        | 'major 7(#11)'
        | 'major/1'
        | 'minor 6/5'
        | 'minor 6/♭3'
        | 'minor 7(♭5)/4'
        | 'major 7/5'
        | 'major/#5'
        | 'major/7'
        | 'minor 7(♭5)/5'
        | 'minor 6/♭6'
        | 'major 9'
        | 'major 9(#5)'
        | 'minor 9'
        | 'minor 9(♭5)'
        | 'major 6/9'
        | 'minor 6/9'
        | 'diminished 7(add 9)'
        | 'dominant 9 suspended 4'
        | 'dominant (♭9) suspended 4'
        | 'minor major 9'
        | 'diminished 6/9'
        | 'dominant 9(#5)'
        | 'Add2'
        | 'Add4'
        | 'b7dominant7#11'
        | 'diminished7'
        | 'diminished7b9'
        | 'diminishedmajor7'
        | 'dominant7'
        | 'dominant7#11'
        | 'dominant7#5'
        | 'dominant7#5#9'
        | 'dominant7#5b9'
        | 'dominant7#9'
        | 'dominant7b5'
        | 'dominant7b9'
        | 'dominant7sus2'
        | 'dominant7sus4'
        | 'dominant9'
        | 'dominant9#5'
        | 'major4'
        | 'major6'
        | 'major6add9'
        | 'major7'
        | 'major7#11'
        | 'major7#5'
        | 'major7#5#9'
        | 'major7#9'
        | 'major7/5'
        | 'major7b5'
        | 'major7diminished'
        | 'major7sus2'
        | 'major7sus4'
        | 'major9'
        | 'major9#5'
        | 'minor4'
        | 'minor6'
        | 'minor6/5'
        | 'minor6/♭3'
        | 'minor6/♭6'
        | 'minor6add9'
        | 'minor7'
        | 'minor7#5'
        | 'minor7b5'
        | 'minor7b5/4'
        | 'minor7b5/5'
        | 'minor7b5b9'
        | 'minor7b9'
        | 'minor9'
        | 'minor9b5'
        | 'minormajor7'
        | 'minormajor9'
        | 'sus#4'
        | 'sus2'
        | 'sus4'
        | 'susb2'
        | 'susb2b5',
      params: RequestParams = {},
    ) =>
      this.http.request<GetPrismChordsByNameData, any>({
        path: `/prism/chords/${name}`,
        method: 'GET',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Music
     * @name GetPrismChordsProgressions
     * @request GET:/prism/chords/progressions
     * @response `200` `GetPrismChordsProgressionsData`
     */
    getPrismChordsProgressions: (params: RequestParams = {}) =>
      this.http.request<GetPrismChordsProgressionsData, any>({
        path: `/prism/chords/progressions`,
        method: 'GET',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Music
     * @name GetPrismContoursStart
     * @request GET:/prism/contours/start
     * @response `200` `GetPrismContoursStartData`
     */
    getPrismContoursStart: (params: RequestParams = {}) =>
      this.http.request<GetPrismContoursStartData, any>({
        path: `/prism/contours/start`,
        method: 'GET',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Music
     * @name GetPrismDrumsGrooves
     * @request GET:/prism/drums/grooves
     * @response `200` `GetPrismDrumsGroovesData`
     */
    getPrismDrumsGrooves: (params: RequestParams = {}) =>
      this.http.request<GetPrismDrumsGroovesData, any>({
        path: `/prism/drums/grooves`,
        method: 'GET',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Music
     * @name GetPrismIntervals
     * @request GET:/prism/intervals
     * @response `200` `GetPrismIntervalsData`
     */
    getPrismIntervals: (params: RequestParams = {}) =>
      this.http.request<GetPrismIntervalsData, any>({
        path: `/prism/intervals`,
        method: 'GET',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Music
     * @name GetPrismModes
     * @request GET:/prism/modes
     * @response `200` `GetPrismModesData`
     */
    getPrismModes: (params: RequestParams = {}) =>
      this.http.request<GetPrismModesData, any>({
        path: `/prism/modes`,
        method: 'GET',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Music
     * @name GetPrismModesByMode
     * @request GET:/prism/modes/{mode}
     * @response `200` `GetPrismModesByModeData`
     */
    getPrismModesByMode: (
      mode:
        | 'ionian'
        | 'dorian'
        | 'phrygian'
        | 'lydian'
        | 'mixolydian'
        | 'aeolian'
        | 'locrian'
        | 'harmonicminor'
        | 'locriannat6'
        | 'ionian#5'
        | 'dorian#4'
        | 'phrygiandominant'
        | 'lydian#2'
        | 'altereddiminished'
        | 'melodicminor'
        | 'dorian♭2'
        | 'lydianaugmented'
        | 'lydiandominant'
        | 'mixolydiannat6'
        | 'locriannat2'
        | 'altereddominant'
        | 'harmonicmajor'
        | 'dorian♭5'
        | 'altereddominantnat5'
        | 'melodicminor#4'
        | 'mixolydian♭2'
        | 'lydianaugmented#2'
        | 'locrian𝄫7'
        | 'doubleharmonicmajor'
        | 'lydian#2#6'
        | 'ultraphrygian'
        | 'doubleharmonicminor'
        | 'oriental'
        | 'ionian#2#5'
        | 'locrian𝄫3𝄫7'
        | 'majorblues'
        | 'minorblues'
        | 'bebopdominant'
        | 'halfwholediminished'
        | 'wholehalfdiminished'
        | 'messiaen'
        | 'wholetone'
        | 'majorpentatonic'
        | 'minorpentatonic',
      params: RequestParams = {},
    ) =>
      this.http.request<GetPrismModesByModeData, any>({
        path: `/prism/modes/${mode}`,
        method: 'GET',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Music
     * @name GetPrismModesByModeChords
     * @request GET:/prism/modes/{mode}/chords
     * @response `200` `GetPrismModesByModeChordsData`
     */
    getPrismModesByModeChords: (
      mode:
        | 'ionian'
        | 'dorian'
        | 'phrygian'
        | 'lydian'
        | 'mixolydian'
        | 'aeolian'
        | 'locrian'
        | 'harmonicminor'
        | 'locriannat6'
        | 'ionian#5'
        | 'dorian#4'
        | 'phrygiandominant'
        | 'lydian#2'
        | 'altereddiminished'
        | 'melodicminor'
        | 'dorian♭2'
        | 'lydianaugmented'
        | 'lydiandominant'
        | 'mixolydiannat6'
        | 'locriannat2'
        | 'altereddominant'
        | 'harmonicmajor'
        | 'dorian♭5'
        | 'altereddominantnat5'
        | 'melodicminor#4'
        | 'mixolydian♭2'
        | 'lydianaugmented#2'
        | 'locrian𝄫7'
        | 'doubleharmonicmajor'
        | 'lydian#2#6'
        | 'ultraphrygian'
        | 'doubleharmonicminor'
        | 'oriental'
        | 'ionian#2#5'
        | 'locrian𝄫3𝄫7',
      params: RequestParams = {},
    ) =>
      this.http.request<GetPrismModesByModeChordsData, any>({
        path: `/prism/modes/${mode}/chords`,
        method: 'GET',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Music
     * @name GetPrismModesByModeChordsData
     * @request GET:/prism/modes/{mode}/chords/data
     * @response `200` `GetPrismModesByModeChordsDataData`
     */
    getPrismModesByModeChordsData: (
      mode:
        | 'ionian'
        | 'dorian'
        | 'phrygian'
        | 'lydian'
        | 'mixolydian'
        | 'aeolian'
        | 'locrian'
        | 'harmonicminor'
        | 'locriannat6'
        | 'ionian#5'
        | 'dorian#4'
        | 'phrygiandominant'
        | 'lydian#2'
        | 'altereddiminished'
        | 'melodicminor'
        | 'dorian♭2'
        | 'lydianaugmented'
        | 'lydiandominant'
        | 'mixolydiannat6'
        | 'locriannat2'
        | 'altereddominant'
        | 'harmonicmajor'
        | 'dorian♭5'
        | 'altereddominantnat5'
        | 'melodicminor#4'
        | 'mixolydian♭2'
        | 'lydianaugmented#2'
        | 'locrian𝄫7'
        | 'doubleharmonicmajor'
        | 'lydian#2#6'
        | 'ultraphrygian'
        | 'doubleharmonicminor'
        | 'oriental'
        | 'ionian#2#5'
        | 'locrian𝄫3𝄫7',
      params: RequestParams = {},
    ) =>
      this.http.request<GetPrismModesByModeChordsDataData, any>({
        path: `/prism/modes/${mode}/chords/data`,
        method: 'GET',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Music
     * @name GetPrismModesFamily
     * @request GET:/prism/modes/family
     * @response `200` `GetPrismModesFamilyData`
     */
    getPrismModesFamily: (params: RequestParams = {}) =>
      this.http.request<GetPrismModesFamilyData, any>({
        path: `/prism/modes/family`,
        method: 'GET',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Music
     * @name GetPrismModesFamilyByFamily
     * @request GET:/prism/modes/family/{family}
     * @response `200` `GetPrismModesFamilyByFamilyData`
     */
    getPrismModesFamilyByFamily: (
      family: 'diatonic' | 'harmonic minor' | 'melodic minor' | 'harmonic major' | 'double harmonic',
      params: RequestParams = {},
    ) =>
      this.http.request<GetPrismModesFamilyByFamilyData, any>({
        path: `/prism/modes/family/${family}`,
        method: 'GET',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Music
     * @name GetPrismRhythms
     * @request GET:/prism/rhythms
     * @response `melodies` `object`
     * @response `chords` `object`
     */
    getPrismRhythms: (params: RequestParams = {}) =>
      this.http.request<any, object>({
        path: `/prism/rhythms`,
        method: 'GET',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Music
     * @name GetPrismRhythmsBass
     * @request GET:/prism/rhythms/bass
     * @response `200` `GetPrismRhythmsBassData`
     */
    getPrismRhythmsBass: (params: RequestParams = {}) =>
      this.http.request<GetPrismRhythmsBassData, any>({
        path: `/prism/rhythms/bass`,
        method: 'GET',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Music
     * @name GetPrismRhythmsPhrases
     * @request GET:/prism/rhythms/phrases
     * @response `200` `GetPrismRhythmsPhrasesData`
     */
    getPrismRhythmsPhrases: (params: RequestParams = {}) =>
      this.http.request<GetPrismRhythmsPhrasesData, any>({
        path: `/prism/rhythms/phrases`,
        method: 'GET',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Music
     * @name GetPrismRhythmsStyling
     * @request GET:/prism/rhythms/styling
     * @response `200` `GetPrismRhythmsStylingData`
     */
    getPrismRhythmsStyling: (params: RequestParams = {}) =>
      this.http.request<GetPrismRhythmsStylingData, any>({
        path: `/prism/rhythms/styling`,
        method: 'GET',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Music
     * @name GetPrismScaleDegrees
     * @request GET:/prism/scale-degrees
     * @response `200` `GetPrismScaleDegreesData`
     */
    getPrismScaleDegrees: (params: RequestParams = {}) =>
      this.http.request<GetPrismScaleDegreesData, any>({
        path: `/prism/scale-degrees`,
        method: 'GET',
        format: 'json',
        ...params,
      }),
  };
  studio = {
    /**
     * No description
     *
     * @tags Studio
     * @name GetApiStudioTurnCredentials
     * @request GET:/api/studio/turn/credentials
     * @response `200` `GetApiStudioTurnCredentialsData`
     */
    getApiStudioTurnCredentials: (params: RequestParams = {}) =>
      this.http.request<GetApiStudioTurnCredentialsData, any>({
        path: `/api/studio/turn/credentials`,
        method: 'GET',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Studio
     * @name PostApiStudioAnalyzeVideo
     * @request POST:/api/studio/analyze-video
     * @response `200` `PostApiStudioAnalyzeVideoData`
     */
    postApiStudioAnalyzeVideo: (data: PostApiStudioAnalyzeVideoPayload, params: RequestParams = {}) =>
      this.http.request<PostApiStudioAnalyzeVideoData, any>({
        path: `/api/studio/analyze-video`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Studio
     * @name PostApiStudioCurateSounds
     * @request POST:/api/studio/curate-sounds
     * @response `200` `PostApiStudioCurateSoundsData`
     */
    postApiStudioCurateSounds: (data: PostApiStudioCurateSoundsPayload, params: RequestParams = {}) =>
      this.http.request<PostApiStudioCurateSoundsData, any>({
        path: `/api/studio/curate-sounds`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Studio
     * @name PostApiStudioGenerateScore
     * @request POST:/api/studio/generate-score
     * @response `200` `PostApiStudioGenerateScoreData`
     */
    postApiStudioGenerateScore: (data: PostApiStudioGenerateScorePayload, params: RequestParams = {}) =>
      this.http.request<PostApiStudioGenerateScoreData, any>({
        path: `/api/studio/generate-score`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Studio
     * @name PostApiStudioGenerateTrack
     * @request POST:/api/studio/generate-track
     * @response `200` `PostApiStudioGenerateTrackData`
     */
    postApiStudioGenerateTrack: (data: PostApiStudioGenerateTrackPayload, params: RequestParams = {}) =>
      this.http.request<PostApiStudioGenerateTrackData, any>({
        path: `/api/studio/generate-track`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Studio
     * @name PostApiStudioReplicateGenerate
     * @request POST:/api/studio/replicate-generate
     * @response `200` `PostApiStudioReplicateGenerateData`
     */
    postApiStudioReplicateGenerate: (data: PostApiStudioReplicateGeneratePayload, params: RequestParams = {}) =>
      this.http.request<PostApiStudioReplicateGenerateData, any>({
        path: `/api/studio/replicate-generate`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Studio
     * @name PostApiStudioSearchSfx
     * @request POST:/api/studio/search-sfx
     * @response `200` `PostApiStudioSearchSfxData`
     */
    postApiStudioSearchSfx: (data: PostApiStudioSearchSfxPayload, params: RequestParams = {}) =>
      this.http.request<PostApiStudioSearchSfxData, any>({
        path: `/api/studio/search-sfx`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        ...params,
      }),
  };
  studioProjects = {
    /**
     * No description
     *
     * @tags Studio Projects
     * @name DeleteApiStudioProjectsById
     * @request DELETE:/api/studio/projects/{id}
     * @response `200` `DeleteApiStudioProjectsByIdData`
     */
    deleteApiStudioProjectsById: (id: string, params: RequestParams = {}) =>
      this.http.request<DeleteApiStudioProjectsByIdData, any>({
        path: `/api/studio/projects/${id}`,
        method: 'DELETE',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Studio Projects
     * @name GetApiStudioProjects
     * @request GET:/api/studio/projects
     * @response `200` `GetApiStudioProjectsData`
     */
    getApiStudioProjects: (params: RequestParams = {}) =>
      this.http.request<GetApiStudioProjectsData, any>({
        path: `/api/studio/projects`,
        method: 'GET',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Studio Projects
     * @name GetApiStudioProjectsById
     * @request GET:/api/studio/projects/{id}
     * @response `200` `GetApiStudioProjectsByIdData`
     */
    getApiStudioProjectsById: (id: string, params: RequestParams = {}) =>
      this.http.request<GetApiStudioProjectsByIdData, any>({
        path: `/api/studio/projects/${id}`,
        method: 'GET',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Studio Projects
     * @name PatchApiStudioProjectsByIdMeta
     * @request PATCH:/api/studio/projects/{id}/meta
     * @response `200` `PatchApiStudioProjectsByIdMetaData`
     */
    patchApiStudioProjectsByIdMeta: (
      id: string,
      data: PatchApiStudioProjectsByIdMetaPayload,
      params: RequestParams = {},
    ) =>
      this.http.request<PatchApiStudioProjectsByIdMetaData, any>({
        path: `/api/studio/projects/${id}/meta`,
        method: 'PATCH',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Studio Projects
     * @name PostApiStudioProjects
     * @request POST:/api/studio/projects
     * @response `200` `PostApiStudioProjectsData`
     */
    postApiStudioProjects: (data: PostApiStudioProjectsPayload, params: RequestParams = {}) =>
      this.http.request<PostApiStudioProjectsData, any>({
        path: `/api/studio/projects`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Studio Projects
     * @name PostApiStudioProjectsByIdCleanupPendingAssets
     * @request POST:/api/studio/projects/{id}/cleanup-pending-assets
     * @response `200` `PostApiStudioProjectsByIdCleanupPendingAssetsData`
     */
    postApiStudioProjectsByIdCleanupPendingAssets: (id: string, params: RequestParams = {}) =>
      this.http.request<PostApiStudioProjectsByIdCleanupPendingAssetsData, any>({
        path: `/api/studio/projects/${id}/cleanup-pending-assets`,
        method: 'POST',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Studio Projects
     * @name PutApiStudioProjectsById
     * @request PUT:/api/studio/projects/{id}
     * @response `200` `PutApiStudioProjectsByIdData`
     */
    putApiStudioProjectsById: (id: string, data: PutApiStudioProjectsByIdPayload, params: RequestParams = {}) =>
      this.http.request<PutApiStudioProjectsByIdData, any>({
        path: `/api/studio/projects/${id}`,
        method: 'PUT',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),
  };
  studioAssets = {
    /**
     * No description
     *
     * @tags Studio Assets
     * @name GetApiStudioAssetsByIdUrl
     * @request GET:/api/studio/assets/{id}/url
     * @response `200` `GetApiStudioAssetsByIdUrlData`
     */
    getApiStudioAssetsByIdUrl: (id: string, params: RequestParams = {}) =>
      this.http.request<GetApiStudioAssetsByIdUrlData, any>({
        path: `/api/studio/assets/${id}/url`,
        method: 'GET',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Studio Assets
     * @name PostApiStudioAssets
     * @request POST:/api/studio/assets
     * @response `200` `PostApiStudioAssetsData`
     */
    postApiStudioAssets: (data: PostApiStudioAssetsPayload, params: RequestParams = {}) =>
      this.http.request<PostApiStudioAssetsData, any>({
        path: `/api/studio/assets`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Studio Assets
     * @name PostApiStudioAssetsByIdFinalize
     * @request POST:/api/studio/assets/{id}/finalize
     * @response `200` `PostApiStudioAssetsByIdFinalizeData`
     */
    postApiStudioAssetsByIdFinalize: (
      id: string,
      data: PostApiStudioAssetsByIdFinalizePayload,
      params: RequestParams = {},
    ) =>
      this.http.request<PostApiStudioAssetsByIdFinalizeData, any>({
        path: `/api/studio/assets/${id}/finalize`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Studio Assets
     * @name PostApiStudioAssetsStatus
     * @request POST:/api/studio/assets/status
     * @response `200` `PostApiStudioAssetsStatusData`
     */
    postApiStudioAssetsStatus: (data: PostApiStudioAssetsStatusPayload, params: RequestParams = {}) =>
      this.http.request<PostApiStudioAssetsStatusData, any>({
        path: `/api/studio/assets/status`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),
  };
  rooms = {
    /**
     * No description
     *
     * @tags Rooms
     * @name DeleteRoomsById
     * @request DELETE:/rooms/{id}
     * @response `200` `DeleteRoomsByIdData`
     */
    deleteRoomsById: (id: string, params: RequestParams = {}) =>
      this.http.request<DeleteRoomsByIdData, any>({
        path: `/rooms/${id}`,
        method: 'DELETE',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Rooms
     * @name GetRooms
     * @request GET:/rooms
     * @response `200` `GetRoomsData`
     */
    getRooms: (query: GetRoomsParams, params: RequestParams = {}) =>
      this.http.request<GetRoomsData, any>({
        path: `/rooms`,
        method: 'GET',
        query: query,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Rooms
     * @name GetRoomsByIdOrCode
     * @request GET:/rooms/{idOrCode}
     * @response `200` `GetRoomsByIdOrCodeData`
     */
    getRoomsByIdOrCode: (idOrCode: string, params: RequestParams = {}) =>
      this.http.request<GetRoomsByIdOrCodeData, any>({
        path: `/rooms/${idOrCode}`,
        method: 'GET',
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Rooms
     * @name PostRooms
     * @request POST:/rooms
     * @response `200` `PostRoomsData`
     */
    postRooms: (data: PostRoomsPayload, params: RequestParams = {}) =>
      this.http.request<PostRoomsData, any>({
        path: `/rooms`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Rooms
     * @name PostRoomsJoin
     * @request POST:/rooms/join
     * @response `200` `PostRoomsJoinData`
     */
    postRoomsJoin: (data: PostRoomsJoinPayload, params: RequestParams = {}) =>
      this.http.request<PostRoomsJoinData, any>({
        path: `/rooms/join`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Rooms
     * @name PostRoomsRegister
     * @request POST:/rooms/register
     * @response `200` `PostRoomsRegisterData`
     */
    postRoomsRegister: (data: PostRoomsRegisterPayload, params: RequestParams = {}) =>
      this.http.request<PostRoomsRegisterData, any>({
        path: `/rooms/register`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Rooms
     * @name PostRoomsWebhookHostDisconnected
     * @request POST:/rooms/webhook/host-disconnected
     * @response `200` `PostRoomsWebhookHostDisconnectedData`
     */
    postRoomsWebhookHostDisconnected: (data: PostRoomsWebhookHostDisconnectedPayload, params: RequestParams = {}) =>
      this.http.request<PostRoomsWebhookHostDisconnectedData, any>({
        path: `/rooms/webhook/host-disconnected`,
        method: 'POST',
        body: data,
        type: ContentType.Json,
        format: 'json',
        ...params,
      }),
  };
  cron = {
    /**
     * No description
     *
     * @tags Cron
     * @name GetApiCronCleanupContentBundles
     * @request GET:/api/cron/cleanup-content-bundles
     * @response `200` `GetApiCronCleanupContentBundlesData`
     */
    getApiCronCleanupContentBundles: (params: RequestParams = {}) =>
      this.http.request<GetApiCronCleanupContentBundlesData, any>({
        path: `/api/cron/cleanup-content-bundles`,
        method: 'GET',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Cron
     * @name GetApiCronCleanupPendingAssets
     * @request GET:/api/cron/cleanup-pending-assets
     * @response `200` `GetApiCronCleanupPendingAssetsData`
     */
    getApiCronCleanupPendingAssets: (params: RequestParams = {}) =>
      this.http.request<GetApiCronCleanupPendingAssetsData, any>({
        path: `/api/cron/cleanup-pending-assets`,
        method: 'GET',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Cron
     * @name GetApiCronCleanupTelemetry
     * @request GET:/api/cron/cleanup-telemetry
     * @response `200` `GetApiCronCleanupTelemetryData`
     */
    getApiCronCleanupTelemetry: (params: RequestParams = {}) =>
      this.http.request<GetApiCronCleanupTelemetryData, any>({
        path: `/api/cron/cleanup-telemetry`,
        method: 'GET',
        ...params,
      }),

    /**
     * No description
     *
     * @tags Cron
     * @name GetApiCronCloseStaleRooms
     * @request GET:/api/cron/close-stale-rooms
     * @response `200` `GetApiCronCloseStaleRoomsData`
     */
    getApiCronCloseStaleRooms: (params: RequestParams = {}) =>
      this.http.request<GetApiCronCloseStaleRoomsData, any>({
        path: `/api/cron/close-stale-rooms`,
        method: 'GET',
        ...params,
      }),
  };
}
