export const dynamic = 'force-dynamic'
import { ProfileForm } from '@/components/profile/profile-form'
import type { Profile } from '@/types/database'

export const metadata = { title: 'Profile — Helix.Ai' }

export default async function ProfilePage() {
  let userId = 'guest'
  let email = ''
  let profile: Profile | null = null

  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    try {
      const { createClient } = await import('@/lib/supabase/server')
      const supabase = await createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        userId = user.id
        email = user.email ?? ''
        const { data: raw } = await supabase.from('profiles').select('*').eq('id', user.id).single()
        profile = raw as Profile | null
      }
    } catch {}
  }

  return (
    <div className="px-4 py-4">
      <ProfileForm userId={userId} email={email} profile={profile} />
    </div>
  )
}
