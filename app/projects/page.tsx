'use client'

import { useState } from 'react'
import Link from 'next/link'
import { PageShell } from '@/components/layout/page-shell'
import { StatusBadge } from '@/components/ui/status-badge'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ConfirmDeleteDialog } from '@/components/dialogs/confirm-delete-dialog'
import { FormField, FormInput, FormSelect } from '@/components/dialogs/form-field'
import {
  projects as initialProjects,
  pgDatabases,
  buckets,
  type ProjectResources,
  type ResourceAttachment,
} from '@/lib/mock-data'
import {
  Play, Square, RefreshCw, ScrollText, Trash2,
  Plus, ExternalLink, ChevronRight, FolderOpen, Search, Edit2,
  Database, Zap, Archive, Globe, Wifi, Check, ArrowLeft, ArrowRight,
  Server, AlertCircle,
} from 'lucide-react'
import { cn } from '@/lib/utils'

type Project = typeof initialProjects[0]

const typeColors: Record<string, string> = {
  'Next.js':  'bg-blue-500/10 text-blue-400 border-blue-500/20',
  'Express':  'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  'Laravel':  'bg-red-500/10 text-red-400 border-red-500/20',
  'Python':   'bg-green-500/10 text-green-400 border-green-500/20',
}

const PROJECT_TYPES = [
  { value: 'Next.js', label: 'Next.js' },
  { value: 'Express', label: 'Express' },
  { value: 'Laravel', label: 'Laravel' },
  { value: 'Python',  label: 'Python'  },
]

// ─── Resource mode pills ──────────────────────────────────────────────────────

type ResourceMode = 'none' | 'new' | 'existing' | 'external'

const MODES: { value: ResourceMode; label: string }[] = [
  { value: 'none',     label: 'None'     },
  { value: 'new',      label: 'Create new' },
  { value: 'existing', label: 'Use existing' },
  { value: 'external', label: 'External / remote' },
]

interface ResourcePanelProps {
  icon: React.ReactNode
  title: string
  mode: ResourceMode
  onMode: (m: ResourceMode) => void
  newName: string
  onNewName: (v: string) => void
  existingRef: string
  onExistingRef: (v: string) => void
  externalUrl: string
  onExternalUrl: (v: string) => void
  existingOptions: { value: string; label: string }[]
  newPlaceholder?: string
  urlPlaceholder?: string
  urlHint?: string
}

function ResourcePanel({
  icon, title, mode, onMode,
  newName, onNewName,
  existingRef, onExistingRef,
  externalUrl, onExternalUrl,
  existingOptions,
  newPlaceholder = 'e.g. myproject-db',
  urlPlaceholder = '',
  urlHint,
}: ResourcePanelProps) {
  return (
    <div className="rounded-lg border border-border bg-secondary/30 p-4 flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <span className="text-primary">{icon}</span>
        <span className="text-xs font-semibold text-foreground">{title}</span>
      </div>

      {/* Mode selector */}
      <div className="flex flex-wrap gap-1.5">
        {MODES.map((m) => (
          <button
            key={m.value}
            type="button"
            onClick={() => onMode(m.value)}
            className={cn(
              'px-2.5 py-1 rounded text-xs font-medium border transition-colors',
              mode === m.value
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-secondary border-border text-muted-foreground hover:text-foreground hover:border-primary/40'
            )}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Conditional input */}
      {mode === 'new' && (
        <FormField label="New resource name" required>
          <FormInput
            placeholder={newPlaceholder}
            value={newName}
            onChange={(e) => onNewName(e.target.value)}
          />
        </FormField>
      )}

      {mode === 'existing' && (
        <FormField label="Select existing resource" required>
          <FormSelect
            options={existingOptions}
            value={existingRef}
            onChange={(e) => onExistingRef(e.target.value)}
          />
        </FormField>
      )}

      {mode === 'external' && (
        <FormField label="Connection URL" required hint={urlHint}>
          <FormInput
            placeholder={urlPlaceholder}
            value={externalUrl}
            onChange={(e) => onExternalUrl(e.target.value)}
          />
        </FormField>
      )}

      {mode === 'none' && (
        <p className="text-xs text-muted-foreground">No {title.toLowerCase()} will be attached to this project.</p>
      )}
    </div>
  )
}

// ─── Wizard state ─────────────────────────────────────────────────────────────

interface WizardState {
  // Step 1
  name: string
  type: string
  image: string
  domain: string
  // Step 2 – database
  dbMode: ResourceMode
  dbNewName: string
  dbExistingRef: string
  dbExternalUrl: string
  // Step 2 – redis
  redisMode: ResourceMode
  redisNewName: string
  redisExistingRef: string
  redisExternalUrl: string
  // Step 2 – storage
  storageMode: ResourceMode
  storageNewName: string
  storageExistingRef: string
  storageExternalUrl: string
}

const WIZARD_DEFAULTS: WizardState = {
  name: '', type: 'Next.js', image: '', domain: '',
  dbMode: 'none', dbNewName: '', dbExistingRef: pgDatabases[0]?.name ?? '', dbExternalUrl: '',
  redisMode: 'none', redisNewName: '', redisExistingRef: 'redis-primary', redisExternalUrl: '',
  storageMode: 'none', storageNewName: '', storageExistingRef: buckets[0]?.name ?? '', storageExternalUrl: '',
}

function buildResourceAttachment(
  mode: ResourceMode,
  newName: string,
  existingRef: string,
  externalUrl: string,
): ResourceAttachment {
  if (mode === 'new')      return { mode: 'new',      name: newName }
  if (mode === 'existing') return { mode: 'existing', ref: existingRef }
  if (mode === 'external') return { mode: 'external', url: externalUrl }
  return { mode: 'none' }
}

function resourceLabel(r: ResourceAttachment): string {
  if (r.mode === 'none')     return '—'
  if (r.mode === 'new')      return `New: ${r.name}`
  if (r.mode === 'existing') return `Existing: ${r.ref}`
  if (r.mode === 'external') return `External: ${r.url}`
  return '—'
}

// ─── Wizard dialog ────────────────────────────────────────────────────────────

const STEPS = ['Project Info', 'Resources', 'Review']

const DB_OPTIONS      = pgDatabases.map((d) => ({ value: d.name, label: d.name }))
const REDIS_OPTIONS   = [{ value: 'redis-primary', label: 'redis-primary (system)' }]
const STORAGE_OPTIONS = buckets.map((b) => ({ value: b.name, label: b.name }))

interface NewProjectWizardProps {
  open: boolean
  onOpenChange: (v: boolean) => void
  onSave: (w: WizardState) => void
}

function NewProjectWizard({ open, onOpenChange, onSave }: NewProjectWizardProps) {
  const [step, setStep] = useState(0)
  const [w, setW] = useState<WizardState>(WIZARD_DEFAULTS)

  function set<K extends keyof WizardState>(key: K, val: WizardState[K]) {
    setW((prev) => ({ ...prev, [key]: val }))
  }

  function reset() {
    setStep(0)
    setW(WIZARD_DEFAULTS)
  }

  function close() {
    reset()
    onOpenChange(false)
  }

  function handleCreate() {
    onSave(w)
    close()
  }

  const step1Valid = w.name.trim() !== '' && w.image.trim() !== ''

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) close() }}>
      <DialogContent className="glass border-border bg-card max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-sm">New Project</DialogTitle>
        </DialogHeader>

        {/* Step breadcrumb */}
        <div className="flex items-center gap-2 mb-1">
          {STEPS.map((label, i) => (
            <div key={label} className="flex items-center gap-2">
              {i > 0 && <ChevronRight className="size-3 text-muted-foreground/40" />}
              <div className="flex items-center gap-1.5">
                <div className={cn(
                  'size-5 rounded-full flex items-center justify-center text-xs font-bold border',
                  i < step  ? 'bg-primary/20 border-primary/40 text-primary' :
                  i === step ? 'bg-primary border-primary text-primary-foreground' :
                               'bg-secondary border-border text-muted-foreground'
                )}>
                  {i < step ? <Check className="size-2.5" /> : i + 1}
                </div>
                <span className={cn(
                  'text-xs',
                  i === step ? 'text-foreground font-medium' : 'text-muted-foreground'
                )}>{label}</span>
              </div>
            </div>
          ))}
        </div>

        <Separator />

        {/* ── Step 0: Project Info ── */}
        {step === 0 && (
          <div className="flex flex-col gap-4 pt-1">
            <FormField label="Project Name" required>
              <FormInput
                placeholder="e.g. shop-frontend"
                value={w.name}
                onChange={(e) => set('name', e.target.value)}
                autoFocus
              />
            </FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Framework / Type" required>
                <FormSelect
                  options={PROJECT_TYPES}
                  value={w.type}
                  onChange={(e) => set('type', e.target.value)}
                />
              </FormField>
              <FormField label="Docker Image" required hint="e.g. node:20-alpine">
                <FormInput
                  placeholder="node:20-alpine"
                  value={w.image}
                  onChange={(e) => set('image', e.target.value)}
                />
              </FormField>
            </div>
            <FormField label="Domain" hint="Leave blank to assign later">
              <FormInput
                placeholder="myapp.dev.example.com"
                value={w.domain}
                onChange={(e) => set('domain', e.target.value)}
              />
            </FormField>
          </div>
        )}

        {/* ── Step 1: Resources ── */}
        {step === 1 && (
          <div className="flex flex-col gap-3 pt-1 max-h-[420px] overflow-y-auto pr-1">
            <p className="text-xs text-muted-foreground leading-relaxed">
              Attach infrastructure resources to this project. For each resource you can provision a new instance, connect to an existing managed one, or point to an external/remote URL.
            </p>

            <ResourcePanel
              icon={<Database className="size-3.5" />}
              title="PostgreSQL Database"
              mode={w.dbMode}
              onMode={(m) => set('dbMode', m)}
              newName={w.dbNewName}
              onNewName={(v) => set('dbNewName', v)}
              existingRef={w.dbExistingRef}
              onExistingRef={(v) => set('dbExistingRef', v)}
              externalUrl={w.dbExternalUrl}
              onExternalUrl={(v) => set('dbExternalUrl', v)}
              existingOptions={DB_OPTIONS}
              newPlaceholder="e.g. myproject-db"
              urlPlaceholder="postgres://user:pass@host:5432/dbname"
              urlHint="Full PostgreSQL connection string for an external database"
            />

            <ResourcePanel
              icon={<Zap className="size-3.5" />}
              title="Redis"
              mode={w.redisMode}
              onMode={(m) => set('redisMode', m)}
              newName={w.redisNewName}
              onNewName={(v) => set('redisNewName', v)}
              existingRef={w.redisExistingRef}
              onExistingRef={(v) => set('redisExistingRef', v)}
              externalUrl={w.redisExternalUrl}
              onExternalUrl={(v) => set('redisExternalUrl', v)}
              existingOptions={REDIS_OPTIONS}
              newPlaceholder="e.g. myproject-redis"
              urlPlaceholder="redis://user:pass@host:6379"
              urlHint="Redis connection URL for an external instance (supports rediss:// for TLS)"
            />

            <ResourcePanel
              icon={<Archive className="size-3.5" />}
              title="Object Storage"
              mode={w.storageMode}
              onMode={(m) => set('storageMode', m)}
              newName={w.storageNewName}
              onNewName={(v) => set('storageNewName', v)}
              existingRef={w.storageExistingRef}
              onExistingRef={(v) => set('storageExistingRef', v)}
              externalUrl={w.storageExternalUrl}
              onExternalUrl={(v) => set('storageExternalUrl', v)}
              existingOptions={STORAGE_OPTIONS}
              newPlaceholder="e.g. myproject-assets"
              urlPlaceholder="s3://bucket-name.s3.region.amazonaws.com"
              urlHint="S3-compatible endpoint — works with AWS S3, Backblaze B2, Cloudflare R2, etc."
            />
          </div>
        )}

        {/* ── Step 2: Review ── */}
        {step === 2 && (
          <div className="flex flex-col gap-3 pt-1">
            {/* Project info summary */}
            <div className="rounded-lg border border-border bg-secondary/30 p-4 flex flex-col gap-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Project</p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                <span className="text-muted-foreground">Name</span>
                <span className="text-foreground font-medium">{w.name}</span>
                <span className="text-muted-foreground">Type</span>
                <span className="text-foreground">{w.type}</span>
                <span className="text-muted-foreground">Image</span>
                <span className="text-foreground font-mono">{w.image}</span>
                <span className="text-muted-foreground">Domain</span>
                <span className="text-foreground">{w.domain || '(assign later)'}</span>
              </div>
            </div>

            {/* Resources summary */}
            <div className="rounded-lg border border-border bg-secondary/30 p-4 flex flex-col gap-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Resources</p>
              {(
                [
                  { icon: <Database className="size-3 text-chart-2" />, label: 'PostgreSQL', r: buildResourceAttachment(w.dbMode, w.dbNewName, w.dbExistingRef, w.dbExternalUrl) },
                  { icon: <Zap className="size-3 text-chart-3" />, label: 'Redis', r: buildResourceAttachment(w.redisMode, w.redisNewName, w.redisExistingRef, w.redisExternalUrl) },
                  { icon: <Archive className="size-3 text-chart-4" />, label: 'Storage', r: buildResourceAttachment(w.storageMode, w.storageNewName, w.storageExistingRef, w.storageExternalUrl) },
                ] as const
              ).map(({ icon, label, r }) => (
                <div key={label} className="flex items-center justify-between text-xs gap-3">
                  <div className="flex items-center gap-1.5 text-muted-foreground shrink-0">
                    {icon}
                    {label}
                  </div>
                  <span className={cn(
                    'text-right truncate',
                    r.mode === 'none' ? 'text-muted-foreground/50' : 'text-foreground'
                  )}>
                    {resourceLabel(r)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/5 p-3 text-xs text-muted-foreground">
              <AlertCircle className="size-3.5 text-primary shrink-0" />
              Environment variables for connected resources will be automatically injected into the project&apos;s container environment.
            </div>
          </div>
        )}

        <Separator />

        {/* Footer nav */}
        <div className="flex items-center justify-between pt-0.5">
          <Button
            variant="outline" size="sm"
            onClick={step === 0 ? close : () => setStep((s) => s - 1)}
          >
            {step === 0 ? 'Cancel' : (
              <><ArrowLeft className="size-3.5" data-icon="inline-start" />Back</>
            )}
          </Button>

          {step < 2 ? (
            <Button
              size="sm"
              className="neon-glow"
              disabled={step === 0 && !step1Valid}
              onClick={() => setStep((s) => s + 1)}
            >
              Next
              <ArrowRight className="size-3.5" data-icon="inline-end" />
            </Button>
          ) : (
            <Button size="sm" className="neon-glow" onClick={handleCreate}>
              <Server className="size-3.5" data-icon="inline-start" />
              Create Project
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ─── Edit dialog (single-step, no resource wizard) ────────────────────────────

const EDIT_DEFAULTS = { name: '', type: 'Next.js', image: '', domain: '' }

interface EditProjectDialogProps {
  open: boolean
  onOpenChange: (v: boolean) => void
  initial: Project | null
  onSave: (data: typeof EDIT_DEFAULTS) => void
}

function EditProjectDialog({ open, onOpenChange, initial, onSave }: EditProjectDialogProps) {
  const [form, setForm] = useState(
    initial
      ? { name: initial.name, type: initial.type, domain: initial.domain === '-' ? '' : initial.domain, image: initial.image }
      : EDIT_DEFAULTS
  )

  function set(key: keyof typeof EDIT_DEFAULTS, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass border-border bg-card max-w-md">
        <DialogHeader>
          <DialogTitle className="text-sm">Edit Project</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4 pt-1">
          <FormField label="Project Name" required>
            <FormInput value={form.name} onChange={(e) => set('name', e.target.value)} />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Framework / Type" required>
              <FormSelect options={PROJECT_TYPES} value={form.type} onChange={(e) => set('type', e.target.value)} />
            </FormField>
            <FormField label="Docker Image" required>
              <FormInput placeholder="node:20-alpine" value={form.image} onChange={(e) => set('image', e.target.value)} />
            </FormField>
          </div>
          <FormField label="Domain" hint="Leave blank to assign later">
            <FormInput placeholder="myapp.dev.example.com" value={form.domain} onChange={(e) => set('domain', e.target.value)} />
          </FormField>
          <div className="flex items-center justify-end gap-2 pt-1">
            <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button
              size="sm" className="neon-glow"
              disabled={!form.name || !form.image}
              onClick={() => { onSave(form); onOpenChange(false) }}
            >
              Save Changes
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ─── Resource summary chip ────────────────────────────────────────────────────

function ResourceChip({ r, icon }: { r: ResourceAttachment; icon: React.ReactNode }) {
  if (r.mode === 'none') return null
  return (
    <span className="inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded border border-border bg-secondary text-muted-foreground">
      {icon}
      {r.mode === 'new'      ? r.name :
       r.mode === 'existing' ? r.ref  :
       r.mode === 'external' ? <Wifi className="size-2.5" /> : null}
    </span>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>(initialProjects)
  const [search, setSearch] = useState('')
  const [wizardOpen, setWizardOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Project | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null)

  const filtered = projects.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.type.toLowerCase().includes(search.toLowerCase())
  )

  function handleCreate(w: WizardState) {
    const resources: ProjectResources = {
      database: buildResourceAttachment(w.dbMode, w.dbNewName, w.dbExistingRef, w.dbExternalUrl),
      redis:    buildResourceAttachment(w.redisMode, w.redisNewName, w.redisExistingRef, w.redisExternalUrl),
      storage:  buildResourceAttachment(w.storageMode, w.storageNewName, w.storageExistingRef, w.storageExternalUrl),
    }
    setProjects((prev) => [{
      id: `p${Date.now()}`,
      name: w.name,
      type: w.type,
      status: 'stopped',
      domain: w.domain || '-',
      containers: 0,
      cpu: 0,
      ram: 0,
      lastDeploy: 'Never',
      image: w.image,
      resources,
    }, ...prev])
  }

  function handleEdit(data: typeof EDIT_DEFAULTS) {
    if (!editTarget) return
    setProjects((prev) =>
      prev.map((p) =>
        p.id === editTarget.id
          ? { ...p, name: data.name, type: data.type, domain: data.domain || '-', image: data.image }
          : p
      )
    )
  }

  function handleDelete() {
    if (!deleteTarget) return
    setProjects((prev) => prev.filter((p) => p.id !== deleteTarget.id))
    setDeleteTarget(null)
  }

  function toggleStatus(id: string) {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, status: p.status === 'running' ? 'stopped' : 'running' } : p
      )
    )
  }

  return (
    <PageShell title="Projects" subtitle={`${projects.length} projects total`}>
      <div className="flex items-center gap-3 mb-5">
        <div className="relative flex-1 max-w-64">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
          <Input
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 h-8 text-xs bg-secondary border-border"
          />
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-xs">{projects.filter((p) => p.status === 'running').length} running</Badge>
          <Badge variant="outline"   className="text-xs">{projects.filter((p) => p.status === 'stopped').length} stopped</Badge>
          {projects.filter((p) => p.status === 'error').length > 0 && (
            <Badge variant="destructive" className="text-xs opacity-80">{projects.filter((p) => p.status === 'error').length} error</Badge>
          )}
        </div>
        <Button size="sm" className="neon-glow ml-auto" onClick={() => setWizardOpen(true)}>
          <Plus className="size-3.5" data-icon="inline-start" />
          New Project
        </Button>
      </div>

      <Card className="glass border-border">
        <CardContent className="px-0 py-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {['Project', 'Type', 'Status', 'Resources', 'Domain', 'CPU', 'RAM', 'Last Deploy', 'Actions'].map((h) => (
                    <th key={h} className="text-left text-xs text-muted-foreground font-medium py-3 px-4 uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((project) => (
                  <tr key={project.id} className="border-b border-border/40 hover:bg-secondary/30 transition-colors group">
                    <td className="py-3 px-4">
                      <Link href={`/projects/${project.id}`} className="flex items-center gap-2 hover:text-primary transition-colors">
                        <FolderOpen className="size-3.5 text-muted-foreground shrink-0" />
                        <span className="font-medium text-foreground text-xs">{project.name}</span>
                        <ChevronRight className="size-3 text-muted-foreground" />
                      </Link>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`text-xs px-2 py-0.5 rounded border font-medium ${typeColors[project.type] || ''}`}>
                        {project.type}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={project.status as 'running' | 'stopped' | 'error'} />
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1 flex-wrap">
                        <ResourceChip r={project.resources.database} icon={<Database className="size-2.5" />} />
                        <ResourceChip r={project.resources.redis}    icon={<Zap     className="size-2.5" />} />
                        <ResourceChip r={project.resources.storage}  icon={<Archive className="size-2.5" />} />
                        {project.resources.database.mode === 'none' &&
                         project.resources.redis.mode    === 'none' &&
                         project.resources.storage.mode  === 'none' && (
                          <span className="text-xs text-muted-foreground/50">—</span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      {project.domain !== '-' ? (
                        <a href={`https://${project.domain}`} target="_blank" rel="noopener noreferrer"
                          className="text-xs text-primary hover:underline flex items-center gap-1">
                          {project.domain}
                          <ExternalLink className="size-2.5" />
                        </a>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`text-xs font-mono ${project.cpu > 30 ? 'text-yellow-400' : 'text-foreground'}`}>{project.cpu}%</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`text-xs font-mono ${project.ram > 50 ? 'text-yellow-400' : 'text-foreground'}`}>{project.ram}%</span>
                    </td>
                    <td className="py-3 px-4 text-xs text-muted-foreground whitespace-nowrap">{project.lastDeploy}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost" size="icon" className="size-6 text-muted-foreground hover:text-primary"
                          title={project.status === 'running' ? 'Stop' : 'Start'}
                          onClick={() => toggleStatus(project.id)}
                        >
                          {project.status === 'running' ? <Square className="size-3" /> : <Play className="size-3" />}
                        </Button>
                        <Button variant="ghost" size="icon" className="size-6 text-muted-foreground hover:text-blue-400" title="Restart">
                          <RefreshCw className="size-3" />
                        </Button>
                        <Button
                          variant="ghost" size="icon" className="size-6 text-muted-foreground hover:text-foreground"
                          title="Edit" onClick={() => setEditTarget(project)}
                        >
                          <Edit2 className="size-3" />
                        </Button>
                        <Link href={`/projects/${project.id}`} title="Logs"
                          className="inline-flex items-center justify-center size-6 rounded text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors">
                          <ScrollText className="size-3" />
                        </Link>
                        <Button
                          variant="ghost" size="icon" className="size-6 text-muted-foreground hover:text-destructive"
                          title="Delete" onClick={() => setDeleteTarget(project)}
                        >
                          <Trash2 className="size-3" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={9} className="py-10 text-center text-xs text-muted-foreground">No projects found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <NewProjectWizard open={wizardOpen} onOpenChange={setWizardOpen} onSave={handleCreate} />

      <EditProjectDialog
        open={!!editTarget}
        onOpenChange={(v) => !v && setEditTarget(null)}
        initial={editTarget}
        onSave={handleEdit}
      />

      <ConfirmDeleteDialog
        open={!!deleteTarget}
        onOpenChange={(v) => !v && setDeleteTarget(null)}
        title={`Delete "${deleteTarget?.name}"?`}
        description="This will stop all running containers and permanently delete the project. This action cannot be undone."
        confirmLabel="Delete Project"
        onConfirm={handleDelete}
      />
    </PageShell>
  )
}
