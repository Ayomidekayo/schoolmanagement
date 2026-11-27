import type { Request, Response } from "express";

import {
  acceptSchoolInvitation,
  cancelSchoolInvitation,
  createSchoolInvitation,
  listInvitations,
  verifySchoolInvitation,
} from "./invitation.service.js";

import {
  acceptInvitationSchema,
  createInvitationSchema,
  invitationIdParamSchema,
  verifyInvitationQuerySchema,
} from "./invitation.schema.js";

export async function createInvitationController(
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

    const parsed = createInvitationSchema.safeParse(
      req.body,
    );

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
      message: "Invitation created and email sent",
      data: result,
    });
  } catch (error) {
    console.error(
      "[CREATE INVITATION]",
      error,
    );

    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to create invitation",
    });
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

    const invitations = await listInvitations(
      req.auth.schoolId,
    );

    return res.status(200).json({
      success: true,
      message: "Invitations retrieved successfully",
      data: invitations,
    });
  } catch (error) {
    console.error(
      "[LIST INVITATIONS]",
      error,
    );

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
    const parsed =
      verifyInvitationQuerySchema.safeParse(req.query);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid invitation token",
      });
    }

    const invitation =
      await verifySchoolInvitation(
        parsed.data.token,
      );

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
    const parsed = acceptInvitationSchema.safeParse(
      req.body,
    );

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid invitation acceptance data",
        errors: parsed.error.flatten(),
      });
    }

    const result =
      await acceptSchoolInvitation(
        parsed.data.token,
        parsed.data,
      );

    return res.status(200).json({
      success: true,
      message:
        "Invitation accepted successfully",
      data: result,
    });
  } catch (error) {
    console.error(
      "[ACCEPT INVITATION]",
      error,
    );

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

    const parsed =
      invitationIdParamSchema.safeParse(req.params);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid invitation ID",
      });
    }

    await cancelSchoolInvitation(
      req.auth.schoolId,
      parsed.data.id,
    );

    return res.status(200).json({
      success: true,
      message: "Invitation cancelled successfully",
    });
  } catch (error) {
    console.error(
      "[CANCEL INVITATION]",
      error,
    );

    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to cancel invitation",
    });
  }
}