'use client'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { User, Mail, Save, Trash2, Download, UserX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import type { Profile } from '@/types/database'


const profileSchema = z.object({
  full_name: z.string().optional(),
  age: z.number().min(18).max(120).optional().nullable(),
  weight_kg: z.number().min(30).max(300).optional().nullable(),
  goals: z.string().max(500).optional().nullable(),
  experience_level: z.enum(['beginner', 'intermediate', 'advanced']).optional().nullable(),
  notification_email: z.boolean(),
  notification_push: z.boolean(),
})

type ProfileFormData = z.infer<typeof profileSchema>

export function ProfileForm({ userId, email, profile }: { userId: string; email: string; profile: Profile | null }) {
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  const { register, handleSubmit, setValue, watch } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: profile?.full_name ?? '',
      age: profile?.age ?? null,
      weight_kg: profile?.weight_kg ?? null,
      goals: profile?.goals ?? '',
      experience_level: profile?.experience_level ?? null,
      notification_email: profile?.notification_email ?? true,
      notification_push: profile?.notification_push ?? false,
    },
  })

  const notifEmail = watch('notification_email')
  const notifPush = watch('notification_push')

  const isGuest = userId === 'guest'

  const onSubmit = async (data: ProfileFormData) => {
    setIsLoading(true)
    if (isGuest) {
      localStorage.setItem('pepapp_profile', JSON.stringify(data))
      toast({ title: 'Settings saved locally', description: 'Sign in to sync across devices.' })
    } else {
      try {
        const { createClient } = await import('@/lib/supabase/client')
        const supabase = createClient()
        const { error } = await supabase.from('profiles').upsert({ id: userId, ...data, updated_at: new Date().toISOString() })
        if (error) throw error
        toast({ variant: 'success', title: 'Profile saved!', description: 'Your settings have been updated.' })
      } catch {
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to save profile.' })
      }
    }
    setIsLoading(false)
  }

  const handleDeleteAccount = async () => {
    if (!confirm('Are you sure? This will permanently delete all your data and cannot be undone.')) return
    if (isGuest) {
      localStorage.removeItem('pepapp_injection_logs')
      localStorage.removeItem('pepapp_reminders')
      localStorage.removeItem('pepapp_journal')
      localStorage.removeItem('pepapp_profile')
      window.location.href = '/'
      return
    }
    try {
      const { createClient } = await import('@/lib/supabase/client')
      const supabase = createClient()
      await Promise.all([
        supabase.from('injection_logs').delete().eq('user_id', userId),
        supabase.from('chat_sessions').delete().eq('user_id', userId),
        supabase.from('reminders').delete().eq('user_id', userId),
        supabase.from('profiles').delete().eq('id', userId),
      ])
      await supabase.auth.signOut()
    } catch {}
    window.location.href = '/'
  }

  const handleExportData = async () => {
    if (isGuest) {
      const logs = JSON.parse(localStorage.getItem('pepapp_injection_logs') ?? '[]')
      const reminders = JSON.parse(localStorage.getItem('pepapp_reminders') ?? '[]')
      const journal = JSON.parse(localStorage.getItem('pepapp_journal') ?? '[]')
      const exportData = { injection_logs: logs, reminders, journal }
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a'); a.href = url; a.download = 'helix-ai-data.json'; a.click()
      URL.revokeObjectURL(url)
      toast({ title: 'Data exported' })
      return
    }
    const { createClient } = await import('@/lib/supabase/client')
    const supabase = createClient()
    const [{ data: logs }, { data: sessions }, { data: reminders }] = await Promise.all([
      supabase.from('injection_logs').select('*').eq('user_id', userId),
      supabase.from('chat_sessions').select('*').eq('user_id', userId),
      supabase.from('reminders').select('*').eq('user_id', userId),
    ])
    const exportData = { profile, injection_logs: logs, chat_sessions: sessions, reminders }
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = 'helix-ai-data.json'; a.click()
    URL.revokeObjectURL(url)
    toast({ title: 'Data exported', description: 'Your data has been downloaded.' })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="mb-2">
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Profile & Settings</h1>
        <p className="text-xs text-slate-500">Personalise your AI recommendations</p>
      </div>

      {isGuest && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-400">
          <UserX className="h-3.5 w-3.5 flex-shrink-0" />
          Guest mode — settings saved locally. Sign in to sync across devices.
        </div>
      )}

      {/* Account info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><User className="h-5 w-5" />Personal Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Email</Label>
            <div className="relative mt-1">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input value={email} disabled className="pl-9 bg-slate-50 dark:bg-slate-800" />
            </div>
          </div>
          <div>
            <Label>Full Name</Label>
            <Input {...register('full_name')} placeholder="Your name" className="mt-1" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Age</Label>
              <Input type="number" {...register('age', { valueAsNumber: true })} placeholder="25" className="mt-1" min={18} max={120} />
            </div>
            <div>
              <Label>Weight (kg)</Label>
              <Input type="number" {...register('weight_kg', { valueAsNumber: true })} placeholder="80" className="mt-1" min={30} max={300} />
            </div>
          </div>
          <div>
            <Label>Experience Level</Label>
            <Select onValueChange={v => setValue('experience_level', v as Profile['experience_level'])} defaultValue={profile?.experience_level ?? undefined}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select level..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="beginner">Beginner (new to peptides)</SelectItem>
                <SelectItem value="intermediate">Intermediate (1-2 years)</SelectItem>
                <SelectItem value="advanced">Advanced (3+ years)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Goals</Label>
            <Input {...register('goals')} placeholder="e.g. injury recovery, anti-aging, body composition..." className="mt-1" />
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <CardTitle>Notification Preferences</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-slate-900 dark:text-slate-100">Email reminders</p>
              <p className="text-sm text-slate-500">Daily summary and shot reminders via email</p>
            </div>
            <Switch checked={notifEmail} onCheckedChange={v => setValue('notification_email', v)} />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-slate-900 dark:text-slate-100">Push notifications</p>
              <p className="text-sm text-slate-500">Browser notifications when shots are due</p>
            </div>
            <Switch checked={notifPush} onCheckedChange={v => setValue('notification_push', v)} />
          </div>
        </CardContent>
      </Card>

      <Button type="submit" disabled={isLoading} className="w-full">
        <Save className="h-4 w-4" />
        {isLoading ? 'Saving...' : 'Save Profile'}
      </Button>

      {/* GDPR */}
      <Card className="border-slate-200 dark:border-slate-800">
        <CardHeader>
          <CardTitle className="text-base">Data & Privacy</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button type="button" variant="outline" className="w-full gap-2" onClick={handleExportData}>
            <Download className="h-4 w-4" />Export My Data (GDPR)
          </Button>
          <Button type="button" variant="destructive" className="w-full gap-2" onClick={handleDeleteAccount}>
            <Trash2 className="h-4 w-4" />Delete Account & All Data
          </Button>
        </CardContent>
      </Card>
    </form>
  )
}
