interface SendWhatsAppInvitationInput {
  phone: string
  firstName: string
  schoolName: string
  roleName: string
  token: string
}

interface WhatsAppApiResponse {
  messages?: Array<{
    id: string
  }>
  error?: {
    message?: string
    code?: number
  }
}

/**
 * Convert a Nigerian phone number into the international
 * format expected by WhatsApp Cloud API.
 *
 * Examples:
 * 08012345678  -> 2348012345678
 * +2348012345678 -> 2348012345678
 *
 * International numbers should be stored with their country code.
 */
function normalizeWhatsAppPhone(phone: string): string {
  const trimmed = phone.trim()
  let digits = trimmed.replace(/\D/g, '')

  if (trimmed.startsWith('+')) {
    // Already supplied in international format.
  } else if (digits.startsWith('0')) {
    // SchoolOS Nigeria-first default.
    digits = `234${digits.slice(1)}`
  }

  if (!/^[1-9]\d{7,14}$/.test(digits)) {
    throw new Error('Invalid WhatsApp phone number')
  }

  return digits
}

export async function sendWhatsAppInvitation(
  input: SendWhatsAppInvitationInput,
) {
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID

  const apiVersion =
    process.env.WHATSAPP_GRAPH_API_VERSION ?? 'v27.0'

  const templateName =
    process.env.WHATSAPP_INVITATION_TEMPLATE_NAME

  const language =
    process.env.WHATSAPP_TEMPLATE_LANGUAGE ?? 'en_US'

  if (
    !accessToken ||
    !phoneNumberId ||
    !templateName
  ) {
    throw new Error(
      'WhatsApp Cloud API is not fully configured',
    )
  }

  if (!/^v\d+\.\d+$/.test(apiVersion)) {
    throw new Error('Invalid WhatsApp Graph API version')
  }

  const recipient = normalizeWhatsAppPhone(input.phone)

  const endpoint =
    `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`

  const response = await fetch(endpoint, {
    method: 'POST',

    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },

    body: JSON.stringify({
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: recipient,
      type: 'template',

      template: {
        name: templateName,

        language: {
          code: language,
        },

        components: [
          {
            type: 'body',

            parameters: [
              {
                type: 'text',
                text: input.firstName || 'there',
              },
              {
                type: 'text',
                text: input.schoolName,
              },
              {
                type: 'text',
                text: input.roleName,
              },
              {
                type: 'text',
                text: '7 days',
              },
            ],
          },

          // Dynamic URL button.
          {
            type: 'button',
            sub_type: 'url',
            index: '0',

            parameters: [
              {
                type: 'text',
                text: input.token,
              },
            ],
          },
        ],
      },
    }),

    signal: AbortSignal.timeout(15000),
  })

  const result =
    (await response.json().catch(() => null)) as
      | WhatsAppApiResponse
      | null

  if (!response.ok) {
    throw new Error(
      result?.error?.message ??
        `WhatsApp request failed with status ${response.status}`,
    )
  }

  const messageId = result?.messages?.[0]?.id

  if (!messageId) {
    throw new Error(
      'WhatsApp accepted no message identifier',
    )
  }

  return {
    provider: 'META_WHATSAPP',
    messageId,
    status: 'SENT' as const,
  }
}