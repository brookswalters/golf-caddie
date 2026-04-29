'use client'

import { useState, useEffect } from 'react'
import { getRounds, newRound, saveRound, type Round } from '@/lib/storage'

export default function HomeTab({ onStartRound }: { onStartRound: () => void }) {
  const [rounds, setRounds] = useState<Round[]>([])
  const [showNew, setShowNew] = useState(false)
  const [courseName, setCourseName] = useState('')
  const [holes, setHoles] = useState<9 | 18>(18)

  useEffect(() => {
    setRounds(getRounds())
  }, [])

  function startRound() {
    if (!courseName.trim()) return
    const round = newRound(courseName.trim(), holes)
    saveRound(round)
    // Store active round id
    localStorage.setItem('caddie:activeRound', round.id)
    onStartRound()
  }

  const last = rounds[0]
  const lastScore = last
    ? last.holes.reduce((s, h) => s + (h.strokes ?? 0), 0)
    : null
  const lastPar = last
    ? last.holes.reduce((s, h) => s + h.par, 0)
    : null

  return (
    <div className="p-5 space-y-6">
      <div className="pt-10">
        <h1 className="text-3xl font-bold text-green-400">Golf Caddie</h1>
        <p className="text-green-700 mt-1 text-sm">AI-powered, in your pocket</p>
      </div>

      {!showNew ? (
        <button
          onClick={() => setShowNew(true)}
          className="w-full bg-green-600 hover:bg-green-500 active:bg-green-700 text-white font-semibold text-lg py-5 rounded-2xl transition-colors"
        >
          Start New Round
        </button>
      ) : (
        <div className="bg-green-900/50 rounded-2xl p-4 space-y-4">
          <h2 className="font-semibold text-green-300">New Round</h2>
          <input
            type="text"
            placeholder="Course name"
            value={courseName}
            onChange={e => setCourseName(e.target.value)}
            className="w-full bg-green-950 border border-green-700 rounded-xl px-4 py-3 text-white placeholder-green-700 focus:outline-none focus:border-green-400"
          />
          <div className="flex gap-3">
            {([9, 18] as const).map(n => (
              <button
                key={n}
                onClick={() => setHoles(n)}
                className={`flex-1 py-3 rounded-xl font-medium transition-colors
                  ${holes === n ? 'bg-green-600 text-white' : 'bg-green-950 text-green-500 border border-green-700'}`}
              >
                {n} holes
              </button>
            ))}
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowNew(false)}
              className="flex-1 py-3 rounded-xl text-green-500 border border-green-700"
            >
              Cancel
            </button>
            <button
              onClick={startRound}
              disabled={!courseName.trim()}
              className="flex-1 py-3 rounded-xl bg-green-600 text-white font-semibold disabled:opacity-40"
            >
              Start
            </button>
          </div>
        </div>
      )}

      {last && (
        <div>
          <h2 className="text-green-600 text-xs uppercase tracking-widest mb-3">Last Round</h2>
          <div className="bg-green-900/30 rounded-2xl p-4">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-semibold text-white">{last.courseName}</p>
                <p className="text-green-600 text-sm mt-0.5">
                  {new Date(last.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </p>
              </div>
              {lastScore != null && lastPar != null && lastScore > 0 && (
                <div className="text-right">
                  <p className="text-2xl font-bold text-white">{lastScore}</p>
                  <p className={`text-sm font-medium ${lastScore - lastPar > 0 ? 'text-red-400' : lastScore - lastPar < 0 ? 'text-blue-400' : 'text-green-400'}`}>
                    {lastScore - lastPar > 0 ? '+' : ''}{lastScore - lastPar}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {rounds.length > 1 && (
        <div>
          <h2 className="text-green-600 text-xs uppercase tracking-widest mb-3">History</h2>
          <div className="space-y-2">
            {rounds.slice(1, 6).map(r => {
              const score = r.holes.reduce((s, h) => s + (h.strokes ?? 0), 0)
              const par = r.holes.reduce((s, h) => s + h.par, 0)
              return (
                <div key={r.id} className="flex justify-between items-center bg-green-900/20 rounded-xl px-4 py-3">
                  <div>
                    <p className="text-sm text-white">{r.courseName}</p>
                    <p className="text-xs text-green-700">
                      {new Date(r.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                  {score > 0 && (
                    <span className={`text-sm font-semibold ${score - par > 0 ? 'text-red-400' : score - par < 0 ? 'text-blue-400' : 'text-green-400'}`}>
                      {score - par > 0 ? '+' : ''}{score - par}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
