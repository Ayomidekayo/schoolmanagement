import type { NextFunction, Request, Response } from "express";

import {
  acceptSchoolInvitation,
  cancelSchoolInvitation,
  createSchoolInvitation,
  createSchoolInvitations,
  listInvitations,
  verifySchoolInvitation,
  verifySchoolInvitationByCode,
  acceptSchoolInvitationByCode,
  lookupActiveStaffInvitationRoles,
  reissueSchoolInvitationCodes,
} from "./invitation.service.js";


import {
  acceptInvitationSchema,
  createBulkInvitationSchema,
  createInvitationSchema,
  invitationIdParamSchema,
  verifyInvitationQuerySchema,
  verifyInvitationCodeSchema,
  acceptInvitationByCodeSchema,
  listInvitationsQuerySchema,
  reissueInvitationCodesSchema,
} from "./invitation.schema.js";


function maskEmailForLog(email: string): string {
  const [localPart, domain] = email.trim().toLowerCase().split('@')
  if (!localPart || !domain) return '[invalid-email]'
  const visible = localPart.slice(0, 1)
  return `${visible}${'*'.repeat(Math.max(3, localPart.length - 1))}@${domain}`
}

function getErrorLogDetails(error: unknown) {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
    }
  }

  return {
    name: 'UnknownError',
    message: String(error),
    stack: undefined,
  }
}

export async function createInvitationController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const body = req.body ?? {};

    // --------------------------------------------------------
    // BULK INVITATION
    // --------------------------------------------------------

    if (Array.isArray(body.targetIds)) {
      const parsed = createBulkInvitationSchema.safeParse(body);

      if (!parsed.success) {
        return res.status(400).json({
          success: false,
          message: "Invalid bulk invitation data",
          errors: parsed.error.flatten(),
        });
      }

      const result = await createSchoolInvitations(
        req.auth.schoolId,
        req.auth.userId,
        parsed.data,
      );

      // Return the per-recipient results even when every recipient fails.
      // The request itself was processed successfully; the result contains
      // the individual creation failures for the client to display.
      const statusCode = result.failed === 0 ? 201 : 200;

      return res.status(statusCode).json({
        success: true,
        message:
          result.failed === 0
            ? "All invitations were created successfully"
            : `${result.created} invitations created; ${result.failed} failed`,
        data: result,
      });
    }

    // --------------------------------------------------------
    // SINGLE INVITATION — BACKWARD COMPATIBILITY
    // --------------------------------------------------------

    const parsed = createInvitationSchema.safeParse(body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid invitation data",
        errors: parsed.error.flatten(),
      });
    }

    const result = await createSchoolInvitation(
      req.auth.schoolId,
      req.auth.userId,
      parsed.data,
    );

    return res.status(201).json({
      success: true,
      message: "Invitation processed successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function listInvitationsController(
  req: Request,
  res: Response,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const parsed = listInvitationsQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid invitation filters",
        errors: parsed.error.flatten(),
      });
    }

    const invitations = await listInvitations(
      req.auth.schoolId,
      parsed.data,
    );

    return res.status(200).json({
      success: true,
      message: "Invitations retrieved successfully",
      data: invitations,
    });
  } catch (error) {
    console.error("[LIST INVITATIONS]", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve invitations",
    });
  }
}

export async function verifyInvitationController(
  req: Request,
  res: Response,
) {
  try {
    const parsed = verifyInvitationQuerySchema.safeParse(req.query);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid invitation token",
      });
    }

    const invitation = await verifySchoolInvitation(parsed.data.token);

    return res.status(200).json({
      success: true,
      message: "Invitation is valid",
      data: invitation,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Invalid invitation",
    });
  }
}

export async function acceptInvitationController(
  req: Request,
  res: Response,
) {
  try {
    const parsed = acceptInvitationSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid invitation acceptance data",
        errors: parsed.error.flatten(),
      });
    }

    const result = await acceptSchoolInvitation(
      parsed.data.token,
      parsed.data,
    );

    return res.status(200).json({
      success: true,
      message: "Invitation accepted successfully",
      data: result,
    });
  } catch (error) {
    console.error("[ACCEPT INVITATION]", error);

    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to accept invitation",
    });
  }
}

export async function cancelInvitationController(
  req: Request,
  res: Response,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const parsed = invitationIdParamSchema.safeParse(req.params);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid invitation ID",
      });
    }

    await cancelSchoolInvitation(req.auth.schoolId, parsed.data.id);

    return res.status(200).json({
      success: true,
      message: "Invitation cancelled successfully",
    });
  } catch (error) {
    console.error("[CANCEL INVITATION]", error);

    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to cancel invitation",
    });
  }
}

// Public code verification. The invitation remains pending until password setup.
export async function verifyInvitationCodeController(
  req: Request,
  res: Response,
) {
  const parsed = verifyInvitationCodeSchema.safeParse(req.body)

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: 'Enter the email address and activation code from your invitation.',
      errors: parsed.error.flatten(),
    })
  }

  const logContext = {
    email: maskEmailForLog(parsed.data.email),
    codeLength: parsed.data.code.replace(/[\s-]/g, '').length,
    requestId: req.headers['x-request-id'],
  }

  console.info('[INVITATION_CODE_VERIFY] Request received', logContext)

  try {
    const invitation = await verifySchoolInvitationByCode(
      parsed.data.email,
      parsed.data.code,
    )

    console.info('[INVITATION_CODE_VERIFY] Verification succeeded', {
      ...logContext,
      invitationId: invitation.id,
      invitationType: invitation.type,
    })

    return res.status(200).json({
      success: true,
      message: 'Invitation verified. Create your password.',
      data: invitation,
    })
  } catch (error) {
    // Never log the activation code or secret. The service also logs which
    // internal verification stage failed.
    console.error('[INVITATION_CODE_VERIFY] Verification failed', {
      ...logContext,
      ...getErrorLogDetails(error),
    })

    return res.status(400).json({
      success: false,
      message: error instanceof Error
        ? error.message
        : 'Email or activation code is invalid or expired.',
    })
  }
}

// The code is checked again during acceptance; verification alone does not consume it.
export async function acceptInvitationByCodeController(
  req: Request,
  res: Response,
) {
  const parsed = acceptInvitationByCodeSchema.safeParse(req.body)

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: 'Invalid invitation activation data.',
      errors: parsed.error.flatten(),
    })
  }

  const logContext = {
    email: maskEmailForLog(parsed.data.email),
    codeLength: parsed.data.code.replace(/[\s-]/g, '').length,
    requestId: req.headers['x-request-id'],
  }

  try {
    const result = await acceptSchoolInvitationByCode(
      parsed.data.email,
      parsed.data.code,
      { password: parsed.data.password },
    )

    console.info('[INVITATION_CODE_ACCEPT] Acceptance succeeded', {
      ...logContext,
      userId: result.user.id,
      schoolId: result.school.id,
    })

    return res.status(200).json({
      success: true,
      message: 'Invitation accepted successfully.',
      data: result,
    })
  } catch (error) {
    // Do not log the submitted password or activation code.
    console.error('[INVITATION_CODE_ACCEPT] Acceptance failed', {
      ...logContext,
      ...getErrorLogDetails(error),
    })

    return res.status(400).json({
      success: false,
      message: error instanceof Error
        ? error.message
        : 'Unable to activate this invitation.',
    })
  }
}



/**
 * Authenticated role lookup for Other staff invitations.
 * Returns only active, non-deleted, non-protected SchoolRole rows for this school.
 */
export async function lookupActiveStaffInvitationRolesController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const search = typeof req.query.search === "string"
      ? req.query.search.trim().slice(0, 100)
      : "";

    const roles = await lookupActiveStaffInvitationRoles(
      req.auth.schoolId,
      search,
    );

    return res.status(200).json({
      success: true,
      message: "Active school roles retrieved successfully",
      data: roles,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Rotate activation codes for pending invitations and return the new codes
 * once so the administrator can prepare a replacement print copy.
 *
 * Plaintext activation codes are never written to the database.
 */
export async function reissueInvitationCodesController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const parsed = reissueInvitationCodesSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Select between 1 and 100 unique invitations",
        errors: parsed.error.flatten(),
      });
    }

    const result = await reissueSchoolInvitationCodes(
      req.auth.schoolId,
      parsed.data.invitationIds,
    );

    return res.status(200).json({
      success: true,
      message: "Replacement activation codes prepared successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}
