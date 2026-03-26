import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from '@/components/ui/toaster'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Helix.Ai — Research Peptide Companion',
  description: 'Science-backed peptide research assistant with AI chat, injection tracking, reminders, and harm-reduction tools.',
  keywords: ['peptides', 'BPC-157', 'TB-500', 'research chemicals', 'peptide tracker'],
  manifest: '/manifest.json',
}

export const viewport: Viewport = {
  themeColor: '#2563eb',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} antialiased`}>
        {/* Desktop: show phone frame centered on dark background */}
        <div className="hidden sm:flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
          {/* Phone shell */}
          <div className="relative" style={{ width: 390, height: 844 }}>
            {/* Outer frame */}
            <div className="absolute inset-0 rounded-[52px] bg-gradient-to-b from-slate-600 to-slate-800 shadow-2xl shadow-black/60" />
            {/* Inner bezel */}
            <div className="absolute inset-[3px] rounded-[50px] bg-slate-900" />
            {/* Screen */}
            <div className="absolute inset-[10px] rounded-[44px] overflow-hidden bg-white">
              {/* Dynamic Island */}
              <div className="absolute top-3 left-1/2 -translate-x-1/2 z-50 h-8 w-28 rounded-full bg-black" />
              {/* Scrollable content */}
              <div className="h-full w-full overflow-y-auto overflow-x-hidden scroll-smooth" style={{ scrollbarWidth: 'none' }}>
                <div className="min-h-full pt-10">
                  {children}
                </div>
              </div>
            </div>
            {/* Side buttons */}
            <div className="absolute -left-[3px] top-28 h-8 w-[3px] rounded-l-full bg-slate-600" />
            <div className="absolute -left-[3px] top-40 h-14 w-[3px] rounded-l-full bg-slate-600" />
            <div className="absolute -left-[3px] top-58 h-14 w-[3px] rounded-l-full bg-slate-600" />
            <div className="absolute -right-[3px] top-36 h-20 w-[3px] rounded-r-full bg-slate-600" />
          </div>
        </div>

        {/* Mobile: full screen as normal */}
        <div className="sm:hidden min-h-screen bg-slate-50 dark:bg-slate-950">
          {children}
        </div>

        <Toaster />
      </body>
    </html>
  )
}
