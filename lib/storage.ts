// localStorage helpers — all golf state lives here for now

export interface HoleScore {
  hole: number
  par: number
  strokes: number | null
  putts: number | null
  fairway: boolean | null  // null = par 3
  gir: boolean | null
}

export interface Round {
  id: string
  date: string
  courseName: string
  holes: HoleScore[]
  notes: string
}

const ROUNDS_KEY = 'caddie:rounds'
const API_KEY_KEY = 'caddie:apiKey'

export function saveApiKey(key: string) {
  localStorage.setItem(API_KEY_KEY, key)
}

export function getApiKey(): string {
  return localStorage.getItem(API_KEY_KEY) ?? ''
}

export function getRounds(): Round[] {
  try {
    return JSON.parse(localStorage.getItem(ROUNDS_KEY) ?? '[]')
  } catch {
    return []
  }
}

export function saveRound(round: Round) {
  const rounds = getRounds()
  const idx = rounds.findIndex(r => r.id === round.id)
  if (idx >= 0) rounds[idx] = round
  else rounds.unshift(round)
  localStorage.setItem(ROUNDS_KEY, JSON.stringify(rounds))
}

export function newRound(courseName: string, holes: number = 18): Round {
  const pars = defaultPars(holes)
  return {
    id: crypto.randomUUID(),
    date: new Date().toISOString(),
    courseName,
    notes: '',
    holes: pars.map((par, i) => ({
      hole: i + 1,
      par,
      strokes: null,
      putts: null,
      fairway: par === 3 ? null : null,
      gir: null,
    })),
  }
}

function defaultPars(holes: number): number[] {
  // Generic par layout — user can edit
  if (holes === 9) return [4,3,4,5,4,3,4,5,4]
  return [4,4,3,5,4,3,4,5,4, 4,4,3,5,4,3,4,5,4]
}
