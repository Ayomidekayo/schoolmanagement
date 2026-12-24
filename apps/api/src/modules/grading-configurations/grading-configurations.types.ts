import type { z } from "zod";
import type {
  applicableGradingConfigurationQuerySchema,
  createGradingConfigurationSchema,
  listGradingConfigurationsQuerySchema,
  updateGradingConfigurationSchema,
} from "./grading-configurations.schema.js";

/** Ranking policy persisted on each grading configuration. */
export type TermRankingScope = "CLASS" | "SECTION";
export type SubjectRankingScope = "CLASS" | "SECTION";

/**
 * Create/update request and response types derived from the Zod contracts.
 * The matching schema must accept rankingScope and require isPassing on
 * grade-band writes.
 */
export type CreateGradingConfigurationInput = z.infer<
  typeof createGradingConfigurationSchema
>;

export type UpdateGradingConfigurationInput = z.infer<
  typeof updateGradingConfigurationSchema
>;

export type ListGradingConfigurationsQuery = z.infer<
  typeof listGradingConfigurationsQuerySchema
>;

export type ApplicableGradingConfigurationQuery = z.infer<
  typeof applicableGradingConfigurationQuerySchema
>;

export type ConfigurationListFilters = Omit<
  ListGradingConfigurationsQuery,
  "campusId" | "page" | "pageSize"
>;

/**
 * One-time repair payload for legacy ACTIVE configurations whose GradeBand
 * rows still have isPassing = NULL. Every existing band must be supplied
 * exactly once. The repository verifies that already-set classifications
 * are unchanged.
 */
export interface RepairActiveGradingConfigurationPassFailInput {
  classId: string;
  termId: string;
  gradeBands: Array<{
    gradeBandId: string;
    isPassing: boolean;
  }>;
}

export interface VerifiedAcademicScope {
  schoolId: string;
  /** Verified by membership/campus authorization, never copied directly from input. */
  campusId?: string;
}
