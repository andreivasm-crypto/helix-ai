'use client'
import { useState, useEffect } from 'react'
import { Plus, Syringe, Trash2, Download, Calculator, UserX } from 'lucide-react'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { format } from 'date-fns'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/hooks/use-toast'
import { formatDateTime } from '@/lib/utils'
import { calculateReconstitution } from '@/lib/reconstitution'
import type { InjectionLog, InjectionPeptide } from '@/types/database'

const INJECTION_SITES = [
  'Abdomen (subcutaneous)', 'Thigh (subcutaneous)', 'Upper arm (subcutaneous)',
  'Glute (intramuscular)', 'Deltoid (intramuscular)', 'Quad (intramuscular)', 'Intranasal'
]

const LS_KEY = 'pepapp_injection_logs'

const logSchema = z.object({
  logged_at: z.string().min(1, 'Date required'),
  injection_site: z.string().min(1, 'Site required'),
  notes: z.string().optional(),
  peptides: z.array(z.object({
    name: z.string().min(1, 'Peptide name required'),
    dose_mg: z.number().positive('Dose must be positive'),
    unit: z.enum(['mg', 'mcg', 'iu']),
  })).min(1, 'Add at least one peptide'),
})

type LogForm = z.infer<typeof logSchema>

interface Props {
  userId: string
  initialLogs: InjectionLog[]
  peptideOptions: string[]
}

export function InjectionTracker({ userId, initialLogs, peptideOptions }: Props) {
  const isGuest = userId === 'guest'
  const [logs, setLogs] = useState<InjectionLog[]>(initialLogs)
  const [showForm, setShowForm] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()

  // Load guest logs from localStorage on mount
  useEffect(() => {
    if (isGuest) {
      try {
        const stored = localStorage.getItem(LS_KEY)
        if (stored) setLogs(JSON.parse(stored))
      } catch {}
    }
  }, [isGuest])

  // Reconstitution calculator state
  const [calcVialMg, setCalcVialMg] = useState(5)
  const [calcBwMl, setCalcBwMl] = useState(2)
  const [calcDoseMcg, setCalcDoseMcg] = useState(250)
  const calcResult = calculateReconstitution(calcVialMg, calcBwMl, calcDoseMcg)

  const { register, handleSubmit, control, setValue, reset, formState: { errors } } = useForm<LogForm>({
    resolver: zodResolver(logSchema),
    defaultValues: {
      logged_at: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
      peptides: [{ name: '', dose_mg: 0, unit: 'mcg' }],
    },
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'peptides' })

  const onSubmit = async (data: LogForm) => {
    setIsSubmitting(true)
    try {
      const newLog: InjectionLog = {
        id: crypto.randomUUID(),
        user_id: userId,
        logged_at: new Date(data.logged_at).toISOString(),
        injection_site: data.injection_site,
        notes: data.notes ?? null,
        peptides: data.peptides as unknown as InjectionLog['peptides'],
        photo_url: null,
        created_at: new Date().toISOString(),
      }

      if (isGuest) {
        const updated = [newLog, ...logs]
        setLogs(updated)
        localStorage.setItem(LS_KEY, JSON.stringify(updated))
      } else {
        const { createClient } = await import('@/lib/supabase/client')
        const supabase = createClient()
        const { data: saved, error } = await supabase.from('injection_logs').insert({
          user_id: userId,
          logged_at: newLog.logged_at,
          injection_site: data.injection_site,
          notes: data.notes ?? null,
          peptides: data.peptides,
          photo_url: null,
        }).select().single()
        if (error) throw error
        setLogs(prev => [saved as InjectionLog, ...prev])
      }

      setShowForm(false)
      reset()
      toast({ title: 'Injection logged!', description: isGuest ? 'Saved locally (sign in to sync).' : 'Your injection has been recorded.' })
    } catch {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to save log. Please try again.' })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (isGuest) {
      const updated = logs.filter(l => l.id !== id)
      setLogs(updated)
      localStorage.setItem(LS_KEY, JSON.stringify(updated))
    } else {
      const { createClient } = await import('@/lib/supabase/client')
      const supabase = createClient()
      await supabase.from('injection_logs').delete().eq('id', id)
      setLogs(prev => prev.filter(l => l.id !== id))
    }
    toast({ title: 'Log deleted' })
  }

  const exportCsv = () => {
    const rows = [
      ['Date', 'Peptides', 'Dose', 'Site', 'Notes'],
      ...logs.map(l => [
        formatDateTime(l.logged_at),
        (l.peptides as unknown as InjectionPeptide[]).map(p => p.name).join(' + '),
        (l.peptides as unknown as InjectionPeptide[]).map(p => `${p.dose_mg}${p.unit}`).join(' + '),
        l.injection_site,
        l.notes ?? '',
      ])
    ]
    const csv = rows.map(r => r.map(cell => `"${cell}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'injection-log.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div>
      <div className="mb-4">
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Injection Tracker</h1>
        <p className="text-xs text-slate-500">Log and review your injection history</p>
      </div>

      {isGuest && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-400">
          <UserX className="h-3.5 w-3.5 flex-shrink-0" />
          Guest mode — logs saved locally. Sign in to sync across devices.
        </div>
      )}

      <Tabs defaultValue="logs">
        <TabsList className="mb-4 w-full">
          <TabsTrigger value="logs" className="flex-1">Injection Logs</TabsTrigger>
          <TabsTrigger value="calc" className="flex-1">Reconstitution Calc</TabsTrigger>
        </TabsList>

        <TabsContent value="logs">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm text-slate-500">{logs.length} injection{logs.length !== 1 ? 's' : ''}</p>
            <div className="flex gap-2">
              {logs.length > 0 && (
                <Button variant="outline" size="sm" onClick={exportCsv} className="h-8 text-xs">
                  <Download className="h-3.5 w-3.5" />CSV
                </Button>
              )}
              <Button size="sm" onClick={() => setShowForm(true)} className="h-8 text-xs">
                <Plus className="h-3.5 w-3.5" />Log Injection
              </Button>
            </div>
          </div>

          {logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 py-12 text-center dark:border-slate-700">
              <Syringe className="mb-3 h-10 w-10 text-slate-300" />
              <p className="text-sm text-slate-500">No injections logged yet</p>
              <Button className="mt-4" size="sm" onClick={() => setShowForm(true)}>Log your first injection</Button>
            </div>
          ) : (
            <div className="space-y-2">
              {logs.map(log => (
                <Card key={log.id}>
                  <CardContent className="flex items-start gap-3 py-3">
                    <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-900/30">
                      <Syringe className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap gap-1 mb-1">
                        {(log.peptides as unknown as InjectionPeptide[]).map((p, i) => (
                          <Badge key={i} variant="secondary" className="text-xs">{p.name} {p.dose_mg}{p.unit}</Badge>
                        ))}
                      </div>
                      <p className="text-xs text-slate-500">{formatDateTime(log.logged_at)} · {log.injection_site}</p>
                      {log.notes && <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">{log.notes}</p>}
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(log.id)} className="h-7 w-7 flex-shrink-0 text-slate-400 hover:text-red-500">
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="calc">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Calculator className="h-4 w-4 text-blue-600" />
                Reconstitution Calculator
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 grid-cols-3">
                <div>
                  <Label className="text-xs">Vial (mg)</Label>
                  <Input type="number" value={calcVialMg} onChange={e => setCalcVialMg(Number(e.target.value))} min={0.1} step={0.1} className="mt-1 h-8 text-sm" />
                </div>
                <div>
                  <Label className="text-xs">BAC water (ml)</Label>
                  <Input type="number" value={calcBwMl} onChange={e => setCalcBwMl(Number(e.target.value))} min={0.1} step={0.1} className="mt-1 h-8 text-sm" />
                </div>
                <div>
                  <Label className="text-xs">Dose (mcg)</Label>
                  <Input type="number" value={calcDoseMcg} onChange={e => setCalcDoseMcg(Number(e.target.value))} min={1} step={1} className="mt-1 h-8 text-sm" />
                </div>
              </div>
              <div className="mt-4 rounded-xl bg-blue-50 p-3 dark:bg-blue-950/30">
                <p className="text-xs font-semibold text-blue-900 dark:text-blue-100 mb-2">Result</p>
                <p className="text-xs text-blue-800 dark:text-blue-200">{calcResult.instructions}</p>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {[
                    { value: calcResult.concentrationPerMl.toFixed(0), label: 'mcg/ml' },
                    { value: `${calcResult.volumePerDose}ml`, label: 'per dose' },
                    { value: String(calcResult.totalDoses), label: 'total doses' },
                  ].map(({ value, label }) => (
                    <div key={label} className="rounded-lg bg-white p-2 text-center dark:bg-slate-800">
                      <p className="text-base font-bold text-blue-700 dark:text-blue-400">{value}</p>
                      <p className="text-xs text-slate-500">{label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Log form dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-sm max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Log Injection</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            <div>
              <Label className="text-xs">Date & Time</Label>
              <Input type="datetime-local" {...register('logged_at')} className="mt-1 h-8 text-sm" />
              {errors.logged_at && <p className="mt-1 text-xs text-red-500">{errors.logged_at.message}</p>}
            </div>

            <div>
              <Label className="text-xs">Injection Site</Label>
              <Select onValueChange={v => setValue('injection_site', v)}>
                <SelectTrigger className="mt-1 h-8 text-sm">
                  <SelectValue placeholder="Select site..." />
                </SelectTrigger>
                <SelectContent>
                  {INJECTION_SITES.map(site => (
                    <SelectItem key={site} value={site}>{site}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.injection_site && <p className="mt-1 text-xs text-red-500">{errors.injection_site.message}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <Label className="text-xs">Peptides</Label>
                <Button type="button" variant="ghost" size="sm" className="h-6 text-xs" onClick={() => append({ name: '', dose_mg: 0, unit: 'mcg' })}>
                  <Plus className="h-3 w-3" />Add
                </Button>
              </div>
              <div className="space-y-2">
                {fields.map((field, index) => (
                  <div key={field.id} className="flex gap-1.5">
                    <Select onValueChange={v => setValue(`peptides.${index}.name`, v)}>
                      <SelectTrigger className="flex-1 h-8 text-xs">
                        <SelectValue placeholder="Peptide..." />
                      </SelectTrigger>
                      <SelectContent>
                        {peptideOptions.map(p => (
                          <SelectItem key={p} value={p}>{p}</SelectItem>
                        ))}
                        <SelectItem value="Custom">Custom...</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input
                      type="number"
                      placeholder="Dose"
                      {...register(`peptides.${index}.dose_mg`, { valueAsNumber: true })}
                      className="w-20 h-8 text-xs"
                    />
                    <Select onValueChange={v => setValue(`peptides.${index}.unit`, v as 'mg' | 'mcg' | 'iu')} defaultValue="mcg">
                      <SelectTrigger className="w-16 h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="mcg">mcg</SelectItem>
                        <SelectItem value="mg">mg</SelectItem>
                        <SelectItem value="iu">IU</SelectItem>
                      </SelectContent>
                    </Select>
                    {fields.length > 1 && (
                      <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => remove(index)}>
                        <Trash2 className="h-3.5 w-3.5 text-red-400" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
              {errors.peptides && <p className="mt-1 text-xs text-red-500">Add at least one peptide</p>}
            </div>

            <div>
              <Label className="text-xs">Notes (optional)</Label>
              <Textarea {...register('notes')} placeholder="Any observations..." className="mt-1 text-sm" rows={2} />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="outline" size="sm" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit" size="sm" disabled={isSubmitting}>
                {isSubmitting ? 'Saving...' : 'Log Injection'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
