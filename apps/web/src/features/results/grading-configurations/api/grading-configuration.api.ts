
import { api } from "../../../../lib/api";
import type { ApplicableGradingConfigurationParams, CreateGradingConfigurationInput, GradingConfiguration, GradingConfigurationFilters, GradingConfigurationListData, UpdateGradingConfigurationInput } from "../types/grading-configurations.types";



/* ============================================================
   API RESPONSE
============================================================ */

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

const BASE_URL = "/grading-configurations";

type ComponentInput =
  CreateGradingConfigurationInput["components"][number];

/**
 * Pass/fail metadata is required by the API contract. The optional
 * declaration here keeps this helper compatible with older frontend
 * request interfaces while still validating the runtime value strictly.
 * Update the shared frontend request types to make isPassing required.
 */
type GradeBandInput =
  CreateGradingConfigurationInput["gradeBands"][number] & {
    isPassing?: boolean | null;
  };

type NormalizedGradeBandInput = Omit<GradeBandInput, "isPassing"> & {
  isPassing: boolean;
};

type CreatePayloadWithPassFail = Omit<
  CreateGradingConfigurationInput,
  "gradeBands"
> & {
  gradeBands: NormalizedGradeBandInput[];
};

type UpdatePayloadWithPassFail = Omit<
  UpdateGradingConfigurationInput,
  "gradeBands"
> & {
  gradeBands?: NormalizedGradeBandInput[];
};

/* ============================================================
   RESPONSE HELPER
============================================================ */

function unwrapResponse<T>(
  response: ApiResponse<T>,
  fallbackMessage: string,
): T {
  if (!response || response.success !== true) {
    throw new Error(response?.message || fallbackMessage);
  }

  return response.data;
}

/* ============================================================
   QUERY STRING HELPER
============================================================ */

function buildQueryString(
  filters: Record<string, string | number | undefined>,
): string {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (
      value !== undefined &&
      value !== null &&
      value !== ""
    ) {
      params.set(key, String(value));
    }
  });

  const query = params.toString();

  return query ? `?${query}` : "";
}

/* ============================================================
   NORMALIZE COMPONENTS
============================================================ */

/**
 * The backend requires:
 * - Exactly three components.
 * - Sequence 1 and 2: ASSESSMENT.
 * - Sequence 3: EXAM.
 * - Positive maximum marks.
 * - Component weights totalling exactly 100%.
 *
 * Existing form values are preserved. Invalid or duplicate
 * sequence values are corrected using the displayed order.
 */

function normalizeComponents(
  components: ComponentInput[],
): ComponentInput[] {
  if (!Array.isArray(components) || components.length !== 3) {
    throw new Error(
      "Exactly three grading components are required.",
    );
  }

  const hasValidSequences =
    new Set(components.map((item) => item.sequence)).size === 3 &&
    components.every(
      (item) =>
        Number.isInteger(item.sequence) &&
        item.sequence >= 1 &&
        item.sequence <= 3,
    );

  const orderedComponents = hasValidSequences
    ? [...components].sort(
        (a, b) => a.sequence - b.sequence,
      )
    : [...components];

  const normalized = orderedComponents.map(
    (component, index) => {
      const maximumMarks = Number(component.maximumMarks);
      const weight = Number(component.weight);

      if (
        !Number.isFinite(maximumMarks) ||
        maximumMarks <= 0
      ) {
        throw new Error(
          `${component.name}: maximum marks must be greater than zero.`,
        );
      }

      if (!Number.isFinite(weight) || weight <= 0 || weight > 100) {
        throw new Error(
          `${component.name}: enter a valid component weight.`,
        );
      }

      return {
        name: component.name.trim(),
        type: component.type,
        maximumMarks,
        weight,
        sequence: index + 1,
      };
    },
  );

  const totalWeight = normalized.reduce(
    (sum, component) =>
      sum + Math.round(component.weight * 100),
    0,
  );

  if (totalWeight !== 10_000) {
    throw new Error(
      `Component weights must total 100%. Current total: ${(totalWeight / 100).toFixed(2)}%.`,
    );
  }

  if (
    normalized[0]?.type !== "ASSESSMENT" ||
    normalized[1]?.type !== "ASSESSMENT" ||
    normalized[2]?.type !== "EXAM"
  ) {
    throw new Error(
      "Components 1 and 2 must be assessments, and component 3 must be the examination.",
    );
  }

  return normalized;
}

/* ============================================================
   NORMALIZE GRADE BANDS
============================================================ */

/**
 * Grade bands are ordered by their minimum score.
 * Their sequence is then assigned consecutively.
 *
 * The backend remains responsible for validating the full
 * continuous 0.00–100.00 grading scale.
 */

function normalizeGradeBands(
  gradeBands: GradeBandInput[],
): NormalizedGradeBandInput[] {
  if (
    !Array.isArray(gradeBands) ||
    gradeBands.length < 2 ||
    gradeBands.length > 30
  ) {
    throw new Error(
      "A grading scale must contain between 2 and 30 grade bands.",
    );
  }

  const orderedBands = [...gradeBands].sort(
    (a, b) => Number(a.minimumScore) - Number(b.minimumScore),
  );

  const labels = new Set<string>();

  const normalizedBands = orderedBands.map((band, index) => {
    const minimumScore = Number(band.minimumScore);
    const maximumScore = Number(band.maximumScore);
    const grade = band.grade.trim();
    const remark = band.remark.trim();

    if (
      !Number.isFinite(minimumScore) ||
      !Number.isFinite(maximumScore) ||
      minimumScore < 0 ||
      maximumScore > 100 ||
      minimumScore > maximumScore
    ) {
      throw new Error(
        `Invalid score boundaries for grade ${grade || index + 1}.`,
      );
    }

    if (!grade || !remark) {
      throw new Error(
        `Grade ${index + 1} must have a label and remark.`,
      );
    }

    // Do not infer a school's pass/fail policy from grade letters or remarks.
    // Explicitly require a boolean, preserving false as a valid value.
    if (typeof band.isPassing !== "boolean") {
      throw new Error(
        `Grade ${grade || index + 1} must be explicitly marked as Passing or Failing.`,
      );
    }

    const normalizedLabel = grade.toLocaleLowerCase();

    if (labels.has(normalizedLabel)) {
      throw new Error(`Duplicate grade label: ${grade}.`);
    }

    labels.add(normalizedLabel);

    return {
      minimumScore,
      maximumScore,
      grade,
      remark,
      isPassing: band.isPassing,
      sequence: index + 1,
    };
  });

  if (!normalizedBands.some((band) => band.isPassing === true)) {
    throw new Error(
      "At least one grade band must be marked as Passing.",
    );
  }

  if (!normalizedBands.some((band) => band.isPassing === false)) {
    throw new Error(
      "At least one grade band must be marked as Failing.",
    );
  }

  return normalizedBands;
}

/* ============================================================
   CREATE PAYLOAD
============================================================ */

function buildCreatePayload(
  input: CreateGradingConfigurationInput,
): CreatePayloadWithPassFail {
  return {
    academicSessionId: input.academicSessionId,

    // Omit null for session-wide configurations.
    ...(input.termId ? { termId: input.termId } : {}),

    name: input.name.trim(),
    entryMode: input.entryMode,
    rankingScope: input.rankingScope ?? "CLASS",
    subjectRankingScope: input.subjectRankingScope ?? "CLASS",

    // Explicitly include every component field.
    components: normalizeComponents(input.components),

    // Explicitly include all configured grade boundaries.
    gradeBands: normalizeGradeBands(input.gradeBands),
  };
}

/* ============================================================
   UPDATE PAYLOAD
============================================================ */

function buildUpdatePayload(
  input: UpdateGradingConfigurationInput,
): UpdatePayloadWithPassFail {
  const payload: UpdatePayloadWithPassFail = {};

  if (input.name !== undefined) {
    payload.name = input.name.trim();
  }

  if (input.entryMode !== undefined) {
    payload.entryMode = input.entryMode;
  }

  if (input.rankingScope !== undefined) {
    payload.rankingScope = input.rankingScope;
  }

  if (input.subjectRankingScope !== undefined) {
    payload.subjectRankingScope = input.subjectRankingScope;
  }

  if (input.components !== undefined) {
    payload.components = normalizeComponents(input.components);
  }

  if (input.gradeBands !== undefined) {
    payload.gradeBands = normalizeGradeBands(input.gradeBands);
  }

  if (Object.keys(payload).length === 0) {
    throw new Error("Provide at least one field to update.");
  }

  return payload;
}

/* ============================================================
   LIST GRADING CONFIGURATIONS
   GET /grading-configurations
============================================================ */

export async function getGradingConfigurations(
  filters: GradingConfigurationFilters = {},
): Promise<GradingConfigurationListData> {
  const query = buildQueryString({
    academicSessionId: filters.academicSessionId,
    termId: filters.termId,
    status: filters.status,
    page: filters.page ?? 1,
    pageSize: filters.pageSize ?? 20,
  });

  const response = await api<
    ApiResponse<GradingConfigurationListData>
  >(`${BASE_URL}${query}`);

  const data = unwrapResponse(
    response,
    "Unable to retrieve grading configurations.",
  );

  // The current backend returns:
  // data.items
  // data.pagination.page
  // data.pagination.pageSize
  // data.pagination.totalItems
  // data.pagination.totalPages

  if (
    !data ||
    !Array.isArray(data.items) ||
    !data.pagination
  ) {
    throw new Error(
      "Invalid response: expected paginated grading configurations.",
    );
  }

  return data;
}

/* ============================================================
   GET CONFIGURATION BY ID
   GET /grading-configurations/:configurationId
============================================================ */

export async function getGradingConfigurationById(
  configurationId: string,
): Promise<GradingConfiguration> {
  if (!configurationId) {
    throw new Error(
      "Grading configuration ID is required.",
    );
  }

  const response = await api<
    ApiResponse<GradingConfiguration>
  >(
    `${BASE_URL}/${encodeURIComponent(configurationId)}`,
  );

  return unwrapResponse(
    response,
    "Unable to retrieve grading configuration.",
  );
}

/* ============================================================
   GET APPLICABLE CONFIGURATION
   GET /grading-configurations/applicable
============================================================ */

export async function getApplicableGradingConfiguration(
  filters: ApplicableGradingConfigurationParams = {},
): Promise<GradingConfiguration | null> {
  const query = buildQueryString({
    academicSessionId: filters.academicSessionId,
    termId: filters.termId,
  });

  const response = await api<
    ApiResponse<GradingConfiguration | null>
  >(`${BASE_URL}/applicable${query}`);

  return unwrapResponse(
    response,
    "Unable to retrieve the applicable grading configuration.",
  );
}

/* ============================================================
   CREATE GRADING CONFIGURATION
   POST /grading-configurations
============================================================ */

export async function createGradingConfiguration(
  input: CreateGradingConfigurationInput,
): Promise<GradingConfiguration> {
  const payload = buildCreatePayload(input);

  console.info("[GRADING_CONFIG][API][CREATE_NORMALIZED_GRADE_BANDS]", payload.gradeBands);
  console.table(payload.gradeBands.map((band, index) => ({
    index,
    grade: band.grade,
    hasIsPassing: Object.prototype.hasOwnProperty.call(band, "isPassing"),
    isPassing: band.isPassing,
    isPassingType: typeof band.isPassing,
  })));

  const response = await api<
    ApiResponse<GradingConfiguration>
  >(BASE_URL, {
    method: "POST",
    body: payload,
  });

  return unwrapResponse(
    response,
    "Unable to create grading configuration.",
  );
}

/* ============================================================
   UPDATE GRADING CONFIGURATION
   PATCH /grading-configurations/:configurationId
============================================================ */

export async function updateGradingConfiguration(
  configurationId: string,
  input: UpdateGradingConfigurationInput,
): Promise<GradingConfiguration> {
  if (!configurationId) {
    throw new Error(
      "Grading configuration ID is required.",
    );
  }

  const payload = buildUpdatePayload(input);

  if (payload.gradeBands) {
    console.info("[GRADING_CONFIG][API][UPDATE_NORMALIZED_GRADE_BANDS]", payload.gradeBands);
    console.table(payload.gradeBands.map((band, index) => ({
      index,
      grade: band.grade,
      hasIsPassing: Object.prototype.hasOwnProperty.call(band, "isPassing"),
      isPassing: band.isPassing,
      isPassingType: typeof band.isPassing,
    })));
  }

  const response = await api<
    ApiResponse<GradingConfiguration>
  >(
    `${BASE_URL}/${encodeURIComponent(configurationId)}`,
    {
      method: "PATCH",
      body: payload,
    },
  );

  return unwrapResponse(
    response,
    "Unable to update grading configuration.",
  );
}

/* ============================================================
   ACTIVATE GRADING CONFIGURATION
   POST /:configurationId/activate
============================================================ */

export async function activateGradingConfiguration(
  configurationId: string,
): Promise<GradingConfiguration> {
  if (!configurationId) {
    throw new Error(
      "Grading configuration ID is required.",
    );
  }

  const response = await api<
    ApiResponse<GradingConfiguration>
  >(
    `${BASE_URL}/${encodeURIComponent(configurationId)}/activate`,
    {
      method: "POST",
    },
  );

  return unwrapResponse(
    response,
    "Unable to activate grading configuration.",
  );
}

/* ============================================================
   RETURN ACTIVE CONFIGURATION TO DRAFT
   POST /:configurationId/revert-to-draft
============================================================ */

export async function revertActiveGradingConfigurationToDraft(
  configurationId: string,
): Promise<GradingConfiguration> {
  if (!configurationId) {
    throw new Error("Grading configuration ID is required.");
  }

  const response = await api<ApiResponse<GradingConfiguration>>(
    `${BASE_URL}/${encodeURIComponent(configurationId)}/revert-to-draft`,
    { method: "POST" },
  );

  return unwrapResponse(
    response,
    "Unable to return grading configuration to Draft.",
  );
}

/* ============================================================
   ARCHIVE GRADING CONFIGURATION
   POST /:configurationId/archive
============================================================ */

export async function archiveGradingConfiguration(
  configurationId: string,
): Promise<GradingConfiguration> {
  if (!configurationId) {
    throw new Error(
      "Grading configuration ID is required.",
    );
  }

  const response = await api<
    ApiResponse<GradingConfiguration>
  >(
    `${BASE_URL}/${encodeURIComponent(configurationId)}/archive`,
    {
      method: "POST",
    },
  );

  return unwrapResponse(
    response,
    "Unable to archive grading configuration.",
  );
}
