
import { z } from "zod";

export const generateSubjectResultSchema = z.object({
  studentId: z.string().uuid(),
  classSubjectId: z.string().uuid(),
  academicSessionId: z.string().uuid(),
  termId: z.string().uuid(),
});

export const generateTermResultSchema = z.object({
  studentId: z.string().uuid(),
  academicSessionId: z.string().uuid(),
  termId: z.string().uuid(),
});

export const calculateTermPositionsSchema =
  z.object({
    academicSessionId: z.string().uuid(),
    termId: z.string().uuid(),
    classId: z.string().uuid(),
  });

export const publishTermResultSchema =
  z.object({
    studentId: z.string().uuid(),
    academicSessionId: z.string().uuid(),
    termId: z.string().uuid(),
  });

export const generateClassSubjectResultsSchema =
  z.object({
    academicSessionId: z.string().uuid(),

    termId: z.string().uuid(),

    classId: z.string().uuid(),

    classSubjectId: z.string().uuid(),
  });

export const generateClassTermResultsSchema =
  z.object({
    academicSessionId: z.string().uuid(),

    termId: z.string().uuid(),

    classId: z.string().uuid(),
  });