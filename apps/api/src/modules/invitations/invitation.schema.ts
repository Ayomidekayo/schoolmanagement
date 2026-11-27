import { z } from "zod";

export const invitationTypeSchema = z.enum([
  "TEACHER",
  "STUDENT",
  "PARENT",
  "STAFF",
]);

const notificationChannelSchema = z.enum([
  'EMAIL',
  'WHATSAPP',
])

export const createInvitationSchema = z
  .object({
    
    type: invitationTypeSchema,
notificationChannels: z
  .array(notificationChannelSchema)
  .min(1, 'Select at least one notification channel')
  .default(['EMAIL']),

whatsappConsentConfirmed: z.boolean().default(false),

    targetId: z
      .string()
      .uuid("Invalid invitation target ID"),

    roleId: z
      .string()
      .uuid("Invalid role ID")
      .optional(),
  })
  .superRefine((data, ctx) => {
  if (
    data.notificationChannels.includes('WHATSAPP') &&
    !data.whatsappConsentConfirmed
  ) {
    ctx.addIssue({
      code: 'custom',
      path: ['whatsappConsentConfirmed'],
      message:
        'Confirm that the recipient has already agreed to receive WhatsApp messages.',
    })
  }
})
  .superRefine((data, ctx) => {
    if (data.type === "STAFF" && !data.roleId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["roleId"],
        message: "A role is required when inviting staff",
      });
    }

    if (data.type !== "STAFF" && data.roleId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["roleId"],
        message: "Role selection is only required for staff invitations",
      });
    }
  });

export const invitationTokenSchema = z.object({
  token: z
    .string()
    .trim()
    .min(1, "Invitation token is required"),
});

export const acceptInvitationSchema = z.object({
  token: z
    .string()
    .trim()
    .min(1, "Invitation token is required"),

  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must not exceed 128 characters"),
});

export const invitationIdParamSchema = z.object({
  id: z.string().uuid("Invalid invitation ID"),
});
export const verifyInvitationQuerySchema = z.object({
  token: z
    .string()
    .trim()
    .min(1, "Invitation token is required"),
});


export type InvitationType = z.infer<typeof invitationTypeSchema>;
export type CreateInvitationInput = z.infer<typeof createInvitationSchema>;
export type InvitationTokenInput = z.infer<typeof invitationTokenSchema>;
export type AcceptInvitationInput = z.infer<typeof acceptInvitationSchema>;