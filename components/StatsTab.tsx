'use client'

import { useEffect, useState } from 'react'
import { getRounds, type Round } from '@/lib/storage'

export default function StatsTab() {
  const [rounds, setRounds] = useState<Round[]>([])

  useEffect(() => {
    setRounds(getRounds().filter(r => r.holes.some(h => h.strokes !== null)))
  }, [])

  if (rounds.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center">
        <p className="text-4xl mb-4">📊</p>
        <p className="text-green-400 font-semibold text-lg">No rounds yet</p>
        <p className="text-green-700 text-sm mt-2">Complete a round to see your stats</p>
      </div>
    )
  }

  const last5 = rounds.slice(0, 5)

  const scores = last5.map(r => ({
    name: r.courseName,
    date: r.date,
    score: r.holes.reduce((s, h) => s + (h.strokes ?? 0), 0),
    par: r.holes.reduce((s, h) => s + h.par, 0),
    gir: r.holes.filter(h => h.gir === true).length,
    putts: r.holes.reduce((s, h) => s + (h.putts ?? 0), 0),
    fir: r.holes.filter(h => h.fairway === true).length,
    firHoles: r.holes.filter(h => h.par !== 3).length,
  }))

  const avg = (arr: number[]) => arr.length ? Math.round(arr.reduce((a, b) => a + b) / arr.length * 10) / 10 : 0

  const avgScore = avg(scores.map(s => s.score - s.par))
  const avgPutts = avg(scores.map(s => s.putts))
  const avgGir = avg(scores.map(s => s.gir))
  const avgFir = avg(scores.map(s => s.firHoles > 0 ? Math.round(s.fir / s.firHoles * 100) : 0))

  return (
    <div className="p-5 space-y-6 pb-10">
      <div className="pt-10">
        <h1 className="text-2xl font-bold text-green-400">Stats</h1>
        <p className="text-green-700 text-sm">Last {last5.length} rounds</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <StatCard label="Avg Score" value={avgScore > 0 ? `+${avgScore}` : `${avgScore}`} sub="vs par" />
        <StatCard label="Avg Putts" value={`${avgPutts}`} sub="per round" />
        <StatCard label="Avg GIR" value={`${avgGir}`} sub="holes per round" />
        <StatCard label="FIR %" value={`${avgFir}%`} sub="fairways hit" />
      </div>

      <div>
        <h2 className="text-green-600 text-xs uppercase tracking-widest mb-3">Recent Rounds</h2>
        <div className="space-y-2">
          {scores.map((s, i) => (
            <div key={i} className="bg-green-900/30 rounded-xl px-4 py-3 flex justify-between items-center">
              <div>
                <p className="text-white text-sm font-medium">{s.name}</p>
                <p className="text-green-700 text-xs">
                  {new Date(s.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  {' · '}{s.gir} GIR · {s.putts} putts
                </p>
              </div>
              <span className={`text-sm font-bold ${s.score - s.par > 0 ? 'text-red-400' : s.score - s.par < 0 ? 'text-blue-400' : 'text-green-400'}`}>
                {s.score - s.par > 0 ? '+' : ''}{s.score - s.par}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="bg-green-900/30 rounded-2xl p-4">
      <p className="text-green-600 text-xs uppercase tracking-widest">{label}</p>
      <p className="text-3xl font-bold text-white mt-1">{value}</p>
      <p className="text-green-700 text-xs mt-0.5">{sub}</p>
    </div>
  )
}
