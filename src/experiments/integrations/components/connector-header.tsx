import type { ConnectorStatus } from '../data/connector'

// Each status gets a label and colours (Tailwind classes).
// TWEAK: change the colours here to restyle the status badge.
const statusStyles: Record<ConnectorStatus, { label: string; badgeClasses: string; dotClasses: string }> = {
  connected: {
    label: 'Connected',
    badgeClasses: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
    dotClasses: 'bg-emerald-500',
  },
  syncing: {
    label: 'Syncing',
    badgeClasses: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
    dotClasses: 'bg-amber-500 animate-pulse',
  },
  error: {
    label: 'Needs attention',
    badgeClasses: 'bg-destructive/10 text-destructive',
    dotClasses: 'bg-destructive',
  },
}

// The top of the page: a square "logo", the connector's name and its status badge.
export function ConnectorHeader({
  name,
  initials,
  status,
}: {
  name: string
  initials: string
  status: ConnectorStatus
}) {
  const statusStyle = statusStyles[status]

  return (
    <header className="flex items-center gap-4">
      {/* The logo is just the initials in a rounded square. */}
      <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary text-lg font-semibold text-primary-foreground">
        {initials}
      </div>

      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">{name}</h1>

        {/* The status badge: a coloured dot + the status word. */}
        <span
          className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyle.badgeClasses}`}
        >
          <span className={`size-1.5 rounded-full ${statusStyle.dotClasses}`} aria-hidden="true" />
          {statusStyle.label}
        </span>
      </div>
    </header>
  )
}
