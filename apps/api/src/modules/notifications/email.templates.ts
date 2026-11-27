function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function verificationEmailTemplate(input: {
  verificationUrl: string;
  firstName?: string;
  expiresInMinutes?: number;
}) {
  const name = escapeHtml(
    input.firstName?.trim() || "there",
  );

  const url = escapeHtml(input.verificationUrl);
  const expiresInMinutes = input.expiresInMinutes ?? 30;

  return {
    subject: "Verify your SchoolOS email address",

    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6;">
        <h2>Verify your SchoolOS email address</h2>

        <p>Hello ${name},</p>

        <p>
          Please verify your email address to continue setting up
          your SchoolOS account.
        </p>

        <p>
          <a href="${url}"
             style="
               display:inline-block;
               padding:12px 20px;
               background:#2563eb;
               color:#ffffff;
               text-decoration:none;
               border-radius:6px;
             ">
            Verify Email
          </a>
        </p>

        <p>This link will expire after ${expiresInMinutes} minutes.</p>

        <p>
          If you did not request this, you can safely ignore this email.
        </p>
      </div>
    `,

    text: `
Hello ${input.firstName?.trim() || "there"},

Please verify your SchoolOS email address:

${input.verificationUrl}

This link will expire after ${expiresInMinutes} minutes.
    `.trim(),
  };
}

export function invitationEmailTemplate(input: {
  invitationUrl: string;
  schoolName: string;
  roleName: string;
  firstName?: string;
}) {
  const name = escapeHtml(
    input.firstName?.trim() || "there",
  );

  const schoolName = escapeHtml(input.schoolName);
  const roleName = escapeHtml(input.roleName);
  const url = escapeHtml(input.invitationUrl);

  return {
    subject: `You've been invited to join ${input.schoolName} on SchoolOS`,

    html: `
      <div style="
        font-family: Arial, sans-serif;
        line-height: 1.6;
        max-width: 600px;
        margin: 0 auto;
      ">
        <h2>You've been invited to SchoolOS</h2>

        <p>Hello ${name},</p>

        <p>
          <strong>${schoolName}</strong> has invited you
          to join its school management platform.
        </p>

        <p>
          Your SchoolOS role:
          <strong>${roleName}</strong>
        </p>

        <p>
          Click the button below to accept the invitation
          and create your account.
        </p>

        <p>
          <a href="${url}"
             style="
               display:inline-block;
               padding:12px 20px;
               background:#2563eb;
               color:#ffffff;
               text-decoration:none;
               border-radius:6px;
             ">
            Accept Invitation
          </a>
        </p>

        <p>
          This invitation will expire in 7 days.
        </p>

        <p>
          If you were not expecting this invitation,
          you can safely ignore this email.
        </p>
      </div>
    `,

    text: `
Hello ${input.firstName?.trim() || "there"},

${input.schoolName} has invited you to join SchoolOS.

Your role: ${input.roleName}

Accept your invitation here:

${input.invitationUrl}

This invitation will expire in 7 days.

If you were not expecting this invitation, you can safely ignore this email.
    `.trim(),
  };
}