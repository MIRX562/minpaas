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
import { buckets as initialBuckets, bucketObjects as initialObjects } from '@/lib/mock-data'
import { Archive, HardDrive, Globe, Lock, Plus, Eye, Copy, Trash2, FileText, Upload, ExternalLink, Terminal, FileCode } from 'lucide-react'
import { ResourceTerminal } from '@/components/terminal/resource-terminal'
import { RawConfigViewer } from '@/components/terminal/raw-config-viewer'

const MINIO_ENV = `# MinIO Server Configuration
# /etc/minio/config.env

# ── Core ─────────────────────────────────────────────────────────
MINIO_ROOT_USER=minioadmin
MINIO_ROOT_PASSWORD=minioadmin

# ── Storage ──────────────────────────────────────────────────────
MINIO_VOLUMES=/data
MINIO_STORAGE_CLASS_STANDARD=EC:2
MINIO_STORAGE_CLASS_RRS=EC:1

# ── Site ─────────────────────────────────────────────────────────
MINIO_SITE_NAME=dvp-minio
MINIO_SITE_REGION=us-east-1

# ── API ──────────────────────────────────────────────────────────
MINIO_API_CORS_ALLOW_ORIGIN=*
MINIO_API_REQUESTS_MAX=0
MINIO_API_REQUESTS_DEADLINE=10s

# ── Console ──────────────────────────────────────────────────────
MINIO_BROWSER=on
MINIO_BROWSER_REDIRECT_URL=https://minio-console.dev.example.com

# ── Notifications ────────────────────────────────────────────────
# MINIO_NOTIFY_WEBHOOK_ENABLE_PRIMARY=on
# MINIO_NOTIFY_WEBHOOK_ENDPOINT_PRIMARY=http://webhook-handler:8080/events

# ── TLS ──────────────────────────────────────────────────────────
# MINIO_CERT_PASSWD=
# Certs placed at: /root/.minio/certs/

# ── IAM ──────────────────────────────────────────────────────────
MINIO_IDENTITY_OPENID_CONFIG_URL=
MINIO_IDENTITY_LDAP_SERVER_ADDR=`

const MINIO_POLICY = `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicRead",
      "Effect": "Allow",
      "Principal": { "AWS": ["*"] },
      "Action": ["s3:GetBucketLocation", "s3:ListBucket", "s3:GetObject"],
      "Resource": [
        "arn:aws:s3:::shop-assets",
        "arn:aws:s3:::shop-assets/*"
      ]
    }
  ]
}`

type Bucket = typeof initialBuckets[0]
type BucketObject = typeof initialObjects[0]

const S3_ENDPOINT = 'https://minio.dev.example.com'
const ACCESS_KEY = 'dvp_minio_access_key_abc123'
const SECRET_KEY = '••••••••••••••••••••••••'

const REGIONS = [
  { value: 'us-east-1', label: 'us-east-1' },
  { value: 'us-west-2', label: 'us-west-2' },
  { value: 'eu-west-1', label: 'eu-west-1' },
]

// ── New Bucket Dialog ─────────────────────────────────────────────────────────
interface NewBucketDialogProps {
  open: boolean
  onOpenChange: (v: boolean) => void
  onSave: (name: string, region: string, isPublic: boolean) => void
}

function NewBucketDialog({ open, onOpenChange, onSave }: NewBucketDialogProps) {
  const [name, setName] = useState('')
  const [region, setRegion] = useState('us-east-1')
  const [access, setAccess] = useState('private')

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass border-border bg-card max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-sm">Create Bucket</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-3.5 pt-1">
          <FormField label="Bucket Name" required hint="Lowercase letters, numbers, and hyphens only">
            <FormInput
              placeholder="my-bucket"
              value={name}
              onChange={(e) => setName(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))}
            />
          </FormField>
          <FormField label="Region">
            <FormSelect options={REGIONS} value={region} onChange={(e) => setRegion(e.target.value)} />
          </FormField>
          <FormField label="Access Control">
            <FormSelect
              options={[{ value: 'private', label: 'Private' }, { value: 'public', label: 'Public (read-only)' }]}
              value={access}
              onChange={(e) => setAccess(e.target.value)}
            />
          </FormField>
          {access === 'public' && (
            <p className="text-xs text-yellow-400 bg-yellow-500/10 border border-yellow-500/20 rounded-md px-3 py-2">
              Public buckets allow anyone to read objects. Do not store sensitive data.
            </p>
          )}
          <div className="flex items-center justify-end gap-2 pt-1">
            <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button
              size="sm" className="neon-glow"
              disabled={!name}
              onClick={() => { onSave(name, region, access === 'public'); onOpenChange(false); setName('') }}
            >
              Create Bucket
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ── Upload Object Dialog ──────────────────────────────────────────────────────
interface UploadObjectDialogProps {
  open: boolean
  onOpenChange: (v: boolean) => void
  bucketName: string
  onSave: (key: string, contentType: string) => void
}

function UploadObjectDialog({ open, onOpenChange, bucketName, onSave }: UploadObjectDialogProps) {
  const [key, setKey] = useState('')
  const [contentType, setContentType] = useState('application/octet-stream')

  const CONTENT_TYPES = [
    { value: 'application/octet-stream', label: 'Binary / Generic' },
    { value: 'image/jpeg', label: 'JPEG Image' },
    { value: 'image/png', label: 'PNG Image' },
    { value: 'image/webp', label: 'WebP Image' },
    { value: 'image/svg+xml', label: 'SVG Image' },
    { value: 'application/json', label: 'JSON' },
    { value: 'text/plain', label: 'Plain Text' },
    { value: 'application/pdf', label: 'PDF' },
  ]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass border-border bg-card max-w-md">
        <DialogHeader>
          <DialogTitle className="text-sm">Upload Object to {bucketName}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-3.5 pt-1">
          {/* Drop zone (UI only) */}
          <div className="border-2 border-dashed border-border hover:border-primary/40 rounded-lg p-6 text-center transition-colors cursor-pointer group">
            <Upload className="size-6 text-muted-foreground group-hover:text-primary mx-auto mb-2 transition-colors" />
            <p className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">
              Click to browse or drag &amp; drop files here
            </p>
            <p className="text-xs text-muted-foreground/60 mt-1">Max 5 GB per object</p>
          </div>
          <FormField label="Object Key (path)" required hint={`e.g. images/photo.jpg — stored as ${bucketName}/images/photo.jpg`}>
            <FormInput
              placeholder="images/photo.jpg"
              value={key}
              onChange={(e) => setKey(e.target.value)}
            />
          </FormField>
          <FormField label="Content Type">
            <FormSelect options={CONTENT_TYPES} value={contentType} onChange={(e) => setContentType(e.target.value)} />
          </FormField>
          <div className="flex items-center justify-end gap-2 pt-1">
            <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button
              size="sm" className="neon-glow"
              disabled={!key}
              onClick={() => { onSave(key, contentType); onOpenChange(false); setKey('') }}
            >
              <Upload className="size-3.5" data-icon="inline-start" />Upload
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ── Main Page ──────────────────────────────────────────────────────────────────
export default function StoragePage() {
  const [buckets, setBuckets] = useState<Bucket[]>(initialBuckets)
  const [objects, setObjects] = useState<BucketObject[]>(initialObjects)
  const [selectedBucket, setSelectedBucket] = useState(initialBuckets[0])
  const [newBucketOpen, setNewBucketOpen] = useState(false)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [deleteBucketTarget, setDeleteBucketTarget] = useState<Bucket | null>(null)
  const [deleteObjectTarget, setDeleteObjectTarget] = useState<BucketObject | null>(null)

  const totalGB = buckets.reduce((a, b) => a + b.sizeGB, 0)
  const totalObjects = buckets.reduce((a, b) => a + b.objects, 0)

  function handleCreateBucket(name: string, region: string, isPublic: boolean) {
    const nb: Bucket = { id: `bk${Date.now()}`, name, sizeGB: 0, objects: 0, region, public: isPublic }
    setBuckets((prev) => [...prev, nb])
    setSelectedBucket(nb)
  }

  function handleUploadObject(key: string, type: string) {
    const no: BucketObject = { key, size: '0 B', lastModified: new Date().toISOString().split('T')[0], type }
    setObjects((prev) => [no, ...prev])
    setBuckets((prev) =>
      prev.map((b) => b.id === selectedBucket.id ? { ...b, objects: b.objects + 1 } : b)
    )
  }

  function handleDeleteBucket() {
    if (!deleteBucketTarget) return
    const remaining = buckets.filter((b) => b.id !== deleteBucketTarget.id)
    setBuckets(remaining)
    if (selectedBucket.id === deleteBucketTarget.id && remaining.length > 0) {
      setSelectedBucket(remaining[0])
    }
    setDeleteBucketTarget(null)
  }

  function handleDeleteObject() {
    if (!deleteObjectTarget) return
    setObjects((prev) => prev.filter((o) => o.key !== deleteObjectTarget.key))
    setBuckets((prev) =>
      prev.map((b) => b.id === selectedBucket.id ? { ...b, objects: Math.max(0, b.objects - 1) } : b)
    )
    setDeleteObjectTarget(null)
  }

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text).catch(() => {})
  }

  return (
    <PageShell title="Object Storage" subtitle="MinIO-compatible S3 storage">
      <Tabs defaultValue="buckets">
        <TabsList className="mb-5 bg-secondary border border-border">
          <TabsTrigger value="buckets">Buckets &amp; Objects</TabsTrigger>
          <TabsTrigger value="terminal" className="flex items-center gap-1.5">
            <Terminal className="size-3" />Terminal
          </TabsTrigger>
          <TabsTrigger value="config" className="flex items-center gap-1.5">
            <FileCode className="size-3" />Config
          </TabsTrigger>
        </TabsList>

        <TabsContent value="buckets">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <StatCard title="Buckets" value={buckets.length} icon={Archive} accent />
        <StatCard title="Total Size" value={totalGB.toFixed(1)} unit="GB" icon={HardDrive} trend={8} />
        <StatCard title="Total Objects" value={totalObjects.toLocaleString()} icon={FileText} />
        <StatCard title="Public Buckets" value={buckets.filter((b) => b.public).length} icon={Globe} />
      </div>

      {/* S3 Credentials */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
        {[
          { label: 'S3 Endpoint', value: S3_ENDPOINT },
          { label: 'Access Key', value: ACCESS_KEY },
          { label: 'Secret Key', value: SECRET_KEY },
        ].map(({ label, value }) => (
          <Card key={label} className="glass border-border">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs text-muted-foreground uppercase tracking-wide font-medium">{label}</span>
                <Button variant="ghost" size="icon" className="size-6 text-muted-foreground" onClick={() => copyToClipboard(value)}>
                  <Copy className="size-3" />
                </Button>
              </div>
              <span className="text-xs font-mono text-foreground break-all">{value}</span>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Bucket List */}
        <Card className="glass border-border lg:col-span-1">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-sm">Buckets</CardTitle>
            <Button size="sm" className="h-7 text-xs neon-glow" onClick={() => setNewBucketOpen(true)}>
              <Plus className="size-3" data-icon="inline-start" />New
            </Button>
          </CardHeader>
          <CardContent className="px-0 pb-2">
            <div className="flex flex-col gap-1 px-2">
              {buckets.map((bucket) => (
                <div key={bucket.id} className="relative group">
                  <button
                    onClick={() => setSelectedBucket(bucket)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${
                      selectedBucket.id === bucket.id ? 'bg-accent' : 'hover:bg-secondary/50'
                    }`}
                  >
                    <div className={`size-7 rounded flex items-center justify-center shrink-0 ${
                      selectedBucket.id === bucket.id ? 'bg-primary/20' : 'bg-secondary'
                    }`}>
                      {bucket.public
                        ? <Globe className={`size-3.5 ${selectedBucket.id === bucket.id ? 'text-primary' : 'text-muted-foreground'}`} />
                        : <Lock className={`size-3.5 ${selectedBucket.id === bucket.id ? 'text-primary' : 'text-muted-foreground'}`} />
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs font-medium truncate ${selectedBucket.id === bucket.id ? 'text-accent-foreground' : 'text-foreground'}`}>
                        {bucket.name}
                      </p>
                      <p className="text-xs text-muted-foreground">{bucket.sizeGB} GB · {bucket.objects.toLocaleString()} obj</p>
                    </div>
                    <Badge variant={bucket.public ? 'outline' : 'secondary'} className="text-xs shrink-0">
                      {bucket.public ? 'Public' : 'Private'}
                    </Badge>
                  </button>
                  <Button
                    variant="ghost" size="icon"
                    className="absolute right-2 top-1/2 -translate-y-1/2 size-5 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => { e.stopPropagation(); setDeleteBucketTarget(bucket) }}
                  >
                    <Trash2 className="size-3" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Bucket Detail */}
        <Card className="glass border-border lg:col-span-2">
          <CardHeader className="pb-0">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-mono text-primary">{selectedBucket.name}</CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant={selectedBucket.public ? 'outline' : 'secondary'}>{selectedBucket.public ? 'Public' : 'Private'}</Badge>
                <span className="text-xs text-muted-foreground">{selectedBucket.region}</span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-3 px-0">
            <Tabs defaultValue="objects">
              <TabsList className="mx-4 mb-3 bg-secondary border border-border">
                <TabsTrigger value="objects">Objects</TabsTrigger>
                <TabsTrigger value="policies">Policies</TabsTrigger>
                <TabsTrigger value="access-keys">Access Keys</TabsTrigger>
                <TabsTrigger value="usage">Usage</TabsTrigger>
              </TabsList>

              <TabsContent value="objects">
                <div className="flex items-center justify-end px-4 mb-2">
                  <Button size="sm" className="h-7 text-xs neon-glow" onClick={() => setUploadOpen(true)}>
                    <Upload className="size-3" data-icon="inline-start" />Upload
                  </Button>
                </div>
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      {['Key', 'Size', 'Type', 'Modified', 'Actions'].map((h) => (
                        <th key={h} className="text-left text-xs text-muted-foreground font-medium py-2 px-4 uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {objects.map((obj) => (
                      <tr key={obj.key} className="border-b border-border/40 hover:bg-secondary/30 transition-colors group">
                        <td className="py-2.5 px-4 text-xs font-mono text-foreground truncate max-w-32">{obj.key}</td>
                        <td className="py-2.5 px-4 text-xs font-mono text-muted-foreground">{obj.size}</td>
                        <td className="py-2.5 px-4 text-xs text-muted-foreground">{obj.type}</td>
                        <td className="py-2.5 px-4 text-xs text-muted-foreground">{obj.lastModified}</td>
                        <td className="py-2.5 px-4">
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button variant="ghost" size="icon" className="size-5 text-muted-foreground hover:text-primary">
                              <Eye className="size-3" />
                            </Button>
                            {selectedBucket.public && (
                              <Button variant="ghost" size="icon" className="size-5 text-muted-foreground hover:text-primary">
                                <ExternalLink className="size-3" />
                              </Button>
                            )}
                            <Button
                              variant="ghost" size="icon" className="size-5 text-muted-foreground hover:text-destructive"
                              onClick={() => setDeleteObjectTarget(obj)}
                            >
                              <Trash2 className="size-3" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {objects.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-xs text-muted-foreground">No objects in this bucket</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </TabsContent>

              <TabsContent value="policies">
                <div className="px-4">
                  <div className="terminal rounded-lg p-4">
                    <pre className="text-xs font-mono text-green-400 leading-relaxed">{JSON.stringify({
                      Version: '2012-10-17',
                      Statement: [{
                        Effect: 'Allow',
                        Principal: { AWS: ['*'] },
                        Action: ['s3:GetObject'],
                        Resource: [`arn:aws:s3:::${selectedBucket.name}/*`],
                      }]
                    }, null, 2)}</pre>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="access-keys">
                <div className="px-4 flex flex-col gap-3">
                  {[
                    { label: 'Access Key ID', value: ACCESS_KEY },
                    { label: 'Secret Access Key', value: SECRET_KEY },
                    { label: 'Endpoint', value: S3_ENDPOINT },
                    { label: 'Region', value: selectedBucket.region },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex items-center justify-between p-3 rounded-lg bg-secondary border border-border">
                      <div>
                        <p className="text-xs text-muted-foreground mb-0.5">{label}</p>
                        <p className="text-xs font-mono text-foreground">{value}</p>
                      </div>
                      <Button variant="ghost" size="icon" className="size-6 text-muted-foreground" onClick={() => copyToClipboard(value)}>
                        <Copy className="size-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="usage">
                <div className="px-4 grid grid-cols-2 gap-3">
                  {[
                    { label: 'Size', value: `${selectedBucket.sizeGB} GB` },
                    { label: 'Objects', value: selectedBucket.objects.toLocaleString() },
                    { label: 'Region', value: selectedBucket.region },
                    { label: 'Access', value: selectedBucket.public ? 'Public' : 'Private' },
                  ].map(({ label, value }) => (
                    <div key={label} className="glass rounded-lg p-3">
                      <p className="text-xs text-muted-foreground mb-1">{label}</p>
                      <p className="text-sm font-semibold text-foreground">{value}</p>
                    </div>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

        </TabsContent>

        {/* Terminal */}
        <TabsContent value="terminal">
          <div className="space-y-2">
            <div className="mb-3">
              <p className="text-sm font-semibold text-foreground">MinIO Client (mc) Terminal</p>
              <p className="text-xs text-muted-foreground">Shell access to the MinIO container. Try <span className="font-mono text-primary">mc ls</span>, <span className="font-mono text-primary">mc stat local/shop-assets</span>, or <span className="font-mono text-primary">mc admin info</span>.</p>
            </div>
            <ResourceTerminal mode="storage" defaultHeight={400} />
          </div>
        </TabsContent>

        {/* Config */}
        <TabsContent value="config">
          <div className="space-y-4">
            <div>
              <p className="text-sm font-semibold text-foreground mb-0.5">Raw Configuration</p>
              <p className="text-xs text-muted-foreground">Live MinIO environment configuration and bucket policy examples.</p>
            </div>
            <RawConfigViewer filename="config.env" content={MINIO_ENV} language="env" />
            <RawConfigViewer filename="bucket-policy.json (shop-assets)" content={MINIO_POLICY} language="json" defaultCollapsed />
          </div>
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <NewBucketDialog open={newBucketOpen} onOpenChange={setNewBucketOpen} onSave={handleCreateBucket} />
      <UploadObjectDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        bucketName={selectedBucket.name}
        onSave={handleUploadObject}
      />
      <ConfirmDeleteDialog
        open={!!deleteBucketTarget}
        onOpenChange={(v) => !v && setDeleteBucketTarget(null)}
        title={`Delete bucket "${deleteBucketTarget?.name}"?`}
        description={`All ${deleteBucketTarget?.objects.toLocaleString()} objects in this bucket will be permanently deleted. This cannot be undone.`}
        confirmLabel="Delete Bucket"
        onConfirm={handleDeleteBucket}
      />
      <ConfirmDeleteDialog
        open={!!deleteObjectTarget}
        onOpenChange={(v) => !v && setDeleteObjectTarget(null)}
        title={`Delete object "${deleteObjectTarget?.key}"?`}
        description="This object will be permanently removed from the bucket. This action cannot be undone."
        confirmLabel="Delete Object"
        onConfirm={handleDeleteObject}
      />
    </PageShell>
  )
}
