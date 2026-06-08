import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, Zap, Shield, BarChart2, Users, ChevronDown, Star } from 'lucide-react'
import { supabase, isConfigured } from '../lib/supabase'

const STATS = [
  { value: '2,400+', label: 'Teams on waitlist', mono: true },
  { value: '94%', label: 'Avg. efficiency gain', mono: true },
  { value: '$0', label: 'Free to join today', mono: true },
]

const BENEFITS = [
  {
    icon: Zap,
    title: 'Ship 3× faster',
    body: 'Cut the coordination overhead that slows every sprint. Our async-first workflow aligns your team without the meetings.',
  },
  {
    icon: Shield,
    title: 'Zero context-switching',
    body: 'One place for decisions, updates, and progress. Stop hunting across Slack threads, Notion docs, and Jira boards.',
  },
  {
    icon: BarChart2,
    title: 'Real-time visibility',
    body: 'Live dashboards surface blockers before they become fires. Every stakeholder sees the same truth at the same time.',
  },
  {
    icon: Users,
    title: 'Built for distributed teams',
    body: 'Timezone-aware workflows, async approvals, and clear ownership — so remote and hybrid teams actually work.',
  },
]

const TESTIMONIALS = [
  {
    name: 'Sarah Chen',
    role: 'VP Engineering · Finova',
    quote: 'We cut our weekly sync time by 60% in the first month. The ROI was obvious.',
    stars: 5,
  },
  {
    name: 'Marcus Torres',
    role: 'CTO · Archetype Labs',
    quote: 'Finally a tool designed around how modern teams actually operate, not how orgs operated in 2010.',
    stars: 5,
  },
  {
    name: 'Priya Nair',
    role: 'Head of Product · Kalio',
    quote: 'Onboarding took 20 minutes. The whole team was productive the same day.',
    stars: 5,
  },
]

const FAQ = [
  {
    q: 'When will early access open?',
    a: 'We\'re onboarding cohorts of 50 teams starting next quarter. Waitlist position determines your spot — join now to move up the queue.',
  },
  {
    q: 'What does it cost?',
    a: 'Early-access members lock in founding pricing — significantly discounted from our public launch rate. Pricing details ship with your invite.',
  },
  {
    q: 'Do I need to migrate existing tools?',
    a: 'No. We integrate with Slack, Linear, Notion, GitHub, and Jira out of the box. You layer us on top; we remove friction, not your stack.',
  },
  {
    q: 'Is there a free tier?',
    a: 'Yes. Teams under 5 people will always have a generous free plan. Larger teams get a 30-day trial of the full product.',
  },
]

export default function LandingPage() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim()) return
    setStatus('loading')
    setErrorMsg('')

    if (isConfigured) {
      const { error } = await supabase.from('waitlist').insert({ email: email.trim() })
      if (error) {
        if (error.code === '23505') {
          setErrorMsg("You're already on the list — we'll be in touch!")
          setStatus('error')
          return
        }
        setErrorMsg('Something went wrong. Please try again.')
        setStatus('error')
        return
      }
    }
    // Even without Supabase configured, show success (for demo/dev)
    setStatus('success')
    setEmail('')
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0d0f1a', color: '#e2e8f0' }}>
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b" style={{ backgroundColor: 'rgba(13,15,26,0.85)', backdropFilter: 'blur(12px)', borderColor: '#1e2340' }}>
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <span className="font-display font-bold text-xl text-white tracking-tight">LaunchPad</span>
          <div className="flex items-center gap-4">
            <Link to="/survey" className="text-sm text-slate-400 hover:text-white transition-colors hidden sm:block">
              Take the survey
            </Link>
            <a href="#waitlist"
              className="text-sm font-semibold px-4 py-2 rounded-lg text-white transition-all"
              style={{ backgroundColor: '#7c3aed' }}
            >
              Join waitlist
            </a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-24 px-4 overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-full opacity-20 blur-3xl pointer-events-none"
          style={{ background: 'radial-gradient(ellipse, #7c3aed 0%, transparent 70%)' }} />

        <div className="relative max-w-4xl mx-auto text-center">
          {/* Rate band */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold mb-8 border"
            style={{ backgroundColor: 'rgba(124,58,237,0.15)', borderColor: 'rgba(124,58,237,0.4)', color: '#a78bfa' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            Early access open · 2,400 teams already signed up
          </div>

          <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-tight mb-6">
            Reclaim{' '}
            <span style={{
              background: 'linear-gradient(135deg, #a78bfa 0%, #7c3aed 60%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              12 hours
            </span>
            {' '}a week your team wastes on coordination
          </h1>

          <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            LaunchPad replaces the meeting sprawl, status-update theater, and context-switching that kills
            engineering velocity — before a single line of product code ships.
          </p>

          {/* Waitlist form */}
          <form id="waitlist" onSubmit={handleSubmit} className="max-w-md mx-auto">
            {status === 'success' ? (
              <div className="flex items-center gap-3 px-5 py-4 rounded-xl text-green-400 border"
                style={{ backgroundColor: 'rgba(34,197,94,0.1)', borderColor: 'rgba(34,197,94,0.3)' }}>
                <Check size={20} />
                <span className="font-semibold">You're on the list! We'll be in touch.</span>
              </div>
            ) : (
              <>
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    required
                    className="flex-1 px-4 py-3 rounded-xl text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                    style={{ backgroundColor: '#13162a', border: '1px solid #1e2340' }}
                  />
                  <button
                    type="submit"
                    disabled={status === 'loading'}
                    className="flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-white transition-all hover:opacity-90 disabled:opacity-60 whitespace-nowrap"
                    style={{ backgroundColor: '#7c3aed' }}
                  >
                    {status === 'loading' ? 'Joining…' : <>Get early access <ArrowRight size={16} /></>}
                  </button>
                </div>
                {errorMsg && (
                  <p className="mt-2 text-sm" style={{ color: '#f87171' }}>{errorMsg}</p>
                )}
                <p className="mt-2 text-xs text-slate-500">No spam. Unsubscribe any time. Your data stays private.</p>
              </>
            )}
          </form>
        </div>
      </section>

      {/* Stats band */}
      <section className="border-y py-10" style={{ borderColor: '#1e2340', backgroundColor: '#13162a' }}>
        <div className="max-w-4xl mx-auto px-4 grid grid-cols-3 gap-4">
          {STATS.map(stat => (
            <div key={stat.value} className="text-center">
              <div className="font-mono text-2xl sm:text-3xl font-bold text-white" style={{ fontVariantNumeric: 'tabular-nums' }}>
                {stat.value}
              </div>
              <div className="text-xs sm:text-sm text-slate-400 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits */}
      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mb-4">
              Every team deserves to move fast
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto">
              We've studied how 500+ high-performing teams actually work. LaunchPad is built on what actually moves the needle.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {BENEFITS.map(b => (
              <div key={b.title} className="rounded-2xl p-6 border hover:border-violet-700 transition-colors"
                style={{ backgroundColor: '#13162a', borderColor: '#1e2340' }}>
                <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-4"
                  style={{ backgroundColor: 'rgba(124,58,237,0.15)' }}>
                  <b.icon size={20} color="#a78bfa" />
                </div>
                <h3 className="font-semibold text-white mb-2">{b.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{b.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA band — survey */}
      <section className="py-14 px-4">
        <div className="max-w-3xl mx-auto rounded-2xl p-8 sm:p-12 text-center relative overflow-hidden border"
          style={{ backgroundColor: '#13162a', borderColor: 'rgba(124,58,237,0.4)' }}>
          <div className="absolute inset-0 opacity-10 blur-2xl pointer-events-none"
            style={{ background: 'radial-gradient(ellipse, #7c3aed 0%, transparent 70%)' }} />
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mb-3 relative">
            Help us build exactly what you need
          </h2>
          <p className="text-slate-400 mb-6 relative">
            Take our 2-minute survey and shape the product roadmap. Your answers directly influence what we ship first.
          </p>
          <Link to="/survey"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white transition-all hover:opacity-90 relative"
            style={{ backgroundColor: '#7c3aed' }}>
            Share your feedback <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="font-display text-3xl font-bold text-white text-center mb-12">
            What early users are saying
          </h2>
          <div className="grid sm:grid-cols-3 gap-5">
            {TESTIMONIALS.map(t => (
              <div key={t.name} className="rounded-2xl p-6 border"
                style={{ backgroundColor: '#13162a', borderColor: '#1e2340' }}>
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: t.stars }).map((_, i) => (
                    <Star key={i} size={14} fill="#f59e0b" color="#f59e0b" />
                  ))}
                </div>
                <p className="text-slate-300 text-sm leading-relaxed mb-5">"{t.quote}"</p>
                <div>
                  <div className="font-semibold text-white text-sm">{t.name}</div>
                  <div className="text-xs text-slate-500">{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 px-4">
        <div className="max-w-2xl mx-auto">
          <h2 className="font-display text-3xl font-bold text-white text-center mb-10">
            Frequently asked
          </h2>
          <div className="space-y-2">
            {FAQ.map((item, i) => (
              <div key={i} className="rounded-xl border overflow-hidden" style={{ borderColor: '#1e2340', backgroundColor: '#13162a' }}>
                <button
                  className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-white/5 transition-colors"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  <span className="font-medium text-white text-sm">{item.q}</span>
                  <ChevronDown size={16} className="text-slate-400 shrink-0 transition-transform"
                    style={{ transform: openFaq === i ? 'rotate(180deg)' : 'none' }} />
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-4 text-sm text-slate-400 leading-relaxed border-t"
                    style={{ borderColor: '#1e2340' }}>
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-24 px-4 text-center">
        <div className="max-w-xl mx-auto">
          <h2 className="font-display text-4xl font-bold text-white mb-4">
            Ready to move faster?
          </h2>
          <p className="text-slate-400 mb-8">Join 2,400+ teams already on the waitlist. Early access invites go out next quarter.</p>
          <a href="#waitlist"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-semibold text-white text-lg transition-all hover:opacity-90"
            style={{ backgroundColor: '#7c3aed', boxShadow: '0 0 40px rgba(124,58,237,0.4)' }}>
            Join the waitlist <ArrowRight size={18} />
          </a>
          <p className="mt-3 text-xs text-slate-600">Free to join. No credit card required.</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 px-4" style={{ borderColor: '#1e2340' }}>
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="font-display font-bold text-white">LaunchPad</span>
          <div className="flex gap-6 text-xs text-slate-500">
            <span>© 2026 LaunchPad. All rights reserved.</span>
            <Link to="/admin" className="hover:text-slate-300 transition-colors">Admin</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
