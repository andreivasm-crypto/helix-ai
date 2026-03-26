'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, MessageCircle, Activity, Camera, FlaskConical } from 'lucide-react'
import { cn } from '@/lib/utils'

const tabs = [
  { href: '/dashboard', label: 'Home',    icon: LayoutDashboard },
  { href: '/chat',      label: 'AI Chat', icon: MessageCircle },
  { href: '/track',     label: 'Track',   icon: Activity },
  { href: '/journal',   label: 'Journal', icon: Camera },
  { href: '/library',   label: 'Library', icon: FlaskConical },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-100 bg-white/98 backdrop-blur-lg dark:border-slate-800 dark:bg-slate-950/98">
      <div className="flex h-16 items-end justify-around px-1 pb-3">
        {tabs.map(tab => {
          const active = pathname.startsWith(tab.href)
          const Icon = tab.icon
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className="flex flex-1 flex-col items-center justify-end gap-1 transition-colors"
            >
              <div className={cn(
                'flex h-9 w-9 items-center justify-center rounded-2xl transition-all duration-200',
                active
                  ? 'bg-blue-600 shadow-md shadow-blue-500/30 scale-110'
                  : 'bg-transparent'
              )}>
                <Icon className={cn('h-5 w-5 transition-colors', active ? 'text-white' : 'text-slate-400 dark:text-slate-500')} />
              </div>
              <span className={cn(
                'text-[10px] font-medium leading-none transition-colors',
                active ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'
              )}>
                {tab.label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
