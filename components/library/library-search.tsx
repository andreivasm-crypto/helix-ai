'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Search, FlaskConical, ChevronRight, Clock, Syringe } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import type { PeptideLibrary } from '@/types/database'

const CATEGORY_COLORS: Record<string, 'default' | 'secondary' | 'success' | 'warning' | 'outline' | 'destructive'> = {
  'Healing & Recovery': 'success',
  'Growth Hormone': 'default',
  'Metabolic & Weight Loss': 'warning',
  'Nootropic & CNS': 'secondary',
  'Anti-Aging & Skin': 'outline',
  'Immune Support': 'secondary',
  'Anti-Aging & Longevity': 'outline',
}

export function LibrarySearch({ peptides, categories }: { peptides: PeptideLibrary[]; categories: string[] }) {
  const [query, setQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('All')

  const filtered = peptides.filter(p => {
    const matchesQuery = !query || p.name.toLowerCase().includes(query.toLowerCase()) || p.description.toLowerCase().includes(query.toLowerCase())
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory
    return matchesQuery && matchesCategory
  })

  return (
    <div>
      {/* Header */}
      <div className="mb-4">
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Peptide Library</h1>
        <p className="text-xs text-slate-500">{peptides.length} peptides — tap any to read full research overview</p>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search peptides..." className="pl-9 h-10" />
      </div>

      {/* Category pills */}
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {['All', ...categories].map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`flex-shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
              selectedCategory === cat
                ? 'bg-blue-600 text-white shadow'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <FlaskConical className="mb-3 h-12 w-12 text-slate-300" />
          <p className="text-slate-500">No peptides found.</p>
        </div>
      )}

      {/* List */}
      <div className="space-y-2">
        {filtered.map(peptide => (
          <Link key={peptide.id} href={`/library/${peptide.slug}`}>
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm transition-all hover:border-blue-300 hover:shadow-md active:scale-[0.99] dark:border-slate-800 dark:bg-slate-900">
              <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600">
                <FlaskConical className="h-5 w-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="font-semibold text-slate-900 dark:text-white text-sm">{peptide.name}</p>
                  <Badge variant={CATEGORY_COLORS[peptide.category] ?? 'secondary'} className="text-[10px] px-1.5 py-0">{peptide.category}</Badge>
                </div>
                <p className="text-xs text-slate-500 line-clamp-1">{peptide.description}</p>
                <div className="mt-1 flex items-center gap-3 text-xs text-slate-400">
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{peptide.half_life}</span>
                  <span className="flex items-center gap-1"><Syringe className="h-3 w-3" />{peptide.dosing_range.split('(')[0].trim()}</span>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 flex-shrink-0 text-slate-300" />
            </div>
          </Link>
        ))}
      </div>

      {filtered.length > 0 && (
        <p className="mt-4 text-center text-xs text-slate-400">{filtered.length} peptide{filtered.length !== 1 ? 's' : ''} shown</p>
      )}
    </div>
  )
}
