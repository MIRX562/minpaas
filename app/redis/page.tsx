'use client'

import { useState } from 'react'
import { PageShell } from '@/components/layout/page-shell'
import { StatCard } from '@/components/ui/stat-card'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid } from 'recharts'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ConfirmDeleteDialog } from '@/components/dialogs/confirm-delete-dialog'
import { FormField, FormInput, FormSelect } from '@/components/dialogs/form-field'
import { redisStats, redisKeys as initialKeys, redisMetrics } from '@/lib/mock-data'
import { Zap, Key, MemoryStick, Activity, Search, Plus, Trash2, Edit2, Terminal, FileCode } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ResourceTerminal } from '@/components/terminal/resource-terminal'
import { RawConfigViewer } from '@/components/terminal/raw-config-viewer'

const REDIS_CONF = `# Redis Configuration
# /etc/redis/redis.conf

# ── Network ──────────────────────────────────────────────────────
bind 0.0.0.0
port 6379
protected-mode yes
tcp-backlog 511
timeout 0
tcp-keepalive 300

# ── General ──────────────────────────────────────────────────────
daemonize no
supervised no
loglevel notice
logfile ""
databases 16
always-show-logo yes

# ── Memory ───────────────────────────────────────────────────────
maxmemory 512mb
maxmemory-policy allkeys-lru
maxmemory-samples 5
lazyfree-lazy-eviction no
lazyfree-lazy-expire no

# ── Snapshotting ─────────────────────────────────────────────────
# save 900 1
# save 300 10
# save 60 10000
stop-writes-on-bgsave-error yes
rdbcompression yes
rdbchecksum yes
dbfilename dump.rdb
dir /data

# ── Append Only Mode ─────────────────────────────────────────────
appendonly no
appendfilename "appendonly.aof"
appendfsync everysec
no-appendfsync-on-rewrite no

# ── Slow Log ─────────────────────────────────────────────────────
slowlog-log-slower-than 10000
slowlog-max-len 128

# ── Latency Monitoring ───────────────────────────────────────────
latency-monitor-threshold 0

# ── Security ─────────────────────────────────────────────────────
# requirepass your-password-here
rename-command FLUSHALL ""
rename-command CONFIG "CONFIG_INTERNAL"`

type RedisKey = typeof initialKeys[0]

const KEY_TYPES = [
  { value: 'string', label: 'String' },
  { value: 'hash', label: 'Hash' },
  { value: 'list', label: 'List' },
  { value: 'set', label: 'Set' },
  { value: 'stream', label: 'Stream' },
]

const typeColors: Record<string, string> = {
  hash: 'bg-primary/10 text-primary border-primary/20',
  string: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  list: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  stream: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  set: 'bg-green-500/10 text-green-400 border-green-500/20',
}

const EMPTY_FORM = { key: '', type: 'string', value: '', ttl: '' }

interface SetKeyDialogProps {
  open: boolean
  onOpenChange: (v: boolean) => void
  initial?: RedisKey | null
  onSave: (data: typeof EMPTY_FORM) => void
}

function SetKeyDialog({ open, onOpenChange, initial, onSave }: SetKeyDialogProps) {
  const [form, setForm] = useState<typeof EMPTY_FORM>(
    initial
      ? { key: initial.key, type: initial.type, value: '', ttl: initial.ttl === -1 ? '' : String(initial.ttl) }
      : EMPTY_FORM
  )

  function set(k: keyof typeof EMPTY_FORM, v: string) {
    setForm((prev) => ({ ...prev, [k]: v }))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass border-border bg-card max-w-md">
        <DialogHeader>
          <DialogTitle className="text-sm">{initial ? 'Edit Key' : 'Set Key'}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-3.5 pt-1">
          <FormField label="Key Name" required hint="e.g. cache:products:list">
            <FormInput
              placeholder="my:key:name"
              value={form.key}
              onChange={(e) => set('key', e.target.value)}
              disabled={!!initial}
            />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Type" required>
              <FormSelect options={KEY_TYPES} value={form.type} onChange={(e) => set('type', e.target.value)} />
            </FormField>
            <FormField label="TTL (seconds)" hint="-1 or blank = no expiry">
              <FormInput
                type="number"
                placeholder="3600"
                value={form.ttl}
                onChange={(e) => set('ttl', e.target.value)}
              />
            </FormField>
          </div>
          <FormField label="Value" hint={form.type === 'hash' ? 'JSON object, e.g. {"field":"value"}' : 'String value'}>
            <textarea
              className="min-h-20 w-full rounded-md border border-border bg-secondary px-3 py-2 text-xs font-mono text-foreground resize-none outline-none focus:ring-1 focus:ring-primary"
              placeholder={form.type === 'hash' ? '{"userId":"123","name":"Alice"}' : 'my-value'}
              value={form.value}
              onChange={(e) => set('value', e.target.value)}
            />
          </FormField>
          <div className="flex items-center justify-end gap-2 pt-1">
            <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button
              size="sm" className="neon-glow"
              disabled={!form.key}
              onClick={() => { onSave(form); onOpenChange(false) }}
            >
              {initial ? 'Update Key' : 'Set Key'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default function RedisPage() {
  const [keys, setKeys] = useState<RedisKey[]>(initialKeys)
  const [search, setSearch] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<RedisKey | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<RedisKey | null>(null)

  const memPct = Math.round((redisStats.memoryUsedMB / redisStats.memoryMaxMB) * 100)

  const filtered = keys.filter((k) => k.key.toLowerCase().includes(search.toLowerCase()))

  function handleCreate(data: typeof EMPTY_FORM) {
    setKeys((prev) => [
      { key: data.key, type: data.type, ttl: data.ttl ? parseInt(data.ttl) : -1, size: '—' },
      ...prev,
    ])
  }

  function handleEdit(data: typeof EMPTY_FORM) {
    if (!editTarget) return
    setKeys((prev) =>
      prev.map((k) =>
        k.key === editTarget.key
          ? { ...k, type: data.type, ttl: data.ttl ? parseInt(data.ttl) : -1 }
          : k
      )
    )
  }

  function handleDelete() {
    if (!deleteTarget) return
    setKeys((prev) => prev.filter((k) => k.key !== deleteTarget.key))
    setDeleteTarget(null)
  }

  return (
    <PageShell title="Redis" subtitle="Key-value store management">
      <Tabs defaultValue="keys">
        <TabsList className="mb-5 bg-secondary border border-border">
          <TabsTrigger value="keys">Keys &amp; Metrics</TabsTrigger>
          <TabsTrigger value="terminal" className="flex items-center gap-1.5">
            <Terminal className="size-3" />Terminal
          </TabsTrigger>
          <TabsTrigger value="config" className="flex items-center gap-1.5">
            <FileCode className="size-3" />Config
          </TabsTrigger>
        </TabsList>

        <TabsContent value="keys">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-5">
        <StatCard title="Total Keys" value={redisStats.keyCount.toLocaleString()} icon={Key} accent />
        <StatCard title="Memory Used" value={`${redisStats.memoryUsedMB}/${redisStats.memoryMaxMB}`} unit="MB" icon={MemoryStick} />
        <StatCard title="Cache Hit Rate" value={redisStats.hitRate} unit="%" icon={Activity} trend={2} />
      </div>

      {/* Memory Bar */}
      <Card className="glass border-border mb-5">
        <CardContent className="pt-4 pb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Memory Usage</span>
            <span className="text-xs font-mono text-foreground">{redisStats.memoryUsedMB} MB / {redisStats.memoryMaxMB} MB</span>
          </div>
          <div className="h-2 bg-secondary rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full neon-glow transition-all" style={{ width: `${memPct}%` }} />
          </div>
          <div className="flex items-center justify-between mt-1">
            <span className="text-xs text-muted-foreground">0 MB</span>
            <span className="text-xs text-primary font-medium">{memPct}%</span>
            <span className="text-xs text-muted-foreground">{redisStats.memoryMaxMB} MB</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Memory Chart */}
        <Card className="glass border-border lg:col-span-1">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-2">
              <Zap className="size-3.5 text-primary" /> Memory Over Time
            </CardTitle>
          </CardHeader>
          <CardContent className="px-2 pb-4">
            <ChartContainer config={{ value: { label: 'Memory MB', color: 'var(--color-chart-1)' } }} className="h-48">
              <AreaChart data={redisMetrics}>
                <defs>
                  <linearGradient id="redisGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-chart-1)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--color-chart-1)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="time" tick={{ fontSize: 9, fill: 'var(--color-muted-foreground)' }} tickLine={false} axisLine={false} interval={7} />
                <YAxis domain={[200, 380]} tick={{ fontSize: 9, fill: 'var(--color-muted-foreground)' }} tickLine={false} axisLine={false} width={32} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area type="monotone" dataKey="value" stroke="var(--color-chart-1)" fill="url(#redisGrad)" strokeWidth={1.5} dot={false} />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Key Explorer */}
        <Card className="glass border-border lg:col-span-2">
          <CardHeader className="pb-3 pt-4 px-5">
            <div className="flex items-center justify-between gap-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Key className="size-4 text-primary" /> Key Explorer
              </CardTitle>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3 text-muted-foreground" />
                  <Input
                    placeholder="Filter keys..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-7 h-7 text-xs w-36 bg-secondary border-border"
                  />
                </div>
                <Button size="sm" className="h-7 neon-glow" onClick={() => setCreateOpen(true)}>
                  <Plus className="size-3.5" data-icon="inline-start" />Set Key
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="px-0 pb-2">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  {['Key', 'Type', 'TTL', 'Size', 'Actions'].map((h) => (
                    <th key={h} className="text-left text-xs text-muted-foreground font-medium py-2 px-4 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((k) => (
                  <tr key={k.key} className="border-b border-border/40 hover:bg-secondary/30 transition-colors group">
                    <td className="py-2.5 px-4 text-xs font-mono text-foreground max-w-48 truncate">{k.key}</td>
                    <td className="py-2.5 px-4">
                      <span className={`text-xs px-2 py-0.5 rounded border font-medium ${typeColors[k.type] || ''}`}>{k.type}</span>
                    </td>
                    <td className="py-2.5 px-4 text-xs font-mono text-muted-foreground">
                      {k.ttl === -1 ? <span className="text-muted-foreground">—</span> : `${k.ttl}s`}
                    </td>
                    <td className="py-2.5 px-4 text-xs font-mono text-muted-foreground">{k.size}</td>
                    <td className="py-2.5 px-4">
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost" size="icon" className="size-6 text-muted-foreground hover:text-foreground"
                          onClick={() => setEditTarget(k)}
                        >
                          <Edit2 className="size-3" />
                        </Button>
                        <Button
                          variant="ghost" size="icon" className="size-6 text-muted-foreground hover:text-destructive"
                          onClick={() => setDeleteTarget(k)}
                        >
                          <Trash2 className="size-3" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-xs text-muted-foreground">No keys found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>

        </TabsContent>

        {/* Terminal */}
        <TabsContent value="terminal">
          <div className="space-y-2">
            <div className="mb-3">
              <p className="text-sm font-semibold text-foreground">redis-cli Terminal</p>
              <p className="text-xs text-muted-foreground">Direct access to the Redis container — try <span className="font-mono text-primary">PING</span>, <span className="font-mono text-primary">KEYS *</span>, <span className="font-mono text-primary">INFO</span>.</p>
            </div>
            <ResourceTerminal mode="redis" defaultHeight={400} />
          </div>
        </TabsContent>

        {/* Config */}
        <TabsContent value="config">
          <div className="space-y-4">
            <div>
              <p className="text-sm font-semibold text-foreground mb-0.5">Raw Configuration</p>
              <p className="text-xs text-muted-foreground">Live <span className="font-mono text-primary">redis.conf</span> from the running container. Restart required for most changes.</p>
            </div>
            <RawConfigViewer filename="redis.conf" content={REDIS_CONF} language="conf" />
          </div>
        </TabsContent>
      </Tabs>

      <SetKeyDialog open={createOpen} onOpenChange={setCreateOpen} onSave={handleCreate} />
      <SetKeyDialog
        open={!!editTarget}
        onOpenChange={(v) => !v && setEditTarget(null)}
        initial={editTarget}
        onSave={handleEdit}
      />
      <ConfirmDeleteDialog
        open={!!deleteTarget}
        onOpenChange={(v) => !v && setDeleteTarget(null)}
        title={`Delete key "${deleteTarget?.key}"?`}
        description="This Redis key will be immediately removed from the store. This action cannot be undone."
        confirmLabel="Delete Key"
        onConfirm={handleDelete}
      />
    </PageShell>
  )
}
