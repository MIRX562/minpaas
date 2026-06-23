'use client'

import { useState } from 'react'
import Link from 'next/link'
import { PageShell } from '@/components/layout/page-shell'
import { StatusBadge } from '@/components/ui/status-badge'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ConfirmDeleteDialog } from '@/components/dialogs/confirm-delete-dialog'
import { FormField, FormInput, FormSelect } from '@/components/dialogs/form-field'
import { containers as initialContainers } from '@/lib/mock-data'
import { Search, Plus, Play, Square, RefreshCw, Trash2, ChevronRight, Edit2 } from 'lucide-react'
import { cn } from '@/lib/utils'

type Container = typeof initialContainers[0]

const RESTART_POLICIES = [
  { value: 'no', label: 'No (default)' },
  { value: 'always', label: 'Always' },
  { value: 'unless-stopped', label: 'Unless Stopped' },
  { value: 'on-failure', label: 'On Failure' },
]

const NETWORKS = [
  { value: 'app-net', label: 'app-net' },
  { value: 'worker-net', label: 'worker-net' },
  { value: 'db-net', label: 'db-net' },
  { value: 'proxy-net', label: 'proxy-net' },
  { value: 'storage-net', label: 'storage-net' },
]

const EMPTY_FORM = {
  name: '',
  image: '',
  ports: '',
  network: 'app-net',
  restart: 'unless-stopped',
  envVars: '',
  command: '',
}

interface ContainerFormProps {
  open: boolean
  onOpenChange: (v: boolean) => void
  initial?: Container | null
  onSave: (data: typeof EMPTY_FORM) => void
}

function ContainerFormDialog({ open, onOpenChange, initial, onSave }: ContainerFormProps) {
  const [form, setForm] = useState<typeof EMPTY_FORM>(
    initial
      ? { name: initial.name, image: initial.image, ports: initial.ports, network: initial.network, restart: 'unless-stopped', envVars: '', command: '' }
      : EMPTY_FORM
  )

  function set(key: keyof typeof EMPTY_FORM, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass border-border bg-card max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-sm">{initial ? 'Edit Container' : 'New Container'}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-3.5 pt-1">
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Container Name" required>
              <FormInput
                placeholder="my-service-1"
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
              />
            </FormField>
            <FormField label="Docker Image" required hint="e.g. nginx:alpine">
              <FormInput
                placeholder="nginx:alpine"
                value={form.image}
                onChange={(e) => set('image', e.target.value)}
              />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Port Mapping" hint="host:container, e.g. 8080:80">
              <FormInput
                placeholder="8080:80"
                value={form.ports}
                onChange={(e) => set('ports', e.target.value)}
              />
            </FormField>
            <FormField label="Network">
              <FormSelect options={NETWORKS} value={form.network} onChange={(e) => set('network', e.target.value)} />
            </FormField>
          </div>
          <FormField label="Restart Policy">
            <FormSelect options={RESTART_POLICIES} value={form.restart} onChange={(e) => set('restart', e.target.value)} />
          </FormField>
          <FormField label="Environment Variables" hint="One KEY=VALUE per line">
            <textarea
              className="min-h-20 w-full rounded-md border border-border bg-secondary px-3 py-2 text-xs font-mono text-foreground resize-none outline-none focus:ring-1 focus:ring-primary"
              placeholder="NODE_ENV=production&#10;PORT=8080"
              value={form.envVars}
              onChange={(e) => set('envVars', e.target.value)}
            />
          </FormField>
          <FormField label="Override Command" hint="Leave blank to use image default">
            <FormInput
              placeholder="/bin/sh -c 'npm start'"
              value={form.command}
              onChange={(e) => set('command', e.target.value)}
            />
          </FormField>
          <div className="flex items-center justify-end gap-2 pt-1">
            <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button
              size="sm"
              className="neon-glow"
              disabled={!form.name || !form.image}
              onClick={() => { onSave(form); onOpenChange(false) }}
            >
              {initial ? 'Save Changes' : 'Create Container'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default function ContainersPage() {
  const [containers, setContainers] = useState<Container[]>(initialContainers)
  const [search, setSearch] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Container | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Container | null>(null)

  const filtered = containers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.image.toLowerCase().includes(search.toLowerCase()) ||
      c.project.toLowerCase().includes(search.toLowerCase())
  )

  const running = containers.filter((c) => c.status === 'running').length
  const errors = containers.filter((c) => c.status === 'error').length

  function handleCreate(data: typeof EMPTY_FORM) {
    const nc: Container = {
      id: `c${Date.now()}`,
      name: data.name,
      image: data.image,
      status: 'stopped',
      ports: data.ports || '-',
      network: data.network,
      uptime: '0m',
      cpu: 0,
      memory: 0,
      project: 'manual',
    }
    setContainers((prev) => [nc, ...prev])
  }

  function handleEdit(data: typeof EMPTY_FORM) {
    if (!editTarget) return
    setContainers((prev) =>
      prev.map((c) =>
        c.id === editTarget.id
          ? { ...c, name: data.name, image: data.image, ports: data.ports || '-', network: data.network }
          : c
      )
    )
  }

  function handleDelete() {
    if (!deleteTarget) return
    setContainers((prev) => prev.filter((c) => c.id !== deleteTarget.id))
    setDeleteTarget(null)
  }

  function toggleStatus(id: string) {
    setContainers((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, status: c.status === 'running' ? 'stopped' : 'running' }
          : c
      )
    )
  }

  return (
    <PageShell title="Containers" subtitle={`${containers.length} containers total`}>
      <div className="flex items-center gap-3 mb-5">
        <div className="relative flex-1 max-w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
          <Input
            placeholder="Search containers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 h-8 text-xs bg-secondary border-border"
          />
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-xs">{running} running</Badge>
          {errors > 0 && <Badge variant="destructive" className="text-xs">{errors} error</Badge>}
        </div>
        <Button size="sm" className="ml-auto neon-glow" onClick={() => setCreateOpen(true)}>
          <Plus className="size-3.5" data-icon="inline-start" />
          New Container
        </Button>
      </div>

      <Card className="glass border-border">
        <CardContent className="px-0 py-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {['Name', 'Image', 'Status', 'Ports', 'Network', 'Uptime', 'CPU %', 'Mem %', 'Actions'].map((h) => (
                    <th key={h} className="text-left text-xs text-muted-foreground font-medium py-3 px-3 uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr key={c.id} className="border-b border-border/40 hover:bg-secondary/30 transition-colors group">
                    <td className="py-2.5 px-3">
                      <Link href={`/containers/${c.id}`} className="flex items-center gap-1.5 hover:text-primary transition-colors">
                        <span className="text-xs font-mono text-foreground">{c.name}</span>
                        <ChevronRight className="size-2.5 text-muted-foreground" />
                      </Link>
                    </td>
                    <td className="py-2.5 px-3 text-xs text-muted-foreground font-mono">{c.image}</td>
                    <td className="py-2.5 px-3">
                      <StatusBadge status={c.status as 'running' | 'error' | 'stopped'} />
                    </td>
                    <td className="py-2.5 px-3 text-xs font-mono text-muted-foreground">{c.ports || '—'}</td>
                    <td className="py-2.5 px-3 text-xs text-muted-foreground">{c.network}</td>
                    <td className="py-2.5 px-3 text-xs text-muted-foreground whitespace-nowrap">{c.uptime}</td>
                    <td className="py-2.5 px-3">
                      <span className={cn('text-xs font-mono', c.cpu > 20 ? 'text-yellow-400' : 'text-foreground')}>{c.cpu}%</span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className={cn('text-xs font-mono', c.memory > 40 ? 'text-yellow-400' : 'text-foreground')}>{c.memory}%</span>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost" size="icon" className="size-6 text-muted-foreground hover:text-primary"
                          onClick={() => toggleStatus(c.id)}
                          title={c.status === 'running' ? 'Stop' : 'Start'}
                        >
                          {c.status === 'running' ? <Square className="size-3" /> : <Play className="size-3" />}
                        </Button>
                        <Button variant="ghost" size="icon" className="size-6 text-muted-foreground hover:text-blue-400" title="Restart">
                          <RefreshCw className="size-3" />
                        </Button>
                        <Button
                          variant="ghost" size="icon" className="size-6 text-muted-foreground hover:text-foreground"
                          title="Edit"
                          onClick={() => setEditTarget(c)}
                        >
                          <Edit2 className="size-3" />
                        </Button>
                        <Button
                          variant="ghost" size="icon" className="size-6 text-muted-foreground hover:text-destructive"
                          title="Delete"
                          onClick={() => setDeleteTarget(c)}
                        >
                          <Trash2 className="size-3" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={9} className="py-10 text-center text-xs text-muted-foreground">No containers found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <ContainerFormDialog open={createOpen} onOpenChange={setCreateOpen} onSave={handleCreate} />
      <ContainerFormDialog
        open={!!editTarget}
        onOpenChange={(v) => !v && setEditTarget(null)}
        initial={editTarget}
        onSave={handleEdit}
      />
      <ConfirmDeleteDialog
        open={!!deleteTarget}
        onOpenChange={(v) => !v && setDeleteTarget(null)}
        title={`Remove container "${deleteTarget?.name}"?`}
        description="The container will be stopped and removed. Persistent volumes attached to it will be preserved."
        confirmLabel="Remove Container"
        onConfirm={handleDelete}
      />
    </PageShell>
  )
}
