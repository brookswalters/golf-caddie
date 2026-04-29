'use client'

import { useState, useEffect } from 'react'
import { getApiKey, saveApiKey } from '@/lib/storage'

type Status = 'idle' | 'testing' | 'ok' | 'fail'

export default function SettingsTab() {
  const [key, setKey] = useState('')
  const [saved, setSaved] = useState(false)
  const [status, setStatus] = useState<Status>('idle')

  useEffect(() => {
    setKey(getApiKey())
  }, [])

  function handleSave() {
    saveApiKey(key.trim())
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  async function testKey() {
    setStatus('testing')
    try {
      const res = await fetch('/api/caddie', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apiKey: key.trim(),
          ping: true,
          messages: [{ role: 'user', content: 'ping' }],
          context: {},
        }),
      })
      const data = await res.json()
      setStatus(data.ok ? 'ok' : 'fail')
    } catch {
      setStatus('fail')
    }
  }

  return (
    <div className="p-5 space-y-6 pb-10">
      <div className="pt-10">
        <h1 className="text-2xl font-bold text-green-400">Settings</h1>
      </div>

      <div className="space-y-3">
        <h2 className="text-green-600 text-xs uppercase tracking-widest">Claude API Key</h2>
        <p className="text-green-700 text-sm">Required for AI caddie suggestions. Your key is stored only on this device.</p>
        <input
          type="password"
          value={key}
          onChange={e => setKey(e.target.value)}
          placeholder="sk-ant-..."
          className="w-full bg-green-950 border border-green-700 rounded-xl px-4 py-3 text-white placeholder-green-800 focus:outline-none focus:border-green-400 font-mono text-sm"
        />
        <div className="flex gap-3">
          <button
            onClick={handleSave}
            className="flex-1 py-3 rounded-xl bg-green-700 text-white font-medium"
          >
            {saved ? '✓ Saved' : 'Save Key'}
          </button>
          <button
            onClick={testKey}
            disabled={!key.trim() || status === 'testing'}
            className="flex-1 py-3 rounded-xl border border-green-700 text-green-400 font-medium disabled:opacity-40"
          >
            {status === 'testing' ? 'Testing…' :
             status === 'ok' ? '✓ Connected' :
             status === 'fail' ? '✗ Failed' : 'Test'}
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-green-600 text-xs uppercase tracking-widest">About</h2>
        <div className="bg-green-900/20 rounded-xl px-4 py-3 space-y-1">
          <p className="text-green-300 text-sm">Golf AI Caddie</p>
          <p className="text-green-700 text-xs">v1.0 · Powered by Claude</p>
        </div>
      </div>
    </div>
  )
}
