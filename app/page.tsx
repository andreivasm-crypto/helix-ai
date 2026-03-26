export const dynamic = 'force-dynamic'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ChevronRight, Syringe, MessageCircle, Activity, BookOpen, Camera } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default async function LandingPage() {
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) redirect('/dashboard')
  }

  return (
    <div className="flex min-h-full flex-col bg-white dark:bg-slate-950 overflow-hidden">
      {/* Hero gradient */}
      <div className="relative flex flex-col items-center pt-14 pb-8 px-6 text-center bg-gradient-to-b from-blue-600 via-indigo-600 to-indigo-700">
        {/* Decorative circles */}
        <div className="absolute top-0 right-0 h-48 w-48 rounded-full bg-white/5 -translate-y-1/2 translate-x-1/4" />
        <div className="absolute bottom-0 left-0 h-32 w-32 rounded-full bg-white/5 translate-y-1/2 -translate-x-1/4" />

        <div className="relative mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-white/20 backdrop-blur-sm shadow-xl">
          <Syringe className="h-10 w-10 text-white" />
        </div>
        <h1 className="relative text-3xl font-extrabold text-white leading-tight">
          Helix.Ai
          <span className="ml-2 rounded-xl bg-white/20 px-2 py-0.5 text-lg font-bold">AI</span>
        </h1>
        <p className="relative mt-2 text-sm text-blue-100 max-w-xs">
          Your science-backed peptide research companion
        </p>
      </div>

      {/* Features */}
      <div className="px-5 py-6 space-y-3 flex-1">
        {FEATURES.map(f => (
          <div key={f.label} className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50 dark:border-slate-800 dark:bg-slate-900 p-4">
            <div className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl ${f.bg}`}>
              <f.icon className={`h-5 w-5 ${f.color}`} />
            </div>
            <div>
              <p className="font-semibold text-sm text-slate-900 dark:text-white">{f.label}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{f.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* CTAs */}
      <div className="px-5 pb-8 space-y-3">
        <Link href="/auth">
          <Button size="lg" variant="gradient" className="w-full rounded-2xl text-base font-semibold h-14">
            Get Started
            <ChevronRight className="h-5 w-5" />
          </Button>
        </Link>
        <Link href="/auth">
          <Button size="lg" variant="outline" className="w-full rounded-2xl text-base h-12">
            Sign In
          </Button>
        </Link>
        <div className="text-center pt-1">
          <Link href="/dashboard">
            <span className="text-sm text-slate-400 underline underline-offset-4">
              Skip — explore without account
            </span>
          </Link>
        </div>
        <p className="text-center text-[11px] text-slate-400 pt-1">
          Research chemicals only · Not for human consumption
        </p>
      </div>
    </div>
  )
}

const FEATURES = [
  { label: 'AI Chat Assistant', desc: 'PubMed-backed answers with citations', icon: MessageCircle, bg: 'bg-blue-100 dark:bg-blue-900/30', color: 'text-blue-600 dark:text-blue-400' },
  { label: 'Injection Tracker', desc: 'Log shots, doses and injection sites', icon: Activity, bg: 'bg-emerald-100 dark:bg-emerald-900/30', color: 'text-emerald-600 dark:text-emerald-400' },
  { label: 'Progress Journal', desc: 'Photos, metrics and results tracking', icon: Camera, bg: 'bg-purple-100 dark:bg-purple-900/30', color: 'text-purple-600 dark:text-purple-400' },
  { label: 'Peptide Library', desc: '10+ peptides with real references', icon: BookOpen, bg: 'bg-indigo-100 dark:bg-indigo-900/30', color: 'text-indigo-600 dark:text-indigo-400' },
]
