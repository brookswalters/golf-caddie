'use client'

import { useState, useEffect, useRef } from 'react'
import { getRounds, saveRound, type Round, type HoleScore } from '@/lib/storage'

export default function RoundTab() {
  const [round, setRound] = useState<Round | null>(null)
  const [holeIdx, setHoleIdx] = useState(0)
  const [aiMsg, setAiMsg] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [chatInput, setChatInput] = useState('')
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'assistant', content: string }[]>([])
  const chatEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const id = localStorage.getItem('caddie:activeRound')
    if (!id) return
    const rounds = getRounds()
    const r = rounds.find(r => r.id === id)
    if (r) {
      setRound(r)
      // Jump to first unscored hole
      const first = r.holes.findIndex(h => h.strokes === null)
      setHoleIdx(first >= 0 ? first : 0)
    }
  }, [])

  function updateHole(field: keyof HoleScore, value: number | boolean | null) {
    if (!round) return
    const holes = round.holes.map((h, i) =>
      i === holeIdx ? { ...h, [field]: value } : h
    )
    const updated = { ...round, holes }
    setRound(updated)
    saveRound(updated)
  }

  async function askCaddie(question?: string) {
    if (!round) return
    const hole = round.holes[holeIdx]
    const prompt = question ?? `I'm on hole ${hole.hole}, a par ${hole.par}. What should I think about for this hole?`

    setChatHistory(h => [...h, { role: 'user', content: prompt }])
    setAiLoading(true)
    setChatOpen(true)

    try {
      const res = await fetch('/api/caddie', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apiKey: localStorage.getItem('caddie:apiKey') ?? '',
          messages: [...chatHistory, { role: 'user', content: prompt }],
          context: {
            hole: hole.hole,
            par: hole.par,
            round: round.courseName,
            scorecard: round.holes.map(h => ({
              hole: h.hole, par: h.par, strokes: h.strokes
            })),
          },
        }),
      })
      const data = await res.json()
      const reply = data.reply ?? data.error ?? 'No response'
      setChatHistory(h => [...h, { role: 'assistant', content: reply }])
      setAiMsg(reply)
    } catch {
      setChatHistory(h => [...h, { role: 'assistant', content: 'Could not reach AI — check your API key in Settings.' }])
    } finally {
      setAiLoading(false)
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
    }
  }

  function sendChat() {
    if (!chatInput.trim()) return
    askCaddie(chatInput.trim())
    setChatInput('')
  }

  if (!round) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center">
        <p className="text-4xl mb-4">⛳</p>
        <p className="text-green-400 font-semibold text-lg">No active round</p>
        <p className="text-green-700 text-sm mt-2">Start a round from the Home tab</p>
      </div>
    )
  }

  const hole = round.holes[holeIdx]
  const totalStrokes = round.holes.reduce((s, h) => s + (h.strokes ?? 0), 0)
  const totalPar = round.holes.slice(0, holeIdx + 1).reduce((s, h) => s + h.par, 0)
  const scoredHoles = round.holes.filter(h => h.strokes !== null)
  const scoredPar = scoredHoles.reduce((s, h) => s + h.par, 0)
  const scoreToPar = totalStrokes - scoredPar

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-5 pt-10 pb-4">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-lg font-bold text-white">{round.courseName}</h1>
            <p className="text-green-600 text-sm">Hole {hole.hole} of {round.holes.length}</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-white">{totalStrokes || '—'}</p>
            {scoredHoles.length > 0 && (
              <p className={`text-sm font-medium ${scoreToPar > 0 ? 'text-red-400' : scoreToPar < 0 ? 'text-blue-400' : 'text-green-400'}`}>
                {scoreToPar > 0 ? '+' : ''}{scoreToPar}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Hole nav dots */}
      <div className="flex gap-1 px-5 pb-4 overflow-x-auto">
        {round.holes.map((h, i) => (
          <button
            key={i}
            onClick={() => setHoleIdx(i)}
            className={`w-7 h-7 rounded-full text-xs font-bold flex-shrink-0 transition-colors
              ${i === holeIdx ? 'bg-green-500 text-white' :
                h.strokes !== null ? scoreColor(h.strokes, h.par) + ' text-white' :
                'bg-green-900 text-green-600'}`}
          >
            {h.hole}
          </button>
        ))}
      </div>

      {/* Current hole card */}
      <div className="px-5 space-y-4 flex-1 overflow-y-auto pb-4">
        <div className="bg-green-900/40 rounded-2xl p-4">
          <div className="flex justify-between items-center mb-4">
            <div>
              <p className="text-4xl font-bold text-white">Hole {hole.hole}</p>
              <p className="text-green-500">Par {hole.par}</p>
            </div>
            {hole.strokes !== null && (
              <div className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl font-bold ${scoreColor(hole.strokes, hole.par)}`}>
                {hole.strokes}
              </div>
            )}
          </div>

          {/* Strokes picker */}
          <div className="mb-4">
            <p className="text-green-600 text-xs uppercase tracking-widest mb-2">Strokes</p>
            <div className="flex gap-2 flex-wrap">
              {[1,2,3,4,5,6,7,8,9,10].map(n => (
                <button
                  key={n}
                  onClick={() => updateHole('strokes', n)}
                  className={`w-11 h-11 rounded-xl font-bold transition-colors
                    ${hole.strokes === n ? scoreColor(n, hole.par) + ' text-white' : 'bg-green-950 text-green-400 border border-green-800'}`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          {/* Putts */}
          <div className="mb-4">
            <p className="text-green-600 text-xs uppercase tracking-widest mb-2">Putts</p>
            <div className="flex gap-2">
              {[0,1,2,3,4].map(n => (
                <button
                  key={n}
                  onClick={() => updateHole('putts', n)}
                  className={`w-11 h-11 rounded-xl font-bold transition-colors
                    ${hole.putts === n ? 'bg-blue-600 text-white' : 'bg-green-950 text-green-400 border border-green-800'}`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          {/* Fairway (not par 3) */}
          {hole.par !== 3 && (
            <div className="mb-4">
              <p className="text-green-600 text-xs uppercase tracking-widest mb-2">Fairway</p>
              <div className="flex gap-3">
                {(['hit', 'miss'] as const).map(v => (
                  <button
                    key={v}
                    onClick={() => updateHole('fairway', v === 'hit')}
                    className={`flex-1 py-3 rounded-xl font-medium capitalize transition-colors
                      ${hole.fairway === (v === 'hit') ? 'bg-green-600 text-white' : 'bg-green-950 text-green-500 border border-green-800'}`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* GIR */}
          <div>
            <p className="text-green-600 text-xs uppercase tracking-widest mb-2">Green in Regulation</p>
            <div className="flex gap-3">
              {(['yes', 'no'] as const).map(v => (
                <button
                  key={v}
                  onClick={() => updateHole('gir', v === 'yes')}
                  className={`flex-1 py-3 rounded-xl font-medium capitalize transition-colors
                    ${hole.gir === (v === 'yes') ? 'bg-green-600 text-white' : 'bg-green-950 text-green-500 border border-green-800'}`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Prev / Next */}
        <div className="flex gap-3">
          <button
            onClick={() => setHoleIdx(i => Math.max(0, i - 1))}
            disabled={holeIdx === 0}
            className="flex-1 py-3 rounded-xl text-green-500 border border-green-800 disabled:opacity-30"
          >
            ← Prev
          </button>
          <button
            onClick={() => setHoleIdx(i => Math.min(round.holes.length - 1, i + 1))}
            disabled={holeIdx === round.holes.length - 1}
            className="flex-1 py-3 rounded-xl text-green-500 border border-green-800 disabled:opacity-30"
          >
            Next →
          </button>
        </div>

        {/* AI Caddie button */}
        <button
          onClick={() => askCaddie()}
          disabled={aiLoading}
          className="w-full py-4 rounded-2xl bg-green-800 hover:bg-green-700 active:bg-green-900 text-white font-semibold transition-colors disabled:opacity-50"
        >
          {aiLoading ? '🤔 Thinking…' : '🎯 Ask Caddie'}
        </button>
      </div>

      {/* Chat drawer */}
      {chatOpen && (
        <div className="fixed inset-0 bg-green-950/95 flex flex-col z-50">
          <div className="flex items-center justify-between px-5 pt-12 pb-4 border-b border-green-800">
            <h2 className="font-bold text-green-400">AI Caddie</h2>
            <button onClick={() => setChatOpen(false)} className="text-green-500 text-2xl leading-none">×</button>
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {chatHistory.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed
                  ${m.role === 'user' ? 'bg-green-700 text-white' : 'bg-green-900 text-green-100'}`}>
                  {m.content}
                </div>
              </div>
            ))}
            {aiLoading && (
              <div className="flex justify-start">
                <div className="bg-green-900 rounded-2xl px-4 py-3 text-green-500 text-sm">Thinking…</div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
          <div className="px-4 pb-8 pt-3 border-t border-green-800 flex gap-3">
            <input
              type="text"
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendChat()}
              placeholder="Ask your caddie…"
              className="flex-1 bg-green-900 border border-green-700 rounded-xl px-4 py-3 text-white placeholder-green-700 focus:outline-none focus:border-green-400"
            />
            <button
              onClick={sendChat}
              disabled={!chatInput.trim() || aiLoading}
              className="bg-green-600 text-white px-4 rounded-xl font-medium disabled:opacity-40"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function scoreColor(strokes: number, par: number): string {
  const diff = strokes - par
  if (diff <= -2) return 'bg-yellow-500'  // Eagle+
  if (diff === -1) return 'bg-blue-600'   // Birdie
  if (diff === 0)  return 'bg-green-600'  // Par
  if (diff === 1)  return 'bg-red-500'    // Bogey
  return 'bg-red-800'                     // Double+
}
