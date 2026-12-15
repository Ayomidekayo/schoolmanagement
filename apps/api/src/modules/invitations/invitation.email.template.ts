type InvitationActivationEmailInput = {
  invitationUrl: string
  activationPageUrl: string
  activationCode: string
  schoolName: string
  roleName: string
  firstName?: string | null
  expiresIn: string
  primaryColor?: string | null
  secondaryColor?: string | null
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function validColor(value: string | null | undefined, fallback: string): string {
  return value && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)
    ? value
    : fallback
}

export function invitationActivationEmailTemplate(input: InvitationActivationEmailInput) {
  const schoolName = escapeHtml(input.schoolName)
  const roleName = escapeHtml(input.roleName)
  const firstName = escapeHtml(input.firstName?.trim() || 'there')
  const activationCode = escapeHtml(input.activationCode)
  const invitationUrl = escapeHtml(input.invitationUrl)
  const activationPageUrl = escapeHtml(input.activationPageUrl)
  const expiresIn = escapeHtml(input.expiresIn)
  const primary = validColor(input.primaryColor, '#172554')
  const secondary = validColor(input.secondaryColor, '#d4a72c')

  const subject = `Your ${input.schoolName} account invitation`
  const text = [
    `Hello ${input.firstName?.trim() || 'there'},`,
    `You have been invited to join ${input.schoolName} on SchoolOS as ${input.roleName}.`,
    `Set your password using this secure link: ${input.invitationUrl}`,
    `Or open ${input.activationPageUrl}, enter your invited email address and use this activation code: ${input.activationCode}.`,
    `This invitation expires in ${input.expiresIn}. The activation code can only be used once.`,
    'If you were not expecting this invitation, you can ignore this message.',
  ].join('\n\n')

  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;background:#f4f6fa;font-family:Arial,Helvetica,sans-serif;color:#182230;">
  <div style="max-width:600px;margin:32px auto;padding:0 16px;">
    <div style="overflow:hidden;border:1px solid #e5eaf1;border-radius:18px;background:#ffffff;">
      <div style="padding:30px 32px;background:${primary};color:#ffffff;">
        <p style="margin:0 0 10px;font-size:12px;letter-spacing:1.6px;text-transform:uppercase;color:#ffffffb8;">SchoolOS invitation</p>
        <h1 style="margin:0;font-size:26px;line-height:1.25;">Join ${schoolName}</h1>
      </div>
      <div style="padding:30px 32px;">
        <p style="margin:0 0 14px;font-size:15px;line-height:1.7;">Hello ${firstName},</p>
        <p style="margin:0 0 22px;font-size:15px;line-height:1.7;">You have been invited to access <strong>${schoolName}</strong> on SchoolOS as <strong>${roleName}</strong>. Create your password to activate your account.</p>
        <div style="margin:0 0 24px;text-align:center;">
          <a href="${invitationUrl}" style="display:inline-block;padding:14px 24px;border-radius:10px;background:${primary};color:#ffffff;text-decoration:none;font-size:14px;font-weight:bold;">Set up my password</a>
        </div>
        <div style="margin:0 0 22px;padding:20px;border:1px solid #e5eaf1;border-radius:12px;background:#f8fafc;">
          <p style="margin:0 0 8px;font-size:11px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;color:#667085;">Your one-time activation code</p>
          <p style="margin:0;color:${primary};font-size:26px;font-weight:bold;letter-spacing:3px;word-break:break-word;">${activationCode}</p>
          <p style="margin:10px 0 0;font-size:12px;line-height:1.6;color:#667085;">Or open <a href="${activationPageUrl}" style="color:${primary};font-weight:bold;">the SchoolOS activation page</a>, enter your invited email address and this code.</p>
        </div>
        <p style="margin:0 0 8px;font-size:12px;line-height:1.6;color:#667085;">This invitation expires in <strong>${expiresIn}</strong>. The activation code is single-use.</p>
        <p style="margin:18px 0 0;font-size:12px;line-height:1.6;color:#98a2b3;">If you were not expecting this invitation, you can ignore this email.</p>
      </div>
      <div style="padding:18px 32px;border-top:1px solid #edf0f4;text-align:center;">
        <span style="font-size:12px;color:#98a2b3;">Powered by <strong style="color:${secondary};">SchoolOS</strong></span>
      </div>
    </div>
  </div>
</body>
</html>`

  return { subject, html, text }
}
