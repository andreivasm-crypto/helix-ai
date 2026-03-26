import { createClient } from '@/lib/supabase/server'
import { ChatInterface } from '@/components/chat/chat-interface'

export const dynamic = 'force-dynamic'

interface Props {
  searchParams: Promise<{ peptide?: string }>
}

export const metadata = { title: 'AI Chat — Helix.Ai' }

export default async function ChatPage({ searchParams }: Props) {
  let userId: string | undefined
  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    userId = user?.id
  }

  const params = await searchParams
  const initialPeptide = params.peptide

  return (
    <div className="flex flex-col" style={{ height: 'calc(844px - 88px - 64px)' }}>
      <ChatInterface userId={userId} initialPeptide={initialPeptide} />
    </div>
  )
}
