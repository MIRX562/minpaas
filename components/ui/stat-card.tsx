'use client'

import { cn } from '@/lib/utils'
import { LucideIcon } from 'lucide-react'

interface StatCardProps {
  title: string
  value: string | number
  unit?: string
  icon: LucideIcon
  trend?: number
  accent?: boolean
  className?: string
}

export function StatCard({ title, value, unit, icon: Icon, trend, accent, className }: StatCardProps) {
  return (
    <div
      className={cn(
        'glass rounded-lg p-4 flex flex-col gap-3',
        accent && 'border-primary/30',
        className
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground font-medium uppercase tracking-wide">{title}</span>
        <div className={cn('size-7 rounded flex items-center justify-center', accent ? 'bg-primary/20' : 'bg-secondary')}>
          <Icon className={cn('size-3.5', accent ? 'text-primary' : 'text-muted-foreground')} />
        </div>
      </div>
      <div className="flex items-end gap-1.5">
        <span className={cn('text-2xl font-bold leading-none', accent && 'text-primary neon-text-glow')}>
          {value}
        </span>
        {unit && <span className="text-xs text-muted-foreground mb-0.5">{unit}</span>}
      </div>
      {trend !== undefined && (
        <div className="flex items-center gap-1">
          <span className={cn('text-xs', trend >= 0 ? 'text-primary' : 'text-destructive')}>
            {trend >= 0 ? '+' : ''}{trend}%
          </span>
          <span className="text-xs text-muted-foreground">vs last hour</span>
        </div>
      )}
    </div>
  )
}
