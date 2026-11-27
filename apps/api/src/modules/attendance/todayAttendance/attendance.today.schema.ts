import { z } from "zod";

export const attendanceTodaySectionParamsSchema = z.object({
  sectionId: z.string().uuid("Invalid section ID"),
});


export const attendanceTodayClassParamsSchema = z.object({
  classId: z.string().trim().min(1, "Class ID is required"),
});

export const attendanceTodayClassSectionParamsSchema = z.object({
  classId: z.string().trim().min(1, "Class ID is required"),
  sectionId: z.string().trim().min(1, "Section ID is required"),
});