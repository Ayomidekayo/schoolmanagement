import type { z } from "zod";
import type {
  applicableGradingConfigurationQuerySchema,
  createGradingConfigurationSchema,
  listGradingConfigurationsQuerySchema,
  updateGradingConfigurationSchema,
  repairActiveGradingConfigurationPassFailSchema,
} from "./grading-configurations.schema.js";

export type CreateGradingConfigurationInput = z.infer<typeof createGradingConfigurationSchema>;
export type UpdateGradingConfigurationInput = z.infer<typeof updateGradingConfigurationSchema>;
export type ListGradingConfigurationsQuery = z.infer<typeof listGradingConfigurationsQuerySchema>;
export type ApplicableGradingConfigurationQuery = z.infer<typeof applicableGradingConfigurationQuerySchema>;

export type ConfigurationListFilters = Omit<
  ListGradingConfigurationsQuery,
  "campusId" | "page" | "pageSize"
>;

export interface VerifiedAcademicScope {
  schoolId: string;
  /** Verified by membership/campus authorization, never copied directly from input. */
  campusId?: string;
}

export type RepairActiveGradingConfigurationPassFailInput = z.infer<typeof repairActiveGradingConfigurationPassFailSchema>;
