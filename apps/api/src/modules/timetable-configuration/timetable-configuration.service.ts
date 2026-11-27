import * as repository from "./timetable-configuration.repository.js";
import type {
  CreateTimetableBreakInput,
  CreateTimetableConfigurationInput,
  CreateTimetablePeriodInput,
  TimetableConfigurationListQuery,
  UpdateTimetableBreakInput,
  UpdateTimetableConfigurationInput,
  UpdateTimetablePeriodInput,
} from "./timetable-configuration.types.js";

function assertAutomaticSettings(input: {
  mode: "AUTOMATIC" | "MANUAL";
  periodDurationMinutes: number | null;
  numberOfPeriods: number | null;
}) {
  if (input.mode === "AUTOMATIC") {
    if (!input.periodDurationMinutes || input.periodDurationMinutes < 5) {
      throw new Error("Automatic mode requires a period duration of at least 5 minutes");
    }
    if (!input.numberOfPeriods || input.numberOfPeriods < 1) {
      throw new Error("Automatic mode requires the number of periods");
    }
  }
}

function assertPeriodTime(startTime: string, endTime: string) {
  if (startTime >= endTime) {
    throw new Error("Period end time must be later than its start time");
  }
}

/** ============================================================
 * CONFIGURATION LIST / DETAIL
 * ============================================================ */
export async function listTimetableConfigurations(
  schoolId: string,
  query: TimetableConfigurationListQuery,
) {
  return repository.findManyConfigurations(schoolId, query);
}

export async function getTimetableConfigurationById(
  schoolId: string,
  configurationId: string,
) {
  const configuration = await repository.findConfigurationById(schoolId, configurationId);
  if (!configuration) throw new Error("Timetable configuration not found");
  return configuration;
}

/** ============================================================
 * CONFIGURATION CREATE / UPDATE / ACTIVATE
 * ============================================================ */
export async function createTimetableConfiguration(
  schoolId: string,
  input: CreateTimetableConfigurationInput,
) {
  assertAutomaticSettings({
    mode: input.mode,
    periodDurationMinutes: input.periodDurationMinutes ?? null,
    numberOfPeriods: input.numberOfPeriods ?? null,
  });
  return repository.createConfiguration(schoolId, input);
}

export async function updateTimetableConfiguration(
  schoolId: string,
  configurationId: string,
  input: UpdateTimetableConfigurationInput,
) {
  const current = await repository.findConfigurationById(schoolId, configurationId);
  if (!current) throw new Error("Timetable configuration not found");

  assertAutomaticSettings({
    mode: input.mode ?? current.mode,
    periodDurationMinutes: input.periodDurationMinutes !== undefined
      ? input.periodDurationMinutes
      : current.periodDurationMinutes,
    numberOfPeriods: input.numberOfPeriods !== undefined
      ? input.numberOfPeriods
      : current.numberOfPeriods,
  });

  const updated = await repository.updateConfiguration(schoolId, configurationId, input);
  if (!updated) throw new Error("Timetable configuration not found");
  return updated;
}

export async function activateTimetableConfiguration(schoolId: string, configurationId: string) {
  const updated = await repository.setConfigurationActive(schoolId, configurationId, true);
  if (!updated) throw new Error("Timetable configuration not found");
  return updated;
}

export async function deactivateTimetableConfiguration(schoolId: string, configurationId: string) {
  const updated = await repository.setConfigurationActive(schoolId, configurationId, false);
  if (!updated) throw new Error("Timetable configuration not found");
  return updated;
}

/** ============================================================
 * PERIODS
 * ============================================================ */
export async function createTimetablePeriod(
  schoolId: string,
  configurationId: string,
  input: CreateTimetablePeriodInput,
) {
  assertPeriodTime(input.startTime, input.endTime);
  const created = await repository.createPeriod(schoolId, configurationId, input);
  if (!created) throw new Error("Timetable configuration not found");
  return created;
}

export async function updateTimetablePeriod(
  schoolId: string,
  configurationId: string,
  periodId: string,
  input: UpdateTimetablePeriodInput,
) {
  const updated = await repository.updatePeriod(
    schoolId,
    configurationId,
    periodId,
    input,
  );

  if (!updated) {
    throw new Error("Timetable period not found");
  }

  return updated;
}

export async function deactivateTimetablePeriod(
  schoolId: string,
  configurationId: string,
  periodId: string,
) {
  const updated = await repository.setPeriodActive(schoolId, configurationId, periodId, false);
  if (!updated) throw new Error("Timetable period not found");
  return updated;
}

export async function reactivateTimetablePeriod(
  schoolId: string,
  configurationId: string,
  periodId: string,
) {
  const updated = await repository.setPeriodActive(schoolId, configurationId, periodId, true);
  if (!updated) throw new Error("Timetable period not found");
  return updated;
}

export async function generateTimetablePeriods(schoolId: string, configurationId: string) {
  const generated = await repository.generatePeriods(schoolId, configurationId);
  if (!generated) throw new Error("Timetable configuration not found");
  return generated;
}

/** ============================================================
 * BREAKS
 * ============================================================ */
export async function createTimetableBreak(
  schoolId: string,
  configurationId: string,
  input: CreateTimetableBreakInput,
) {
  const created = await repository.createBreak(schoolId, configurationId, input);
  if (!created) throw new Error("Timetable configuration not found");
  return created;
}

export async function updateTimetableBreak(
  schoolId: string,
  configurationId: string,
  breakId: string,
  input: UpdateTimetableBreakInput,
) {
  const updated = await repository.updateBreak(schoolId, configurationId, breakId, input);
  if (!updated) throw new Error("Timetable break not found");
  return updated;
}

export async function deleteTimetableBreak(
  schoolId: string,
  configurationId: string,
  breakId: string,
) {
  const deleted = await repository.deleteBreak(schoolId, configurationId, breakId);
  if (!deleted) throw new Error("Timetable break not found");
  return deleted;
}
