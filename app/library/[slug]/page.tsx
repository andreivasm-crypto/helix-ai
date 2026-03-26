export const dynamic = 'force-dynamic'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ExternalLink, MessageCircle, Syringe, Clock, FlaskConical, Shield, Layers } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { PEPTIDE_SEED_DATA } from '@/lib/peptides-data'
import type { PubMedRef } from '@/types/database'

const CATEGORY_COLORS: Record<string, string> = {
  'Healing & Recovery': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
  'Growth Hormone': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  'Metabolic & Weight Loss': 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
  'Nootropic & CNS': 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  'Anti-Aging & Skin': 'bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-400',
  'Immune Support': 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-400',
  'Anti-Aging & Longevity': 'bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-400',
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const peptide = PEPTIDE_SEED_DATA.find(p => p.slug === slug)
  return { title: peptide ? `${peptide.name} — Helix.Ai Library` : 'Peptide Not Found' }
}

export default async function PeptideDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params

  // Try Supabase first, fall back to seed data
  let peptide: typeof PEPTIDE_SEED_DATA[0] | null = null

  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    try {
      const { createClient } = await import('@/lib/supabase/server')
      const supabase = await createClient()
      const { data } = await supabase.from('peptide_library').select('*').eq('slug', slug).single()
      if (data) peptide = data as typeof PEPTIDE_SEED_DATA[0]
    } catch {}
  }

  if (!peptide) {
    peptide = PEPTIDE_SEED_DATA.find(p => p.slug === slug) ?? null
  }

  if (!peptide) notFound()

  const refs = peptide.references as unknown as PubMedRef[]
  const categoryStyle = CATEGORY_COLORS[peptide.category] ?? 'bg-slate-100 text-slate-800'

  return (
    <div className="min-h-full bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur-lg px-4 py-3 dark:border-slate-800 dark:bg-slate-950/90">
        <div className="flex items-center gap-3">
          <Link href="/library">
            <button className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800">
              <ArrowLeft className="h-4 w-4 text-slate-600 dark:text-slate-400" />
            </button>
          </Link>
          <div className="flex-1 min-w-0">
            <h1 className="font-bold text-slate-900 dark:text-white truncate">{peptide.name}</h1>
            <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${categoryStyle}`}>
              {peptide.category}
            </span>
          </div>
          <Link href={`/chat?peptide=${encodeURIComponent(peptide.name)}`}>
            <Button size="sm" className="h-8 gap-1 text-xs flex-shrink-0">
              <MessageCircle className="h-3.5 w-3.5" />Ask AI
            </Button>
          </Link>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 py-5 space-y-5 pb-24">

        {/* Hero overview */}
        <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 p-4 text-white shadow-lg">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20">
            <FlaskConical className="h-6 w-6 text-white" />
          </div>
          <p className="text-sm leading-relaxed text-blue-50">{peptide.description}</p>
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 mb-1">
              <Clock className="h-3.5 w-3.5 text-blue-500" />
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Half-life</p>
            </div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">{peptide.half_life}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 mb-1">
              <Syringe className="h-3.5 w-3.5 text-emerald-500" />
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Dosing</p>
            </div>
            <p className="text-sm font-bold text-slate-900 dark:text-white leading-tight">{peptide.dosing_range}</p>
          </div>
        </div>

        {/* Benefits */}
        <Section icon={<Shield className="h-4 w-4 text-emerald-500" />} title="Research Benefits">
          <ul className="space-y-2">
            {peptide.benefits.map((b, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-2 w-2 flex-shrink-0 rounded-full bg-emerald-500" />
                <span className="text-sm text-slate-700 dark:text-slate-300">{b}</span>
              </li>
            ))}
          </ul>
        </Section>

        {/* Injection sites */}
        <Section icon={<Syringe className="h-4 w-4 text-blue-500" />} title="Injection Sites">
          <div className="flex flex-wrap gap-2">
            {peptide.injection_sites.map(site => (
              <span key={site} className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                {site}
              </span>
            ))}
          </div>
        </Section>

        {/* Reconstitution */}
        <Section icon={<FlaskConical className="h-4 w-4 text-indigo-500" />} title="Reconstitution Guide">
          <div className="rounded-xl bg-indigo-50 p-3 dark:bg-indigo-950/30">
            <p className="text-sm text-indigo-800 dark:text-indigo-300 leading-relaxed">{peptide.reconstitution_guide}</p>
          </div>
        </Section>

        {/* Stacking notes */}
        {peptide.stacking_notes && (
          <Section icon={<Layers className="h-4 w-4 text-purple-500" />} title="Stacking Notes">
            <div className="rounded-xl bg-purple-50 p-3 dark:bg-purple-950/30">
              <p className="text-sm text-purple-800 dark:text-purple-300 leading-relaxed">{peptide.stacking_notes}</p>
            </div>
          </Section>
        )}

        {/* Scientific references */}
        {refs?.length > 0 && (
          <Section icon={<ExternalLink className="h-4 w-4 text-slate-500" />} title="Scientific References">
            <div className="space-y-2">
              {refs.map((ref, i) => (
                <a
                  key={i}
                  href={ref.pmid ? `https://pubmed.ncbi.nlm.nih.gov/${ref.pmid}` : '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-3 transition-colors hover:border-blue-300 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-900"
                >
                  <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
                    <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400">{i + 1}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-800 dark:text-slate-200 leading-snug">{ref.title}</p>
                    <div className="mt-1 flex items-center gap-2">
                      {ref.year && <span className="text-xs text-slate-400">{ref.year}</span>}
                      {ref.pmid && (
                        <span className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400">
                          <ExternalLink className="h-2.5 w-2.5" />PMID: {ref.pmid}
                        </span>
                      )}
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </Section>
        )}

        {/* Disclaimer */}
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-800 dark:bg-amber-950/30">
          <p className="text-xs text-amber-800 dark:text-amber-400 leading-relaxed">
            ⚕️ Research chemicals only — not for human consumption. Information is for educational purposes based on published literature. Consult a licensed physician before use.
          </p>
        </div>

        {/* Ask AI CTA */}
        <Link href={`/chat?peptide=${encodeURIComponent(peptide.name)}`}>
          <div className="flex items-center gap-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 p-4 text-white shadow-md">
            <MessageCircle className="h-6 w-6 flex-shrink-0" />
            <div>
              <p className="font-semibold">Ask Helix.Ai about {peptide.name}</p>
              <p className="text-xs text-blue-200">Get science-backed answers with citations</p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  )
}

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-2 mb-3">
        {icon}
        <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">{title}</h2>
      </div>
      {children}
    </div>
  )
}
