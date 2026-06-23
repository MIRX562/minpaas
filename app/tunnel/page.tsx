'use client'

import { PageShell } from '@/components/layout/page-shell'
import { StatCard } from '@/components/ui/stat-card'
import { StatusBadge } from '@/components/ui/status-badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, BarChart, Bar } from 'recharts'
import { tunnelInfo, tunnelHistory, domains } from '@/lib/mock-data'
import { Cloud, Activity, Globe, Zap, Copy, RefreshCw, Wifi, Terminal, FileCode } from 'lucide-react'
import { ResourceTerminal } from '@/components/terminal/resource-terminal'
import { RawConfigViewer } from '@/components/terminal/raw-config-viewer'

const TRAEFIK_YML = `# Traefik Static Configuration
# /etc/traefik/traefik.yml

# ── Entry Points ─────────────────────────────────────────────────
entryPoints:
  web:
    address: ":80"
    http:
      redirections:
        entryPoint:
          to: websecure
          scheme: https
  websecure:
    address: ":443"
    http:
      tls:
        certResolver: letsencrypt

# ── Providers ────────────────────────────────────────────────────
providers:
  docker:
    endpoint: "unix:///var/run/docker.sock"
    exposedByDefault: false
    network: proxy
  file:
    directory: /etc/traefik/dynamic
    watch: true

# ── Certificate Resolvers ────────────────────────────────────────
certificatesResolvers:
  letsencrypt:
    acme:
      email: admin@example.com
      storage: /data/acme.json
      httpChallenge:
        entryPoint: web

# ── API & Dashboard ──────────────────────────────────────────────
api:
  dashboard: true
  insecure: false

# ── Logging ──────────────────────────────────────────────────────
log:
  level: INFO
  format: json

accessLog:
  format: json
  fields:
    headers:
      defaultMode: keep

# ── Metrics ──────────────────────────────────────────────────────
metrics:
  prometheus:
    addEntryPointsLabels: true
    addRoutersLabels: true
    addServicesLabels: true`

const DYNAMIC_YML = `# Traefik Dynamic Configuration
# /etc/traefik/dynamic/routes.yml

http:
  routers:
    shop-router:
      rule: "Host(\`shop.dev.example.com\`)"
      entryPoints: [websecure]
      service: shop-service
      tls:
        certResolver: letsencrypt
      middlewares: [secure-headers]

    api-router:
      rule: "Host(\`api.dev.example.com\`)"
      entryPoints: [websecure]
      service: api-service
      tls:
        certResolver: letsencrypt

    auth-router:
      rule: "Host(\`auth.dev.example.com\`)"
      entryPoints: [websecure]
      service: auth-service
      tls:
        certResolver: letsencrypt

  services:
    shop-service:
      loadBalancer:
        servers:
          - url: "http://shop-frontend-1:3000"
    api-service:
      loadBalancer:
        servers:
          - url: "http://api-gateway-1:4000"
    auth-service:
      loadBalancer:
        servers:
          - url: "http://auth-service-1:5000"

  middlewares:
    secure-headers:
      headers:
        stsSeconds: 63072000
        stsIncludeSubdomains: true
        stsPreload: true
        forceSTSHeader: true
        contentTypeNosniff: true
        frameDeny: true`

const tunnelDomains = domains.filter((d) => d.status === 'active').slice(0, 4)

export default function TunnelPage() {
  return (
    <PageShell title="Cloudflare Tunnel" subtitle="Secure ingress via cloudflared — no open inbound ports">
      <Tabs defaultValue="overview">
        <TabsList className="mb-5 bg-secondary border border-border">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="terminal" className="flex items-center gap-1.5">
            <Terminal className="size-3" />Terminal
          </TabsTrigger>
          <TabsTrigger value="config" className="flex items-center gap-1.5">
            <FileCode className="size-3" />Config
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
      {/* Status Banner */}
      <div className="glass border border-primary/30 rounded-lg px-5 py-4 flex items-center justify-between mb-5 neon-glow">
        <div className="flex items-center gap-3">
          <div className="size-9 rounded-lg bg-primary/20 flex items-center justify-center">
            <Cloud className="size-5 text-primary" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">{tunnelInfo.name}</p>
            <p className="text-xs text-muted-foreground font-mono">{tunnelInfo.id}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-xs text-muted-foreground">Uptime</p>
            <p className="text-sm font-semibold text-primary">{tunnelInfo.uptimeHours}h</p>
          </div>
          <div className="text-right hidden sm:block">
            <p className="text-xs text-muted-foreground">Connectors</p>
            <p className="text-sm font-semibold text-foreground">{tunnelInfo.connectorCount}</p>
          </div>
          <StatusBadge status="healthy" />
          <Button variant="outline" size="sm" className="gap-1.5">
            <RefreshCw className="size-3" />
            Restart
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <StatCard title="Status" value="Healthy" icon={Wifi} accent />
        <StatCard title="Connectors" value={tunnelInfo.connectorCount} icon={Cloud} />
        <StatCard title="Hostnames" value={tunnelInfo.hostnameCount} icon={Globe} />
        <StatCard title="Uptime" value={`${tunnelInfo.uptimeHours}h`} icon={Activity} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
        <Card className="glass border-border">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-2">
              <Activity className="size-3.5 text-primary" /> Requests / hour
            </CardTitle>
          </CardHeader>
          <CardContent className="px-2 pb-4">
            <ChartContainer config={{ requests: { label: 'Requests', color: 'var(--color-chart-1)' } }} className="h-40">
              <AreaChart data={tunnelHistory}>
                <defs>
                  <linearGradient id="reqGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-chart-1)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--color-chart-1)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="time" tick={{ fontSize: 9, fill: 'var(--color-muted-foreground)' }} tickLine={false} axisLine={false} interval={5} />
                <YAxis tick={{ fontSize: 9, fill: 'var(--color-muted-foreground)' }} tickLine={false} axisLine={false} width={36} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area type="monotone" dataKey="requests" stroke="var(--color-chart-1)" fill="url(#reqGrad)" strokeWidth={1.5} dot={false} />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="glass border-border">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-2">
              <Zap className="size-3.5 text-chart-4" /> Latency (ms)
            </CardTitle>
          </CardHeader>
          <CardContent className="px-2 pb-4">
            <ChartContainer config={{ latencyMs: { label: 'Latency ms', color: 'var(--color-chart-4)' } }} className="h-40">
              <BarChart data={tunnelHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="time" tick={{ fontSize: 9, fill: 'var(--color-muted-foreground)' }} tickLine={false} axisLine={false} interval={5} />
                <YAxis tick={{ fontSize: 9, fill: 'var(--color-muted-foreground)' }} tickLine={false} axisLine={false} width={28} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="latencyMs" fill="var(--color-chart-4)" radius={2} maxBarSize={6} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Hostnames */}
      <Card className="glass border-border mb-4">
        <CardHeader className="pb-3 flex flex-row items-center justify-between pt-4 px-5">
          <CardTitle className="text-sm">Public Hostnames</CardTitle>
          <Button size="sm" className="neon-glow"><Globe className="size-3.5" data-icon="inline-start" />Add Hostname</Button>
        </CardHeader>
        <CardContent className="px-0 pb-2">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                {['Hostname', 'Service', 'Protocol', 'Status'].map((h) => (
                  <th key={h} className="text-left text-xs text-muted-foreground font-medium py-2 px-5 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tunnelDomains.map((d) => (
                <tr key={d.id} className="border-b border-border/40 hover:bg-secondary/30 transition-colors">
                  <td className="py-2.5 px-5 text-xs font-mono text-primary">{d.domain}</td>
                  <td className="py-2.5 px-5 text-xs font-mono text-muted-foreground">{d.target}</td>
                  <td className="py-2.5 px-5">
                    <Badge variant="outline" className="text-xs">HTTPS</Badge>
                  </td>
                  <td className="py-2.5 px-5">
                    <StatusBadge status="active" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

        </TabsContent>

        {/* Terminal */}
        <TabsContent value="terminal">
          <div className="space-y-2">
            <div className="mb-3">
              <p className="text-sm font-semibold text-foreground">Traefik Container Shell</p>
              <p className="text-xs text-muted-foreground">Shell access to the Traefik container. Try <span className="font-mono text-primary">traefik version</span>, <span className="font-mono text-primary">traefik healthcheck</span>, or <span className="font-mono text-primary">curl http://localhost:8080/ping</span>.</p>
            </div>
            <ResourceTerminal mode="traefik" defaultHeight={400} />
          </div>
        </TabsContent>

        {/* Config */}
        <TabsContent value="config">
          <div className="space-y-4">
            <div>
              <p className="text-sm font-semibold text-foreground mb-0.5">Raw Configuration</p>
              <p className="text-xs text-muted-foreground">Live Traefik static and dynamic configuration files. Dynamic routes are hot-reloaded; static config requires a restart.</p>
            </div>
            <RawConfigViewer filename="traefik.yml" content={TRAEFIK_YML} language="yaml" />
            <RawConfigViewer filename="dynamic/routes.yml" content={DYNAMIC_YML} language="yaml" defaultCollapsed />
          </div>
        </TabsContent>
      </Tabs>
    </PageShell>
  )
}
