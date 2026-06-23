'use client'

import { useState, useMemo } from 'react'
import { PageShell } from '@/components/layout/page-shell'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { systemLogs } from '@/lib/mock-data'
import { Search, Filter, RefreshCw, Download } from 'lucide-react'
import { cn } from '@/lib/utils'

type Severity = 'ALL' | 'INFO' | 'WARN' | 'ERROR' | 'DEBUG'

const severityColor: Record<string, string> = {
  INFO: 'text-primary',
  WARN: 'text-yellow-400',
  ERROR: 'text-destructive',
  DEBUG: 'text-muted-foreground',
}

const severityBg: Record<string, string> = {
  INFO: 'bg-primary/10 text-primary border-primary/20',
  WARN: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  ERROR: 'bg-destructive/10 text-destructive border-destructive/20',
  DEBUG: 'bg-muted text-muted-foreground border-border',
}

export default function LogsPage() {
  const [search, setSearch] = useState('')
  const [severity, setSeverity] = useState<Severity>('ALL')

  const filtered = useMemo(() =>
    systemLogs.filter((l) => {
      const matchesSev = severity === 'ALL' || l.severity === severity
      const matchesSearch = search === '' ||
        l.message.toLowerCase().includes(search.toLowerCase()) ||
        l.service.toLowerCase().includes(search.toLowerCase())
      return matchesSev && matchesSearch
    }),
    [search, severity]
  )

  const counts = {
    INFO: systemLogs.filter((l) => l.severity === 'INFO').length,
    WARN: systemLogs.filter((l) => l.severity === 'WARN').length,
    ERROR: systemLogs.filter((l) => l.severity === 'ERROR').length,
    DEBUG: systemLogs.filter((l) => l.severity === 'DEBUG').length,
  }

  return (
    <PageShell title="Logs" subtitle="Aggregated system and application logs">
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
          <Input
            placeholder="Search logs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 h-8 text-xs bg-secondary border-border"
          />
        </div>
        <div className="flex items-center gap-1.5">
          {(['ALL', 'INFO', 'WARN', 'ERROR', 'DEBUG'] as Severity[]).map((s) => (
            <Button
              key={s}
              variant={severity === s ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSeverity(s)}
              className={cn('h-8 text-xs', severity === s && s !== 'ALL' && severityBg[s])}
            >
              {s}
              {s !== 'ALL' && (
                <span className="ml-1 opacity-70">({counts[s] ?? 0})</span>
              )}
            </Button>
          ))}
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <Button variant="outline" size="sm" className="h-8">
            <RefreshCw className="size-3.5" data-icon="inline-start" />
            Refresh
          </Button>
          <Button variant="outline" size="sm" className="h-8">
            <Download className="size-3.5" data-icon="inline-start" />
            Export
          </Button>
        </div>
      </div>

      <Card className="glass border-border">
        <CardHeader className="pb-3 pt-4 px-5 flex flex-row items-center justify-between">
          <CardTitle className="text-sm">Log Stream</CardTitle>
          <span className="text-xs text-muted-foreground">{filtered.length} entries</span>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <div className="terminal rounded-b-lg overflow-hidden">
            <div className="h-[520px] overflow-y-auto px-5 py-3 space-y-1">
              {filtered.length === 0 ? (
                <p className="text-xs text-muted-foreground py-10 text-center">No logs match your filters.</p>
              ) : (
                filtered.map((log) => (
                  <div key={log.id} className="flex items-start gap-3 py-1 border-b border-border/20 last:border-0 hover:bg-white/5 rounded px-2 -mx-2 transition-colors">
                    <span className="text-xs font-mono text-muted-foreground shrink-0 w-36">{log.ts}</span>
                    <span className={cn('text-xs font-mono font-bold w-10 shrink-0', severityColor[log.severity] || 'text-foreground')}>
                      {log.severity}
                    </span>
                    <span className="text-xs font-mono text-blue-400 w-24 shrink-0 truncate">[{log.service}]</span>
                    <span className="text-xs font-mono text-foreground flex-1">{log.message}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </PageShell>
  )
}
