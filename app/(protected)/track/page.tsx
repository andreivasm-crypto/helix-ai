export const dynamic = 'force-dynamic'
import { InjectionTracker } from '@/components/track/injection-tracker'
import type { InjectionLog } from '@/types/database'
import { PEPTIDE_SEED_DATA } from '@/lib/peptides-data'

export const metadata = { title: 'Injection Tracker — Helix.Ai' }

export default async function TrackPage() {
  let userId = 'guest'
  let logs: InjectionLog[] = []
  let peptideOptions: string[] = PEPTIDE_SEED_DATA.map(p => p.name)

  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    try {
      const { createClient } = await import('@/lib/supabase/server')
      const supabase = await createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (user) {
        userId = user.id
        const [{ data: logsRaw }, { data: peptidesRaw }] = await Promise.all([
          supabase.from('injection_logs').select('*').eq('user_id', user.id).order('logged_at', { ascending: false }),
          supabase.from('peptide_library').select('name').order('name'),
        ])
        logs = (logsRaw ?? []) as InjectionLog[]
        if (peptidesRaw && peptidesRaw.length > 0) {
          peptideOptions = (peptidesRaw as Array<{ name: string }>).map(p => p.name)
        }
      }
    } catch {}
  }

  return (
    <div className="px-4 py-4">
      <InjectionTracker userId={userId} initialLogs={logs} peptideOptions={peptideOptions} />
    </div>
  )
}
