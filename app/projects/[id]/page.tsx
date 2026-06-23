'use client'

import { use } from 'react'
import { PageShell } from '@/components/layout/page-shell'
import { StatusBadge } from '@/components/ui/status-badge'
import { StatCard } from '@/components/ui/stat-card'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import {
  projects, projectEnvVars, containers, containerLogs, cpuHistory, memoryHistory,
  pgDatabases, buckets, type ResourceAttachment, type ProjectResources,
} from '@/lib/mock-data'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid } from 'recharts'
import {
  Play, Square, RefreshCw, Eye, EyeOff, Plus, ExternalLink,
  Cpu, MemoryStick, Container, Globe, ArrowLeft,
  Database, Zap, Archive, Check, Pencil, X, Link2Off, Link2, Server,
} from 'lucide-react'
import { useState } from 'react'
import Link from 'next/link'
import { cn } from '@/lib/utils'

// ─── Resource mode types ──────────────────────────────────────────────────────
type ResourceType = 'database' | 'redis' | 'storage'
type ResourceMode = 'none' | 'new' | 'existing' | 'external'

const RESOURCE_META: Record<ResourceType, { label: string; icon: React.ElementType; placeholder: { new: string; existing: string; external: string } }> = {
  database: {
    label: 'PostgreSQL Database',
    icon: Database,
    placeholder: { new: 'e.g. myapp_db', existing: 'pick a database', external: 'postgres://user:pass@host:5432/dbname' },
  },
  redis: {
    label: 'Redis Cache',
    icon: Zap,
    placeholder: { new: 'e.g. myapp-redis', existing: 'pick an instance', external: 'redis://user:pass@host:6379' },
  },
  storage: {
    label: 'Object Storage',
    icon: Archive,
    placeholder: { new: 'e.g. myapp-assets', existing: 'pick a bucket', external: 's3://bucket.s3.amazonaws.com' },
  },
}

const MODE_LABELS: Record<ResourceMode, string> = {
  none: 'None',
  new: 'Create new',
  existing: 'Use existing',
  external: 'External / remote',
}

// Existing options per resource type
const EXISTING_OPTIONS: Record<ResourceType, { value: string; label: string }[]> = {
  database: pgDatabases.map((d) => ({ value: d.name, label: d.name })),
  redis: [{ value: 'redis-primary', label: 'redis-primary' }],
  storage: buckets.map((b) => ({ value: b.name, label: b.name })),
}

// ─── ResourceEditor component ─────────────────────────────────────────────────
function ResourceEditor({
  type,
  attachment,
  onSave,
}: {
  type: ResourceType
  attachment: ResourceAttachment
  onSave: (next: ResourceAttachment) => void
}) {
  const meta = RESOURCE_META[type]
  const Icon = meta.icon

  const [editing, setEditing] = useState(false)
  const [mode, setMode] = useState<ResourceMode>(attachment.mode as ResourceMode)
  const [newName, setNewName] = useState(attachment.mode === 'new' ? (attachment as { mode: 'new'; name: string }).name : '')
  const [existingRef, setExistingRef] = useState(attachment.mode === 'existing' ? (attachment as { mode: 'existing'; ref: string }).ref : '')
  const [externalUrl, setExternalUrl] = useState(attachment.mode === 'external' ? (attachment as { mode: 'external'; url: string }).url : '')
  const [saved, setSaved] = useState(false)

  function handleSave() {
    let next: ResourceAttachment
    if (mode === 'none') next = { mode: 'none' }
    else if (mode === 'new') next = { mode: 'new', name: newName }
    else if (mode === 'existing') next = { mode: 'existing', ref: existingRef }
    else next = { mode: 'external', url: externalUrl }
    onSave(next)
    setEditing(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  function handleCancel() {
    setMode(attachment.mode as ResourceMode)
    setNewName(attachment.mode === 'new' ? (attachment as { mode: 'new'; name: string }).name : '')
    setExistingRef(attachment.mode === 'existing' ? (attachment as { mode: 'existing'; ref: string }).ref : '')
    setExternalUrl(attachment.mode === 'external' ? (attachment as { mode: 'external'; url: string }).url : '')
    setEditing(false)
  }

  const modeBadgeVariant: Record<ResourceMode, string> = {
    none: 'bg-secondary text-muted-foreground',
    new: 'bg-chart-3/10 text-chart-3 border border-chart-3/30',
    existing: 'bg-primary/10 text-primary border border-primary/30',
    external: 'bg-chart-2/10 text-chart-2 border border-chart-2/30',
  }

  const currentMode = attachment.mode as ResourceMode

  return (
    <div className="rounded-lg border border-border bg-secondary/30">
      {/* Header row */}
      <div className="flex items-center gap-3 p-4">
        <div className="flex items-center justify-center size-8 rounded-md bg-secondary border border-border shrink-0">
          <Icon className="size-4 text-muted-foreground" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-foreground">{meta.label}</p>
          <div className="flex items-center gap-2 mt-0.5">
            <span className={cn('text-[10px] font-medium px-1.5 py-0.5 rounded', modeBadgeVariant[currentMode])}>
              {MODE_LABELS[currentMode]}
            </span>
            {currentMode === 'existing' && (
              <span className="text-xs font-mono text-muted-foreground truncate">
                {(attachment as { mode: 'existing'; ref: string }).ref}
              </span>
            )}
            {currentMode === 'new' && (
              <span className="text-xs font-mono text-muted-foreground truncate">
                {(attachment as { mode: 'new'; name: string }).name}
              </span>
            )}
            {currentMode === 'external' && (
              <span className="text-xs font-mono text-muted-foreground truncate">
                {(attachment as { mode: 'external'; url: string }).url}
              </span>
            )}
            {currentMode === 'none' && (
              <span className="text-xs text-muted-foreground">Not connected</span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {saved && (
            <span className="flex items-center gap-1 text-[10px] text-primary font-medium">
              <Check className="size-3" /> Saved
            </span>
          )}
          {!editing && (
            <Button variant="ghost" size="sm" className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground" onClick={() => setEditing(true)}>
              <Pencil className="size-3" data-icon="inline-start" />
              Edit
            </Button>
          )}
        </div>
      </div>

      {/* Editing panel */}
      {editing && (
        <>
          <Separator />
          <div className="p-4 space-y-4">
            {/* Mode selector */}
            <div>
              <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide mb-2">Connection mode</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(['none', 'new', 'existing', 'external'] as ResourceMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={cn(
                      'flex flex-col items-start gap-1 px-3 py-2.5 rounded-md border text-xs transition-all',
                      mode === m
                        ? 'border-primary bg-primary/10 text-foreground'
                        : 'border-border bg-secondary/50 text-muted-foreground hover:border-primary/50 hover:text-foreground',
                    )}
                  >
                    <span className="font-medium">{MODE_LABELS[m]}</span>
                    <span className="text-[10px] leading-snug opacity-70">
                      {m === 'none' && 'No resource attached'}
                      {m === 'new' && 'Provision a new instance'}
                      {m === 'existing' && 'Use a managed resource'}
                      {m === 'external' && 'Connect via URL / DSN'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Mode-specific input */}
            {mode === 'new' && (
              <div>
                <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide mb-1.5">Resource name</p>
                <Input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder={meta.placeholder.new}
                  className="h-8 text-xs font-mono bg-background"
                />
                <p className="text-[10px] text-muted-foreground mt-1.5">
                  A new {meta.label.toLowerCase()} instance will be provisioned and its connection string injected as an env var.
                </p>
              </div>
            )}

            {mode === 'existing' && (
              <div>
                <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide mb-1.5">Select resource</p>
                <Select value={existingRef} onValueChange={(v) => { if (v) setExistingRef(v) }}>
                  <SelectTrigger className="h-8 text-xs bg-background w-full">
                    <SelectValue placeholder={meta.placeholder.existing} />
                  </SelectTrigger>
                  <SelectContent>
                    {EXISTING_OPTIONS[type].map((opt) => (
                      <SelectItem key={opt.value} value={opt.value} className="text-xs">
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-[10px] text-muted-foreground mt-1.5">
                  The selected resource&apos;s connection string will be injected automatically.
                </p>
              </div>
            )}

            {mode === 'external' && (
              <div>
                <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide mb-1.5">Connection URL</p>
                <Input
                  value={externalUrl}
                  onChange={(e) => setExternalUrl(e.target.value)}
                  placeholder={meta.placeholder.external}
                  className="h-8 text-xs font-mono bg-background"
                />
                <p className="text-[10px] text-muted-foreground mt-1.5">
                  The URL will be stored as a secret env var and injected at runtime.
                </p>
              </div>
            )}

            {mode === 'none' && (
              <div className="flex items-center gap-2 p-3 rounded-md bg-secondary border border-border">
                <Link2Off className="size-3.5 text-muted-foreground shrink-0" />
                <p className="text-xs text-muted-foreground">
                  No resource will be attached. Any existing env vars for this resource will be removed.
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-end gap-2 pt-1">
              <Button variant="ghost" size="sm" className="h-7 px-3 text-xs" onClick={handleCancel}>
                <X className="size-3" data-icon="inline-start" />
                Cancel
              </Button>
              <Button size="sm" className="h-7 px-3 text-xs neon-glow" onClick={handleSave}
                disabled={(mode === 'new' && !newName.trim()) || (mode === 'existing' && !existingRef) || (mode === 'external' && !externalUrl.trim())}
              >
                <Check className="size-3" data-icon="inline-start" />
                Save
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const project = projects.find((p) => p.id === id) ?? projects[0]
  const projectContainers = containers.filter((c) => c.project === project.name)
  const [revealedKeys, setRevealedKeys] = useState<Set<string>>(new Set())
  const [resources, setResources] = useState<ProjectResources>(project.resources)

  const toggleKey = (key: string) => {
    setRevealedKeys((prev) => {
      const next = new Set(prev)
      next.has(key) ? next.delete(key) : next.add(key)
      return next
    })
  }

  const updateResource = (type: ResourceType, next: ResourceAttachment) => {
    setResources((prev) => ({ ...prev, [type]: next }))
  }

  // Derive a summary label for the overview section
  const resourceSummary = (att: ResourceAttachment): string => {
    if (att.mode === 'none') return 'None'
    if (att.mode === 'new') return `New · ${att.name}`
    if (att.mode === 'existing') return att.ref
    return att.url
  }

  return (
    <PageShell title={project.name} subtitle={`${project.type} · ${project.domain}`}>
      <div className="flex items-center gap-3 mb-5">
        <Link href="/projects">
          <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground">
            <ArrowLeft className="size-3.5" data-icon="inline-start" />
            Projects
          </Button>
        </Link>
        <StatusBadge status={project.status as 'running' | 'stopped' | 'error'} />
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="sm"><Play className="size-3.5" data-icon="inline-start" />Start</Button>
          <Button variant="outline" size="sm"><Square className="size-3.5" data-icon="inline-start" />Stop</Button>
          <Button variant="outline" size="sm"><RefreshCw className="size-3.5" data-icon="inline-start" />Restart</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <StatCard title="CPU" value={project.cpu} unit="%" icon={Cpu} accent />
        <StatCard title="RAM" value={project.ram} unit="%" icon={MemoryStick} />
        <StatCard title="Containers" value={project.containers} icon={Container} />
        <StatCard title="Last Deploy" value={project.lastDeploy.split(' ')[0]} icon={Globe} />
      </div>

      <Tabs defaultValue="overview">
        <TabsList className="mb-4 bg-secondary border border-border">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="env">Env Variables</TabsTrigger>
          <TabsTrigger value="resources">Resources</TabsTrigger>
          <TabsTrigger value="containers">Containers</TabsTrigger>
          <TabsTrigger value="domains">Domains</TabsTrigger>
          <TabsTrigger value="logs">Logs</TabsTrigger>
          <TabsTrigger value="metrics">Metrics</TabsTrigger>
        </TabsList>

        {/* Overview */}
        <TabsContent value="overview">
          <Card className="glass border-border">
            <CardContent className="pt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                {[
                  ['Project Name', project.name],
                  ['Type', project.type],
                  ['Status', project.status],
                  ['Domain', project.domain],
                  ['Containers', project.containers],
                  ['Last Deploy', project.lastDeploy],
                  ['Base Image', project.image],
                  ['Database', resourceSummary(resources.database)],
                  ['Redis', resourceSummary(resources.redis)],
                  ['Storage', resourceSummary(resources.storage)],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between py-2 border-b border-border/40 last:border-0">
                    <span className="text-xs text-muted-foreground">{label}</span>
                    <span className="text-xs text-foreground font-medium">{value}</span>
                  </div>
                ))}
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wide font-medium">CPU Usage (2h)</p>
                <ChartContainer config={{ value: { label: 'CPU %', color: 'var(--color-chart-1)' } }} className="h-36">
                  <AreaChart data={cpuHistory}>
                    <defs>
                      <linearGradient id="detailCpu" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-chart-1)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="var(--color-chart-1)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="time" tick={{ fontSize: 9, fill: 'var(--color-muted-foreground)' }} tickLine={false} axisLine={false} interval={7} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 9, fill: 'var(--color-muted-foreground)' }} tickLine={false} axisLine={false} width={28} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Area type="monotone" dataKey="value" stroke="var(--color-chart-1)" fill="url(#detailCpu)" strokeWidth={1.5} dot={false} />
                  </AreaChart>
                </ChartContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Env Variables */}
        <TabsContent value="env">
          <Card className="glass border-border">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">Environment Variables</CardTitle>
                <Button size="sm"><Plus className="size-3.5" data-icon="inline-start" />Add Variable</Button>
              </div>
            </CardHeader>
            <CardContent className="px-0 pb-2">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left text-xs text-muted-foreground font-medium py-2 px-5 uppercase tracking-wide">Key</th>
                    <th className="text-left text-xs text-muted-foreground font-medium py-2 px-3 uppercase tracking-wide">Value</th>
                    <th className="py-2 px-5 w-10" />
                  </tr>
                </thead>
                <tbody>
                  {projectEnvVars.map((ev) => (
                    <tr key={ev.key} className="border-b border-border/40 hover:bg-secondary/30 transition-colors">
                      <td className="py-2.5 px-5">
                        <span className="text-xs font-mono text-primary">{ev.key}</span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="text-xs font-mono text-muted-foreground">
                          {ev.secret && !revealedKeys.has(ev.key) ? '••••••••••••' : ev.value}
                        </span>
                      </td>
                      <td className="py-2.5 px-5">
                        {ev.secret && (
                          <Button variant="ghost" size="icon" className="size-6 text-muted-foreground" onClick={() => toggleKey(ev.key)}>
                            {revealedKeys.has(ev.key) ? <EyeOff className="size-3" /> : <Eye className="size-3" />}
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Resources */}
        <TabsContent value="resources">
          <div className="space-y-4">
            {/* Header card */}
            <Card className="glass border-border">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Server className="size-4 text-primary" />
                      Resource Attachments
                    </CardTitle>
                    <CardDescription className="text-xs mt-0.5">
                      Configure which databases, caches, and storage buckets this project connects to.
                      Connection strings are auto-injected as environment variables at runtime.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                {/* Env var injection preview */}
                <div className="rounded-md bg-background border border-border p-3 mb-2">
                  <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide mb-2">
                    Injected env vars preview
                  </p>
                  <div className="space-y-1">
                    {resources.database.mode !== 'none' && (
                      <p className="text-xs font-mono">
                        <span className="text-primary">DATABASE_URL</span>
                        <span className="text-muted-foreground"> = </span>
                        <span className="text-muted-foreground">
                          {resources.database.mode === 'external'
                            ? (resources.database as { mode: 'external'; url: string }).url
                            : resources.database.mode === 'existing'
                            ? `postgres://...@postgres/${(resources.database as { mode: 'existing'; ref: string }).ref}`
                            : `postgres://...@postgres/${(resources.database as { mode: 'new'; name: string }).name}`}
                        </span>
                      </p>
                    )}
                    {resources.redis.mode !== 'none' && (
                      <p className="text-xs font-mono">
                        <span className="text-primary">REDIS_URL</span>
                        <span className="text-muted-foreground"> = </span>
                        <span className="text-muted-foreground">
                          {resources.redis.mode === 'external'
                            ? (resources.redis as { mode: 'external'; url: string }).url
                            : 'redis://redis-primary:6379'}
                        </span>
                      </p>
                    )}
                    {resources.storage.mode !== 'none' && (
                      <p className="text-xs font-mono">
                        <span className="text-primary">STORAGE_URL</span>
                        <span className="text-muted-foreground"> = </span>
                        <span className="text-muted-foreground">
                          {resources.storage.mode === 'external'
                            ? (resources.storage as { mode: 'external'; url: string }).url
                            : resources.storage.mode === 'existing'
                            ? `s3://minio-1:9000/${(resources.storage as { mode: 'existing'; ref: string }).ref}`
                            : `s3://minio-1:9000/${(resources.storage as { mode: 'new'; name: string }).name}`}
                        </span>
                      </p>
                    )}
                    {resources.database.mode === 'none' && resources.redis.mode === 'none' && resources.storage.mode === 'none' && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                        <Link2Off className="size-3" /> No resources attached — no vars will be injected.
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Per-resource editors */}
            <ResourceEditor type="database" attachment={resources.database} onSave={(next) => updateResource('database', next)} />
            <ResourceEditor type="redis" attachment={resources.redis} onSave={(next) => updateResource('redis', next)} />
            <ResourceEditor type="storage" attachment={resources.storage} onSave={(next) => updateResource('storage', next)} />

            {/* Linked2 note */}
            <div className="flex items-start gap-2 p-3 rounded-lg border border-border bg-secondary/20">
              <Link2 className="size-3.5 text-muted-foreground mt-0.5 shrink-0" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                Changes take effect on the next container restart. Saving a resource will update or remove the corresponding
                env var immediately in the project&apos;s environment configuration.
              </p>
            </div>
          </div>
        </TabsContent>

        {/* Containers */}
        <TabsContent value="containers">
          <Card className="glass border-border">
            <CardContent className="px-0 py-0">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    {['Name', 'Image', 'Status', 'Ports', 'CPU', 'RAM', 'Uptime'].map((h) => (
                      <th key={h} className="text-left text-xs text-muted-foreground font-medium py-3 px-4 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {projectContainers.length > 0 ? projectContainers.map((c) => (
                    <tr key={c.id} className="border-b border-border/40 hover:bg-secondary/30 transition-colors">
                      <td className="py-2.5 px-4 text-xs font-mono text-foreground">{c.name}</td>
                      <td className="py-2.5 px-4 text-xs text-muted-foreground">{c.image}</td>
                      <td className="py-2.5 px-4"><StatusBadge status={c.status as 'running' | 'error'} /></td>
                      <td className="py-2.5 px-4 text-xs font-mono text-muted-foreground">{c.ports}</td>
                      <td className="py-2.5 px-4 text-xs font-mono">{c.cpu}%</td>
                      <td className="py-2.5 px-4 text-xs font-mono">{c.memory}%</td>
                      <td className="py-2.5 px-4 text-xs text-muted-foreground">{c.uptime}</td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-xs text-muted-foreground">No containers running</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Domains */}
        <TabsContent value="domains">
          <Card className="glass border-border">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">Domains & Routing</CardTitle>
                <Button size="sm"><Plus className="size-3.5" data-icon="inline-start" />Add Domain</Button>
              </div>
            </CardHeader>
            <CardContent>
              {project.domain !== '-' ? (
                <div className="flex items-center justify-between p-3 rounded-lg bg-secondary border border-border">
                  <div className="flex items-center gap-3">
                    <Globe className="size-4 text-primary" />
                    <div>
                      <p className="text-xs font-medium text-foreground">{project.domain}</p>
                      <p className="text-xs text-muted-foreground">HTTPS · Auto SSL</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status="active" />
                    <Button variant="ghost" size="icon" className="size-7">
                      <ExternalLink className="size-3" />
                    </Button>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">No domains configured.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Logs */}
        <TabsContent value="logs">
          <Card className="glass border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Application Logs</CardTitle>
            </CardHeader>
            <CardContent className="px-0">
              <div className="terminal rounded-lg mx-5 p-4 h-72 overflow-y-auto">
                {containerLogs.map((line, i) => (
                  <p key={i} className="text-xs font-mono text-green-400 leading-relaxed mb-0.5">
                    {line}
                  </p>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Metrics */}
        <TabsContent value="metrics">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="glass border-border">
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">CPU %</CardTitle>
              </CardHeader>
              <CardContent className="px-2 pb-4">
                <ChartContainer config={{ value: { label: 'CPU %', color: 'var(--color-chart-1)' } }} className="h-40">
                  <AreaChart data={cpuHistory}>
                    <defs>
                      <linearGradient id="mCpu" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-chart-1)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="var(--color-chart-1)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="time" tick={{ fontSize: 9, fill: 'var(--color-muted-foreground)' }} tickLine={false} axisLine={false} interval={5} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 9, fill: 'var(--color-muted-foreground)' }} tickLine={false} axisLine={false} width={28} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Area type="monotone" dataKey="value" stroke="var(--color-chart-1)" fill="url(#mCpu)" strokeWidth={1.5} dot={false} />
                  </AreaChart>
                </ChartContainer>
              </CardContent>
            </Card>
            <Card className="glass border-border">
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">RAM %</CardTitle>
              </CardHeader>
              <CardContent className="px-2 pb-4">
                <ChartContainer config={{ value: { label: 'RAM %', color: 'var(--color-chart-2)' } }} className="h-40">
                  <AreaChart data={memoryHistory}>
                    <defs>
                      <linearGradient id="mRam" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-chart-2)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="var(--color-chart-2)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="time" tick={{ fontSize: 9, fill: 'var(--color-muted-foreground)' }} tickLine={false} axisLine={false} interval={5} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 9, fill: 'var(--color-muted-foreground)' }} tickLine={false} axisLine={false} width={28} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Area type="monotone" dataKey="value" stroke="var(--color-chart-2)" fill="url(#mRam)" strokeWidth={1.5} dot={false} />
                  </AreaChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </PageShell>
  )
}
