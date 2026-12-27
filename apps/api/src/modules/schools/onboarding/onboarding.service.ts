
import * as repository from "./onboarding.repository.js";

import type {
  CompleteSchoolOnboardingInput,
} from "./onboarding.types.js";

export async function completeSchoolOnboarding(
  schoolId: string,
  input: CompleteSchoolOnboardingInput,
) {
  /*
   * --------------------------------------------------
   * 1. Verify school exists
   * --------------------------------------------------
   */
  const school = await repository.findSchool(schoolId);

  if (!school) {
    throw new Error("School not found");
  }

  /*
   * --------------------------------------------------
   * 2. Check onboarding status
   * --------------------------------------------------
   */
  const configuration =
    await repository.findSchoolConfiguration(schoolId);

  if (configuration?.onboardingCompleted) {
    throw new Error(
      "School onboarding has already been completed",
    );
  }

  /*
   * --------------------------------------------------
   * 3. Normalize input
   * --------------------------------------------------
   */
  const normalizedInput: CompleteSchoolOnboardingInput = {
    ...input,

    templateCode: input.templateCode
      .trim()
      .toUpperCase(),

    sessionName: input.sessionName.trim(),

    currentTermCode: input.currentTermCode
      .trim()
      .toUpperCase(),

    /*
     * Department configuration
     *
     * Keep omitted properties omitted.
     * This allows the repository to distinguish between
     * template defaults and a school-customized list.
     */
    ...(input.programLabel !== undefined
      ? {
          programLabel: input.programLabel.trim(),
        }
      : {}),

    ...(input.programs !== undefined
      ? {
          programs: input.programs.map((program) => ({
            ...program,

            name: program.name.trim(),

            code: program.code
              .trim()
              .toUpperCase(),

            classCodes: program.classCodes.map((code) =>
              code.trim().toUpperCase(),
            ),

            ...(program.description !== undefined &&
            program.description !== null
              ? {
                  description: program.description.trim(),
                }
              : {}),
          })),
        }
      : {}),
  };

  /*
   * --------------------------------------------------
   * 4. Validate session dates
   * --------------------------------------------------
   */
  if (
    normalizedInput.sessionStartDate &&
    normalizedInput.sessionEndDate &&
    normalizedInput.sessionEndDate <=
      normalizedInput.sessionStartDate
  ) {
    throw new Error(
      "Session end date must be after the start date",
    );
  }

  /*
   * --------------------------------------------------
   * 5. Provision the school
   * --------------------------------------------------
   */
  return repository.completeOnboarding(
    schoolId,
    normalizedInput,
  );
}

export function getSchoolOnboardingSummary(schoolId: string) {
  return repository.getSchoolOnboardingSummary(schoolId);
}