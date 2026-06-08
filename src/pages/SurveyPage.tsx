import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowLeft, Check, ChevronRight } from 'lucide-react'
import { supabase, isConfigured } from '../lib/supabase'

interface FormData {
  email: string
  role: string
  team_size: string
  pain_score: number
  current_tools: string
  biggest_challenge: string
  willingness_to_pay: string
}

const INITIAL: FormData = {
  email: '',
  role: '',
  team_size: '',
  pain_score: 5,
  current_tools: '',
  biggest_challenge: '',
  willingness_to_pay: '',
}

const ROLES = ['Engineer / Developer', 'Product Manager', 'Engineering Manager / Lead', 'CTO / VP Engineering', 'Founder / CEO', 'Designer', 'Other']
const TEAM_SIZES = ['Just me', '2–5', '6–15', '16–50', '51–200', '200+']
const TOOLS = ['Jira', 'Linear', 'Asana', 'Trello', 'Notion', 'Confluence', 'ClickUp', 'Monday.com', 'GitHub Projects', 'Spreadsheets / Docs']
const WTP = ['$0 — free only', '$1–$10/mo per seat', '$11–$25/mo per seat', '$26–$50/mo per seat', '$50+/mo per seat']

const STEPS = [
  { label: 'About you', num: 1 },
  { label: 'Your stack', num: 2 },
  { label: 'Pain points', num: 3 },
  { label: 'Pricing', num: 4 },
]

export default function SurveyPage() {
  const [step, setStep] = useState(0)
  const [data, setData] = useState<FormData>(INITIAL)
  const [selectedTools, setSelectedTools] = useState<string[]>([])
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function set<K extends keyof FormData>(key: K, val: FormData[K]) {
    setData(prev => ({ ...prev, [key]: val }))
  }

  function toggleTool(tool: string) {
    setSelectedTools(prev =>
      prev.includes(tool) ? prev.filter(t => t !== tool) : [...prev, tool]
    )
  }

  function canAdvance() {
    switch (step) {
      case 0: return data.role !== '' && data.team_size !== ''
      case 1: return selectedTools.length > 0
      case 2: return data.biggest_challenge.trim().length > 5
      case 3: return data.willingness_to_pay !== ''
      default: return true
    }
  }

  async function handleSubmit() {
    setLoading(true)
    setError('')

    const payload = {
      ...data,
      current_tools: selectedTools.join(', '),
    }

    if (isConfigured) {
      const { error: dbError } = await supabase.from('survey_responses').insert(payload)
      if (dbError) {
        setError('Something went wrong saving your response. Please try again.')
        setLoading(false)
        return
      }
    }

    setSubmitted(true)
    setLoading(false)
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4" style={{ backgroundColor: '#0d0f1a' }}>
        <div className="max-w-md w-full text-center">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6"
            style={{ backgroundColor: 'rgba(34,197,94,0.15)', border: '2px solid rgba(34,197,94,0.4)' }}>
            <Check size={28} color="#4ade80" />
          </div>
          <h1 className="font-display text-3xl font-bold text-white mb-3">Thank you!</h1>
          <p className="text-slate-400 mb-8">
            Your feedback will directly shape what we build first. We'll keep you updated on our progress.
          </p>
          <div className="flex flex-col gap-3">
            <Link to="/#waitlist"
              className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-white transition-all hover:opacity-90"
              style={{ backgroundColor: '#7c3aed' }}>
              Join the waitlist <ArrowRight size={16} />
            </Link>
            <Link to="/"
              className="text-sm text-slate-400 hover:text-white transition-colors">
              Back to home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen px-4 py-12" style={{ backgroundColor: '#0d0f1a' }}>
      <div className="max-w-xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <Link to="/" className="inline-block font-display font-bold text-xl text-white mb-6">
            LaunchPad
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mb-2">
            Help us build the right product
          </h1>
          <p className="text-slate-400 text-sm">2 minutes · 4 steps · shapes the roadmap</p>
        </div>

        {/* Progress steps */}
        <div className="flex items-center gap-1 mb-8">
          {STEPS.map((s, i) => (
            <div key={s.num} className="flex items-center flex-1">
              <div className="flex flex-col items-center flex-1">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  i < step ? 'text-white' :
                  i === step ? 'text-white ring-2' :
                  'text-slate-500'
                }`}
                  style={{
                    backgroundColor: i < step ? '#7c3aed' : i === step ? 'rgba(124,58,237,0.2)' : '#13162a',
                    borderColor: i === step ? '#7c3aed' : 'transparent',
                    border: i === step ? '2px solid #7c3aed' : i < step ? 'none' : '2px solid #1e2340',
                  }}>
                  {i < step ? <Check size={14} /> : s.num}
                </div>
                <span className={`text-xs mt-1 hidden sm:block ${i === step ? 'text-violet-400' : 'text-slate-600'}`}>
                  {s.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className="h-px flex-1 mx-1 mb-4"
                  style={{ backgroundColor: i < step ? '#7c3aed' : '#1e2340' }} />
              )}
            </div>
          ))}
        </div>

        {/* Card */}
        <div className="rounded-2xl p-6 sm:p-8 border" style={{ backgroundColor: '#13162a', borderColor: '#1e2340' }}>

          {/* Step 0: About you */}
          {step === 0 && (
            <div>
              <h2 className="font-display text-xl font-bold text-white mb-1">About you</h2>
              <p className="text-sm text-slate-400 mb-6">Tell us a bit about your role and team size.</p>

              <div className="mb-5">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wide mb-2">
                  Your role *
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {ROLES.map(r => (
                    <button key={r}
                      onClick={() => set('role', r)}
                      className="flex items-center justify-between px-4 py-3 rounded-xl text-sm text-left transition-all border"
                      style={{
                        backgroundColor: data.role === r ? 'rgba(124,58,237,0.15)' : 'rgba(255,255,255,0.02)',
                        borderColor: data.role === r ? '#7c3aed' : '#1e2340',
                        color: data.role === r ? '#a78bfa' : '#94a3b8',
                      }}>
                      {r}
                      {data.role === r && <Check size={14} />}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wide mb-2">
                  Team size *
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {TEAM_SIZES.map(s => (
                    <button key={s}
                      onClick={() => set('team_size', s)}
                      className="px-3 py-2.5 rounded-xl text-sm font-medium transition-all border"
                      style={{
                        backgroundColor: data.team_size === s ? 'rgba(124,58,237,0.15)' : 'rgba(255,255,255,0.02)',
                        borderColor: data.team_size === s ? '#7c3aed' : '#1e2340',
                        color: data.team_size === s ? '#a78bfa' : '#94a3b8',
                      }}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 1: Tools */}
          {step === 1 && (
            <div>
              <h2 className="font-display text-xl font-bold text-white mb-1">Your current stack</h2>
              <p className="text-sm text-slate-400 mb-6">Which tools does your team currently use for project management? Select all that apply.</p>
              <div className="grid grid-cols-2 gap-2">
                {TOOLS.map(t => (
                  <button key={t}
                    onClick={() => toggleTool(t)}
                    className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm text-left transition-all border"
                    style={{
                      backgroundColor: selectedTools.includes(t) ? 'rgba(124,58,237,0.15)' : 'rgba(255,255,255,0.02)',
                      borderColor: selectedTools.includes(t) ? '#7c3aed' : '#1e2340',
                      color: selectedTools.includes(t) ? '#a78bfa' : '#94a3b8',
                    }}>
                    <div className="w-4 h-4 rounded flex items-center justify-center shrink-0"
                      style={{ backgroundColor: selectedTools.includes(t) ? '#7c3aed' : '#1e2340' }}>
                      {selectedTools.includes(t) && <Check size={10} color="white" />}
                    </div>
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Pain points */}
          {step === 2 && (
            <div>
              <h2 className="font-display text-xl font-bold text-white mb-1">What's slowing you down?</h2>
              <p className="text-sm text-slate-400 mb-6">Be direct — this goes straight to the founding team.</p>

              <div className="mb-6">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wide mb-3">
                  How painful is coordination overhead at your org today?
                </label>
                <div className="px-1">
                  <input
                    type="range" min={1} max={10}
                    value={data.pain_score}
                    onChange={e => set('pain_score', Number(e.target.value))}
                    className="w-full mb-2"
                  />
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>1 — Not a problem</span>
                    <span className="font-mono font-bold" style={{ color: data.pain_score >= 7 ? '#f87171' : '#a78bfa' }}>
                      {data.pain_score}/10
                    </span>
                    <span>10 — Killing us</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wide mb-2">
                  Describe your biggest coordination headache *
                </label>
                <textarea
                  value={data.biggest_challenge}
                  onChange={e => set('biggest_challenge', e.target.value)}
                  placeholder="e.g. 'We have 8 slack channels for one project and no one knows the current state…'"
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl text-sm text-white placeholder-slate-600 outline-none focus:ring-2 focus:ring-violet-500 transition-all resize-none"
                  style={{ backgroundColor: '#0d0f1a', border: '1px solid #1e2340' }}
                />
              </div>
            </div>
          )}

          {/* Step 3: Pricing + email */}
          {step === 3 && (
            <div>
              <h2 className="font-display text-xl font-bold text-white mb-1">Pricing & contact</h2>
              <p className="text-sm text-slate-400 mb-6">Almost done — two quick questions.</p>

              <div className="mb-6">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wide mb-2">
                  What would you pay per seat per month? *
                </label>
                <div className="space-y-2">
                  {WTP.map(w => (
                    <button key={w}
                      onClick={() => set('willingness_to_pay', w)}
                      className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm text-left transition-all border"
                      style={{
                        backgroundColor: data.willingness_to_pay === w ? 'rgba(124,58,237,0.15)' : 'rgba(255,255,255,0.02)',
                        borderColor: data.willingness_to_pay === w ? '#7c3aed' : '#1e2340',
                        color: data.willingness_to_pay === w ? '#a78bfa' : '#94a3b8',
                      }}>
                      {w}
                      {data.willingness_to_pay === w && <Check size={14} />}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wide mb-2">
                  Your email (optional — we'll share results with you)
                </label>
                <input
                  type="email"
                  value={data.email}
                  onChange={e => set('email', e.target.value)}
                  placeholder="you@company.com"
                  className="w-full px-4 py-3 rounded-xl text-sm text-white placeholder-slate-600 outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                  style={{ backgroundColor: '#0d0f1a', border: '1px solid #1e2340' }}
                />
              </div>

              {error && (
                <p className="mt-3 text-sm text-red-400">{error}</p>
              )}
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-8">
            {step > 0 ? (
              <button
                onClick={() => setStep(s => s - 1)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-white transition-colors border"
                style={{ borderColor: '#1e2340', backgroundColor: 'rgba(255,255,255,0.02)' }}>
                <ArrowLeft size={15} /> Back
              </button>
            ) : (
              <div />
            )}

            {step < STEPS.length - 1 ? (
              <button
                disabled={!canAdvance()}
                onClick={() => setStep(s => s + 1)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90 disabled:opacity-40"
                style={{ backgroundColor: '#7c3aed' }}>
                Continue <ChevronRight size={15} />
              </button>
            ) : (
              <button
                disabled={!canAdvance() || loading}
                onClick={handleSubmit}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90 disabled:opacity-40"
                style={{ backgroundColor: '#7c3aed' }}>
                {loading ? 'Submitting…' : <>Submit <ArrowRight size={15} /></>}
              </button>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-slate-600 mt-4">
          Your responses are anonymous by default. We never sell your data.
        </p>
      </div>
    </div>
  )
}
