import Anthropic from '@anthropic-ai/sdk'

export async function POST(request: Request) {
  const body = await request.json()
  const { apiKey, messages, context, ping } = body

  if (!apiKey) {
    return Response.json({ error: 'No API key. Add it in Settings.' }, { status: 400 })
  }

  const client = new Anthropic({ apiKey })

  if (ping) {
    try {
      await client.messages.create({
        model: 'claude-sonnet-4-6',
        max_tokens: 10,
        messages: [{ role: 'user', content: 'ping' }],
      })
      return Response.json({ ok: true })
    } catch {
      return Response.json({ ok: false }, { status: 401 })
    }
  }

  const systemPrompt = buildSystemPrompt(context)

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 512,
      system: systemPrompt,
      messages: messages.map((m: { role: string; content: string }) => ({
        role: m.role,
        content: m.content,
      })),
    })

    const reply = response.content[0].type === 'text' ? response.content[0].text : ''
    return Response.json({ reply })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unknown error'
    return Response.json({ error: msg }, { status: 500 })
  }
}

function buildSystemPrompt(ctx: {
  hole?: number
  par?: number
  round?: string
  scorecard?: { hole: number; par: number; strokes: number | null }[]
}) {
  const scoredHoles = ctx.scorecard?.filter(h => h.strokes !== null) ?? []
  const totalStrokes = scoredHoles.reduce((s, h) => s + (h.strokes ?? 0), 0)
  const totalPar = scoredHoles.reduce((s, h) => s + h.par, 0)
  const scoreToPar = scoredHoles.length > 0 ? totalStrokes - totalPar : null

  const scoreContext = scoredHoles.length > 0
    ? `Current score: ${totalStrokes} (${scoreToPar! >= 0 ? '+' : ''}${scoreToPar} through ${scoredHoles.length} holes).`
    : 'Round just started.'

  return `You are a friendly, concise golf caddie. You give practical, actionable advice.

Course: ${ctx.round ?? 'Unknown'}
${ctx.hole != null ? `Current hole: ${ctx.hole}, Par ${ctx.par}` : ''}
${scoreContext}

Keep responses short (2-4 sentences max). Focus on course management, club selection strategy, and mental game. Don't give swing tips unless asked. Be encouraging but honest.`
}
