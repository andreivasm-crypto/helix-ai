import { createClient } from '@/lib/supabase/server'
import { JournalView } from '@/components/journal/journal-view'
import type { JournalEntry } from '@/types/database'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Progress Journal — Helix.Ai' }

export default async function JournalPage() {
  let entries: JournalEntry[] = []
  let userId: string | undefined

  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    userId = user?.id
    if (user) {
      const { data } = await supabase
        .from('journal_entries')
        .select('*')
        .eq('user_id', user.id)
        .order('entry_date', { ascending: false })
      entries = (data ?? []) as JournalEntry[]
    }
  }

  return (
    <div className="flex flex-col pb-24">
      <JournalView userId={userId} initialEntries={entries} />
    </div>
  )
}
