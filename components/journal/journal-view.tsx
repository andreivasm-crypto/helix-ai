'use client'
import { useState, useRef } from 'react'
import { Plus, Camera, ChevronRight, Moon, Weight, Trash2, X, BookOpen } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { createClient } from '@/lib/supabase/client'
import { useToast } from '@/hooks/use-toast'
import type { JournalEntry } from '@/types/database'

const MOOD_EMOJI = ['😞', '😕', '😐', '🙂', '😄']
const ENERGY_EMOJI = ['🪫', '😴', '⚡', '🔋', '🚀']

interface Props {
  userId?: string
  initialEntries: JournalEntry[]
}

export function JournalView({ userId, initialEntries }: Props) {
  const [entries, setEntries] = useState<JournalEntry[]>(initialEntries)
  const [showForm, setShowForm] = useState(false)
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const { toast } = useToast()
  const fileRef = useRef<HTMLInputElement>(null)

  // Form state
  const [form, setForm] = useState({
    entry_date: format(new Date(), 'yyyy-MM-dd'),
    title: '',
    content: '',
    mood: 3,
    energy: 3,
    sleep_hours: '',
    weight_kg: '',
    tags: [] as string[],
    photo_urls: [] as string[],
  })
  const [tagInput, setTagInput] = useState('')
  const [localPhotos, setLocalPhotos] = useState<string[]>([]) // base64 previews

  const resetForm = () => {
    setForm({ entry_date: format(new Date(), 'yyyy-MM-dd'), title: '', content: '', mood: 3, energy: 3, sleep_hours: '', weight_kg: '', tags: [], photo_urls: [] })
    setLocalPhotos([])
    setTagInput('')
  }

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    if (!files.length) return
    setUploading(true)

    const newUrls: string[] = []
    const newPreviews: string[] = []

    for (const file of files) {
      // Local preview
      const reader = new FileReader()
      const preview = await new Promise<string>(res => { reader.onload = () => res(reader.result as string); reader.readAsDataURL(file) })
      newPreviews.push(preview)

      // Upload to Supabase Storage if logged in
      if (userId) {
        const supabase = createClient()
        const path = `${userId}/${Date.now()}-${file.name.replace(/\s/g, '_')}`
        const { data, error } = await supabase.storage.from('journal-photos').upload(path, file, { upsert: true })
        if (!error && data) {
          const { data: urlData } = supabase.storage.from('journal-photos').getPublicUrl(data.path)
          newUrls.push(urlData.publicUrl)
        }
      } else {
        newUrls.push(preview) // guest: store as base64 temporarily
      }
    }

    setLocalPhotos(prev => [...prev, ...newPreviews])
    setForm(prev => ({ ...prev, photo_urls: [...prev.photo_urls, ...newUrls] }))
    setUploading(false)
  }

  const removePhoto = (index: number) => {
    setLocalPhotos(prev => prev.filter((_, i) => i !== index))
    setForm(prev => ({ ...prev, photo_urls: prev.photo_urls.filter((_, i) => i !== index) }))
  }

  const addTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      setForm(prev => ({ ...prev, tags: [...prev.tags, tagInput.trim()] }))
      setTagInput('')
    }
  }

  const handleSave = async () => {
    if (!userId) {
      toast({ variant: 'destructive', title: 'Sign in required', description: 'Create an account to save journal entries.' })
      return
    }
    setSaving(true)
    const supabase = createClient()
    const payload = {
      user_id: userId,
      entry_date: form.entry_date,
      title: form.title || null,
      content: form.content || null,
      mood: form.mood,
      energy: form.energy,
      sleep_hours: form.sleep_hours ? Number(form.sleep_hours) : null,
      weight_kg: form.weight_kg ? Number(form.weight_kg) : null,
      photo_urls: form.photo_urls,
      tags: form.tags,
    }
    const { data, error } = await supabase.from('journal_entries').insert(payload).select().single()
    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to save entry.' })
    } else {
      setEntries(prev => [data as JournalEntry, ...prev])
      setShowForm(false)
      resetForm()
      toast({ variant: 'success', title: 'Entry saved!', description: 'Your progress has been recorded.' })
    }
    setSaving(false)
  }

  const handleDelete = async (id: string) => {
    if (!userId) return
    const supabase = createClient()
    await supabase.from('journal_entries').delete().eq('id', id)
    setEntries(prev => prev.filter(e => e.id !== id))
    setSelectedEntry(null)
    toast({ title: 'Entry deleted' })
  }

  const isGuest = !userId

  return (
    <div>
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800 px-4 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Progress Journal</h1>
            <p className="text-xs text-slate-500">{entries.length} {entries.length === 1 ? 'entry' : 'entries'}</p>
          </div>
          <Button size="sm" variant="gradient" onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4" /> New Entry
          </Button>
        </div>
      </div>

      {/* Guest banner */}
      {isGuest && (
        <div className="mx-4 mt-4 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 p-4 text-white">
          <p className="font-semibold text-sm">Sign up to save your progress</p>
          <p className="text-xs text-purple-100 mt-0.5">Photos and entries are stored locally until you create an account</p>
        </div>
      )}

      {/* Entries list */}
      <div className="px-4 py-4 space-y-3">
        {entries.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-100 dark:bg-purple-900/30">
              <BookOpen className="h-8 w-8 text-purple-500" />
            </div>
            <p className="font-semibold text-slate-700 dark:text-slate-300">No entries yet</p>
            <p className="mt-1 text-sm text-slate-500">Start tracking your progress, photos, and how you feel</p>
            <Button className="mt-5" onClick={() => setShowForm(true)}>
              <Plus className="h-4 w-4" /> Add First Entry
            </Button>
          </div>
        )}

        {entries.map(entry => (
          <button
            key={entry.id}
            onClick={() => setSelectedEntry(entry)}
            className="w-full text-left rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
          >
            {/* Photos strip */}
            {entry.photo_urls.length > 0 && (
              <div className="flex gap-0.5 h-28 overflow-hidden">
                {entry.photo_urls.slice(0, 3).map((url, i) => (
                  <div key={i} className="flex-1 relative">
                    <img src={url} alt="" className="h-full w-full object-cover" />
                    {i === 2 && entry.photo_urls.length > 3 && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <span className="text-white font-bold text-lg">+{entry.photo_urls.length - 3}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-slate-500">{format(parseISO(entry.entry_date), 'EEE, d MMM yyyy')}</p>
                  {entry.title && <p className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100 truncate">{entry.title}</p>}
                  {entry.content && <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">{entry.content}</p>}
                </div>
                <ChevronRight className="h-4 w-4 flex-shrink-0 text-slate-400 mt-1" />
              </div>

              {/* Metrics row */}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {entry.mood && <span className="text-base">{MOOD_EMOJI[entry.mood - 1]}</span>}
                {entry.energy && <span className="text-base">{ENERGY_EMOJI[entry.energy - 1]}</span>}
                {entry.weight_kg && (
                  <span className="flex items-center gap-1 rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs text-slate-600 dark:text-slate-400">
                    <Weight className="h-3 w-3" />{entry.weight_kg}kg
                  </span>
                )}
                {entry.sleep_hours && (
                  <span className="flex items-center gap-1 rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs text-slate-600 dark:text-slate-400">
                    <Moon className="h-3 w-3" />{entry.sleep_hours}h
                  </span>
                )}
                {entry.tags.slice(0, 2).map(tag => (
                  <Badge key={tag} variant="secondary" className="text-xs py-0">{tag}</Badge>
                ))}
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* New Entry Form */}
      <Dialog open={showForm} onOpenChange={v => { setShowForm(v); if (!v) resetForm() }}>
        <DialogContent className="max-w-sm max-h-[90vh] overflow-y-auto rounded-3xl">
          <DialogHeader>
            <DialogTitle>New Journal Entry</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Date */}
            <div>
              <Label>Date</Label>
              <Input type="date" value={form.entry_date} onChange={e => setForm(p => ({ ...p, entry_date: e.target.value }))} className="mt-1" />
            </div>

            {/* Title */}
            <div>
              <Label>Title <span className="text-slate-400 font-normal">(optional)</span></Label>
              <Input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="e.g. Week 4 check-in" className="mt-1" />
            </div>

            {/* Photos */}
            <div>
              <Label>Photos</Label>
              <div className="mt-1 flex flex-wrap gap-2">
                {localPhotos.map((src, i) => (
                  <div key={i} className="relative h-20 w-20 overflow-hidden rounded-xl">
                    <img src={src} alt="" className="h-full w-full object-cover" />
                    <button onClick={() => removePhoto(i)} className="absolute top-0.5 right-0.5 h-5 w-5 rounded-full bg-black/60 flex items-center justify-center">
                      <X className="h-3 w-3 text-white" />
                    </button>
                  </div>
                ))}
                <button
                  onClick={() => fileRef.current?.click()}
                  className="flex h-20 w-20 flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700 text-slate-400 hover:border-blue-400 hover:text-blue-500 transition-colors"
                >
                  {uploading ? <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" /> : <Camera className="h-6 w-6" />}
                  <span className="text-[10px] mt-1">Add photo</span>
                </button>
              </div>
              <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handlePhotoSelect} />
            </div>

            {/* Notes */}
            <div>
              <Label>Notes</Label>
              <Textarea value={form.content} onChange={e => setForm(p => ({ ...p, content: e.target.value }))} placeholder="How are you feeling? What changes have you noticed?" className="mt-1" rows={3} />
            </div>

            {/* Mood */}
            <div>
              <Label>Mood</Label>
              <div className="mt-2 flex justify-between">
                {MOOD_EMOJI.map((emoji, i) => (
                  <button
                    key={i}
                    onClick={() => setForm(p => ({ ...p, mood: i + 1 }))}
                    className={`flex flex-col items-center gap-1 rounded-xl p-2 transition-all ${form.mood === i + 1 ? 'bg-blue-100 dark:bg-blue-900/30 scale-110' : 'opacity-50 hover:opacity-80'}`}
                  >
                    <span className="text-2xl">{emoji}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Energy */}
            <div>
              <Label>Energy</Label>
              <div className="mt-2 flex justify-between">
                {ENERGY_EMOJI.map((emoji, i) => (
                  <button
                    key={i}
                    onClick={() => setForm(p => ({ ...p, energy: i + 1 }))}
                    className={`flex flex-col items-center gap-1 rounded-xl p-2 transition-all ${form.energy === i + 1 ? 'bg-orange-100 dark:bg-orange-900/30 scale-110' : 'opacity-50 hover:opacity-80'}`}
                  >
                    <span className="text-2xl">{emoji}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Weight (kg)</Label>
                <Input type="number" value={form.weight_kg} onChange={e => setForm(p => ({ ...p, weight_kg: e.target.value }))} placeholder="80.5" className="mt-1" step={0.1} />
              </div>
              <div>
                <Label>Sleep (hours)</Label>
                <Input type="number" value={form.sleep_hours} onChange={e => setForm(p => ({ ...p, sleep_hours: e.target.value }))} placeholder="7.5" className="mt-1" step={0.5} min={0} max={24} />
              </div>
            </div>

            {/* Tags */}
            <div>
              <Label>Tags</Label>
              <Input
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={addTag}
                placeholder="Type tag and press Enter..."
                className="mt-1"
              />
              {form.tags.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {form.tags.map(tag => (
                    <Badge key={tag} variant="secondary" className="gap-1 cursor-pointer" onClick={() => setForm(p => ({ ...p, tags: p.tags.filter(t => t !== tag) }))}>
                      {tag} <X className="h-3 w-3" />
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-3 pt-1">
              <Button variant="outline" className="flex-1" onClick={() => { setShowForm(false); resetForm() }}>Cancel</Button>
              <Button className="flex-1" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : 'Save Entry'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Entry detail modal */}
      <Dialog open={!!selectedEntry} onOpenChange={v => { if (!v) setSelectedEntry(null) }}>
        <DialogContent className="max-w-sm max-h-[90vh] overflow-y-auto rounded-3xl p-0">
          {selectedEntry && (
            <div>
              {/* Photo grid */}
              {selectedEntry.photo_urls.length > 0 && (
                <div className={`grid gap-0.5 ${selectedEntry.photo_urls.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
                  {selectedEntry.photo_urls.map((url, i) => (
                    <img key={i} src={url} alt="" className={`w-full object-cover ${selectedEntry.photo_urls.length === 1 ? 'h-56' : 'h-36'} ${i === 0 && selectedEntry.photo_urls.length === 1 ? 'rounded-t-3xl' : i === 0 ? 'rounded-tl-3xl' : i === 1 ? 'rounded-tr-3xl' : ''}`} />
                  ))}
                </div>
              )}

              <div className="p-5 space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500">{format(parseISO(selectedEntry.entry_date), 'EEEE, d MMMM yyyy')}</p>
                    {selectedEntry.title && <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">{selectedEntry.title}</h2>}
                  </div>
                  <button onClick={() => handleDelete(selectedEntry.id)} className="text-slate-400 hover:text-red-500 transition-colors p-1">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-2 gap-2">
                  {selectedEntry.mood && (
                    <div className="flex items-center gap-2 rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
                      <span className="text-xl">{MOOD_EMOJI[selectedEntry.mood - 1]}</span>
                      <div><p className="text-xs text-slate-500">Mood</p><p className="font-semibold text-sm text-slate-900 dark:text-white">{['Poor', 'Low', 'Okay', 'Good', 'Great'][selectedEntry.mood - 1]}</p></div>
                    </div>
                  )}
                  {selectedEntry.energy && (
                    <div className="flex items-center gap-2 rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
                      <span className="text-xl">{ENERGY_EMOJI[selectedEntry.energy - 1]}</span>
                      <div><p className="text-xs text-slate-500">Energy</p><p className="font-semibold text-sm text-slate-900 dark:text-white">{['Very Low', 'Low', 'Medium', 'High', 'Peak'][selectedEntry.energy - 1]}</p></div>
                    </div>
                  )}
                  {selectedEntry.weight_kg && (
                    <div className="flex items-center gap-2 rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
                      <Weight className="h-5 w-5 text-blue-500" />
                      <div><p className="text-xs text-slate-500">Weight</p><p className="font-semibold text-sm text-slate-900 dark:text-white">{selectedEntry.weight_kg} kg</p></div>
                    </div>
                  )}
                  {selectedEntry.sleep_hours && (
                    <div className="flex items-center gap-2 rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
                      <Moon className="h-5 w-5 text-indigo-500" />
                      <div><p className="text-xs text-slate-500">Sleep</p><p className="font-semibold text-sm text-slate-900 dark:text-white">{selectedEntry.sleep_hours}h</p></div>
                    </div>
                  )}
                </div>

                {selectedEntry.content && (
                  <div>
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Notes</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400 whitespace-pre-wrap">{selectedEntry.content}</p>
                  </div>
                )}

                {selectedEntry.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {selectedEntry.tags.map(tag => <Badge key={tag} variant="secondary">{tag}</Badge>)}
                  </div>
                )}

                <Button variant="outline" className="w-full" onClick={() => setSelectedEntry(null)}>Close</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
