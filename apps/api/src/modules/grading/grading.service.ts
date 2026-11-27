import { prisma } from "../../database/prisma.js";

type GradingComponentInput = {
  name: string;
  type: "ASSESSMENT" | "EXAM";
  weight: number;
};

type CreateGradingConfigurationInput = {
  academicSessionId: string;
  termId?: string;
  name: string;
  components: GradingComponentInput[];
};

function validateWeights(
  components: GradingComponentInput[],
) {
  const totalWeight = components.reduce(
    (total, component) => total + component.weight,
    0,
  );

  if (Math.abs(totalWeight - 100) > 0.001) {
    throw new Error(
      `Grading component weights must total 100%. Current total: ${totalWeight}%`,
    );
  }
}

export async function createGradingConfiguration(
  schoolId: string,
  data: CreateGradingConfigurationInput,
) {
  validateWeights(data.components);

  const session = await prisma.academicSession.findFirst({
    where: {
      id: data.academicSessionId,
      schoolId,
    },
  });

  if (!session) {
    throw new Error("Academic session not found");
  }

  if (data.termId) {
    const term = await prisma.term.findFirst({
      where: {
        id: data.termId,
        academicSessionId: data.academicSessionId,
      },
    });

    if (!term) {
      throw new Error(
        "Term does not belong to the selected academic session",
      );
    }
  }

  return prisma.gradingConfiguration.create({
    data: {
      schoolId,
      academicSessionId: data.academicSessionId,
      termId: data.termId,
      name: data.name,

      components: {
        create: data.components.map((component) => ({
          name: component.name,
          type: component.type,
          weight: component.weight,
        })),
      },
    },

    include: {
      components: true,
      academicSession: true,
      term: true,
    },
  });
}


export async function getGradingConfigurations(
  schoolId: string,
) {
  return prisma.gradingConfiguration.findMany({
    where: {
      schoolId,
    },

    include: {
      components: true,
      academicSession: true,
      term: true,
    },

    orderBy: {
      createdAt: "desc",
    },
  });
}



export async function activateGradingConfiguration(
  schoolId: string,
  configurationId: string,
) {
  const configuration =
    await prisma.gradingConfiguration.findFirst({
      where: {
        id: configurationId,
        schoolId,
      },
    });

  if (!configuration) {
    throw new Error("Grading configuration not found");
  }

  if (configuration.status === "ACTIVE") {
    return configuration;
  }

  return prisma.$transaction(async (tx) => {
    await tx.gradingConfiguration.updateMany({
      where: {
        schoolId,
        academicSessionId:
          configuration.academicSessionId,
        termId: configuration.termId,
        status: "ACTIVE",
        NOT: {
          id: configuration.id,
        },
      },

      data: {
        status: "ARCHIVED",
      },
    });

    return tx.gradingConfiguration.update({
      where: {
        id: configuration.id,
      },

      data: {
        status: "ACTIVE",
      },

      include: {
        components: true,
        academicSession: true,
        term: true,
      },
    });
  });
}

export async function getGradingConfigurationById(
  schoolId: string,
  configurationId: string,
) {
  const configuration =
    await prisma.gradingConfiguration.findFirst({
      where: {
        id: configurationId,
        schoolId,
      },

      include: {
        components: true,
        academicSession: true,
        term: true,
      },
    });

  if (!configuration) {
    throw new Error("Grading configuration not found");
  }

  return configuration;
}
