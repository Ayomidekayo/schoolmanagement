// apps/api/src/modules/ai/providers/openai.provider.ts

import OpenAI from 'openai'
import { z } from 'zod/v4'
import { zodTextFormat } from 'openai/helpers/zod'
import {
  AIProvider,
  AIProviderResult,
  AttendanceInsightInput,
} from '../ai.provider'

const attendanceInsightSchema = z.object({
  summary: z.string(),

  keyFindings: z.array(z.string()).max(5),

  recommendations: z.array(z.string()).max(5),

  urgency: z.enum(['LOW', 'MEDIUM', 'HIGH']),
})

export class OpenAIProvider implements AIProvider {
  private readonly client: OpenAI
  private readonly model: string

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY

    if (!apiKey) {
      throw new Error('OPENAI_API_KEY is not configured')
    }

    this.client = new OpenAI({
      apiKey,
    })

    this.model = process.env.OPENAI_MODEL ?? 'gpt-5.5'
  }

  async generateAttendanceInsight(
    input: AttendanceInsightInput,
  ): Promise<AIProviderResult> {
    const response = await this.client.responses.parse({
      model: this.model,

      instructions: `
You are an attendance intelligence assistant
for a school management platform.

Interpret only the verified attendance
statistics supplied to you.

Rules:
- Do not invent facts.
- Do not diagnose medical or psychological conditions.
- Do not make disciplinary, admission,
  promotion, or expulsion decisions.
- Do not recommend punishment.
- Recommendations must involve appropriate
  human review where necessary.
- Return only the requested structured output.
        `.trim(),

      input: JSON.stringify(input),

      text: {
        format: zodTextFormat(attendanceInsightSchema, 'attendance_insight'),
      },
    })

    if (response.status !== 'completed') {
      throw new Error(`OpenAI response ended with status ${response.status}`)
    }

    if (!response.output_parsed) {
      throw new Error('OpenAI returned no structured attendance insight')
    }

    return {
      result: response.output_parsed,

      metadata: {
        provider: 'openai',
        model: this.model,

        usage: response.usage
          ? {
              inputTokens: response.usage.input_tokens,

              outputTokens: response.usage.output_tokens,

              totalTokens: response.usage.total_tokens,
            }
          : undefined,
      },
    }
  }
}
