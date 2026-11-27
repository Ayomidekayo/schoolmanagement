import * as repository from "./academic-class.repository.js";

import type {
  CreateAcademicClassInput,
  UpdateAcademicClassInput,
  AcademicClassListQuery,
} from "./academic-class.types.js";

/**
 * ============================================================
 * LIST ACADEMIC CLASSES
 * ============================================================
 */
import {
  resolveAcademicContext,
} from "../academic-context/academic-context.service.js";



export async function listAcademicClasses(
  schoolId: string,
  filters: AcademicClassListQuery,
  campusId?: string,
) {
  const academicContext =
    await resolveAcademicContext({
      schoolId,
      campusId,
      academicSessionId: filters.academicSessionId,
      termId: filters.termId,
      requireTerm: true,
    });

  const result = await repository.findMany(
    schoolId,
    {
      ...filters,
      academicSessionId:
        academicContext.academicSessionId,
      termId: academicContext.termId!,
    },
  );

  return {
    ...result,
    academicContext,
  };
}

/**
 * ============================================================
 * GET ACADEMIC CLASS BY ID
 * ============================================================
 */
export async function getAcademicClassById(
  schoolId: string,
  id: string,
  campusId?: string,
) {
  try {
    if (process.env.NODE_ENV !== "production") {
      console.debug("[ACADEMIC_CLASS_DETAILS] Request started", {
        schoolId,
        classId: id,
        campusId: campusId ?? null,
      });
    }

    // Resolve the current academic period.
    const academicContext =
      await resolveAcademicContext({
        schoolId,
        campusId,
        requireTerm: true,
      });

    if (process.env.NODE_ENV !== "production") {
      console.debug(
        "[ACADEMIC_CLASS_DETAILS] Academic context resolved",
        {
          academicSessionId:
            academicContext.academicSessionId,
          termId: academicContext.termId,
        },
      );
    }

    // Retrieve the class and its period-specific statistics.
    const academicClass =
      await repository.findDetailsById(
        schoolId,
        id,
        academicContext.academicSessionId,
        academicContext.termId!,
      );

    if (!academicClass) {
      throw new Error("Academic class not found");
    }

    if (process.env.NODE_ENV !== "production") {
      console.debug(
        "[ACADEMIC_CLASS_DETAILS] Data retrieved",
        {
          classId: academicClass.id,
          sections: academicClass._count.sections,
          subjects: academicClass._count.classSubjects,
          students: academicClass._count.enrollments,
        },
      );
    }

    return {
      ...academicClass,
      academicContext,
    };
  } catch (error) {
    console.error(
      "[ACADEMIC_CLASS_DETAILS] Failed",
      {
        schoolId,
        classId: id,
        error,
      },
    );

    throw error;
  }
}

/**
 * ============================================================
 * CREATE ACADEMIC CLASS
 * ============================================================
 */
export async function createAcademicClass(
  schoolId: string,
  input: CreateAcademicClassInput,
) {
  /**
   * Verify that the selected level belongs
   * to the authenticated school.
   */
  const level =
    await repository.findLevel(
      schoolId,
      input.levelId,
    );

  if (!level) {
    throw new Error(
      "Level not found or does not belong to this school",
    );
  }

  /**
   * Classes cannot be created under
   * inactive levels.
   */
  if (!level.isActive) {
    throw new Error(
      "Cannot create a class under an inactive level",
    );
  }

  /**
   * Normalize user input.
   */
  const name =
    input.name.trim();

  const code =
    input.code
      .trim()
      .toUpperCase();

  /**
   * Prevent duplicate class codes
   * within the school.
   */
  const duplicateCode =
    await repository.findByCode(
      schoolId,
      code,
    );

  if (duplicateCode) {
    throw new Error(
      "A class with this code already exists",
    );
  }

  /**
   * Prevent duplicate class names
   * within the school.
   */
  const duplicateName =
    await repository.findByName(
      schoolId,
      name,
    );

  if (duplicateName) {
    throw new Error(
      "A class with this name already exists",
    );
  }

  /**
   * If the administrator doesn't provide
   * a sequence, generate the next sequence
   * for this particular level.
   */
  const sequence =
    input.sequence ??
    (await repository.getNextSequence(
      schoolId,
      input.levelId,
    ));

  /**
   * Prevent duplicate sequence values
   * within the same level.
   */
  const duplicateSequence =
    await repository.findBySequence(
      schoolId,
      input.levelId,
      sequence,
    );

  if (duplicateSequence) {
    throw new Error(
      "This sequence is already used within the selected level",
    );
  }

  return repository.create(
    schoolId,
    {
      ...input,
      name,
      code,
      sequence,
    },
  );
}

/**
 * ============================================================
 * UPDATE ACADEMIC CLASS
 * ============================================================
 */
export async function updateAcademicClass(
  schoolId: string,
  id: string,
  input: UpdateAcademicClassInput,
) {
  /**
   * ============================================================
   * VERIFY EXISTING CLASS
   * ============================================================
   *
   * Confirm that the class belongs to the authenticated school
   * and has not been deleted.
   */
  const existing =
    await repository.findById(
      schoolId,
      id,
    );

  if (!existing) {
    throw new Error(
      "Academic class not found",
    );
  }

  /**
   * ============================================================
   * RESOLVE TARGET LEVEL
   * ============================================================
   *
   * If levelId is not being changed, keep the
   * existing level.
   */
  const levelId =
    input.levelId ??
    existing.levelId;

  /**
   * ============================================================
   * VERIFY TARGET LEVEL
   * ============================================================
   *
   * The target level must:
   * - belong to the same school
   * - not be deleted
   */
  const level =
    await repository.findLevel(
      schoolId,
      levelId,
    );

  if (!level) {
    throw new Error(
      "Level not found or does not belong to this school",
    );
  }

  /**
   * Classes cannot be moved to or remain
   * under an inactive level.
   */
  if (!level.isActive) {
    throw new Error(
      "Cannot move a class under an inactive level",
    );
  }

  /**
   * ============================================================
   * NORMALIZE INPUT
   * ============================================================
   */

  const name =
    input.name !== undefined
      ? input.name.trim()
      : undefined;

  const code =
    input.code !== undefined
      ? input.code
          .trim()
          .toUpperCase()
      : undefined;

  /**
   * ============================================================
   * DUPLICATE CLASS CODE
   * ============================================================
   */

  if (code !== undefined) {
    const duplicateCode =
      await repository.findByCode(
        schoolId,
        code,
        id,
      );

    if (duplicateCode) {
      throw new Error(
        "A class with this code already exists",
      );
    }
  }

  /**
   * ============================================================
   * DUPLICATE CLASS NAME
   * ============================================================
   */

  if (name !== undefined) {
    const duplicateName =
      await repository.findByName(
        schoolId,
        name,
        id,
      );

    if (duplicateName) {
      throw new Error(
        "A class with this name already exists",
      );
    }
  }

  /**
   * ============================================================
   * SEQUENCE HANDLING
   * ============================================================
   *
   * Sequence is unique within a level.
   *
   * Cases:
   *
   * 1. Sequence explicitly supplied:
   *    Validate that it is available in the target level.
   *
   * 2. Class moved to another level:
   *    Preserve the existing sequence if it is available.
   *
   * 3. Class has no sequence and is moved:
   *    Leave sequence unchanged.
   */
  const levelChanged =
    levelId !== existing.levelId;

  let sequence =
    input.sequence;

  if (sequence !== undefined) {
    const duplicateSequence =
      await repository.findBySequence(
        schoolId,
        levelId,
        sequence,
        id,
      );

    if (duplicateSequence) {
      throw new Error(
        "This sequence is already used within the selected level",
      );
    }
  } else if (levelChanged) {
    /**
     * Preserve the existing sequence when
     * moving the class to another level.
     */
    if (existing.sequence !== null) {
      const duplicateSequence =
        await repository.findBySequence(
          schoolId,
          levelId,
          existing.sequence,
          id,
        );

      if (duplicateSequence) {
        throw new Error(
          "The class sequence is already used in the selected level. Please provide a different sequence.",
        );
      }

      sequence =
        existing.sequence;
    }
  }

  /**
   * ============================================================
   * BUILD UPDATE PAYLOAD
   * ============================================================
   */

  const updateData: UpdateAcademicClassInput =
    {
      ...input,

      levelId,

      ...(name !== undefined
        ? {
            name,
          }
        : {}),

      ...(code !== undefined
        ? {
            code,
          }
        : {}),

      ...(sequence !== undefined
        ? {
            sequence,
          }
        : {}),
    };

  /**
   * ============================================================
   * TENANT-SAFE UPDATE
   * ============================================================
   *
   * The repository also verifies:
   * - id
   * - schoolId
   * - isDeleted = false
   */
  const updatedClass =
    await repository.update(
      schoolId,
      id,
      updateData,
    );

  if (!updatedClass) {
    throw new Error(
      "Academic class not found",
    );
  }

  return updatedClass;
}

/**
 * ============================================================
 * DEACTIVATE ACADEMIC CLASS
 * ============================================================
 */
export async function deactivateAcademicClass(
  schoolId: string,
  id: string,
) {
  const existing =
    await repository.findById(
      schoolId,
      id,
    );

  if (!existing) {
    throw new Error(
      "Academic class not found",
    );
  }

  if (!existing.isActive) {
    throw new Error(
      "Academic class is already inactive",
    );
  }

  await repository.deactivate(
    schoolId,
    id,
  );

  return repository.findById(
    schoolId,
    id,
  );
}

/**
 * ============================================================
 * REACTIVATE ACADEMIC CLASS
 * ============================================================
 */
export async function reactivateAcademicClass(
  schoolId: string,
  id: string,
) {
  const existing =
    await repository.findById(
      schoolId,
      id,
    );

  if (!existing) {
    throw new Error(
      "Academic class not found",
    );
  }

  if (existing.isActive) {
    throw new Error(
      "Academic class is already active",
    );
  }

  /**
   * The parent level must still exist
   * and must be active.
   */
  const level =
    await repository.findLevel(
      schoolId,
      existing.levelId,
    );

  if (!level) {
    throw new Error(
      "Parent level not found",
    );
  }

  if (!level.isActive) {
    throw new Error(
      "Cannot reactivate a class under an inactive level",
    );
  }

  /**
   * If the class has a sequence,
   * make sure another class hasn't
   * taken it while this class was inactive.
   */
  if (existing.sequence !== null) {
    const duplicateSequence =
      await repository.findBySequence(
        schoolId,
        existing.levelId,
        existing.sequence,
        id,
      );

    if (duplicateSequence) {
      throw new Error(
        "Cannot reactivate this class because its sequence is already used by another class in this level",
      );
    }
  }

  await repository.reactivate(
    schoolId,
    id,
  );

  return repository.findById(
    schoolId,
    id,
  );
}