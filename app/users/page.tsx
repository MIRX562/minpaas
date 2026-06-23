'use client'

import { useState } from 'react'
import { PageShell } from '@/components/layout/page-shell'
import { StatCard } from '@/components/ui/stat-card'
import { StatusBadge } from '@/components/ui/status-badge'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ConfirmDeleteDialog } from '@/components/dialogs/confirm-delete-dialog'
import { FormField, FormInput, FormSelect } from '@/components/dialogs/form-field'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { users as initialUsers } from '@/lib/mock-data'
import {
  Users, UserCheck, UserX, ShieldCheck,
  Plus, Search, Trash2, Edit2, MoreHorizontal, UserX2,
} from 'lucide-react'

type User = typeof initialUsers[0]

const ROLES = [
  { value: 'Owner', label: 'Owner' },
  { value: 'Admin', label: 'Admin' },
  { value: 'Developer', label: 'Developer' },
  { value: 'Viewer', label: 'Viewer' },
]

const roleBadgeVariant: Record<string, 'default' | 'secondary' | 'outline'> = {
  Owner: 'default',
  Admin: 'secondary',
  Developer: 'outline',
  Viewer: 'outline',
}

// ── Invite Dialog ──────────────────────────────────────────────────────────────
interface InviteDialogProps {
  open: boolean
  onOpenChange: (v: boolean) => void
  onSave: (email: string, name: string, role: string) => void
}

function InviteDialog({ open, onOpenChange, onSave }: InviteDialogProps) {
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [role, setRole] = useState('Developer')

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass border-border bg-card max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-sm">Invite Team Member</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-3.5 pt-1">
          <FormField label="Full Name" required>
            <FormInput placeholder="Jane Smith" value={name} onChange={(e) => setName(e.target.value)} />
          </FormField>
          <FormField label="Email Address" required>
            <FormInput type="email" placeholder="jane@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </FormField>
          <FormField label="Role">
            <FormSelect options={ROLES} value={role} onChange={(e) => setRole(e.target.value)} />
          </FormField>
          <p className="text-xs text-muted-foreground bg-secondary rounded-md px-3 py-2">
            An invitation email will be sent to this address. They will appear as inactive until they accept.
          </p>
          <div className="flex items-center justify-end gap-2 pt-1">
            <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button
              size="sm" className="neon-glow"
              disabled={!email || !name}
              onClick={() => { onSave(email, name, role); onOpenChange(false); setEmail(''); setName('') }}
            >
              Send Invite
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ── Edit Role Dialog ───────────────────────────────────────────────────────────
interface EditRoleDialogProps {
  open: boolean
  onOpenChange: (v: boolean) => void
  user: User | null
  onSave: (userId: string, role: string) => void
}

function EditRoleDialog({ open, onOpenChange, user, onSave }: EditRoleDialogProps) {
  const [role, setRole] = useState(user?.role ?? 'Developer')

  if (!user) return null
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass border-border bg-card max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-sm">Edit Role — {user.name}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-3.5 pt-1">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary">
            <Avatar className="size-8 border border-border">
              <AvatarFallback className="text-xs font-semibold bg-primary/10 text-primary">{user.avatar}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-xs font-medium text-foreground">{user.name}</p>
              <p className="text-xs text-muted-foreground">{user.email}</p>
            </div>
          </div>
          <FormField label="New Role">
            <FormSelect options={ROLES.filter((r) => r.value !== 'Owner')} value={role} onChange={(e) => setRole(e.target.value)} />
          </FormField>
          <div className="flex items-center justify-end gap-2 pt-1">
            <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button
              size="sm" className="neon-glow"
              onClick={() => { onSave(user.id, role); onOpenChange(false) }}
            >
              Save Role
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ── Main Page ──────────────────────────────────────────────────────────────────
export default function UsersPage() {
  const [users, setUsers] = useState<User[]>(initialUsers)
  const [search, setSearch] = useState('')
  const [inviteOpen, setInviteOpen] = useState(false)
  const [editRoleTarget, setEditRoleTarget] = useState<User | null>(null)
  const [removeTarget, setRemoveTarget] = useState<User | null>(null)
  const [deactivateTarget, setDeactivateTarget] = useState<User | null>(null)

  const active = users.filter((u) => u.status === 'active').length
  const inactive = users.filter((u) => u.status === 'inactive').length
  const admins = users.filter((u) => u.role === 'Admin' || u.role === 'Owner').length

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.role.toLowerCase().includes(search.toLowerCase())
  )

  function handleInvite(email: string, name: string, role: string) {
    const initials = name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    setUsers((prev) => [
      ...prev,
      { id: `u${Date.now()}`, name, email, role, status: 'inactive', lastSeen: 'Never', avatar: initials },
    ])
  }

  function handleEditRole(userId: string, role: string) {
    setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, role } : u))
  }

  function handleRemove() {
    if (!removeTarget) return
    setUsers((prev) => prev.filter((u) => u.id !== removeTarget.id))
    setRemoveTarget(null)
  }

  function handleDeactivate() {
    if (!deactivateTarget) return
    setUsers((prev) =>
      prev.map((u) => u.id === deactivateTarget.id ? { ...u, status: 'inactive' } : u)
    )
    setDeactivateTarget(null)
  }

  return (
    <PageShell title="Users" subtitle="Manage team members and access levels">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <StatCard title="Total Users" value={users.length} icon={Users} accent />
        <StatCard title="Active" value={active} icon={UserCheck} />
        <StatCard title="Inactive" value={inactive} icon={UserX} />
        <StatCard title="Admins" value={admins} icon={ShieldCheck} />
      </div>

      <Card className="glass border-border">
        <CardHeader className="pb-3 flex flex-row items-center justify-between pt-4 px-5 gap-3">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
            <Input
              placeholder="Search users..."
              className="pl-8 h-8 text-xs bg-secondary border-border"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button size="sm" className="neon-glow shrink-0" onClick={() => setInviteOpen(true)}>
            <Plus className="size-3.5" data-icon="inline-start" />
            Invite User
          </Button>
        </CardHeader>

        <CardContent className="px-0 pb-2">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                {['User', 'Role', 'Status', 'Last Seen', ''].map((h, i) => (
                  <th key={i} className="text-left text-xs text-muted-foreground font-medium py-2 px-5 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id} className="border-b border-border/40 hover:bg-secondary/30 transition-colors group">
                  <td className="py-3 px-5">
                    <div className="flex items-center gap-3">
                      <Avatar className="size-8 border border-border">
                        <AvatarFallback className="text-xs font-semibold bg-primary/10 text-primary">{u.avatar}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-xs font-medium text-foreground">{u.name}</p>
                        <p className="text-xs text-muted-foreground">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-5">
                    <Badge variant={roleBadgeVariant[u.role] ?? 'outline'} className="text-xs">{u.role}</Badge>
                  </td>
                  <td className="py-3 px-5">
                    <StatusBadge status={u.status as 'active' | 'inactive'} />
                  </td>
                  <td className="py-3 px-5 text-xs text-muted-foreground">{u.lastSeen}</td>
                  <td className="py-3 px-5">
                    <DropdownMenu>
                      <DropdownMenuTrigger render={
                        <Button variant="ghost" size="icon" className="size-6 opacity-0 group-hover:opacity-100 transition-opacity">
                          <MoreHorizontal className="size-3.5" />
                        </Button>
                      } />
                      <DropdownMenuContent align="end" className="bg-card border-border text-xs">
                        <DropdownMenuItem
                          onClick={() => setEditRoleTarget(u)}
                          className="gap-2 text-xs"
                          disabled={u.role === 'Owner'}
                        >
                          <Edit2 className="size-3.5" />
                          Edit Role
                        </DropdownMenuItem>
                        {u.status === 'active' && u.role !== 'Owner' && (
                          <DropdownMenuItem
                            onClick={() => setDeactivateTarget(u)}
                            className="gap-2 text-xs text-yellow-400 focus:text-yellow-400"
                          >
                            <UserX2 className="size-3.5" />
                            Deactivate
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => setRemoveTarget(u)}
                          className="gap-2 text-xs text-destructive focus:text-destructive"
                          disabled={u.role === 'Owner'}
                        >
                          <Trash2 className="size-3.5" />
                          Remove User
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-xs text-muted-foreground">No users found</td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <InviteDialog open={inviteOpen} onOpenChange={setInviteOpen} onSave={handleInvite} />
      <EditRoleDialog
        open={!!editRoleTarget}
        onOpenChange={(v) => !v && setEditRoleTarget(null)}
        user={editRoleTarget}
        onSave={handleEditRole}
      />
      <ConfirmDeleteDialog
        open={!!removeTarget}
        onOpenChange={(v) => !v && setRemoveTarget(null)}
        title={`Remove "${removeTarget?.name}"?`}
        description="This user will lose all access to the platform. Their API keys and sessions will be revoked immediately."
        confirmLabel="Remove User"
        onConfirm={handleRemove}
      />
      <ConfirmDeleteDialog
        open={!!deactivateTarget}
        onOpenChange={(v) => !v && setDeactivateTarget(null)}
        title={`Deactivate "${deactivateTarget?.name}"?`}
        description="The user's active sessions will be terminated. Their account will remain but they won't be able to log in."
        confirmLabel="Deactivate"
        onConfirm={handleDeactivate}
      />
    </PageShell>
  )
}
