function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

export function buildContactEmailHtml(input: {
  name: string
  email: string
  message: string
  receivedAt?: Date
}): string {
  const safeName = escapeHtml(input.name)
  const safeEmail = escapeHtml(input.email)
  const safeMessage = escapeHtml(input.message).replaceAll('\n', '<br />')
  const mailtoSubject = encodeURIComponent(`Re: Portfolio inquiry from ${input.name}`)
  const timestamp = (input.receivedAt ?? new Date()).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  })

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Portfolio Inquiry from ${safeName}</title>
</head>
<body style="margin:0;padding:0;background-color:#09090b;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#e4e4e7;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#09090b;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#111115;border:1px solid #27272a;border-radius:16px;overflow:hidden;">
          <!-- Top Gradient Accent -->
          <tr>
            <td style="height:4px;background:linear-gradient(90deg,#4f46e5,#22d3ee);font-size:0;line-height:0;">&nbsp;</td>
          </tr>

          <!-- Header with VD Logo -->
          <tr>
            <td style="padding:28px 32px 20px 32px;border-bottom:1px solid #27272a;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td valign="middle">
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td align="center" valign="middle" width="42" height="42" style="width:42px;height:42px;border-radius:10px;background:linear-gradient(135deg,#4f46e5,#0284c7);color:#ffffff;font-weight:700;font-size:16px;letter-spacing:-0.5px;">
                          VD
                        </td>
                        <td style="padding-left:14px;">
                          <div style="font-size:16px;font-weight:700;color:#fafafa;line-height:1.2;">Vijayakumar D</div>
                          <div style="font-size:11px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:1.2px;text-transform:uppercase;color:#22d3ee;margin-top:3px;">New Portfolio Inquiry</div>
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td align="right" valign="middle" style="font-size:12px;color:#a1a1aa;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">
                    ${escapeHtml(timestamp)}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Sender Metadata -->
          <tr>
            <td style="padding:24px 32px 8px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#18181d;border:1px solid #27272a;border-radius:12px;">
                <tr>
                  <td style="padding:16px 20px;border-bottom:1px solid #27272a;">
                    <div style="font-size:11px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;text-transform:uppercase;letter-spacing:0.8px;color:#a1a1aa;">From</div>
                    <div style="font-size:15px;font-weight:600;color:#fafafa;margin-top:4px;">${safeName}</div>
                  </td>
                </tr>
                <tr>
                  <td style="padding:16px 20px;">
                    <div style="font-size:11px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;text-transform:uppercase;letter-spacing:0.8px;color:#a1a1aa;">Email Address</div>
                    <div style="font-size:14px;margin-top:4px;">
                      <a href="mailto:${safeEmail}" style="color:#38bdf8;text-decoration:none;font-weight:500;">${safeEmail}</a>
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Message Body -->
          <tr>
            <td style="padding:16px 32px 24px 32px;">
              <div style="font-size:11px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;text-transform:uppercase;letter-spacing:0.8px;color:#a1a1aa;margin-bottom:10px;">Message</div>
              <div style="background-color:#18181d;border:1px solid #27272a;border-left:3px solid #6366f1;border-radius:10px;padding:18px 20px;font-size:15px;line-height:1.65;color:#e4e4e7;">
                ${safeMessage}
              </div>
            </td>
          </tr>

          <!-- Reply CTA -->
          <tr>
            <td style="padding:0 32px 32px 32px;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="center" style="border-radius:999px;background:linear-gradient(135deg,#6366f1,#4f46e5);">
                    <a href="mailto:${safeEmail}?subject=${mailtoSubject}" style="display:inline-block;padding:12px 24px;font-size:14px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:999px;">
                      Reply to ${safeName} &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:18px 32px;background-color:#0d0d11;border-top:1px solid #27272a;font-size:12px;color:#71717a;text-align:center;">
              Sent from <strong style="color:#a1a1aa;">Vijayakumar D</strong> Portfolio Contact Form
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}
