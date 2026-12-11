// import type { z } from "zod";
// import type {
//   applicableGradingConfigurationQuerySchema,
//   createGradingConfigurationSchema,
//   listGradingConfigurationsQuerySchema,
//   updateGradingConfigurationSchema,
// } from "./grading-configurations.schema.js";

// export type CreateGradingConfigurationInput = z.infer<typeof createGradingConfigurationSchema>;
// export type UpdateGradingConfigurationInput = z.infer<typeof updateGradingConfigurationSchema>;
// export type ListGradingConfigurationsQuery = z.infer<typeof listGradingConfigurationsQuerySchema>;
// export type ApplicableGradingConfigurationQuery = z.infer<typeof applicableGradingConfigurationQuerySchema>;




import type { z } from "zod";
import type {
  applicableGradingConfigurationQuerySchema,
  createGradingConfigurationSchema,
  listGradingConfigurationsQuerySchema,
  updateGradingConfigurationSchema,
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
