'use client'

import { useState } from 'react'
import { PageShell } from '@/components/layout/page-shell'
import { StatCard } from '@/components/ui/stat-card'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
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
import { FormField, FormInput } from '@/components/dialogs/form-field'
import { apiKeys as initialKeys } from '@/lib/mock-data'
import {
  KeyRound, Plus, Copy, Trash2, Eye, EyeOff,
  Clock, ShieldCheck, Activity, Check, AlertTriangle,
} from 'lucide-react'
import { cn } from '@/lib/utils'

type ApiKey = typeof initialKeys[0]

const ALL_SCOPES = ['read', 'deploy', 'metrics', 'backup', 'admin'] as const
type Scope = typeof ALL_SCOPES[number]

// ── Create Key Dialog ─────────────────────────────────────────────────────────
interface CreateKeyDialogProps {
  open: boolean
  onOpenChange: (v: boolean) => void
  onSave: (name: string, expires: string, scopes: Scope[]) => void
}

function CreateKeyDialog({ open, onOpenChange, onSave }: CreateKeyDialogProps) {
  const [name, setName] = useState('')
  const [expires, setExpires] = useState('')
  const [scopes, setScopes] = useState<Scope[]>(['read'])

  function toggleScope(scope: Scope) {
    setScopes((prev) =>
      prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope]
    )
  }

  const SCOPE_DESCRIPTIONS: Record<Scope, string> = {
    read: 'Read-only access to all resources',
    deploy: 'Start, stop, and deploy containers',
    metrics: 'Access system metrics and stats',
    backup: 'Trigger and download backups',
    admin: 'Full administrative access',
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass border-border bg-card max-w-md">
        <DialogHeader>
          <DialogTitle className="text-sm">Create API Key</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4 pt-1">
          <FormField label="Key Name" required hint="A descriptive name to identify this key">
            <FormInput
              placeholder="e.g. CI/CD Pipeline"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </FormField>
          <FormField label="Expiry Date" hint="Leave blank for a key that never expires">
            <FormInput
              type="date"
              value={expires}
              onChange={(e) => setExpires(e.target.value)}
            />
          </FormField>
          <FormField label="Scopes" required>
            <div className="flex flex-col gap-2 mt-0.5">
              {ALL_SCOPES.map((scope) => {
                const active = scopes.includes(scope)
                return (
                  <button
                    key={scope}
                    onClick={() => toggleScope(scope)}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-lg border text-left transition-all',
                      active
                        ? 'border-primary/40 bg-primary/10'
                        : 'border-border bg-secondary hover:border-border/80'
                    )}
                  >
                    <div className={cn(
                      'size-4 rounded border flex items-center justify-center shrink-0 transition-colors',
                      active ? 'bg-primary border-primary' : 'border-muted-foreground/40'
                    )}>
                      {active && <Check className="size-2.5 text-background" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className={cn('text-xs font-medium', active ? 'text-primary' : 'text-foreground')}>{scope}</span>
                      <p className="text-xs text-muted-foreground">{SCOPE_DESCRIPTIONS[scope]}</p>
                    </div>
                  </button>
                )
              })}
            </div>
          </FormField>
          {scopes.includes('admin') && (
            <div className="flex items-start gap-2 px-3 py-2.5 rounded-lg bg-destructive/10 border border-destructive/20">
              <AlertTriangle className="size-3.5 text-destructive shrink-0 mt-0.5" />
              <p className="text-xs text-destructive">Admin scope grants full platform access. Use only for trusted automation.</p>
            </div>
          )}
          <div className="flex items-center justify-end gap-2 pt-1">
            <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button
              size="sm" className="neon-glow"
              disabled={!name || scopes.length === 0}
              onClick={() => {
                onSave(name, expires, scopes)
                onOpenChange(false)
                setName('')
                setExpires('')
                setScopes(['read'])
              }}
            >
              Generate Key
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ── Generated Key Modal ────────────────────────────────────────────────────────
interface GeneratedKeyModalProps {
  open: boolean
  onOpenChange: (v: boolean) => void
  keyValue: string
}

function GeneratedKeyModal({ open, onOpenChange, keyValue }: GeneratedKeyModalProps) {
  const [copied, setCopied] = useState(false)

  function copy() {
    navigator.clipboard.writeText(keyValue).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass border-border bg-card max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-sm flex items-center gap-2">
            <div className="size-7 rounded bg-primary/10 border border-primary/20 flex items-center justify-center">
              <KeyRound className="size-3.5 text-primary" />
            </div>
            API Key Created
          </DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4 pt-1">
          <div className="flex items-start gap-2 px-3 py-2.5 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
            <AlertTriangle className="size-3.5 text-yellow-400 shrink-0 mt-0.5" />
            <p className="text-xs text-yellow-400">Copy this key now. You will not be able to see it again.</p>
          </div>
          <div className="flex items-center gap-2 p-3 rounded-lg bg-secondary border border-border">
            <code className="flex-1 text-xs font-mono text-primary break-all">{keyValue}</code>
            <Button variant="ghost" size="icon" className="size-7 shrink-0 text-muted-foreground hover:text-primary" onClick={copy}>
              {copied ? <Check className="size-3.5 text-primary" /> : <Copy className="size-3.5" />}
            </Button>
          </div>
          <Button size="sm" variant="outline" className="w-full" onClick={() => onOpenChange(false)}>
            Done
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ── Main Page ──────────────────────────────────────────────────────────────────
export default function ApiKeysPage() {
  const [keys, setKeys] = useState<ApiKey[]>(initialKeys)
  const [revealed, setRevealed] = useState<Record<string, boolean>>({})
  const [createOpen, setCreateOpen] = useState(false)
  const [generatedKey, setGeneratedKey] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ApiKey | null>(null)

  function toggleReveal(id: string) {
    setRevealed((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  function copyKey(prefix: string) {
    navigator.clipboard.writeText(`${prefix}••••••••`).catch(() => {})
  }

  function handleCreate(name: string, expires: string, scopes: Scope[]) {
    const prefix = `dvp_${scopes[0].slice(0, 2)}_${Math.random().toString(36).slice(2, 8)}`
    const fullKey = `${prefix}${Math.random().toString(36).slice(2, 20)}`
    setKeys((prev) => [
      {
        id: `k${Date.now()}`,
        name,
        prefix,
        lastUsed: 'Never',
        created: new Date().toISOString().split('T')[0],
        expires: expires || 'Never',
        scopes,
      },
      ...prev,
    ])
    setGeneratedKey(fullKey)
  }

  const neverExpires = keys.filter((k) => k.expires === 'Never').length
  const expiringSoon = keys.filter((k) => k.expires !== 'Never').length

  return (
    <PageShell title="API Keys" subtitle="Manage programmatic access tokens and their scopes">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <StatCard title="Total Keys" value={keys.length} icon={KeyRound} accent />
        <StatCard title="Never Expire" value={neverExpires} icon={ShieldCheck} />
        <StatCard title="With Expiry" value={expiringSoon} icon={Clock} />
        <StatCard title="Active" value={keys.length} icon={Activity} />
      </div>

      <Card className="glass border-border mb-4">
        <CardHeader className="pt-4 pb-3 px-5 flex flex-row items-start justify-between">
          <div>
            <CardTitle className="text-sm">Access Tokens</CardTitle>
            <CardDescription className="text-xs mt-0.5">
              API keys are shown once at creation. Store them securely.
            </CardDescription>
          </div>
          <Button size="sm" className="neon-glow shrink-0" onClick={() => setCreateOpen(true)}>
            <Plus className="size-3.5" data-icon="inline-start" />
            New Key
          </Button>
        </CardHeader>
        <CardContent className="px-0 pb-2">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  {['Name', 'Key', 'Scopes', 'Last Used', 'Expires', 'Actions'].map((h) => (
                    <th key={h} className="text-left text-xs text-muted-foreground font-medium py-2 px-5 uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {keys.map((k) => (
                  <tr key={k.id} className="border-b border-border/40 hover:bg-secondary/30 transition-colors group">
                    <td className="py-3 px-5">
                      <div className="flex items-center gap-2">
                        <div className="size-7 rounded bg-primary/10 border border-primary/20 flex items-center justify-center">
                          <KeyRound className="size-3.5 text-primary" />
                        </div>
                        <span className="text-xs font-medium text-foreground">{k.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-5">
                      <div className="flex items-center gap-1.5">
                        <code className="text-xs font-mono text-primary bg-primary/10 px-2 py-0.5 rounded">
                          {revealed[k.id] ? `${k.prefix}••••••••••••` : `${k.prefix}••••`}
                        </code>
                        <Button
                          variant="ghost" size="icon" className="size-5 text-muted-foreground hover:text-foreground"
                          onClick={() => toggleReveal(k.id)}
                        >
                          {revealed[k.id] ? <EyeOff className="size-3" /> : <Eye className="size-3" />}
                        </Button>
                        <Button
                          variant="ghost" size="icon" className="size-5 text-muted-foreground hover:text-foreground"
                          onClick={() => copyKey(k.prefix)}
                        >
                          <Copy className="size-3" />
                        </Button>
                      </div>
                    </td>
                    <td className="py-3 px-5">
                      <div className="flex flex-wrap gap-1">
                        {k.scopes.map((s) => (
                          <Badge key={s} variant="secondary" className="text-xs py-0 px-1.5 h-4">{s}</Badge>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 px-5 text-xs text-muted-foreground">{k.lastUsed}</td>
                    <td className="py-3 px-5">
                      {k.expires === 'Never' ? (
                        <span className="text-xs text-muted-foreground">Never</span>
                      ) : (
                        <span className="text-xs text-foreground">{k.expires}</span>
                      )}
                    </td>
                    <td className="py-3 px-5">
                      <Button
                        variant="ghost" size="icon"
                        className="size-6 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => setDeleteTarget(k)}
                      >
                        <Trash2 className="size-3" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Reference cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="glass border-border">
          <CardHeader className="pt-4 pb-3 px-5">
            <CardTitle className="text-sm">Scopes Reference</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <div className="flex flex-col gap-2">
              {(
                [
                  { scope: 'read', desc: 'Read-only access to all resources' },
                  { scope: 'deploy', desc: 'Start, stop and deploy containers/projects' },
                  { scope: 'metrics', desc: 'Access system metrics and stats endpoints' },
                  { scope: 'backup', desc: 'Trigger and download database backups' },
                  { scope: 'admin', desc: 'Full administrative access to the platform' },
                ] as const
              ).map(({ scope, desc }) => (
                <div key={scope} className="flex items-start gap-3 py-1.5 border-b border-border/40 last:border-0">
                  <Badge variant="secondary" className="text-xs shrink-0 mt-0.5">{scope}</Badge>
                  <span className="text-xs text-muted-foreground">{desc}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="glass border-border">
          <CardHeader className="pt-4 pb-3 px-5">
            <CardTitle className="text-sm">Usage Example</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <pre className="terminal rounded-lg p-3 text-xs text-primary leading-relaxed overflow-x-auto">{`# Using API key in requests
curl -H "Authorization: Bearer dvp_ci_a1b2..." \\
  https://api.dev.example.com/v1/containers

# Check key validity
curl -H "Authorization: Bearer <key>" \\
  https://api.dev.example.com/v1/auth/verify`}</pre>
          </CardContent>
        </Card>
      </div>

      <CreateKeyDialog open={createOpen} onOpenChange={setCreateOpen} onSave={handleCreate} />
      <GeneratedKeyModal
        open={!!generatedKey}
        onOpenChange={(v) => !v && setGeneratedKey(null)}
        keyValue={generatedKey ?? ''}
      />
      <ConfirmDeleteDialog
        open={!!deleteTarget}
        onOpenChange={(v) => !v && setDeleteTarget(null)}
        title={`Revoke key "${deleteTarget?.name}"?`}
        description="This API key will be immediately invalidated. Any services using it will lose access and cannot be restored."
        confirmLabel="Revoke Key"
        onConfirm={() => {
          setKeys((prev) => prev.filter((k) => k.id !== deleteTarget?.id))
          setDeleteTarget(null)
        }}
      />
    </PageShell>
  )
}
