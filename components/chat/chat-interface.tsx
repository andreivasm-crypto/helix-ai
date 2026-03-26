'use client'
import { useState, useRef, useEffect, useCallback } from 'react'
import { Send, Loader2, Bot, User, AlertTriangle, Sparkles, FlaskConical, Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import Link from 'next/link'

interface Message { id: string; role: 'user' | 'assistant'; content: string; created_at: string }

const SUGGESTED_QUESTIONS = [
  'What is BPC-157 and what does the research show?',
  'How do I stack CJC-1295 with Ipamorelin?',
  'What are the benefits and risks of Semaglutide?',
  'Explain the healing protocol with BPC-157 and TB-500',
  'What does research say about GHK-Cu for skin aging?',
  'How does Epithalon affect telomeres?',
]

interface Props { userId?: string; initialPeptide?: string }

export function ChatInterface({ userId: _userId, initialPeptide }: Props) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [streamingContent, setStreamingContent] = useState('')
  const [apiError, setApiError] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (initialPeptide) setInput(`Tell me about ${initialPeptide}: benefits, dosing ranges from literature, and safety considerations.`)
  }, [initialPeptide])

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [messages, streamingContent])

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || isLoading) return
    setApiError(null)

    const userMessage: Message = { id: crypto.randomUUID(), role: 'user', content: content.trim(), created_at: new Date().toISOString() }
    const updatedMessages = [...messages, userMessage]
    setMessages(updatedMessages)
    setInput('')
    setIsLoading(true)
    setStreamingContent('')

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: updatedMessages.map(m => ({ role: m.role, content: m.content })) }),
      })

      if (!response.ok) {
        const err = await response.json()
        throw new Error(err.error ?? 'Request failed')
      }

      const reader = response.body!.getReader()
      const decoder = new TextDecoder()
      let accumulated = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const lines = decoder.decode(value, { stream: true }).split('\n')
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          const data = line.slice(6)
          if (data === '[DONE]') break
          try { accumulated += JSON.parse(data).text; setStreamingContent(accumulated) } catch {}
        }
      }

      setMessages(prev => [...prev, { id: crypto.randomUUID(), role: 'assistant', content: accumulated, created_at: new Date().toISOString() }])
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Something went wrong'
      setApiError(msg)
    } finally {
      setIsLoading(false)
      setStreamingContent('')
    }
  }, [messages, isLoading])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input) }
  }

  const noApiKey = apiError?.includes('API key')

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Messages */}
      <div className="flex-1 overflow-hidden">
        <div className="h-full overflow-y-auto" ref={scrollRef}>
          <div className="px-4 py-4 space-y-4">
            {messages.length === 0 && !isLoading && (
              <div className="flex flex-col items-center py-8 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg">
                  <FlaskConical className="h-8 w-8 text-white" />
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Helix.Ai</h2>
                <p className="mt-1 text-xs text-slate-500 max-w-xs">Ask me anything about research peptides — I give science-backed answers with PubMed citations.</p>
                <div className="mt-5 w-full space-y-2">
                  {SUGGESTED_QUESTIONS.map(q => (
                    <button key={q} onClick={() => sendMessage(q)}
                      className="w-full text-left rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-700 shadow-sm hover:border-blue-300 hover:bg-blue-50 transition-all dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      <Sparkles className="inline h-3 w-3 text-blue-500 mr-1.5" />{q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map(m => <MessageBubble key={m.id} message={m} />)}

            {isLoading && streamingContent && <MessageBubble message={{ id: 'streaming', role: 'assistant', content: streamingContent, created_at: '' }} isStreaming />}
            {isLoading && !streamingContent && (
              <div className="flex items-start gap-2">
                <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600">
                  <Bot className="h-4 w-4 text-white" />
                </div>
                <div className="rounded-2xl rounded-tl-none bg-slate-100 px-4 py-3 dark:bg-slate-800">
                  <div className="flex gap-1">
                    {[0, 150, 300].map(d => <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: `${d}ms` }} />)}
                  </div>
                </div>
              </div>
            )}

            {/* API error */}
            {apiError && (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-950/30">
                {noApiKey ? (
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <Lock className="h-4 w-4 text-red-600" />
                      <p className="text-sm font-semibold text-red-800 dark:text-red-300">API Key Required</p>
                    </div>
                    <p className="text-xs text-red-700 dark:text-red-400">Add your Anthropic API key to <code className="bg-red-100 px-1 rounded">.env.local</code> to use AI chat.</p>
                    <Link href="/auth">
                      <Button size="sm" className="mt-1">Sign Up to Get Access</Button>
                    </Link>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-red-600 flex-shrink-0" />
                    <p className="text-sm text-red-700 dark:text-red-400">{apiError}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="border-t border-amber-100 bg-amber-50 px-4 py-1.5 dark:border-amber-900/30 dark:bg-amber-950/20">
        <p className="flex items-center gap-1 text-[10px] text-amber-700 dark:text-amber-400">
          <AlertTriangle className="h-3 w-3 flex-shrink-0" />
          Research chemicals only · Not for human consumption · Consult a physician
        </p>
      </div>

      {/* Input */}
      <div className="border-t border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-950">
        <div className="flex items-end gap-2">
          <Textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about peptides, dosing, stacking..."
            className="max-h-32 min-h-[44px] resize-none text-sm"
            rows={1}
            disabled={isLoading}
          />
          <Button onClick={() => sendMessage(input)} disabled={!input.trim() || isLoading} size="icon" className="h-11 w-11 flex-shrink-0 rounded-xl">
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
        <p className="mt-1 text-center text-[10px] text-slate-400">Enter to send · Shift+Enter for new line</p>
      </div>
    </div>
  )
}

function MessageBubble({ message, isStreaming }: { message: Message; isStreaming?: boolean }) {
  const isUser = message.role === 'user'
  return (
    <div className={cn('flex items-start gap-2', isUser && 'flex-row-reverse')}>
      <div className={cn('flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-xl', isUser ? 'bg-blue-600' : 'bg-gradient-to-br from-blue-500 to-indigo-600')}>
        {isUser ? <User className="h-3.5 w-3.5 text-white" /> : <Bot className="h-3.5 w-3.5 text-white" />}
      </div>
      <div className={cn('max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed',
        isUser ? 'rounded-tr-none bg-blue-600 text-white' : 'rounded-tl-none bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100')}>
        <FormattedContent content={message.content} />
        {isStreaming && <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-slate-400" />}
      </div>
    </div>
  )
}

function FormattedContent({ content }: { content: string }) {
  return (
    <div className="space-y-1">
      {content.split('\n').map((line, i) => {
        if (line.startsWith('## ')) return <p key={i} className="font-semibold text-base mt-2">{line.slice(3)}</p>
        if (line.startsWith('# ')) return <p key={i} className="font-bold text-base mt-2">{line.slice(2)}</p>
        if (line.startsWith('- ') || line.startsWith('• ')) return <p key={i} className="flex gap-1.5"><span>•</span><span>{line.slice(2)}</span></p>
        if (line.startsWith('⚕️')) return <p key={i} className="mt-2 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs text-amber-800 dark:bg-amber-900/20 dark:text-amber-400">{line}</p>
        if (line === '') return <div key={i} className="h-1" />
        // Bold text
        if (line.includes('**')) {
          const parts = line.split(/\*\*(.*?)\*\*/)
          return <p key={i}>{parts.map((p, j) => j % 2 === 1 ? <strong key={j}>{p}</strong> : p)}</p>
        }
        return <p key={i}>{line}</p>
      })}
    </div>
  )
}
