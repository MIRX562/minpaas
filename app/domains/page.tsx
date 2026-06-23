'use client'

import { useState } from 'react'
import { PageShell } from '@/components/layout/page-shell'
import { StatCard } from '@/components/ui/stat-card'
import { StatusBadge } from '@/components/ui/status-badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ConfirmDeleteDialog } from '@/components/dialogs/confirm-delete-dialog'
import { FormField, FormInput, FormSelect } from '@/components/dialogs/form-field'
import { domains as initialDomains } from '@/lib/mock-data'
import { Globe, Shield, ArrowRight, Plus, ExternalLink, Trash2, RefreshCw, Edit2 } from 'lucide-react'

type Domain = typeof initialDomains[0]

const EMPTY_FORM = {
  domain: '',
  project: '',
  target: '',
  ssl: 'true',
  proxy: 'traefik',
}

interface RouteFormProps {
  open: boolean
  onOpenChange: (v: boolean) => void
  initial?: Domain | null
  onSave: (data: typeof EMPTY_FORM) => void
}

function RouteFormDialog({ open, onOpenChange, initial, onSave }: RouteFormProps) {
  const [form, setForm] = useState<typeof EMPTY_FORM>(
    initial
      ? { domain: initial.domain, project: initial.project, target: initial.target, ssl: String(initial.ssl), proxy: initial.proxy }
      : EMPTY_FORM
  )

  function set(key: keyof typeof EMPTY_FORM, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass border-border bg-card max-w-md">
        <DialogHeader>
          <DialogTitle className="text-sm">{initial ? 'Edit Route' : 'Add Route'}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-3.5 pt-1">
          <FormField label="Domain / Hostname" required hint="e.g. myapp.dev.example.com">
            <FormInput
              placeholder="myapp.dev.example.com"
              value={form.domain}
              onChange={(e) => set('domain', e.target.value)}
            />
          </FormField>
          <FormField label="Project" required>
            <FormInput
              placeholder="shop-frontend"
              value={form.project}
              onChange={(e) => set('project', e.target.value)}
            />
          </FormField>
          <FormField label="Upstream Target" required hint="container:port, e.g. my-service-1:3000">
            <FormInput
              placeholder="my-service-1:3000"
              value={form.target}
              onChange={(e) => set('target', e.target.value)}
            />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="SSL / HTTPS">
              <FormSelect
                options={[{ value: 'true', label: 'Enabled (Let\'s Encrypt)' }, { value: 'false', label: 'Disabled (HTTP only)' }]}
                value={form.ssl}
                onChange={(e) => set('ssl', e.target.value)}
              />
            </FormField>
            <FormField label="Proxy">
              <FormSelect
                options={[{ value: 'traefik', label: 'Traefik' }, { value: 'nginx', label: 'Nginx' }]}
                value={form.proxy}
                onChange={(e) => set('proxy', e.target.value)}
              />
            </FormField>
          </div>
          <div className="flex items-center justify-end gap-2 pt-1">
            <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button
              size="sm"
              className="neon-glow"
              disabled={!form.domain || !form.project || !form.target}
              onClick={() => { onSave(form); onOpenChange(false) }}
            >
              {initial ? 'Save Changes' : 'Add Route'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default function DomainsPage() {
  const [domains, setDomains] = useState<Domain[]>(initialDomains)
  const [createOpen, setCreateOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Domain | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Domain | null>(null)

  const active = domains.filter((d) => d.status === 'active').length
  const sslEnabled = domains.filter((d) => d.ssl).length

  function handleCreate(data: typeof EMPTY_FORM) {
    const nd: Domain = {
      id: `d${Date.now()}`,
      domain: data.domain,
      project: data.project,
      target: data.target,
      status: 'active',
      ssl: data.ssl === 'true',
      proxy: data.proxy,
    }
    setDomains((prev) => [nd, ...prev])
  }

  function handleEdit(data: typeof EMPTY_FORM) {
    if (!editTarget) return
    setDomains((prev) =>
      prev.map((d) =>
        d.id === editTarget.id
          ? { ...d, domain: data.domain, project: data.project, target: data.target, ssl: data.ssl === 'true', proxy: data.proxy }
          : d
      )
    )
  }

  function handleDelete() {
    if (!deleteTarget) return
    setDomains((prev) => prev.filter((d) => d.id !== deleteTarget.id))
    setDeleteTarget(null)
  }

  function toggleStatus(id: string) {
    setDomains((prev) =>
      prev.map((d) =>
        d.id === id ? { ...d, status: d.status === 'active' ? 'inactive' : 'active' } : d
      )
    )
  }

  return (
    <PageShell title="Domains & Routing" subtitle="Reverse proxy configuration via Traefik">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <StatCard title="Total Domains" value={domains.length} icon={Globe} accent />
        <StatCard title="Active" value={active} icon={Globe} />
        <StatCard title="SSL Enabled" value={sslEnabled} icon={Shield} />
        <StatCard title="Proxy" value="Traefik" icon={ArrowRight} />
      </div>

      {/* Route Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 mb-5">
        {domains.map((domain) => (
          <Card
            key={domain.id}
            className={`glass border-border transition-all hover:border-primary/30 group ${domain.status === 'inactive' ? 'opacity-60' : ''}`}
          >
            <CardContent className="pt-4 pb-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className={`size-7 rounded flex items-center justify-center ${domain.status === 'active' ? 'bg-primary/20' : 'bg-secondary'}`}>
                    <Globe className={`size-3.5 ${domain.status === 'active' ? 'text-primary' : 'text-muted-foreground'}`} />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-foreground">{domain.domain}</p>
                    <p className="text-xs text-muted-foreground">{domain.project}</p>
                  </div>
                </div>
                <StatusBadge status={domain.status as 'active' | 'inactive'} />
              </div>

              <div className="flex items-center gap-2 bg-secondary rounded-lg px-3 py-2 mb-3">
                <span className="text-xs font-mono text-primary truncate flex-1">{domain.domain}</span>
                <ArrowRight className="size-3 text-muted-foreground shrink-0" />
                <span className="text-xs font-mono text-muted-foreground truncate">{domain.target}</span>
              </div>

              <div className="flex items-center gap-2">
                {domain.ssl && (
                  <Badge variant="outline" className="text-xs gap-1">
                    <Shield className="size-2.5" />HTTPS
                  </Badge>
                )}
                <Badge variant="secondary" className="text-xs">{domain.proxy}</Badge>
                <div className="ml-auto flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="ghost" size="icon" className="size-6 text-muted-foreground hover:text-foreground"
                    title={domain.status === 'active' ? 'Disable' : 'Enable'}
                    onClick={() => toggleStatus(domain.id)}
                  >
                    <RefreshCw className="size-3" />
                  </Button>
                  <Button
                    variant="ghost" size="icon" className="size-6 text-muted-foreground hover:text-foreground"
                    title="Edit route"
                    onClick={() => setEditTarget(domain)}
                  >
                    <Edit2 className="size-3" />
                  </Button>
                  <Button
                    variant="ghost" size="icon" className="size-6 text-muted-foreground hover:text-destructive"
                    title="Delete"
                    onClick={() => setDeleteTarget(domain)}
                  >
                    <Trash2 className="size-3" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {/* Add card */}
        <Card
          className="glass border-dashed border-border hover:border-primary/40 transition-colors cursor-pointer group"
          onClick={() => setCreateOpen(true)}
        >
          <CardContent className="pt-4 pb-4 flex flex-col items-center justify-center h-full min-h-28 gap-2">
            <div className="size-8 rounded-full border border-dashed border-border group-hover:border-primary/40 flex items-center justify-center">
              <Plus className="size-4 text-muted-foreground group-hover:text-primary transition-colors" />
            </div>
            <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">Add Route</span>
          </CardContent>
        </Card>
      </div>

      {/* Table View */}
      <Card className="glass border-border">
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-sm">All Routes</CardTitle>
          <Button size="sm" className="neon-glow" onClick={() => setCreateOpen(true)}>
            <Plus className="size-3.5" data-icon="inline-start" />Add Route
          </Button>
        </CardHeader>
        <CardContent className="px-0 pb-2">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  {['Domain', 'Project', 'Target', 'SSL', 'Status', 'Actions'].map((h) => (
                    <th key={h} className="text-left text-xs text-muted-foreground font-medium py-2 px-4 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {domains.map((d) => (
                  <tr key={d.id} className="border-b border-border/40 hover:bg-secondary/30 transition-colors group">
                    <td className="py-2.5 px-4 text-xs font-mono text-primary">{d.domain}</td>
                    <td className="py-2.5 px-4 text-xs text-muted-foreground">{d.project}</td>
                    <td className="py-2.5 px-4 text-xs font-mono text-muted-foreground">{d.target}</td>
                    <td className="py-2.5 px-4">
                      {d.ssl ? (
                        <Badge variant="outline" className="text-xs gap-1"><Shield className="size-2.5" />SSL</Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="py-2.5 px-4">
                      <StatusBadge status={d.status as 'active' | 'inactive'} />
                    </td>
                    <td className="py-2.5 px-4">
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" size="icon" className="size-6 text-muted-foreground hover:text-foreground" onClick={() => setEditTarget(d)}>
                          <Edit2 className="size-3" />
                        </Button>
                        <Button variant="ghost" size="icon" className="size-6 text-muted-foreground hover:text-foreground">
                          <ExternalLink className="size-3" />
                        </Button>
                        <Button variant="ghost" size="icon" className="size-6 text-muted-foreground hover:text-destructive" onClick={() => setDeleteTarget(d)}>
                          <Trash2 className="size-3" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <RouteFormDialog open={createOpen} onOpenChange={setCreateOpen} onSave={handleCreate} />
      <RouteFormDialog
        open={!!editTarget}
        onOpenChange={(v) => !v && setEditTarget(null)}
        initial={editTarget}
        onSave={handleEdit}
      />
      <ConfirmDeleteDialog
        open={!!deleteTarget}
        onOpenChange={(v) => !v && setDeleteTarget(null)}
        title={`Delete route for "${deleteTarget?.domain}"?`}
        description="This will remove the Traefik routing rule. The domain will stop resolving to its target immediately."
        confirmLabel="Delete Route"
        onConfirm={handleDelete}
      />
    </PageShell>
  )
}
