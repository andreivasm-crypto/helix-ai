'use client'
import { useState, useEffect } from 'react'
import { Plus, Bell, BellOff, Trash2, Clock, Calendar, UserX } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { addDays, addWeeks } from 'date-fns'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { formatDate } from '@/lib/utils'
import type { Reminder } from '@/types/database'

const LS_KEY = 'pepapp_reminders'

const FREQUENCIES: Record<string, string> = {
  daily: 'Every day',
  eod: 'Every other day',
  twice_weekly: 'Twice a week',
  weekly: 'Weekly',
}

const reminderSchema = z.object({
  peptide_name: z.string().min(1, 'Select a peptide'),
  frequency: z.enum(['daily', 'eod', 'twice_weekly', 'weekly', 'custom']),
  time_of_day: z.string().min(1, 'Set a time'),
  notes: z.string().optional(),
})

type ReminderForm = z.infer<typeof reminderSchema>

function getNextShot(frequency: string, timeOfDay: string): string {
  const now = new Date()
  const [hours, minutes] = timeOfDay.split(':').map(Number)
  let next = new Date()
  next.setHours(hours, minutes, 0, 0)
  if (next <= now) {
    switch (frequency) {
      case 'daily': next = addDays(next, 1); break
      case 'eod': next = addDays(next, 2); break
      case 'twice_weekly': next = addDays(next, 3); break
      case 'weekly': next = addWeeks(next, 1); break
      default: next = addDays(next, 1)
    }
  }
  return next.toISOString()
}

interface Props {
  userId: string
  initialReminders: Reminder[]
  peptideOptions: string[]
}

export function RemindersManager({ userId, initialReminders, peptideOptions }: Props) {
  const isGuest = userId === 'guest'
  const [reminders, setReminders] = useState<Reminder[]>(initialReminders)
  const [showForm, setShowForm] = useState(false)
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>('default')
  const { toast } = useToast()

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setNotifPermission(Notification.permission)
    }
    if (isGuest) {
      try {
        const stored = localStorage.getItem(LS_KEY)
        if (stored) setReminders(JSON.parse(stored))
      } catch {}
    }
  }, [isGuest])

  const requestNotifications = async () => {
    if ('Notification' in window) {
      const perm = await Notification.requestPermission()
      setNotifPermission(perm)
      if (perm === 'granted') {
        toast({ title: 'Notifications enabled!', description: 'You will receive shot reminders.' })
      }
    }
  }

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<ReminderForm>({
    resolver: zodResolver(reminderSchema),
    defaultValues: { frequency: 'daily', time_of_day: '08:00' },
  })

  const onSubmit = async (data: ReminderForm) => {
    const next_shot = getNextShot(data.frequency, data.time_of_day)

    const newReminder: Reminder = {
      id: crypto.randomUUID(),
      user_id: userId,
      peptide_name: data.peptide_name,
      frequency: data.frequency,
      time_of_day: data.time_of_day,
      next_shot,
      enabled: true,
      custom_days: null,
      notes: data.notes ?? null,
      created_at: new Date().toISOString(),
    }

    if (isGuest) {
      const updated = [...reminders, newReminder]
      setReminders(updated)
      localStorage.setItem(LS_KEY, JSON.stringify(updated))
    } else {
      try {
        const { createClient } = await import('@/lib/supabase/client')
        const supabase = createClient()
        const { data: saved, error } = await supabase.from('reminders').insert({
          user_id: userId,
          peptide_name: data.peptide_name,
          frequency: data.frequency,
          time_of_day: data.time_of_day,
          next_shot,
          enabled: true,
          custom_days: null,
          notes: data.notes ?? null,
        }).select().single()
        if (error) throw error
        setReminders(prev => [...prev, saved as Reminder])
      } catch {
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to create reminder.' })
        return
      }
    }

    setShowForm(false)
    reset()
    toast({ title: 'Reminder created!', description: isGuest ? `Saved locally. Sign in to sync.` : `Shot reminder for ${data.peptide_name} set.` })

    // Schedule browser notification
    if (notifPermission === 'granted') {
      const ms = new Date(next_shot).getTime() - Date.now()
      if (ms > 0 && ms < 24 * 60 * 60 * 1000) {
        setTimeout(() => {
          new Notification('Helix.Ai — Shot Reminder', {
            body: `Time for your ${data.peptide_name} injection!`,
            icon: '/icon-192.png',
          })
        }, ms)
      }
    }
  }

  const toggleEnabled = async (id: string, enabled: boolean) => {
    if (isGuest) {
      const updated = reminders.map(r => r.id === id ? { ...r, enabled } : r)
      setReminders(updated)
      localStorage.setItem(LS_KEY, JSON.stringify(updated))
    } else {
      const { createClient } = await import('@/lib/supabase/client')
      const supabase = createClient()
      await supabase.from('reminders').update({ enabled }).eq('id', id)
      setReminders(prev => prev.map(r => r.id === id ? { ...r, enabled } : r))
    }
  }

  const handleDelete = async (id: string) => {
    if (isGuest) {
      const updated = reminders.filter(r => r.id !== id)
      setReminders(updated)
      localStorage.setItem(LS_KEY, JSON.stringify(updated))
    } else {
      const { createClient } = await import('@/lib/supabase/client')
      const supabase = createClient()
      await supabase.from('reminders').delete().eq('id', id)
      setReminders(prev => prev.filter(r => r.id !== id))
    }
    toast({ title: 'Reminder deleted' })
  }

  return (
    <div>
      <div className="mb-4">
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Shot Reminders</h1>
        <p className="text-xs text-slate-500">Never miss a dose — set up browser notifications</p>
      </div>

      {isGuest && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-400">
          <UserX className="h-3.5 w-3.5 flex-shrink-0" />
          Guest mode — reminders saved locally. Sign in to sync across devices.
        </div>
      )}

      {/* Notification permission banner */}
      {notifPermission !== 'granted' && (
        <div className="mb-4 flex items-center justify-between rounded-2xl border border-blue-200 bg-blue-50 p-3 dark:border-blue-800 dark:bg-blue-950/30">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <div>
              <p className="text-sm font-medium text-blue-900 dark:text-blue-100">Enable push notifications</p>
              <p className="text-xs text-blue-700 dark:text-blue-300">Get browser alerts when your shot is due</p>
            </div>
          </div>
          <Button size="sm" className="h-7 text-xs" onClick={requestNotifications}>Enable</Button>
        </div>
      )}

      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-slate-500">{reminders.length} reminder{reminders.length !== 1 ? 's' : ''}</p>
        <Button size="sm" className="h-8 text-xs" onClick={() => setShowForm(true)}>
          <Plus className="h-3.5 w-3.5" />Add Reminder
        </Button>
      </div>

      {reminders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 py-12 text-center dark:border-slate-700">
          <Bell className="mb-3 h-10 w-10 text-slate-300" />
          <p className="text-sm text-slate-500">No reminders set</p>
          <Button className="mt-4" size="sm" onClick={() => setShowForm(true)}>Create your first reminder</Button>
        </div>
      ) : (
        <div className="space-y-2">
          {reminders.map(reminder => (
            <Card key={reminder.id} className={!reminder.enabled ? 'opacity-60' : ''}>
              <CardContent className="flex items-center gap-3 py-3">
                <div className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl ${reminder.enabled ? 'bg-blue-100 dark:bg-blue-900/30' : 'bg-slate-100 dark:bg-slate-800'}`}>
                  {reminder.enabled
                    ? <Bell className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    : <BellOff className="h-4 w-4 text-slate-400" />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{reminder.peptide_name}</p>
                    <Badge variant="secondary" className="text-xs">{FREQUENCIES[reminder.frequency] ?? reminder.frequency}</Badge>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{reminder.time_of_day}</span>
                    <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />Next: {formatDate(reminder.next_shot)}</span>
                  </div>
                  {reminder.notes && <p className="mt-0.5 text-xs text-slate-500">{reminder.notes}</p>}
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <Switch checked={reminder.enabled} onCheckedChange={v => toggleEnabled(reminder.id, v)} />
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(reminder.id)} className="h-7 w-7 text-slate-400 hover:text-red-500">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>New Shot Reminder</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            <div>
              <Label className="text-xs">Peptide</Label>
              <Select onValueChange={v => setValue('peptide_name', v)}>
                <SelectTrigger className="mt-1 h-8 text-sm">
                  <SelectValue placeholder="Select peptide..." />
                </SelectTrigger>
                <SelectContent>
                  {peptideOptions.map(p => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.peptide_name && <p className="mt-1 text-xs text-red-500">{errors.peptide_name.message}</p>}
            </div>

            <div>
              <Label className="text-xs">Frequency</Label>
              <Select onValueChange={v => setValue('frequency', v as ReminderForm['frequency'])} defaultValue="daily">
                <SelectTrigger className="mt-1 h-8 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(FREQUENCIES).map(([val, label]) => (
                    <SelectItem key={val} value={val}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs">Time of day</Label>
              <Input type="time" {...register('time_of_day')} className="mt-1 h-8 text-sm" />
              {errors.time_of_day && <p className="mt-1 text-xs text-red-500">{errors.time_of_day.message}</p>}
            </div>

            <div>
              <Label className="text-xs">Notes (optional)</Label>
              <Input {...register('notes')} placeholder="e.g. with food, morning only" className="mt-1 h-8 text-sm" />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="outline" size="sm" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit" size="sm">Create Reminder</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
