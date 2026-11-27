import { resolveAcademicContext } from '../academics/academic-context/academic-context.service.js'
import * as repository from './class-subject.repository.js'

import type {
  ClassSubjectListQuery,
  CreateClassSubjectInput,
  UpdateClassSubjectInput,
} from './class-subject.schema.js'

/**
 * ClassSubject is a structural curriculum relationship. It records which
 * subjects a class offers, optionally limited to one department/program.
 *
 * It is intentionally not tied to an academic session or term. Session-aware
 * teacher responsibilities remain in StaffSubjectAssignment.
 *
 * programId = null means the subject applies to all departments in the class.
 * programId = UUID means the subject applies only to that department.
 */

function getProgramLabel(value?: string | null): string {
  return value?.trim() || 'program'
}

function isPrismaUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === 'P2002'
  )
}

/**
 * Ensure that a department/program is enabled for this school and mapped to
 * the selected class. A null/empty programId is a class-wide allocation and
 * must always be allowed, including for schools that have disabled the
 * optional program feature.
 */
async function validateProgramForClass(
  schoolId: string,
  classId: string,
  programId?: string | null,
) {
  if (!programId) return

  const configuration = await repository.findProgramConfiguration(schoolId)
  const label = getProgramLabel(configuration?.programLabel)

  if (!configuration?.programEnabled) {
    throw new Error(
      `The ${label} feature is not enabled for this school. A ${label} cannot be assigned.`,
    )
  }

  const mapping = await repository.findProgramForClass(
    schoolId,
    classId,
    programId,
  )

  if (!mapping) {
    throw new Error(
      `The selected ${label} is inactive or is not mapped to this class.`,
    )
  }
}

/* ============================================================
   CREATE
============================================================ */

export async function createClassSubject(
  schoolId: string,
  input: CreateClassSubjectInput,
) {
  const [academicClass, subject] = await Promise.all([
    repository.findClass(schoolId, input.classId),
    repository.findSubject(schoolId, input.subjectId),
  ])

  if (!academicClass) {
    throw new Error('Class not found or does not belong to this school.')
  }

  if (!academicClass.isActive) {
    throw new Error('Cannot assign a subject to an inactive class.')
  }

  if (!subject) {
    throw new Error('Subject not found or does not belong to this school.')
  }

  if (!subject.isActive) {
    throw new Error('Cannot assign an inactive subject.')
  }

  // Normalize missing and empty values to null. A class-wide allocation
  // should not invoke program validation or require programEnabled=true.
  const requestedProgramId = input.programId?.trim() || null

  if (requestedProgramId) {
    await validateProgramForClass(schoolId, input.classId, requestedProgramId)
  }

  try {
    return await repository.create(schoolId, {
      ...input,
      programId: requestedProgramId,
      // Preserve the existing ClassSubject default. Subject.isCompulsory is
      // catalogue metadata; it must not silently change allocation behaviour.
      isCompulsory: input.isCompulsory ?? true,
    })
  } catch (error) {
    // The repository serializes creates for a class and checks both exact
    // duplicates and the All vs specific-program conflict. Database unique
    // constraints remain the final integrity guard.
    if (isPrismaUniqueConstraintError(error)) {
      throw new Error(
        'This class, subject and department/program allocation already exists.',
      )
    }

    throw error
  }
}

/* ============================================================
   LIST
============================================================ */

export async function listClassSubjects(
  schoolId: string,
  query: ClassSubjectListQuery,
) {
  const [academicClass, subject] = await Promise.all([
    query.classId
      ? repository.findClass(schoolId, query.classId)
      : Promise.resolve(null),
    query.subjectId
      ? repository.findSubject(schoolId, query.subjectId)
      : Promise.resolve(null),
  ])

  if (query.classId && !academicClass) {
    throw new Error('Class not found or does not belong to this school.')
  }

  if (query.subjectId && !subject) {
    throw new Error('Subject not found or does not belong to this school.')
  }

  // Filtering for a specific program requires the optional feature. An ALL
  // scope means programId=null, so it remains valid for schools without it.
  const requiresProgramFeature = Boolean(
    query.programId || query.departmentScope === 'SPECIFIC',
  )

  if (requiresProgramFeature) {
    const configuration = await repository.findProgramConfiguration(schoolId)
    const label = getProgramLabel(configuration?.programLabel)

    if (!configuration?.programEnabled) {
      throw new Error(`Filtering by ${label} is not enabled for this school.`)
    }
  }

  // A program ID must be checked against a class mapping. Requiring classId
  // avoids accepting a program filter whose applicability cannot be verified.
  if (query.programId && !query.classId) {
    throw new Error(
      'A classId is required when filtering class subjects by department/program.',
    )
  }

  if (query.programId && query.classId) {
    const mapping = await repository.findProgramForClass(
      schoolId,
      query.classId,
      query.programId,
    )

    if (!mapping) {
      const configuration = await repository.findProgramConfiguration(schoolId)
      const label = getProgramLabel(configuration?.programLabel)

      throw new Error(
        `The selected ${label} is inactive or is not mapped to the selected class.`,
      )
    }
  }

  const academicContext = await resolveAcademicContext({
    schoolId,
    requireTerm: false,
  })

  return repository.findMany(schoolId, query, academicContext.academicSessionId)
}

/* ============================================================
   GET BY ID
============================================================ */

export async function getClassSubjectById(schoolId: string, id: string) {
  const assignment = await repository.findById(schoolId, id)

  if (!assignment) {
    throw new Error('Class subject not found.')
  }

  return assignment
}

/* ============================================================
   UPDATE
============================================================ */

export async function updateClassSubject(
  schoolId: string,
  id: string,
  input: UpdateClassSubjectInput,
) {
  const existing = await repository.findById(schoolId, id)

  if (!existing) {
    throw new Error('Class subject not found.')
  }

  // Class, subject and program identity are intentionally immutable here.
  // A different academic group receives a new ClassSubject record.
  if (input.isActive === true) {
    const [academicClass, subject] = await Promise.all([
      repository.findClass(schoolId, existing.classId),
      repository.findSubject(schoolId, existing.subjectId),
    ])

    if (!academicClass?.isActive) {
      throw new Error(
        'Cannot activate an allocation whose class is missing or inactive.',
      )
    }

    if (!subject?.isActive) {
      throw new Error(
        'Cannot activate an allocation whose subject is missing or inactive.',
      )
    }

    if (existing.programId) {
      await validateProgramForClass(
        schoolId,
        existing.classId,
        existing.programId,
      )
    }
  }

  const updated = await repository.update(schoolId, id, input)

  if (!updated) {
    throw new Error('Class subject not found.')
  }

  return updated
}

/* ============================================================
   DEACTIVATE
============================================================ */

export async function deactivateClassSubject(schoolId: string, id: string) {
  const existing = await repository.findById(schoolId, id)

  if (!existing) {
    throw new Error('Class subject not found.')
  }

  if (!existing.isActive) {
    throw new Error('Class subject is already inactive.')
  }

  const result = await repository.deactivate(schoolId, id)

  if (!result) {
    throw new Error('Class subject not found.')
  }

  return result
}

/* ============================================================
   REACTIVATE
============================================================ */

export async function reactivateClassSubject(schoolId: string, id: string) {
  const existing = await repository.findById(schoolId, id)

  if (!existing) {
    throw new Error('Class subject not found.')
  }

  if (existing.isDeleted) {
    throw new Error(
      'This class-subject allocation is deleted and must be restored through the archive workflow.',
    )
  }

  if (existing.isActive) {
    throw new Error('Class subject is already active.')
  }

  const [academicClass, subject] = await Promise.all([
    repository.findClass(schoolId, existing.classId),
    repository.findSubject(schoolId, existing.subjectId),
  ])

  if (!academicClass?.isActive) {
    throw new Error(
      'Cannot reactivate this allocation while its class is missing or inactive.',
    )
  }

  if (!subject?.isActive) {
    throw new Error(
      'Cannot reactivate this allocation while its subject is missing or inactive.',
    )
  }

  if (existing.programId) {
    await validateProgramForClass(
      schoolId,
      existing.classId,
      existing.programId,
    )
  }

  const result = await repository.reactivate(schoolId, id)

  if (!result) {
    throw new Error('Class subject not found.')
  }

  return result
}
