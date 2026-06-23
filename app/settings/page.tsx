'use client'

import { useState } from 'react'
import { PageShell } from '@/components/layout/page-shell'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Settings,
  Server,
  Bell,
  Palette,
  Database,
  AlertTriangle,
  Save,
  RotateCcw,
  Trash2,
  HardDrive,
  Mail,
  Webhook,
  Cpu,
} from 'lucide-react'

export default function SettingsPage() {
  const [platformName, setPlatformName] = useState('DevPlatform')
  const [platformDomain, setPlatformDomain] = useState('dev.example.com')
  const [emailAlerts, setEmailAlerts] = useState(true)
  const [webhookAlerts, setWebhookAlerts] = useState(false)
  const [cpuThreshold, setCpuThreshold] = useState('85')
  const [ramThreshold, setRamThreshold] = useState('90')
  const [diskThreshold, setDiskThreshold] = useState('80')
  const [retentionDays, setRetentionDays] = useState('30')
  const [metricsInterval, setMetricsInterval] = useState('15')
  const [darkMode] = useState(true)
  const [compactMode, setCompactMode] = useState(false)

  return (
    <PageShell title="Settings" subtitle="Platform configuration, notifications, and system preferences">
      <Tabs defaultValue="general" className="w-full">
        <TabsList className="mb-5 bg-secondary border border-border h-9">
          <TabsTrigger value="general" className="text-xs gap-1.5 data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
            <Server className="size-3.5" />
            General
          </TabsTrigger>
          <TabsTrigger value="notifications" className="text-xs gap-1.5 data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
            <Bell className="size-3.5" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="data" className="text-xs gap-1.5 data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
            <Database className="size-3.5" />
            Data & Retention
          </TabsTrigger>
          <TabsTrigger value="appearance" className="text-xs gap-1.5 data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
            <Palette className="size-3.5" />
            Appearance
          </TabsTrigger>
        </TabsList>

        {/* General */}
        <TabsContent value="general">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="glass border-border">
              <CardHeader className="pt-4 pb-3 px-5">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Server className="size-4 text-primary" />
                  Platform Identity
                </CardTitle>
                <CardDescription className="text-xs">Basic platform configuration</CardDescription>
              </CardHeader>
              <CardContent className="px-5 pb-5">
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-muted-foreground">Platform Name</label>
                    <Input
                      value={platformName}
                      onChange={(e) => setPlatformName(e.target.value)}
                      className="bg-secondary border-border text-sm"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-muted-foreground">Base Domain</label>
                    <Input
                      value={platformDomain}
                      onChange={(e) => setPlatformDomain(e.target.value)}
                      className="bg-secondary border-border text-sm"
                    />
                    <p className="text-xs text-muted-foreground">Projects will be deployed under *.{platformDomain}</p>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-foreground">Registration Open</p>
                      <p className="text-xs text-muted-foreground">Allow new users to self-register</p>
                    </div>
                    <Switch />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-foreground">Maintenance Mode</p>
                      <p className="text-xs text-muted-foreground">Temporarily disable platform access</p>
                    </div>
                    <Switch />
                  </div>
                  <Button size="sm" className="neon-glow w-fit">
                    <Save className="size-3.5" data-icon="inline-start" />
                    Save Changes
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="glass border-border">
              <CardHeader className="pt-4 pb-3 px-5">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Cpu className="size-4 text-chart-2" />
                  Resource Limits
                </CardTitle>
                <CardDescription className="text-xs">Default resource quotas per project</CardDescription>
              </CardHeader>
              <CardContent className="px-5 pb-5">
                <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs text-muted-foreground">CPU Limit (cores)</label>
                      <Input defaultValue="4" className="bg-secondary border-border text-sm" />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs text-muted-foreground">RAM Limit (GB)</label>
                      <Input defaultValue="8" className="bg-secondary border-border text-sm" />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs text-muted-foreground">Disk Limit (GB)</label>
                      <Input defaultValue="20" className="bg-secondary border-border text-sm" />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs text-muted-foreground">Max Containers</label>
                      <Input defaultValue="10" className="bg-secondary border-border text-sm" />
                    </div>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-foreground">Enforce Quotas</p>
                      <p className="text-xs text-muted-foreground">Hard-limit resources per project</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <Button size="sm" className="neon-glow w-fit">
                    <Save className="size-3.5" data-icon="inline-start" />
                    Save Changes
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Notifications */}
        <TabsContent value="notifications">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="glass border-border">
              <CardHeader className="pt-4 pb-3 px-5">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Bell className="size-4 text-primary" />
                  Alert Channels
                </CardTitle>
              </CardHeader>
              <CardContent className="px-5 pb-5">
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Mail className="size-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs font-medium text-foreground">Email Alerts</p>
                        <p className="text-xs text-muted-foreground">admin@example.com</p>
                      </div>
                    </div>
                    <Switch checked={emailAlerts} onCheckedChange={setEmailAlerts} />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Webhook className="size-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs font-medium text-foreground">Webhook</p>
                        <p className="text-xs text-muted-foreground">POST to custom URL</p>
                      </div>
                    </div>
                    <Switch checked={webhookAlerts} onCheckedChange={setWebhookAlerts} />
                  </div>
                  {webhookAlerts && (
                    <Input
                      placeholder="https://hooks.slack.com/..."
                      className="bg-secondary border-border text-sm text-xs"
                    />
                  )}
                  <Separator />
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Alert Thresholds</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs text-muted-foreground flex items-center gap-1">
                        <Cpu className="size-3" />CPU %
                      </label>
                      <Input
                        type="number"
                        value={cpuThreshold}
                        onChange={(e) => setCpuThreshold(e.target.value)}
                        className="bg-secondary border-border text-sm"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs text-muted-foreground flex items-center gap-1">
                        <HardDrive className="size-3" />RAM %
                      </label>
                      <Input
                        type="number"
                        value={ramThreshold}
                        onChange={(e) => setRamThreshold(e.target.value)}
                        className="bg-secondary border-border text-sm"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs text-muted-foreground flex items-center gap-1">
                        <HardDrive className="size-3" />Disk %
                      </label>
                      <Input
                        type="number"
                        value={diskThreshold}
                        onChange={(e) => setDiskThreshold(e.target.value)}
                        className="bg-secondary border-border text-sm"
                      />
                    </div>
                  </div>
                  <Button size="sm" className="neon-glow w-fit">
                    <Save className="size-3.5" data-icon="inline-start" />
                    Save
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="glass border-border">
              <CardHeader className="pt-4 pb-3 px-5">
                <CardTitle className="text-sm">Alert Events</CardTitle>
                <CardDescription className="text-xs">Choose which events trigger notifications</CardDescription>
              </CardHeader>
              <CardContent className="px-5 pb-5">
                <div className="flex flex-col gap-3">
                  {[
                    { label: 'Container crash / restart', defaultChecked: true },
                    { label: 'Deployment failure', defaultChecked: true },
                    { label: 'CPU threshold exceeded', defaultChecked: true },
                    { label: 'Disk space warning', defaultChecked: true },
                    { label: 'Backup completed', defaultChecked: false },
                    { label: 'SSL certificate expiry', defaultChecked: true },
                    { label: 'New user login', defaultChecked: false },
                    { label: 'Database slow query', defaultChecked: false },
                  ].map(({ label, defaultChecked }) => (
                    <div key={label} className="flex items-center justify-between py-1 border-b border-border/40 last:border-0">
                      <span className="text-xs text-foreground">{label}</span>
                      <Switch defaultChecked={defaultChecked} />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Data & Retention */}
        <TabsContent value="data">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="glass border-border">
              <CardHeader className="pt-4 pb-3 px-5">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Database className="size-4 text-primary" />
                  Log Retention
                </CardTitle>
              </CardHeader>
              <CardContent className="px-5 pb-5">
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-muted-foreground">Container logs retention (days)</label>
                    <Input
                      type="number"
                      value={retentionDays}
                      onChange={(e) => setRetentionDays(e.target.value)}
                      className="bg-secondary border-border text-sm"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-muted-foreground">Metrics history interval (seconds)</label>
                    <Input
                      type="number"
                      value={metricsInterval}
                      onChange={(e) => setMetricsInterval(e.target.value)}
                      className="bg-secondary border-border text-sm"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-muted-foreground">Metrics retention (days)</label>
                    <Input defaultValue="90" className="bg-secondary border-border text-sm" />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-foreground">Auto-compress old logs</p>
                      <p className="text-xs text-muted-foreground">Gzip logs older than 7 days</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <Button size="sm" className="neon-glow w-fit">
                    <Save className="size-3.5" data-icon="inline-start" />
                    Save
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="glass border-border border-destructive/20">
              <CardHeader className="pt-4 pb-3 px-5">
                <CardTitle className="text-sm flex items-center gap-2 text-destructive">
                  <AlertTriangle className="size-4" />
                  Danger Zone
                </CardTitle>
                <CardDescription className="text-xs">Irreversible actions — proceed with caution</CardDescription>
              </CardHeader>
              <CardContent className="px-5 pb-5">
                <div className="flex flex-col gap-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-foreground">Purge Logs</p>
                      <p className="text-xs text-muted-foreground">Delete all system and container logs permanently</p>
                    </div>
                    <Button variant="outline" size="sm" className="shrink-0 border-destructive/40 text-destructive hover:bg-destructive/10 text-xs">
                      <Trash2 className="size-3.5" data-icon="inline-start" />
                      Purge
                    </Button>
                  </div>
                  <Separator />
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-foreground">Reset Metrics</p>
                      <p className="text-xs text-muted-foreground">Clear all stored time-series metrics data</p>
                    </div>
                    <Button variant="outline" size="sm" className="shrink-0 border-destructive/40 text-destructive hover:bg-destructive/10 text-xs">
                      <RotateCcw className="size-3.5" data-icon="inline-start" />
                      Reset
                    </Button>
                  </div>
                  <Separator />
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-foreground">Factory Reset</p>
                      <p className="text-xs text-muted-foreground">Reset platform to defaults, stops all containers</p>
                    </div>
                    <Button variant="outline" size="sm" className="shrink-0 border-destructive/40 text-destructive hover:bg-destructive/10 text-xs">
                      <AlertTriangle className="size-3.5" data-icon="inline-start" />
                      Reset
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Appearance */}
        <TabsContent value="appearance">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="glass border-border">
              <CardHeader className="pt-4 pb-3 px-5">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Palette className="size-4 text-primary" />
                  Display Preferences
                </CardTitle>
              </CardHeader>
              <CardContent className="px-5 pb-5">
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-foreground">Dark Mode</p>
                      <p className="text-xs text-muted-foreground">Cyberpunk dark theme (recommended)</p>
                    </div>
                    <Switch checked={darkMode} disabled />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-foreground">Compact Mode</p>
                      <p className="text-xs text-muted-foreground">Reduce padding and spacing in tables</p>
                    </div>
                    <Switch checked={compactMode} onCheckedChange={setCompactMode} />
                  </div>
                  <Separator />
                  <div className="flex flex-col gap-2">
                    <p className="text-xs font-medium text-foreground">Accent Color</p>
                    <div className="flex items-center gap-2">
                      {['#4ade80', '#22d3ee', '#a78bfa', '#f59e0b', '#f87171'].map((color) => (
                        <button
                          key={color}
                          className="size-6 rounded-full border-2 border-transparent hover:border-foreground transition-colors"
                          style={{ backgroundColor: color }}
                          aria-label={`Accent color ${color}`}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground">Neon green is the default platform accent</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass border-border">
              <CardHeader className="pt-4 pb-3 px-5">
                <CardTitle className="text-sm">Platform Version</CardTitle>
              </CardHeader>
              <CardContent className="px-5 pb-5">
                <div className="flex flex-col gap-3">
                  {[
                    { label: 'Platform Version', value: 'v1.4.2' },
                    { label: 'Docker Engine', value: '26.1.4' },
                    { label: 'Traefik', value: 'v3.0.2' },
                    { label: 'PostgreSQL', value: '16.3' },
                    { label: 'Redis', value: '7.2.5' },
                    { label: 'MinIO', value: 'RELEASE.2025-06' },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex items-center justify-between py-1.5 border-b border-border/40 last:border-0">
                      <span className="text-xs text-muted-foreground">{label}</span>
                      <Badge variant="outline" className="text-xs font-mono">{value}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </PageShell>
  )
}
