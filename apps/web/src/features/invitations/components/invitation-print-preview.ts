// export interface InvitationPrintRecord {
//   recipientName: string
//   email: string
//   type: string
//   roleName: string
//   activationCode: string
//   expiresAt: string
//   schoolName: string
//   logoUrl?: string | null
//   primaryColor?: string | null
//   secondaryColor?: string | null
//   identifierLabel?: string
//   identifierValue?: string | null
// }

// function escapeHtml(value: string): string {
//   return value
//     .replace(/&/g, '&amp;')
//     .replace(/</g, '&lt;')
//     .replace(/>/g, '&gt;')
//     .replace(/"/g, '&quot;')
//     .replace(/'/g, '&#39;')
// }

// function safeColor(value: string | null | undefined, fallback: string): string {
//   return value && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)
//     ? value
//     : fallback
// }

// function formatDate(value: string): string {
//   const date = new Date(value)
//   if (Number.isNaN(date.getTime())) return value
//   return new Intl.DateTimeFormat('en-NG', {
//     day: 'numeric', month: 'long', year: 'numeric',
//   }).format(date)
// }

// export function openInvitationPrintPreview(records: InvitationPrintRecord[]): void {
//   if (records.length === 0) return

//   const pages = records.map((record, index) => {
//     const primary = safeColor(record.primaryColor, '#172554')
//     const secondary = safeColor(record.secondaryColor, '#c69a2b')
//     const logo = record.logoUrl
//       ? `<img class="school-logo" src="${escapeHtml(record.logoUrl)}" alt="School logo" />`
//       : `<div class="school-mark">${escapeHtml(record.schoolName.slice(0, 2).toUpperCase())}</div>`

//     return `
//       <section class="invitation-page" style="--primary:${primary};--secondary:${secondary};">
//         <div class="accent-line"></div>
//         <header class="school-header">
//           ${logo}
//           <div><p class="eyebrow">ACCOUNT INVITATION</p><h1>${escapeHtml(record.schoolName)}</h1></div>
//         </header>
//         <div class="rule"></div>
//         <p class="intro">Hello <strong>${escapeHtml(record.recipientName)}</strong>,</p>
//         <h2>You are invited to join ${escapeHtml(record.schoolName)}</h2>
//         <p class="description">An account has been prepared for you on SchoolOS. Use the details below to activate your account and create your password.</p>
//         <div class="details">
//           <div><span>Recipient</span><strong>${escapeHtml(record.recipientName)}</strong></div>
//           <div><span>Registered email</span><strong>${escapeHtml(record.email)}</strong></div>
//           <div><span>Account category</span><strong>${escapeHtml(record.type)}</strong></div>
//           <div><span>School role</span><strong>${escapeHtml(record.roleName)}</strong></div>
//           ${record.identifierValue ? `<div><span>${escapeHtml(record.identifierLabel || 'Reference')}</span><strong>${escapeHtml(record.identifierValue)}</strong></div>` : ''}
//         </div>
//         <div class="code-panel">
//           <p class="eyebrow">YOUR ONE-TIME ACTIVATION CODE</p>
//           <div class="code">${escapeHtml(record.activationCode)}</div>
//           <p>Keep this code private. It can only be used once and expires on <strong>${escapeHtml(formatDate(record.expiresAt))}</strong>.</p>
//         </div>
//         <div class="steps">
//           <h3>How to activate your account</h3>
//           <ol>
//             <li>Open the SchoolOS sign-in page.</li>
//             <li>Select <strong>Activate account / I have an invitation code</strong>.</li>
//             <li>Enter your registered email address and the activation code above.</li>
//             <li>Follow the instructions to create and confirm your password.</li>
//           </ol>
//           <p>Or visit <strong>${escapeHtml(window.location.origin + '/accept-invitation')}</strong> and enter your registered email address with this code. You may also use the secure activation link sent to your email.</p>
//         </div>
//         <footer><span>SchoolOS · ${escapeHtml(record.schoolName)}</span><span>${index + 1} / ${records.length}</span></footer>
//       </section>`
//   }).join('')

//   const html = `<!doctype html>
// <html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
// <title>SchoolOS invitation preview</title>
// <style>
//   *{box-sizing:border-box}body{margin:0;background:#eef2f7;color:#172033;font-family:Arial,Helvetica,sans-serif}
//   .toolbar{position:sticky;top:0;z-index:5;display:flex;justify-content:center;gap:12px;padding:14px;background:#172554;color:#fff}
//   .toolbar button{border:0;border-radius:9px;padding:11px 18px;background:#fff;color:#172554;font-weight:700;cursor:pointer}
//   .invitation-page{position:relative;max-width:820px;min-height:1060px;margin:28px auto;padding:58px 64px;background:#fff;box-shadow:0 16px 50px #17255416;overflow:hidden;display:flex;flex-direction:column}
//   .accent-line{position:absolute;top:0;left:0;right:0;height:12px;background:var(--secondary)}
//   .school-header{display:flex;align-items:center;gap:18px}.school-logo,.school-mark{width:74px;height:74px;object-fit:contain;border-radius:14px}.school-mark{display:grid;place-items:center;background:var(--primary);color:white;font-weight:800;font-size:24px}
//   .eyebrow{margin:0 0 8px;font-size:11px;font-weight:800;letter-spacing:1.8px;color:#7b8494}.school-header h1{margin:0;color:var(--primary);font-size:26px}
//   .rule{height:1px;background:#e6eaf0;margin:28px 0}.intro{font-size:15px;margin:4px 0 18px}.invitation-page h2{font-size:29px;line-height:1.25;color:#16213a;margin:0 0 14px}.description{font-size:15px;line-height:1.75;color:#596579;margin:0 0 26px}
//   .details{display:grid;grid-template-columns:1fr 1fr;border:1px solid #e6eaf0;border-radius:13px;overflow:hidden}.details>div{padding:16px 18px;border-bottom:1px solid #e6eaf0}.details>div:nth-child(odd){border-right:1px solid #e6eaf0}.details>div:nth-last-child(-n+2){border-bottom:0}.details span{display:block;margin-bottom:6px;font-size:10px;letter-spacing:1px;text-transform:uppercase;color:#818b9a}.details strong{font-size:14px;word-break:break-word}
//   .code-panel{margin-top:24px;padding:23px;border:1px solid #e8eaf0;border-radius:14px;background:#f8fafc}.code-panel .eyebrow{color:var(--primary)}.code{font-size:30px;letter-spacing:5px;font-weight:800;color:var(--primary);margin:12px 0;word-break:break-word}.code-panel p:last-child{font-size:12px;line-height:1.6;color:#647084;margin:0}
//   .steps{margin-top:26px}.steps h3{margin:0 0 10px;color:var(--primary);font-size:16px}.steps ol{padding-left:21px;margin:0;color:#465266;font-size:13px;line-height:1.9}.steps p{font-size:12px;color:#667085;line-height:1.6;margin-top:12px}
//   footer{display:flex;justify-content:space-between;margin-top:auto;padding-top:30px;color:#98a2b3;font-size:10px}
//   @media print{@page{size:A4;margin:0}body{background:#fff}.toolbar{display:none}.invitation-page{width:210mm;min-height:297mm;max-width:none;margin:0;padding:17mm 17mm 14mm;box-shadow:none;break-after:page;page-break-after:always}.invitation-page:last-child{break-after:auto;page-break-after:auto}}
//   @media screen and (max-width:700px){.invitation-page{min-height:0;margin:12px;padding:28px 22px}.school-header h1{font-size:21px}.details{grid-template-columns:1fr}.details>div,.details>div:nth-child(odd){border-right:0}.details>div:nth-last-child(2){border-bottom:1px solid #e6eaf0}.code{font-size:24px}}
// </style></head><body>
// <div class="toolbar"><button onclick="window.print()">Print / Save as PDF</button><button onclick="window.close()">Close preview</button></div>
// ${pages}
// </body></html>`

//   const previewWindow = window.open('', '_blank')
//   if (!previewWindow) {
//     throw new Error('Allow pop-ups for this site to open the invitation preview.')
//   }
//   previewWindow.document.open()
//   previewWindow.document.write(html)
//   previewWindow.document.close()
// }
export interface InvitationPrintRecord {
  recipientName: string
  email: string
  type: string
  roleName: string
  activationCode: string
  expiresAt: string
  schoolName: string
  logoUrl?: string | null
  primaryColor?: string | null
  secondaryColor?: string | null
  identifierLabel?: string
  identifierValue?: string | null
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function safeColor(value: string | null | undefined, fallback: string): string {
  return value && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)
    ? value
    : fallback
}

function formatDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('en-NG', {
    day: 'numeric', month: 'long', year: 'numeric',
  }).format(date)
}

export function openInvitationPrintPreview(
  records: InvitationPrintRecord[],
  existingWindow?: Window | null,
): void {
  if (records.length === 0) return

  const pages = records.map((record, index) => {
    const primary = safeColor(record.primaryColor, '#172554')
    const secondary = safeColor(record.secondaryColor, '#c69a2b')
    const logo = record.logoUrl
      ? `<img class="school-logo" src="${escapeHtml(record.logoUrl)}" alt="School logo" />`
      : `<div class="school-mark">${escapeHtml(record.schoolName.slice(0, 2).toUpperCase())}</div>`

    return `
      <section class="invitation-page" style="--primary:${primary};--secondary:${secondary};">
        <div class="accent-line"></div>
        <header class="school-header">
          ${logo}
          <div><p class="eyebrow">ACCOUNT INVITATION</p><h1>${escapeHtml(record.schoolName)}</h1></div>
        </header>
        <div class="rule"></div>
        <p class="intro">Hello <strong>${escapeHtml(record.recipientName)}</strong>,</p>
        <h2>You are invited to join ${escapeHtml(record.schoolName)}</h2>
        <p class="description">An account has been prepared for you on SchoolOS. Use the details below to activate your account and create your password.</p>
        <div class="details">
          <div><span>Recipient</span><strong>${escapeHtml(record.recipientName)}</strong></div>
          <div><span>Registered email</span><strong>${escapeHtml(record.email)}</strong></div>
          <div><span>Account category</span><strong>${escapeHtml(record.type)}</strong></div>
          <div><span>School role</span><strong>${escapeHtml(record.roleName)}</strong></div>
          ${record.identifierValue ? `<div><span>${escapeHtml(record.identifierLabel || 'Reference')}</span><strong>${escapeHtml(record.identifierValue)}</strong></div>` : ''}
        </div>
        <div class="code-panel">
          <p class="eyebrow">YOUR ONE-TIME ACTIVATION CODE</p>
          <div class="code">${escapeHtml(record.activationCode)}</div>
          <p>Keep this code private. It can only be used once and expires on <strong>${escapeHtml(formatDate(record.expiresAt))}</strong>.</p>
        </div>
        <div class="steps">
          <h3>How to activate your account</h3>
          <ol>
            <li>Open the SchoolOS sign-in page.</li>
            <li>Select <strong>Activate account / I have an invitation code</strong>.</li>
            <li>Enter your registered email address and the activation code above.</li>
            <li>Follow the instructions to create and confirm your password.</li>
          </ol>
          <p>Or visit <strong>${escapeHtml(window.location.origin + '/accept-invitation')}</strong> and enter your registered email address with this code. You may also use the secure activation link sent to your email.</p>
        </div>
        <footer><span>SchoolOS · ${escapeHtml(record.schoolName)}</span><span>${index + 1} / ${records.length}</span></footer>
      </section>`
  }).join('')

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>SchoolOS invitation preview</title>
<style>
  *{box-sizing:border-box}body{margin:0;background:#eef2f7;color:#172033;font-family:Arial,Helvetica,sans-serif}
  .toolbar{position:sticky;top:0;z-index:5;display:flex;justify-content:center;gap:12px;padding:14px;background:#172554;color:#fff}
  .toolbar button{border:0;border-radius:9px;padding:11px 18px;background:#fff;color:#172554;font-weight:700;cursor:pointer}
  .invitation-page{position:relative;max-width:820px;min-height:1060px;margin:28px auto;padding:58px 64px;background:#fff;box-shadow:0 16px 50px #17255416;overflow:hidden;display:flex;flex-direction:column}
  .accent-line{position:absolute;top:0;left:0;right:0;height:12px;background:var(--secondary)}
  .school-header{display:flex;align-items:center;gap:18px}.school-logo,.school-mark{width:74px;height:74px;object-fit:contain;border-radius:14px}.school-mark{display:grid;place-items:center;background:var(--primary);color:white;font-weight:800;font-size:24px}
  .eyebrow{margin:0 0 8px;font-size:11px;font-weight:800;letter-spacing:1.8px;color:#7b8494}.school-header h1{margin:0;color:var(--primary);font-size:26px}
  .rule{height:1px;background:#e6eaf0;margin:28px 0}.intro{font-size:15px;margin:4px 0 18px}.invitation-page h2{font-size:29px;line-height:1.25;color:#16213a;margin:0 0 14px}.description{font-size:15px;line-height:1.75;color:#596579;margin:0 0 26px}
  .details{display:grid;grid-template-columns:1fr 1fr;border:1px solid #e6eaf0;border-radius:13px;overflow:hidden}.details>div{padding:16px 18px;border-bottom:1px solid #e6eaf0}.details>div:nth-child(odd){border-right:1px solid #e6eaf0}.details>div:nth-last-child(-n+2){border-bottom:0}.details span{display:block;margin-bottom:6px;font-size:10px;letter-spacing:1px;text-transform:uppercase;color:#818b9a}.details strong{font-size:14px;word-break:break-word}
  .code-panel{margin-top:24px;padding:23px;border:1px solid #e8eaf0;border-radius:14px;background:#f8fafc}.code-panel .eyebrow{color:var(--primary)}.code{font-size:30px;letter-spacing:5px;font-weight:800;color:var(--primary);margin:12px 0;word-break:break-word}.code-panel p:last-child{font-size:12px;line-height:1.6;color:#647084;margin:0}
  .steps{margin-top:26px}.steps h3{margin:0 0 10px;color:var(--primary);font-size:16px}.steps ol{padding-left:21px;margin:0;color:#465266;font-size:13px;line-height:1.9}.steps p{font-size:12px;color:#667085;line-height:1.6;margin-top:12px}
  footer{display:flex;justify-content:space-between;margin-top:auto;padding-top:30px;color:#98a2b3;font-size:10px}
  @media print{@page{size:A4;margin:0}body{background:#fff}.toolbar{display:none}.invitation-page{width:210mm;min-height:297mm;max-width:none;margin:0;padding:17mm 17mm 14mm;box-shadow:none;break-after:page;page-break-after:always}.invitation-page:last-child{break-after:auto;page-break-after:auto}}
  @media screen and (max-width:700px){.invitation-page{min-height:0;margin:12px;padding:28px 22px}.school-header h1{font-size:21px}.details{grid-template-columns:1fr}.details>div,.details>div:nth-child(odd){border-right:0}.details>div:nth-last-child(2){border-bottom:1px solid #e6eaf0}.code{font-size:24px}}
</style></head><body>
<div class="toolbar"><button onclick="window.print()">Print / Save as PDF</button><button onclick="window.close()">Close preview</button></div>
${pages}
</body></html>`

  const previewWindow = existingWindow ?? window.open('', '_blank')
  if (!previewWindow || previewWindow.closed) {
    throw new Error('Allow pop-ups for this site to open the invitation preview.')
  }
  previewWindow.document.open()
  previewWindow.document.write(html)
  previewWindow.document.close()
}
