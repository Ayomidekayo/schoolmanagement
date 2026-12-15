import { z } from "zod";

export const invitationTypeSchema = z.enum([
  "TEACHER",
  "STUDENT",
  "PARENT",
  "STAFF",
]);

const notificationChannelSchema = z.enum([
  "EMAIL",
  "WHATSAPP",
]);

const invitationCommonFields = {
  type: invitationTypeSchema,

  notificationChannels: z
    .array(notificationChannelSchema)
    .min(1, "Select at least one notification channel")
    .default(["EMAIL"]),

  whatsappConsentConfirmed: z.boolean().default(false),

  roleId: z.string().uuid("Invalid role ID").optional(),
};

// ============================================================
// SHARED INVITATION VALIDATION
// ============================================================

function validateInvitationOptions(
  data: {
    type: z.infer<typeof invitationTypeSchema>;
    notificationChannels: z.infer<typeof notificationChannelSchema>[];
    whatsappConsentConfirmed: boolean;
    roleId?: string;
  },
  ctx: z.RefinementCtx,
) {
  if (
    data.notificationChannels.includes("WHATSAPP") &&
    !data.whatsappConsentConfirmed
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["whatsappConsentConfirmed"],
      message:
        "Confirm that the recipient has agreed to receive WhatsApp messages.",
    });
  }

  if (data.type === "STAFF" && !data.roleId) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["roleId"],
      message: "A role is required when inviting staff.",
    });
  }

  if (data.type !== "STAFF" && data.roleId) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["roleId"],
      message: "Role selection is only required for staff invitations.",
    });
  }
}

// ============================================================
// SINGLE INVITATION
// ============================================================

export const createInvitationSchema = z
  .object({
    ...invitationCommonFields,

    targetId: z.string().uuid("Invalid invitation target ID"),
  })
  .superRefine(validateInvitationOptions);

// ============================================================
// BULK INVITATION
// ============================================================

export const createBulkInvitationSchema = z
  .object({
    ...invitationCommonFields,

    targetIds: z
      .array(z.string().uuid("Invalid invitation target ID"))
      .min(1, "Select at least one recipient")
      .max(100, "You can invite a maximum of 100 recipients per request.")
      .refine(
        (ids) => new Set(ids).size === ids.length,
        "Duplicate recipients are not allowed.",
      ),
  })
  .superRefine(validateInvitationOptions);

// ============================================================
// TOKEN VERIFICATION
// ============================================================

export const invitationTokenSchema = z.object({
  token: z.string().trim().min(1, "Invitation token is required"),
});

export const verifyInvitationQuerySchema = z.object({
  token: z.string().trim().min(1, "Invitation token is required"),
});

// ============================================================
// ACCEPT INVITATION
// ============================================================

export const acceptInvitationSchema = z.object({
  token: z.string().trim().min(1, "Invitation token is required"),

  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must not exceed 128 characters"),
});

// ============================================================
// INVITATION PARAMETERS
// ============================================================

export const invitationIdParamSchema = z.object({
  id: z.string().uuid("Invalid invitation ID"),
});

// ============================================================
// ACTIVATION-CODE VERIFICATION
// ============================================================

export const verifyInvitationCodeSchema = z.object({
  email: z.string().trim().email().max(254),
  code: z
    .string()
    .trim()
    .toUpperCase()
    .transform((value) => value.replace(/[\s-]/g, ""))
    .pipe(
      z.string().regex(
        /^[A-HJ-NP-Z2-9]{16}$/,
        "Enter a valid 16-character activation code",
      ),
    ),
});

export const acceptInvitationByCodeSchema = verifyInvitationCodeSchema.extend({
  password: z.string().min(8).max(128),
});

// ============================================================
// REISSUE ACTIVATION CODES FOR PRINTING
// ============================================================

export const reissueInvitationCodesSchema = z.object({
  invitationIds: z
    .array(z.string().trim().min(1, "Invalid invitation ID").max(128))
    .min(1, "Select at least one invitation")
    .max(100, "You can prepare a maximum of 100 invitations per request")
    .refine((ids) => new Set(ids).size === ids.length, {
      message: "Invitation IDs must be unique",
    }),
});

// ============================================================
// INVITATION LIST FILTERS
// ============================================================

export const listInvitationsQuerySchema = z
  .object({
    type: invitationTypeSchema.optional(),
    classId: z.string().trim().min(1).max(128).optional(),
    sectionId: z.string().trim().min(1).max(128).optional(),
  })
  .superRefine((value, ctx) => {
    const hasClass = Boolean(value.classId);
    const hasSection = Boolean(value.sectionId);

    if (hasClass !== hasSection) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: hasClass ? ["sectionId"] : ["classId"],
        message: "classId and sectionId must be supplied together",
      });
    }

    if ((hasClass || hasSection) && value.type !== "STUDENT") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["type"],
        message: "Class and section filters are only available for student invitations",
      });
    }
  });

// ============================================================
// TYPES
// ============================================================

export type InvitationType = z.infer<typeof invitationTypeSchema>;

export type CreateInvitationInput = z.infer<
  typeof createInvitationSchema
>;

export type CreateBulkInvitationInput = z.infer<
  typeof createBulkInvitationSchema
>;

export type InvitationTokenInput = z.infer<
  typeof invitationTokenSchema
>;

export type AcceptInvitationInput = z.infer<
  typeof acceptInvitationSchema
>;

export type ReissueInvitationCodesInput = z.infer<
  typeof reissueInvitationCodesSchema
>;

export type ListInvitationsQuery = z.infer<
  typeof listInvitationsQuerySchema
>;
