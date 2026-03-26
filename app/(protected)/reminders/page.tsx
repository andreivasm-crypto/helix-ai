export const dynamic = 'force-dynamic'
import { RemindersManager } from '@/components/reminders/reminders-manager'
import type { Reminder } from '@/types/database'
import { PEPTIDE_SEED_DATA } from '@/lib/peptides-data'

export const metadata = { title: 'Reminders — Helix.Ai' }

export default async function RemindersPage() {
  let userId = 'guest'
  let reminders: Reminder[] = []
  let peptideOptions: string[] = PEPTIDE_SEED_DATA.map(p => p.name)

  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    try {
      const { createClient } = await import('@/lib/supabase/server')
      const supabase = await createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (user) {
        userId = user.id
        const [{ data: remindersRaw }, { data: peptidesRaw }] = await Promise.all([
          supabase.from('reminders').select('*').eq('user_id', user.id).order('next_shot'),
          supabase.from('peptide_library').select('name').order('name'),
        ])
        reminders = (remindersRaw ?? []) as Reminder[]
        if (peptidesRaw && peptidesRaw.length > 0) {
          peptideOptions = (peptidesRaw as Array<{ name: string }>).map(p => p.name)
        }
      }
    } catch {}
  }

  return (
    <div className="px-4 py-4">
      <RemindersManager userId={userId} initialReminders={reminders} peptideOptions={peptideOptions} />
    </div>
  )
}
