import {
  AcademicContextError,
  assertAcademicContextWritable,
  resolveAcademicContext,
} from "../academics/academic-context/academic-context.service.js";
import * as repository from "./grading-configurations.repository.js";
import type {
  ApplicableGradingConfigurationQuery,
  CreateGradingConfigurationInput,
  ListGradingConfigurationsQuery,
  UpdateGradingConfigurationInput,
  RepairActiveGradingConfigurationPassFailInput,
  VerifiedAcademicScope,
} from "./grading-configurations.types.js";

function presentConfiguration<T extends {
  components: Array<{ maximumMarks: unknown; weight: unknown }>;
  gradeBands: Array<{ minimumScore: unknown; maximumScore: unknown }>;
}>(configuration: T) {
  return {
    ...configuration,
    components: configuration.components.map((component) => ({
      ...component,
      maximumMarks: Number(component.maximumMarks),
      weight: Number(component.weight),
    })),
    gradeBands: configuration.gradeBands.map((band) => ({
      ...band,
      minimumScore: Number(band.minimumScore),
      maximumScore: Number(band.maximumScore),
    })),
  };
}

async function resolveReadContext(
  scope: VerifiedAcademicScope,
  academicSessionId: string,
  termId?: string | null,
) {
  return resolveAcademicContext({
    schoolId: scope.schoolId,
    campusId: scope.campusId,
    academicSessionId,
    ...(termId ? { termId } : {}),
    requireTerm: Boolean(termId),
  });
}

async function assertWritableConfigurationPeriod(
  scope: VerifiedAcademicScope,
  academicSessionId: string,
  termId?: string | null,
) {
  const context = await resolveReadContext(scope, academicSessionId, termId);
  assertAcademicContextWritable(context, { requireTerm: Boolean(termId) });
  return context;
}

export async function listGradingConfigurations(
  scope: VerifiedAcademicScope,
  query: ListGradingConfigurationsQuery,
) {
  if (query.academicSessionId) {
    // Explicit session/term selection is validated through the shared resolver.
    await resolveReadContext(scope, query.academicSessionId, query.termId);
  }

  const result = await repository.listGradingConfigurations(scope, {
    academicSessionId: query.academicSessionId,
    termId: query.termId,
    status: query.status,
    page: query.page,
    pageSize: query.pageSize,
  });

  return {
    items: result.items.map(presentConfiguration),
    pagination: result.pagination,
  };
}

export async function getGradingConfiguration(
  scope: VerifiedAcademicScope,
  configurationId: string,
) {
  const configuration = await repository.getGradingConfiguration(scope, configurationId);
  await resolveReadContext(scope, configuration.academicSessionId, configuration.termId);
  return presentConfiguration(configuration);
}

export async function createGradingConfiguration(
  scope: VerifiedAcademicScope,
  input: CreateGradingConfigurationInput,
) {
  await assertWritableConfigurationPeriod(
    scope,
    input.academicSessionId,
    input.termId ?? null,
  );
  const { campusId: _campusId, ...configurationInput } = input;
  return presentConfiguration(
    await repository.createGradingConfiguration(scope, configurationInput),
  );
}

export async function updateGradingConfiguration(
  scope: VerifiedAcademicScope,
  configurationId: string,
  input: UpdateGradingConfigurationInput,
) {
  const existing = await repository.getGradingConfiguration(scope, configurationId);
  await assertWritableConfigurationPeriod(
    scope,
    existing.academicSessionId,
    existing.termId,
  );
  return presentConfiguration(
    await repository.updateGradingConfiguration(scope, configurationId, input),
  );
}

export async function repairActiveGradingConfigurationPassFail(
  scope: VerifiedAcademicScope,
  configurationId: string,
  input: RepairActiveGradingConfigurationPassFailInput,
  actorUserId: string,
) {
  const existing = await repository.getGradingConfiguration(scope, configurationId);
  const context = await resolveAcademicContext({
    schoolId: scope.schoolId,
    campusId: scope.campusId,
    academicSessionId: existing.academicSessionId,
    termId: input.termId,
    requireTerm: true,
  });
  assertAcademicContextWritable(context, { requireTerm: true });

  return presentConfiguration(
    await repository.repairActiveGradingConfigurationPassFail(
      scope,
      configurationId,
      { ...input, termId: context.termId! },
      actorUserId,
    ),
  );
}

export async function activateGradingConfiguration(
  scope: VerifiedAcademicScope,
  configurationId: string,
) {
  const existing = await repository.getGradingConfiguration(scope, configurationId);
  await assertWritableConfigurationPeriod(
    scope,
    existing.academicSessionId,
    existing.termId,
  );
  return presentConfiguration(
    await repository.activateGradingConfiguration(scope, configurationId),
  );
}

export async function archiveGradingConfiguration(
  scope: VerifiedAcademicScope,
  configurationId: string,
) {
  const existing = await repository.getGradingConfiguration(scope, configurationId);
  await assertWritableConfigurationPeriod(
    scope,
    existing.academicSessionId,
    existing.termId,
  );
  return presentConfiguration(
    await repository.archiveGradingConfiguration(scope, configurationId),
  );
}

export async function getApplicableGradingConfiguration(
  scope: VerifiedAcademicScope,
  query: ApplicableGradingConfigurationQuery,
) {
  const context = await resolveAcademicContext({
    schoolId: scope.schoolId,
    campusId: scope.campusId,
    ...(query.academicSessionId ? { academicSessionId: query.academicSessionId } : {}),
    ...(query.termId ? { termId: query.termId } : {}),
    requireTerm: Boolean(query.termId),
  });

  const configuration = await repository.getApplicableGradingConfiguration(scope, {
    academicSessionId: context.academicSessionId,
    ...(context.termId ? { termId: context.termId } : {}),
  });
  return configuration ? presentConfiguration(configuration) : null;
}

export function isAcademicContextError(error: unknown): error is AcademicContextError {
  return error instanceof AcademicContextError;
}
