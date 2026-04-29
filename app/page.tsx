'use client'

import { useState } from 'react'
import HomeTab from '@/components/HomeTab'
import RoundTab from '@/components/RoundTab'
import StatsTab from '@/components/StatsTab'
import SettingsTab from '@/components/SettingsTab'

type Tab = 'home' | 'round' | 'stats' | 'settings'

export default function Page() {
  const [tab, setTab] = useState<Tab>('home')

  return (
    <div className="flex flex-col h-full">
      <main className="flex-1 overflow-y-auto">
        {tab === 'home' && <HomeTab onStartRound={() => setTab('round')} />}
        {tab === 'round' && <RoundTab />}
        {tab === 'stats' && <StatsTab />}
        {tab === 'settings' && <SettingsTab />}
      </main>

      <nav className="flex border-t border-green-800 bg-green-950 pb-safe">
        <NavBtn icon="🏠" label="Home" active={tab === 'home'} onClick={() => setTab('home')} />
        <NavBtn icon="⛳" label="Round" active={tab === 'round'} onClick={() => setTab('round')} />
        <NavBtn icon="📊" label="Stats" active={tab === 'stats'} onClick={() => setTab('stats')} />
        <NavBtn icon="⚙️" label="Settings" active={tab === 'settings'} onClick={() => setTab('settings')} />
      </nav>
    </div>
  )
}

function NavBtn({ icon, label, active, onClick }: {
  icon: string
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 flex flex-col items-center gap-0.5 py-3 text-xs transition-colors
        ${active ? 'text-green-400' : 'text-green-700'}`}
    >
      <span className="text-xl leading-none">{icon}</span>
      <span>{label}</span>
    </button>
  )
}
