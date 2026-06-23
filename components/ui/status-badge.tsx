import { cn } from '@/lib/utils'

type StatusType = 'running' | 'stopped' | 'error' | 'active' | 'inactive' | 'healthy' | 'success' | 'warning' | 'info' | 'pending'

const statusConfig: Record<StatusType, { dot: string; text: string; label?: string }> = {
  running: { dot: 'bg-primary', text: 'text-primary', label: 'Running' },
  active: { dot: 'bg-primary', text: 'text-primary', label: 'Active' },
  healthy: { dot: 'bg-primary', text: 'text-primary', label: 'Healthy' },
  success: { dot: 'bg-primary', text: 'text-primary' },
  stopped: { dot: 'bg-muted-foreground', text: 'text-muted-foreground', label: 'Stopped' },
  inactive: { dot: 'bg-muted-foreground', text: 'text-muted-foreground', label: 'Inactive' },
  error: { dot: 'bg-destructive', text: 'text-destructive', label: 'Error' },
  warning: { dot: 'bg-yellow-500', text: 'text-yellow-500' },
  info: { dot: 'bg-blue-400', text: 'text-blue-400' },
  pending: { dot: 'bg-yellow-500', text: 'text-yellow-500', label: 'Pending' },
}

interface StatusBadgeProps {
  status: StatusType
  label?: string
  className?: string
}

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const config = statusConfig[status] || statusConfig.stopped
  const displayLabel = label ?? config.label ?? status

  return (
    <span className={cn('inline-flex items-center gap-1.5 text-xs font-medium', config.text, className)}>
      <span className={cn('size-1.5 rounded-full shrink-0', config.dot, status === 'running' || status === 'active' || status === 'healthy' ? 'animate-pulse' : '')} />
      <span className="capitalize">{displayLabel}</span>
    </span>
  )
}
