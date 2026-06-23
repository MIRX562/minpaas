'use client'

import { useState } from 'react'
import { PageShell } from '@/components/layout/page-shell'
import { StatCard } from '@/components/ui/stat-card'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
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
import { pgDatabases as initialDbs, pgUsers as initialUsers, pgTables, pgBackups } from '@/lib/mock-data'
import { Database, Users, Shield, Download, Plus, Play, ChevronRight, Trash2, Eye, EyeOff, Terminal, FileCode } from 'lucide-react'
import { StatusBadge } from '@/components/ui/status-badge'
import { ResourceTerminal } from '@/components/terminal/resource-terminal'
import { RawConfigViewer } from '@/components/terminal/raw-config-viewer'

const PG_CONF = `# PostgreSQL Configuration
# /etc/postgresql/16/main/postgresql.conf

# ── Connection Settings ─────────────────────────────────────────
listen_addresses = '*'
port = 5432
max_connections = 100
superuser_reserved_connections = 3

# ── Memory ──────────────────────────────────────────────────────
shared_buffers = 256MB
work_mem = 4MB
maintenance_work_mem = 64MB
effective_cache_size = 768MB

# ── WAL & Checkpoints ───────────────────────────────────────────
wal_level = replica
max_wal_size = 1GB
min_wal_size = 80MB
checkpoint_completion_target = 0.9

# ── Query Planner ───────────────────────────────────────────────
random_page_cost = 1.1
effective_io_concurrency = 200
default_statistics_target = 100

# ── Logging ─────────────────────────────────────────────────────
log_destination = 'stderr'
logging_collector = on
log_directory = '/var/log/postgresql'
log_filename = 'postgresql-%Y-%m-%d.log'
log_min_duration_statement = 1000
log_line_prefix = '%m [%p] %q%u@%d '
log_connections = off
log_disconnections = off

# ── Replication ─────────────────────────────────────────────────
# (single-node setup — replication not configured)

# ── Locale ──────────────────────────────────────────────────────
lc_messages = 'C'
lc_monetary = 'C'
lc_numeric = 'C'
lc_time = 'C'
default_text_search_config = 'pg_catalog.english'`

const PG_HBA = `# pg_hba.conf — Client Authentication Configuration
# TYPE   DATABASE  USER      ADDRESS         METHOD

# Local socket
local    all       postgres                  peer
local    all       all                       md5

# IPv4 local connections
host     all       all       127.0.0.1/32    scram-sha-256
host     all       all       172.16.0.0/12   scram-sha-256

# Replication connections
local    replication  postgres              peer
host     replication  postgres  127.0.0.1/32 scram-sha-256`

type PgDb = typeof initialDbs[0]
type PgUser = typeof initialUsers[0]

const ENCODINGS = [
  { value: 'UTF8', label: 'UTF8 (default)' },
  { value: 'LATIN1', label: 'LATIN1' },
  { value: 'SQL_ASCII', label: 'SQL_ASCII' },
]

const ROLES = [
  { value: 'user', label: 'User' },
  { value: 'readonly', label: 'Read-Only' },
  { value: 'superuser', label: 'Superuser' },
]

const QUERY_PLACEHOLDER = `-- Run a SQL query against shop_db
SELECT
  u.email,
  COUNT(o.id) AS order_count,
  SUM(o.total_cents) / 100.0 AS total_spent
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE o.created_at > NOW() - INTERVAL '30 days'
GROUP BY u.email
ORDER BY total_spent DESC
LIMIT 10;`

const QUERY_RESULT = [
  { email: 'alice@example.com', order_count: 12, total_spent: '$4,820.00' },
  { email: 'bob@example.com', order_count: 8, total_spent: '$2,140.50' },
  { email: 'carol@example.com', order_count: 6, total_spent: '$1,890.25' },
]

// ── New Database Dialog ────────────────────────────────────────────────────────
interface NewDbDialogProps {
  open: boolean
  onOpenChange: (v: boolean) => void
  onSave: (name: string, owner: string, encoding: string) => void
  existingUsers: PgUser[]
}

function NewDbDialog({ open, onOpenChange, onSave, existingUsers }: NewDbDialogProps) {
  const [name, setName] = useState('')
  const [owner, setOwner] = useState('')
  const [encoding, setEncoding] = useState('UTF8')

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass border-border bg-card max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-sm">Create Database</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-3.5 pt-1">
          <FormField label="Database Name" required hint="Lowercase, underscores only">
            <FormInput
              placeholder="my_database"
              value={name}
              onChange={(e) => setName(e.target.value.toLowerCase().replace(/\s/g, '_'))}
            />
          </FormField>
          <FormField label="Owner" required>
            <FormInput
              placeholder="my_user"
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              list="pg-users-list"
            />
            <datalist id="pg-users-list">
              {existingUsers.map((u) => <option key={u.name} value={u.name} />)}
            </datalist>
          </FormField>
          <FormField label="Encoding">
            <FormSelect options={ENCODINGS} value={encoding} onChange={(e) => setEncoding(e.target.value)} />
          </FormField>
          <div className="flex items-center justify-end gap-2 pt-1">
            <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button
              size="sm" className="neon-glow"
              disabled={!name || !owner}
              onClick={() => { onSave(name, owner, encoding); onOpenChange(false); setName(''); setOwner('') }}
            >
              Create Database
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ── New User Dialog ────────────────────────────────────────────────────────────
interface NewUserDialogProps {
  open: boolean
  onOpenChange: (v: boolean) => void
  onSave: (username: string, password: string, role: string) => void
}

function NewUserDialog({ open, onOpenChange, onSave }: NewUserDialogProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [role, setRole] = useState('user')

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass border-border bg-card max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-sm">Create Database User</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-3.5 pt-1">
          <FormField label="Username" required>
            <FormInput
              placeholder="my_service_user"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, '_'))}
            />
          </FormField>
          <FormField label="Password" required>
            <div className="relative">
              <FormInput
                type={showPw ? 'text' : 'password'}
                placeholder="Strong password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pr-9"
              />
              <Button
                variant="ghost" size="icon"
                className="absolute right-1 top-1/2 -translate-y-1/2 size-6 text-muted-foreground"
                onClick={() => setShowPw((v) => !v)}
              >
                {showPw ? <EyeOff className="size-3" /> : <Eye className="size-3" />}
              </Button>
            </div>
          </FormField>
          <FormField label="Role">
            <FormSelect options={ROLES} value={role} onChange={(e) => setRole(e.target.value)} />
          </FormField>
          <div className="flex items-center justify-end gap-2 pt-1">
            <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button
              size="sm" className="neon-glow"
              disabled={!username || !password}
              onClick={() => { onSave(username, password, role); onOpenChange(false); setUsername(''); setPassword('') }}
            >
              Create User
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ── Main Page ──────────────────────────────────────────────────────────────────
export default function PostgresPage() {
  const [databases, setDatabases] = useState<PgDb[]>(initialDbs)
  const [pgUsers, setPgUsers] = useState<PgUser[]>(initialUsers)
  const [activeDb, setActiveDb] = useState(initialDbs[0].id)

  const [newDbOpen, setNewDbOpen] = useState(false)
  const [newUserOpen, setNewUserOpen] = useState(false)
  const [deleteDbTarget, setDeleteDbTarget] = useState<PgDb | null>(null)
  const [deleteUserTarget, setDeleteUserTarget] = useState<PgUser | null>(null)
  const [backupConfirmOpen, setBackupConfirmOpen] = useState(false)

  const [query, setQuery] = useState(QUERY_PLACEHOLDER)
  const [results, setResults] = useState<typeof QUERY_RESULT | null>(null)
  const [running, setRunning] = useState(false)

  function handleRun() {
    setRunning(true)
    setTimeout(() => { setResults(QUERY_RESULT); setRunning(false) }, 600)
  }

  function handleCreateDb(name: string, owner: string) {
    setDatabases((prev) => [
      ...prev,
      { id: `db${Date.now()}`, name, owner, size: '0 MB', connections: 0, tables: 0 },
    ])
  }

  function handleCreateUser(username: string, _password: string, role: string) {
    setPgUsers((prev) => [
      ...prev,
      { name: username, role, databases: [], created: new Date().toISOString().split('T')[0] },
    ])
  }

  return (
    <PageShell title="PostgreSQL" subtitle="Manage databases, users, and schemas">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <StatCard title="Databases" value={databases.length} icon={Database} accent />
        <StatCard title="Total Users" value={pgUsers.length} icon={Users} />
        <StatCard title="Total Size" value="12.5" unit="GB" icon={Database} />
        <StatCard title="Connections" value={databases.reduce((a, d) => a + d.connections, 0)} icon={Shield} />
      </div>

      <Tabs defaultValue="databases">
        <TabsList className="mb-4 bg-secondary border border-border">
          <TabsTrigger value="databases">Databases</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="tables">Tables</TabsTrigger>
          <TabsTrigger value="backups">Backups</TabsTrigger>
          <TabsTrigger value="query">Query Editor</TabsTrigger>
          <TabsTrigger value="terminal" className="flex items-center gap-1.5">
            <Terminal className="size-3" />Terminal
          </TabsTrigger>
          <TabsTrigger value="config" className="flex items-center gap-1.5">
            <FileCode className="size-3" />Config
          </TabsTrigger>
        </TabsList>

        {/* Databases */}
        <TabsContent value="databases">
          <Card className="glass border-border">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-sm">Databases</CardTitle>
              <Button size="sm" className="neon-glow" onClick={() => setNewDbOpen(true)}>
                <Plus className="size-3.5" data-icon="inline-start" />New Database
              </Button>
            </CardHeader>
            <CardContent className="px-0 pb-2">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    {['Name', 'Owner', 'Size', 'Connections', 'Tables', 'Actions'].map((h) => (
                      <th key={h} className="text-left text-xs text-muted-foreground font-medium py-2 px-4 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {databases.map((db) => (
                    <tr key={db.id} className="border-b border-border/40 hover:bg-secondary/30 transition-colors group">
                      <td className="py-2.5 px-4 text-xs font-mono text-primary font-medium">{db.name}</td>
                      <td className="py-2.5 px-4 text-xs text-muted-foreground">{db.owner}</td>
                      <td className="py-2.5 px-4 text-xs font-mono text-foreground">{db.size}</td>
                      <td className="py-2.5 px-4 text-xs text-foreground">{db.connections}</td>
                      <td className="py-2.5 px-4 text-xs text-foreground">{db.tables}</td>
                      <td className="py-2.5 px-4">
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button variant="ghost" size="sm" className="h-6 text-xs text-muted-foreground hover:text-primary">
                            Connect <ChevronRight className="size-3 ml-1" />
                          </Button>
                          <Button
                            variant="ghost" size="icon" className="size-6 text-muted-foreground hover:text-destructive"
                            onClick={() => setDeleteDbTarget(db)}
                          >
                            <Trash2 className="size-3" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Users */}
        <TabsContent value="users">
          <Card className="glass border-border">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-sm">Database Users</CardTitle>
              <Button size="sm" className="neon-glow" onClick={() => setNewUserOpen(true)}>
                <Plus className="size-3.5" data-icon="inline-start" />New User
              </Button>
            </CardHeader>
            <CardContent className="px-0 pb-2">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    {['Username', 'Role', 'Databases', 'Created', 'Actions'].map((h) => (
                      <th key={h} className="text-left text-xs text-muted-foreground font-medium py-2 px-4 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pgUsers.map((u) => (
                    <tr key={u.name} className="border-b border-border/40 hover:bg-secondary/30 transition-colors group">
                      <td className="py-2.5 px-4 text-xs font-mono text-foreground">{u.name}</td>
                      <td className="py-2.5 px-4">
                        <span className={`text-xs px-2 py-0.5 rounded font-medium border ${
                          u.role === 'superuser' ? 'bg-primary/10 text-primary border-primary/20' :
                          u.role === 'readonly' ? 'bg-secondary text-muted-foreground border-border' :
                          'bg-blue-500/10 text-blue-400 border-blue-500/20'
                        }`}>{u.role}</span>
                      </td>
                      <td className="py-2.5 px-4 text-xs text-muted-foreground">{u.databases.join(', ') || '—'}</td>
                      <td className="py-2.5 px-4 text-xs text-muted-foreground">{u.created}</td>
                      <td className="py-2.5 px-4">
                        {u.role !== 'superuser' && (
                          <Button
                            variant="ghost" size="icon"
                            className="size-6 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => setDeleteUserTarget(u)}
                          >
                            <Trash2 className="size-3" />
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

        {/* Tables */}
        <TabsContent value="tables">
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            {databases.map((db) => (
              <Button
                key={db.id}
                variant={activeDb === db.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveDb(db.id)}
                className="h-7 text-xs"
              >
                {db.name}
              </Button>
            ))}
          </div>
          <Card className="glass border-border">
            <CardContent className="px-0 py-0">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    {['Table Name', 'Rows', 'Size', 'Indexes', 'Last Vacuum'].map((h) => (
                      <th key={h} className="text-left text-xs text-muted-foreground font-medium py-3 px-4 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pgTables.map((t) => (
                    <tr key={t.name} className="border-b border-border/40 hover:bg-secondary/30 transition-colors">
                      <td className="py-2.5 px-4 text-xs font-mono text-foreground">{t.name}</td>
                      <td className="py-2.5 px-4 text-xs text-muted-foreground">{t.rows.toLocaleString()}</td>
                      <td className="py-2.5 px-4 text-xs font-mono text-foreground">{t.size}</td>
                      <td className="py-2.5 px-4 text-xs text-foreground">{t.indexes}</td>
                      <td className="py-2.5 px-4 text-xs text-muted-foreground">{t.lastVacuum}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Backups */}
        <TabsContent value="backups">
          <Card className="glass border-border">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-sm">Backup History</CardTitle>
              <Button size="sm" className="neon-glow" onClick={() => setBackupConfirmOpen(true)}>
                <Download className="size-3.5" data-icon="inline-start" />Run Backup
              </Button>
            </CardHeader>
            <CardContent className="px-0 pb-2">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    {['Name', 'Size', 'Status', 'Created', 'Actions'].map((h) => (
                      <th key={h} className="text-left text-xs text-muted-foreground font-medium py-2 px-4 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pgBackups.map((b) => (
                    <tr key={b.id} className="border-b border-border/40 hover:bg-secondary/30 transition-colors group">
                      <td className="py-2.5 px-4 text-xs font-mono text-foreground">{b.name}</td>
                      <td className="py-2.5 px-4 text-xs font-mono text-muted-foreground">{b.size}</td>
                      <td className="py-2.5 px-4">
                        <StatusBadge status={b.status as 'success'} label={b.status} />
                      </td>
                      <td className="py-2.5 px-4 text-xs text-muted-foreground">{b.created}</td>
                      <td className="py-2.5 px-4">
                        <Button variant="ghost" size="sm" className="h-6 text-xs text-muted-foreground hover:text-primary opacity-0 group-hover:opacity-100 transition-opacity gap-1">
                          <Download className="size-3" />Download
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Query Editor */}
        <TabsContent value="query">
          <Card className="glass border-border">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-sm">SQL Query Editor</CardTitle>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Connected to:</span>
                <span className="text-xs font-mono text-primary">shop_db</span>
                <Button size="sm" onClick={handleRun} disabled={running} className="neon-glow">
                  <Play className="size-3.5" data-icon="inline-start" />
                  {running ? 'Running...' : 'Run Query'}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="terminal rounded-lg mb-3">
                <textarea
                  className="w-full h-44 bg-transparent text-xs font-mono text-green-400 p-4 resize-none outline-none leading-relaxed"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  spellCheck={false}
                />
              </div>
              {results && (
                <div>
                  <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wide font-medium">
                    Results — {results.length} rows
                  </p>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-border">
                          {Object.keys(results[0]).map((k) => (
                            <th key={k} className="text-left font-medium text-muted-foreground py-2 px-3 uppercase tracking-wide">{k}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {results.map((row, i) => (
                          <tr key={i} className="border-b border-border/40 hover:bg-secondary/30">
                            {Object.values(row).map((v, j) => (
                              <td key={j} className="py-2 px-3 font-mono text-foreground">{v as string}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Terminal */}
        <TabsContent value="terminal">
          <div className="space-y-2">
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-sm font-semibold text-foreground">psql Terminal</p>
                <p className="text-xs text-muted-foreground">Direct shell access to the PostgreSQL container — runs as the <span className="font-mono text-primary">postgres</span> superuser.</p>
              </div>
            </div>
            <ResourceTerminal mode="postgres" defaultHeight={400} />
          </div>
        </TabsContent>

        {/* Config */}
        <TabsContent value="config">
          <div className="space-y-4">
            <div>
              <p className="text-sm font-semibold text-foreground mb-0.5">Raw Configuration</p>
              <p className="text-xs text-muted-foreground">Live configuration files from the PostgreSQL container. Changes require a reload (<span className="font-mono text-primary">SELECT pg_reload_conf();</span>).</p>
            </div>
            <RawConfigViewer filename="postgresql.conf" content={PG_CONF} language="conf" />
            <RawConfigViewer filename="pg_hba.conf" content={PG_HBA} language="conf" defaultCollapsed />
          </div>
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <NewDbDialog open={newDbOpen} onOpenChange={setNewDbOpen} onSave={handleCreateDb} existingUsers={pgUsers} />
      <NewUserDialog open={newUserOpen} onOpenChange={setNewUserOpen} onSave={handleCreateUser} />

      <ConfirmDeleteDialog
        open={!!deleteDbTarget}
        onOpenChange={(v) => !v && setDeleteDbTarget(null)}
        title={`Drop database "${deleteDbTarget?.name}"?`}
        description="All tables, data, and schemas in this database will be permanently destroyed. This cannot be undone."
        confirmLabel="Drop Database"
        onConfirm={() => {
          setDatabases((prev) => prev.filter((d) => d.id !== deleteDbTarget?.id))
          setDeleteDbTarget(null)
        }}
      />

      <ConfirmDeleteDialog
        open={!!deleteUserTarget}
        onOpenChange={(v) => !v && setDeleteUserTarget(null)}
        title={`Drop user "${deleteUserTarget?.name}"?`}
        description="This database role will be removed. Any objects owned by this role must be reassigned first."
        confirmLabel="Drop User"
        onConfirm={() => {
          setPgUsers((prev) => prev.filter((u) => u.name !== deleteUserTarget?.name))
          setDeleteUserTarget(null)
        }}
      />

      <ConfirmDeleteDialog
        open={backupConfirmOpen}
        onOpenChange={setBackupConfirmOpen}
        title="Run manual backup?"
        description="A full backup of all databases will be triggered now. This may take several minutes and will consume additional disk space."
        confirmLabel="Run Backup"
        onConfirm={() => {}}
      />
    </PageShell>
  )
}
