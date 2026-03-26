import { AlertTriangle } from 'lucide-react'

export function DisclaimerBanner() {
  return (
    <div className="w-full bg-amber-50 border-b border-amber-200 dark:bg-amber-950/30 dark:border-amber-800">
      <div className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-xs text-amber-800 dark:text-amber-400">
          <AlertTriangle className="h-3.5 w-3.5 flex-shrink-0" />
          <p>
            <strong>Research purposes only.</strong> These are research chemicals — not for human consumption. Always consult a licensed physician. Information is educational only.
          </p>
        </div>
      </div>
    </div>
  )
}
