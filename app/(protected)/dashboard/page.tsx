import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Activity, Bell, FlaskConical, Plus, ChevronRight, Syringe, MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDateTime } from '@/lib/utils'
import type { InjectionLog, Reminder, Profile } from '@/types/database'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  let user = null
  let profile: Profile | null = null
  let logs: InjectionLog[] | null = null
  let reminders: Reminder[] | null = null
  let monthCount = 0

  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    const supabase = await createClient()
    const { data: { user: u } } = await supabase.auth.getUser()
    user = u

    if (user) {
      const [{ data: p }, { data: l }, { data: r }] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('injection_logs').select('*').eq('user_id', user.id).order('logged_at', { ascending: false }).limit(5),
        supabase.from('reminders').select('*').eq('user_id', user.id).eq('enabled', true).order('next_shot').limit(3),
      ])
      profile = p as Profile | null
      logs = l as InjectionLog[] | null
      reminders = r as Reminder[] | null

      const startOfMonth = new Date()
      startOfMonth.setDate(1)
      startOfMonth.setHours(0, 0, 0, 0)
      const { count } = await supabase
        .from('injection_logs')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .gte('logged_at', startOfMonth.toISOString())
      monthCount = count ?? 0
    }
  }

  const nextReminder = reminders?.[0]
  const firstName = profile?.full_name?.split(' ')[0] ?? user?.email?.split('@')[0] ?? 'Researcher'
  const isGuest = !user

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6 pb-24 md:pb-8">
      {/* Guest banner */}
      {isGuest && (
        <div className="mb-6 flex items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 p-4 text-white shadow-lg">
          <div>
            <p className="font-semibold">You&apos;re in preview mode</p>
            <p className="text-sm text-blue-100">Sign up to save your data and use AI chat</p>
          </div>
          <Link href="/auth">
            <Button size="sm" className="bg-white text-blue-700 hover:bg-blue-50 flex-shrink-0">Sign Up</Button>
          </Link>
        </div>
      )}

      {/* Welcome */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Welcome{isGuest ? '' : `, ${firstName}`} 👋
          </h1>
        </div>
        <Link href="/track">
          <Button variant="gradient" size="sm">
            <Plus className="h-4 w-4" />Log Shot
          </Button>
        </Link>
      </div>

      {/* Next shot alert */}
      {nextReminder && new Date(nextReminder.next_shot) <= new Date(Date.now() + 24 * 60 * 60 * 1000) && (
        <div className="mb-6 flex items-center gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-950/30">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-blue-600">
            <Syringe className="h-5 w-5 text-white" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-blue-900 dark:text-blue-100">Shot due today</p>
            <p className="text-sm text-blue-700 dark:text-blue-300">
              {nextReminder.peptide_name} — {nextReminder.time_of_day}
            </p>
          </div>
          <Link href="/reminders">
            <Button size="sm" variant="outline" className="border-blue-300 text-blue-700 hover:bg-blue-100">View</Button>
          </Link>
        </div>
      )}

      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-3">
        <Link href="/track"><StatCard title="Shots This Month" value={monthCount} icon={Syringe} color="blue" /></Link>
        <Link href="/reminders"><StatCard title="Active Reminders" value={reminders?.length ?? 0} icon={Bell} color="orange" /></Link>
        <Link href="/library"><StatCard title="Peptides Used" value={
          new Set((logs ?? []).flatMap(l => (l.peptides as Array<{ name: string }>).map(p => p.name))).size
        } icon={FlaskConical} color="purple" /></Link>
        <Link href="/journal"><StatCard title="Journal Entries" value={0} icon={Activity} color="emerald" /></Link>
      </div>

      {/* Quick actions — only things NOT already in bottom nav */}
      <div className="mb-6 grid grid-cols-2 gap-3">
        {QUICK_ACTIONS.map(action => (
          <Link key={action.href} href={action.href}>
            <div className={`group flex flex-col gap-2 rounded-2xl border p-4 shadow-sm transition-all hover:shadow-md cursor-pointer ${action.borderColor} bg-white dark:bg-slate-900`}>
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${action.iconBg}`}>
                <action.icon className={`h-5 w-5 ${action.iconColor}`} />
              </div>
              <div>
                <p className="font-semibold text-slate-900 dark:text-slate-100 text-sm">{action.label}</p>
                <p className="text-xs text-slate-500">{action.desc}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent logs */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base">Recent Injections</CardTitle>
          <Link href="/track">
            <Button variant="ghost" size="sm" className="gap-1 text-blue-600 dark:text-blue-400 text-xs">
              View all <ChevronRight className="h-3 w-3" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {!logs || logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Activity className="mb-3 h-10 w-10 text-slate-300 dark:text-slate-600" />
              <p className="text-sm text-slate-500">No injections logged yet</p>
              <Link href="/track" className="mt-3">
                <Button size="sm">Log your first injection</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {(logs as InjectionLog[]).map(log => (
                <div key={log.id} className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
                    <Syringe className="h-4 w-4 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                      {(log.peptides as Array<{ name: string; dose_mg: number; unit: string }>).map(p => `${p.name} ${p.dose_mg}${p.unit}`).join(', ')}
                    </p>
                    <p className="text-xs text-slate-500">{formatDateTime(log.logged_at)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function StatCard({ title, value, icon: Icon, color }: { title: string; value: number; icon: React.ElementType; color: string }) {
  const colors: Record<string, string> = {
    blue: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
    orange: 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400',
    emerald: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400',
    purple: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
  }
  return (
    <Card className="transition-all active:scale-95 hover:shadow-md cursor-pointer">
      <CardContent className="pt-4 pb-4">
        <div className={`mb-2 inline-flex h-9 w-9 items-center justify-center rounded-xl ${colors[color]}`}>
          <Icon className="h-4 w-4" />
        </div>
        <p className="text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">{title}</p>
      </CardContent>
    </Card>
  )
}

const QUICK_ACTIONS = [
  { href: '/chat', label: 'AI Chat', desc: 'Ask anything', icon: MessageCircle, borderColor: 'border-slate-200 dark:border-slate-800', iconBg: 'bg-blue-100 dark:bg-blue-900/30', iconColor: 'text-blue-600 dark:text-blue-400' },
  { href: '/library', label: 'Peptide Library', desc: 'Browse peptides', icon: FlaskConical, borderColor: 'border-slate-200 dark:border-slate-800', iconBg: 'bg-indigo-100 dark:bg-indigo-900/30', iconColor: 'text-indigo-600 dark:text-indigo-400' },
  { href: '/reminders', label: 'Reminders', desc: 'Schedule shots', icon: Bell, borderColor: 'border-slate-200 dark:border-slate-800', iconBg: 'bg-orange-100 dark:bg-orange-900/30', iconColor: 'text-orange-600 dark:text-orange-400' },
  { href: '/profile', label: 'Profile', desc: 'Settings & goals', icon: FlaskConical,borderColor: 'border-slate-200 dark:border-slate-800', iconBg: 'bg-emerald-100 dark:bg-emerald-900/30', iconColor: 'text-emerald-600 dark:text-emerald-400' },
]
