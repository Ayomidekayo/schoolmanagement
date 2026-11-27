import * as configurationRepository from "./school-configuration.repository.js";

import type {
  UpdateSchoolConfigurationInput,
} from "./school-configuration.schema.js";

export async function getSchoolConfiguration(
  schoolId: string,
) {
  let configuration =
    await configurationRepository.findBySchoolId(
      schoolId,
    );

  if (!configuration) {
    configuration =
      await configurationRepository.create(
        schoolId,
      );
  }

  return configuration;
}

export async function updateSchoolConfiguration(
  schoolId: string,
  input: UpdateSchoolConfigurationInput,
) {
  await getSchoolConfiguration(schoolId);

  return configurationRepository.update(
    schoolId,
    input,
  );
}