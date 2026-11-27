// import { z } from "zod";

// /**
//  * ============================================================
//  * PARAMS
//  * ============================================================
//  */

// export const classSubjectIdParamSchema = z.object({
//   id: z.string().uuid(),
// });

// /**
//  * ============================================================
//  * CREATE
//  * ============================================================
//  */

// export const createClassSubjectSchema = z.object({
//   classId: z
//     .string()
//     .uuid("Invalid class ID"),

//   subjectId: z
//     .string()
//     .uuid("Invalid subject ID"),

//   teacherId: z
//     .string()
//     .uuid("Invalid teacher ID")
//     .optional()
//     .nullable(),

//   isCompulsory: z
//     .boolean()
//     .optional()
//     .default(true),

//   isActive: z
//     .boolean()
//     .optional()
//     .default(true),
// });

// /**
//  * ============================================================
//  * UPDATE
//  * ============================================================
//  *
//  * classId and subjectId are intentionally not editable here.
//  *
//  * A ClassSubject represents a specific class-subject
//  * relationship. Changing either side effectively creates
//  * another assignment.
//  *
//  * To change the subject:
//  * deactivate the existing assignment and create a new one.
//  */
// export const updateClassSubjectSchema = z
//   .object({
//     teacherId: z
//       .string()
//       .uuid("Invalid teacher ID")
//       .optional()
//       .nullable(),

//     isCompulsory: z
//       .boolean()
//       .optional(),

//     isActive: z
//       .boolean()
//       .optional(),
//   })
//   .refine(
//     (data) => Object.keys(data).length > 0,
//     {
//       message: "At least one field must be provided",
//     },
//   );

// /**
//  * ============================================================
//  * LIST QUERY
//  * ============================================================
//  */

// export const classSubjectListQuerySchema =
//   z.object({
//     classId: z
//       .string()
//       .uuid()
//       .optional(),

//     subjectId: z
//       .string()
//       .uuid()
//       .optional(),

//     teacherId: z
//       .string()
//       .uuid()
//       .optional(),

//     isActive: z
//       .enum(["true", "false"])
//       .transform(
//         (value) => value === "true",
//       )
//       .optional(),

//     isCompulsory: z
//       .enum(["true", "false"])
//       .transform(
//         (value) => value === "true",
//       )
//       .optional(),

//     search: z
//       .string()
//       .trim()
//       .max(100)
//       .optional(),

//     page: z.coerce
//       .number()
//       .int()
//       .min(1)
//       .default(1),

//     limit: z.coerce
//       .number()
//       .int()
//       .min(1)
//       .max(100)
//       .default(20),
//   });

// export type CreateClassSubjectInput =
//   z.infer<typeof createClassSubjectSchema>;

// export type UpdateClassSubjectInput =
//   z.infer<typeof updateClassSubjectSchema>;

// export type ClassSubjectListQuery =
//   z.infer<typeof classSubjectListQuerySchema>;


import { z } from "zod";

/** Route parameter validation. */
export const classSubjectIdParamSchema = z.object({
  id: z.string().uuid(),
});

/**
 * Creates a subject offering for a class.
 *
 * programId = null/omitted: the subject applies to every department in the class.
 * programId = UUID: the subject applies to that mapped department only.
 *
 * A subject may be allocated to multiple specific departments, but a general
 * (all-departments) allocation cannot coexist with department-specific rows for
 * the same class and subject. This avoids duplicate student subject eligibility.
 */
export const createClassSubjectSchema = z.object({
  classId: z.string().uuid("Invalid class ID"),
  subjectId: z.string().uuid("Invalid subject ID"),
  programId: z.string().uuid("Invalid department/program ID").nullable().optional(),
  isCompulsory: z.boolean().optional(),
  isActive: z.boolean().optional().default(true),
});

/**
 * Class, subject and department identity are intentionally immutable.
 * Changing the academic group creates a different ClassSubject row because
 * assessments, exams, results and timetable entries reference this row.
 */
export const updateClassSubjectSchema = z
  .object({
    isCompulsory: z.boolean().optional(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export const classSubjectListQuerySchema = z
  .object({
    classId: z.string().uuid().optional(),
    subjectId: z.string().uuid().optional(),
    programId: z.string().uuid().optional(),
    /** ALL = programId is null; SPECIFIC = programId is not null. */
    departmentScope: z.enum(["ALL", "SPECIFIC"]).optional(),
    /** Legacy filter. Current teacher assignments live in StaffSubjectAssignment. */
    teacherId: z.string().uuid().optional(),
    isActive: z.enum(["true", "false"]).transform((value) => value === "true").optional(),
    isCompulsory: z.enum(["true", "false"]).transform((value) => value === "true").optional(),
    search: z.string().trim().max(100).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  })
  .refine((query) => !(query.programId && query.departmentScope), {
    message: "Use either programId or departmentScope, not both",
    path: ["departmentScope"],
  });

export type CreateClassSubjectInput = z.infer<typeof createClassSubjectSchema>;
export type UpdateClassSubjectInput = z.infer<typeof updateClassSubjectSchema>;
export type ClassSubjectListQuery = z.infer<typeof classSubjectListQuerySchema>;
