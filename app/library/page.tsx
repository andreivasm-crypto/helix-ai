export const dynamic = 'force-dynamic'
// Public library page (no auth required)
import Link from 'next/link'
import { Syringe, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LibrarySearch } from '@/components/library/library-search'
import type { PeptideLibrary } from '@/types/database'
import { PEPTIDE_SEED_DATA } from '@/lib/peptides-data'

export const metadata = { title: 'Peptide Library — Helix.Ai' }

export default async function PublicLibraryPage() {
  let peptides: PeptideLibrary[] = []

  // Try Supabase first, fall back to hardcoded seed data
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    try {
      const { createClient } = await import('@/lib/supabase/server')
      const supabase = await createClient()
      const { data: raw } = await supabase.from('peptide_library').select('*').order('name')
      if (raw && raw.length > 0) {
        peptides = raw as PeptideLibrary[]
      }
    } catch {}
  }

  // Fall back to hardcoded data if Supabase not set up or empty
  if (peptides.length === 0) {
    peptides = PEPTIDE_SEED_DATA.map((p, i) => ({
      id: String(i + 1),
      created_at: new Date().toISOString(),
      ...p,
    })) as PeptideLibrary[]
  }

  const categories = [...new Set(peptides.map((p: PeptideLibrary) => p.category))]

  return (
    <div className="min-h-full bg-slate-50 dark:bg-slate-950">
      <nav className="flex items-center justify-between px-4 py-4 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600">
            <Syringe className="h-4 w-4 text-white" />
          </div>
          <span className="font-bold text-slate-900 dark:text-white text-sm">Helix.Ai</span>
        </Link>
        <Link href="/auth">
          <Button size="sm" className="gap-1 h-8 text-xs">Sign in <ArrowRight className="h-3 w-3" /></Button>
        </Link>
      </nav>
      <div className="px-4 py-4">
        <LibrarySearch peptides={peptides} categories={categories} />
      </div>
    </div>
  )
}
