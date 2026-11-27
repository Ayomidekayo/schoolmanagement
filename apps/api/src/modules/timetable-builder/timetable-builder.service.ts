import { resolveAcademicContext } from "../academics/academic-context/academic-context.service.js";
import * as repository from "./timetable-builder.repository.js";

import type {
  CurrentTimetableInput,
  OpenTimetableInput,
  OpenTimetableRequest,
  TimetableTargetInput,
  SaveTimetableEntryInput,
  UpdateTimetableEntryInput,
} from "./timetable-builder.types.js";

async function resolveCurrentTimetableContext(schoolId: string) {
  const context = await resolveAcademicContext({
    schoolId,
    requireTerm: true,
  });

  if (!context.termId) {
    throw new Error(
      "A current academic term must be configured before creating a timetable.",
    );
  }

  return context;
}

function toContextResponse(
  context: Awaited<ReturnType<typeof resolveCurrentTimetableContext>>,
) {
  return {
    campusId: context.campusId,
    academicSessionId: context.academicSessionId,
    academicSessionName: context.academicSessionName,
    termId: context.termId,
    termName: context.termName,
  };
}

export async function getTimetableBuilderOptions(schoolId: string) {
  // Builder options depend on the active session because subject-teacher
  // assignments are session-specific. Resolve the context before querying them.
  const context = await resolveCurrentTimetableContext(schoolId);
  const options = await repository.getBuilderOptions(
    schoolId,
    context.academicSessionId,
  );

  return {
    ...options,
    academicContext: toContextResponse(context),
  };
}

export async function getCurrentTimetable(
  schoolId: string,
  target: TimetableTargetInput,
) {
  const context = await resolveCurrentTimetableContext(schoolId);

  const currentInput: CurrentTimetableInput = {
    ...target,
    academicSessionId: context.academicSessionId,
    termId: context.termId,
  };

  const result = await repository.findSchedulesForTarget(schoolId, currentInput);
  const draftSchedule = result.schedules.find((schedule) => schedule.status === "DRAFT") ?? null;
  const publishedSchedule = result.schedules.find((schedule) => schedule.status === "PUBLISHED") ?? null;

  return {
    academicContext: toContextResponse(context),
    schedules: result.schedules,
    draftSchedule,
    publishedSchedule,
    conflictingSchedules: result.conflictingSchedules,
  };
}

/** Creates the initial draft. A published schedule requires an explicit revision action. */
export async function openOrCreateTimetable(
  schoolId: string,
  input: OpenTimetableRequest,
) {
  const context = await resolveCurrentTimetableContext(schoolId);

  const resolvedInput: OpenTimetableInput = {
    ...input,
    academicSessionId: context.academicSessionId,
    termId: context.termId,
  };

  const opened = await repository.openOrCreateSchedule(schoolId, resolvedInput);
  const schedule = await repository.findScheduleById(schoolId, opened.id);

  if (!schedule) {
    throw new Error("The timetable could not be loaded after it was opened.");
  }

  return schedule;
}

/** Creates an editable draft from the current published timetable. */
export async function createTimetableRevision(schoolId: string, scheduleId: string) {
  const context = await resolveCurrentTimetableContext(schoolId);
  const draft = await repository.createScheduleRevision(
    schoolId,
    scheduleId,
    context.academicSessionId,
    context.termId,
  );

  const schedule = await repository.findScheduleById(schoolId, draft.id);
  if (!schedule) throw new Error("The new timetable version could not be loaded.");
  return schedule;
}

export async function archiveTimetable(schoolId: string, scheduleId: string) {
  return repository.archiveSchedule(schoolId, scheduleId);
}

export async function getTimetable(schoolId: string, scheduleId: string) {
  const schedule = await repository.findScheduleById(schoolId, scheduleId);
  if (!schedule) throw new Error("Timetable not found.");
  return schedule;
}

export async function addTimetableEntry(
  schoolId: string,
  scheduleId: string,
  input: SaveTimetableEntryInput,
) {
  await repository.createScheduleEntry(schoolId, scheduleId, input);
  return getTimetable(schoolId, scheduleId);
}

export async function editTimetableEntry(
  schoolId: string,
  scheduleId: string,
  entryId: string,
  input: UpdateTimetableEntryInput,
) {
  await repository.updateScheduleEntry(schoolId, scheduleId, entryId, input);
  return getTimetable(schoolId, scheduleId);
}

export async function removeTimetableEntry(
  schoolId: string,
  scheduleId: string,
  entryId: string,
) {
  return repository.deleteScheduleEntry(schoolId, scheduleId, entryId);
}

export async function publishTimetable(
  schoolId: string,
  userId: string,
  scheduleId: string,
) {
  await repository.publishSchedule(schoolId, userId, scheduleId);
  return getTimetable(schoolId, scheduleId);
}
