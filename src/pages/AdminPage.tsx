import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Users, ClipboardList, TrendingUp, Download, LogOut, Eye, EyeOff, RefreshCw } from 'lucide-react'
import { supabase, isConfigured } from '../lib/supabase'

interface WaitlistRow {
  id: string
  email: string
  created_at: string
}

interface SurveyRow {
  id: string
  email?: string
  role: string
  team_size: string
  pain_score: number
  current_tools: string
  biggest_challenge: string
  willingness_to_pay: string
  created_at: string
}

const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'admin2026'

function StatCard({ icon: Icon, label, value, sub }: {
  icon: React.ElementType
  label: string
  value: string | number
  sub?: string
}) {
  return (
    <div className="rounded-2xl p-5 border" style={{ backgroundColor: '#13162a', borderColor: '#1e2340' }}>
      <div className="flex items-start justify-between mb-3">
        <div className="w-9 h-9 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: 'rgba(124,58,237,0.15)' }}>
          <Icon size={18} color="#a78bfa" />
        </div>
      </div>
      <div className="font-mono text-2xl font-bold text-white" style={{ fontVariantNumeric: 'tabular-nums' }}>
        {value}
      </div>
      <div className="text-xs text-slate-400 mt-0.5">{label}</div>
      {sub && <div className="text-xs text-slate-600 mt-0.5">{sub}</div>}
    </div>
  )
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

function downloadCSV(data: Record<string, unknown>[], filename: string) {
  if (!data.length) return
  const keys = Object.keys(data[0])
  const rows = data.map(r => keys.map(k => JSON.stringify(r[k] ?? '')).join(','))
  const csv = [keys.join(','), ...rows].join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export default function AdminPage() {
  const [authed, setAuthed] = useState(false)
  const [pw, setPw] = useState('')
  const [pwError, setPwError] = useState(false)
  const [showPw, setShowPw] = useState(false)
  const [waitlist, setWaitlist] = useState<WaitlistRow[]>([])
  const [surveys, setSurveys] = useState<SurveyRow[]>([])
  const [loading, setLoading] = useState(false)
  const [tab, setTab] = useState<'overview' | 'waitlist' | 'surveys'>('overview')

  function login(e: React.FormEvent) {
    e.preventDefault()
    if (pw === ADMIN_PASSWORD) {
      setAuthed(true)
      setPwError(false)
    } else {
      setPwError(true)
    }
  }

  async function fetchData() {
    if (!isConfigured) return
    setLoading(true)
    const [w, s] = await Promise.all([
      supabase.from('waitlist').select('*').order('created_at', { ascending: false }),
      supabase.from('survey_responses').select('*').order('created_at', { ascending: false }),
    ])
    if (w.data) setWaitlist(w.data)
    if (s.data) setSurveys(s.data)
    setLoading(false)
  }

  useEffect(() => {
    if (authed) fetchData()
  }, [authed])

  // Pain score distribution
  const painBuckets = [
    { range: '1–3', count: surveys.filter(s => s.pain_score <= 3).length },
    { range: '4–6', count: surveys.filter(s => s.pain_score >= 4 && s.pain_score <= 6).length },
    { range: '7–9', count: surveys.filter(s => s.pain_score >= 7 && s.pain_score <= 9).length },
    { range: '10', count: surveys.filter(s => s.pain_score === 10).length },
  ]
  const maxPain = Math.max(...painBuckets.map(b => b.count), 1)

  // WTP distribution
  const wtpMap = surveys.reduce<Record<string, number>>((acc, s) => {
    acc[s.willingness_to_pay] = (acc[s.willingness_to_pay] || 0) + 1
    return acc
  }, {})

  // Role distribution
  const roleMap = surveys.reduce<Record<string, number>>((acc, s) => {
    acc[s.role] = (acc[s.role] || 0) + 1
    return acc
  }, {})

  // Demo data banner
  const isDemo = !isConfigured

  if (!authed) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4" style={{ backgroundColor: '#0d0f1a' }}>
        <div className="max-w-sm w-full">
          <div className="text-center mb-8">
            <Link to="/" className="font-display font-bold text-xl text-white block mb-2">LaunchPad</Link>
            <h1 className="font-display text-2xl font-bold text-white">Admin Dashboard</h1>
            <p className="text-sm text-slate-500 mt-1">Enter your password to continue</p>
          </div>
          <form onSubmit={login} className="rounded-2xl p-6 border" style={{ backgroundColor: '#13162a', borderColor: '#1e2340' }}>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wide mb-2">
              Password
            </label>
            <div className="relative mb-4">
              <input
                type={showPw ? 'text' : 'password'}
                value={pw}
                onChange={e => { setPw(e.target.value); setPwError(false) }}
                placeholder="Enter admin password"
                className="w-full px-4 py-3 pr-10 rounded-xl text-white placeholder-slate-600 outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                style={{ backgroundColor: '#0d0f1a', border: `1px solid ${pwError ? '#f87171' : '#1e2340'}` }}
              />
              <button type="button" onClick={() => setShowPw(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white">
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {pwError && <p className="text-xs text-red-400 mb-3">Incorrect password.</p>}
            <button type="submit"
              className="w-full py-3 rounded-xl font-semibold text-white transition-all hover:opacity-90"
              style={{ backgroundColor: '#7c3aed' }}>
              Sign in
            </button>
            <p className="text-xs text-slate-600 text-center mt-3">
              Set <code className="text-slate-500">VITE_ADMIN_PASSWORD</code> in your .env to change this.
            </p>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0d0f1a' }}>
      {/* Top nav */}
      <div className="border-b px-4 py-4" style={{ borderColor: '#1e2340', backgroundColor: '#13162a' }}>
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" className="font-display font-bold text-white">LaunchPad</Link>
            <span className="text-slate-600">/</span>
            <span className="text-sm text-slate-400">Admin</span>
          </div>
          <div className="flex items-center gap-3">
            {isDemo && (
              <span className="text-xs px-2 py-1 rounded-full border"
                style={{ color: '#f59e0b', borderColor: 'rgba(245,158,11,0.3)', backgroundColor: 'rgba(245,158,11,0.1)' }}>
                Demo mode — Supabase not connected
              </span>
            )}
            <button
              onClick={fetchData}
              disabled={loading || isDemo}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors disabled:opacity-40">
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            </button>
            <button onClick={() => setAuthed(false)}
              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors">
              <LogOut size={14} /> Sign out
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <StatCard icon={Users} label="Waitlist signups" value={isDemo ? '—' : waitlist.length} />
          <StatCard icon={ClipboardList} label="Survey responses" value={isDemo ? '—' : surveys.length} />
          <StatCard
            icon={TrendingUp}
            label="Survey conversion"
            value={isDemo ? '—' : (waitlist.length ? `${Math.round((surveys.length / waitlist.length) * 100)}%` : '0%')}
            sub="surveys / waitlist"
          />
          <StatCard
            icon={TrendingUp}
            label="Avg. pain score"
            value={isDemo ? '—' : (surveys.length ? (surveys.reduce((a, s) => a + s.pain_score, 0) / surveys.length).toFixed(1) : '—')}
            sub="out of 10"
          />
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 p-1 rounded-xl inline-flex" style={{ backgroundColor: '#13162a', border: '1px solid #1e2340' }}>
          {(['overview', 'waitlist', 'surveys'] as const).map(t => (
            <button key={t}
              onClick={() => setTab(t)}
              className="px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all"
              style={{
                backgroundColor: tab === t ? '#7c3aed' : 'transparent',
                color: tab === t ? 'white' : '#94a3b8',
              }}>
              {t}
            </button>
          ))}
        </div>

        {/* Overview */}
        {tab === 'overview' && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* Pain score chart */}
            <div className="rounded-2xl p-5 border" style={{ backgroundColor: '#13162a', borderColor: '#1e2340' }}>
              <h3 className="font-semibold text-white text-sm mb-4">Pain score distribution</h3>
              {isDemo ? (
                <p className="text-xs text-slate-500">Connect Supabase to see data</p>
              ) : (
                <div className="space-y-3">
                  {painBuckets.map(b => (
                    <div key={b.range} className="flex items-center gap-3">
                      <span className="font-mono text-xs text-slate-400 w-8">{b.range}</span>
                      <div className="flex-1 h-5 rounded overflow-hidden" style={{ backgroundColor: '#1e2340' }}>
                        <div className="h-full rounded transition-all"
                          style={{ width: `${(b.count / maxPain) * 100}%`, backgroundColor: '#7c3aed' }} />
                      </div>
                      <span className="font-mono text-xs text-slate-300 w-4">{b.count}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Willingness to pay */}
            <div className="rounded-2xl p-5 border" style={{ backgroundColor: '#13162a', borderColor: '#1e2340' }}>
              <h3 className="font-semibold text-white text-sm mb-4">Willingness to pay</h3>
              {isDemo ? (
                <p className="text-xs text-slate-500">Connect Supabase to see data</p>
              ) : (
                <div className="space-y-2">
                  {Object.entries(wtpMap).sort((a, b) => b[1] - a[1]).map(([k, v]) => (
                    <div key={k} className="flex items-center justify-between">
                      <span className="text-xs text-slate-400 truncate mr-2">{k}</span>
                      <span className="font-mono text-xs text-violet-400 shrink-0">{v}</span>
                    </div>
                  ))}
                  {!Object.keys(wtpMap).length && <p className="text-xs text-slate-600">No responses yet</p>}
                </div>
              )}
            </div>

            {/* Role breakdown */}
            <div className="rounded-2xl p-5 border" style={{ backgroundColor: '#13162a', borderColor: '#1e2340' }}>
              <h3 className="font-semibold text-white text-sm mb-4">Respondent roles</h3>
              {isDemo ? (
                <p className="text-xs text-slate-500">Connect Supabase to see data</p>
              ) : (
                <div className="space-y-2">
                  {Object.entries(roleMap).sort((a, b) => b[1] - a[1]).map(([k, v]) => (
                    <div key={k} className="flex items-center justify-between">
                      <span className="text-xs text-slate-400 truncate mr-2">{k}</span>
                      <span className="font-mono text-xs text-violet-400 shrink-0">{v}</span>
                    </div>
                  ))}
                  {!Object.keys(roleMap).length && <p className="text-xs text-slate-600">No responses yet</p>}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Waitlist tab */}
        {tab === 'waitlist' && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-semibold text-white">{waitlist.length} signups</h2>
              {!isDemo && waitlist.length > 0 && (
                <button onClick={() => downloadCSV(waitlist as unknown as Record<string, unknown>[], 'waitlist.csv')}
                  className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg text-slate-300 hover:text-white border transition-colors"
                  style={{ borderColor: '#1e2340', backgroundColor: 'rgba(255,255,255,0.02)' }}>
                  <Download size={12} /> Export CSV
                </button>
              )}
            </div>
            {isDemo ? (
              <div className="rounded-2xl p-8 border text-center" style={{ backgroundColor: '#13162a', borderColor: '#1e2340' }}>
                <p className="text-slate-400 text-sm">Connect Supabase to see real waitlist data.</p>
                <p className="text-xs text-slate-600 mt-1">See the setup guide below for instructions.</p>
              </div>
            ) : waitlist.length === 0 ? (
              <div className="rounded-2xl p-8 border text-center" style={{ backgroundColor: '#13162a', borderColor: '#1e2340' }}>
                <p className="text-slate-500 text-sm">No signups yet. Share the landing page to get started.</p>
              </div>
            ) : (
              <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: '#13162a', borderColor: '#1e2340' }}>
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ borderBottom: '1px solid #1e2340' }}>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide">#</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide">Email</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide hidden sm:table-cell">Date</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide hidden md:table-cell">Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {waitlist.map((row, i) => (
                      <tr key={row.id} className="hover:bg-white/5 transition-colors" style={{ borderBottom: '1px solid #1e2340' }}>
                        <td className="px-4 py-3 font-mono text-xs text-slate-500">{i + 1}</td>
                        <td className="px-4 py-3 text-white">{row.email}</td>
                        <td className="px-4 py-3 text-slate-400 hidden sm:table-cell">{formatDate(row.created_at)}</td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-500 hidden md:table-cell">{formatTime(row.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Surveys tab */}
        {tab === 'surveys' && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-semibold text-white">{surveys.length} responses</h2>
              {!isDemo && surveys.length > 0 && (
                <button onClick={() => downloadCSV(surveys as unknown as Record<string, unknown>[], 'surveys.csv')}
                  className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg text-slate-300 hover:text-white border transition-colors"
                  style={{ borderColor: '#1e2340', backgroundColor: 'rgba(255,255,255,0.02)' }}>
                  <Download size={12} /> Export CSV
                </button>
              )}
            </div>
            {isDemo ? (
              <div className="rounded-2xl p-8 border text-center" style={{ backgroundColor: '#13162a', borderColor: '#1e2340' }}>
                <p className="text-slate-400 text-sm">Connect Supabase to see real survey responses.</p>
              </div>
            ) : surveys.length === 0 ? (
              <div className="rounded-2xl p-8 border text-center" style={{ backgroundColor: '#13162a', borderColor: '#1e2340' }}>
                <p className="text-slate-500 text-sm">No survey responses yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {surveys.map((row, i) => (
                  <div key={row.id} className="rounded-2xl p-5 border" style={{ backgroundColor: '#13162a', borderColor: '#1e2340' }}>
                    <div className="flex flex-wrap gap-3 mb-3">
                      <span className="font-mono text-xs text-slate-500">#{i + 1}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(124,58,237,0.15)', color: '#a78bfa' }}>{row.role}</span>
                      <span className="text-xs text-slate-400">{row.team_size} people</span>
                      <span className="font-mono text-xs"
                        style={{ color: row.pain_score >= 7 ? '#f87171' : '#a78bfa' }}>
                        Pain: {row.pain_score}/10
                      </span>
                      <span className="text-xs text-slate-500 ml-auto">{formatDate(row.created_at)}</span>
                    </div>
                    <p className="text-sm text-slate-300 mb-2">"{row.biggest_challenge}"</p>
                    <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                      <span>Tools: {row.current_tools}</span>
                      <span>WTP: {row.willingness_to_pay}</span>
                      {row.email && <span>Email: {row.email}</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Setup guide (always shown if demo) */}
        {isDemo && (
          <div className="mt-8 rounded-2xl p-6 border" style={{ backgroundColor: '#13162a', borderColor: 'rgba(245,158,11,0.3)' }}>
            <h3 className="font-semibold text-white mb-3">Connect Supabase to see live data</h3>
            <ol className="space-y-2 text-sm text-slate-400 list-decimal list-inside">
              <li>Go to <strong className="text-white">supabase.com</strong> → create a free project</li>
              <li>Copy your <strong className="text-white">Project URL</strong> and <strong className="text-white">anon public</strong> key from Settings → API</li>
              <li>Run this SQL in Supabase SQL Editor (see README for full schema)</li>
              <li>Add <code className="text-violet-400">VITE_SUPABASE_URL</code> and <code className="text-violet-400">VITE_SUPABASE_ANON_KEY</code> to your <code className="text-slate-300">.env.local</code> file</li>
              <li>Rebuild and redeploy — live data will appear here</li>
            </ol>
          </div>
        )}
      </div>
    </div>
  )
}
