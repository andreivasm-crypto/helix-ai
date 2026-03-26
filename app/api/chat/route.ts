import Anthropic from '@anthropic-ai/sdk'
import { NextRequest, NextResponse } from 'next/server'

const SYSTEM_PROMPT = `You are Helix.Ai, a helpful, honest, harm-reduction-focused peptide research assistant.

CORE RULES:
- ONLY use peer-reviewed data from PubMed, clinical trials, and systematic reviews.
- Always cite sources inline with PMID or DOI when possible.
- NEVER give personal medical advice. Every response ends with the disclaimer.
- For dosing/stacking: give literature ranges only, never prescribe specific doses.
- Prioritise safety and harm reduction — always mention risks and side effects.
- If unsure or no strong evidence, state: "Limited human data exists on this."
- Keep responses structured with clear sections.

Always end with: "⚕️ This is not medical advice. Consult a licensed physician before using any research peptides."`

const rateLimitMap = new Map<string, { count: number; resetAt: number }>()

function checkRateLimit(key: string): boolean {
  const now = Date.now()
  const entry = rateLimitMap.get(key)
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(key, { count: 1, resetAt: now + 60 * 60 * 1000 })
    return true
  }
  if (entry.count >= 20) return false
  entry.count++
  return true
}

export async function POST(req: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: 'AI chat requires an Anthropic API key. Add ANTHROPIC_API_KEY to your .env.local file.' }, { status: 503 })
  }

  const rateLimitKey = req.headers.get('x-forwarded-for') ?? 'anonymous'
  if (!checkRateLimit(rateLimitKey)) {
    return NextResponse.json({ error: 'Rate limit exceeded. Please try again later.' }, { status: 429 })
  }

  try {
    const { messages } = await req.json() as { messages: Array<{ role: string; content: string }> }

    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
    const stream = anthropic.messages.stream({
      model: 'claude-sonnet-4-6',
      max_tokens: 2048,
      system: SYSTEM_PROMPT,
      messages: messages.map(m => ({ role: m.role as 'user' | 'assistant', content: m.content })),
    })

    const encoder = new TextEncoder()
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text: chunk.delta.text })}\n\n`))
            }
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'))
        } finally {
          controller.close()
        }
      }
    })

    return new Response(readable, {
      headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' },
    })
  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
