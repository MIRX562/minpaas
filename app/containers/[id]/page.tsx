'use client'

import { use, useState } from 'react'
import Link from 'next/link'
import { PageShell } from '@/components/layout/page-shell'
import { StatusBadge } from '@/components/ui/status-badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { containers, containerLogs, containerVolumes, cpuHistory, memoryHistory } from '@/lib/mock-data'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid } from 'recharts'
import { ArrowLeft, Play, Square, RefreshCw, Terminal as TerminalIcon } from 'lucide-react'
import { ResourceTerminal } from '@/components/terminal/resource-terminal'

export default function ContainerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const container = containers.find((c) => c.id === id) ?? containers[0]
  const envVars = [
    { key: 'NODE_ENV', value: 'production' },
    { key: 'PORT', value: '3000' },
    { key: 'HOST', value: '0.0.0.0' },
    { key: 'LOG_LEVEL', value: 'info' },
  ]

  return (
    <PageShell title={container.name} subtitle={container.image}>
      <div className="flex items-center gap-3 mb-5">
        <Link href="/containers">
          <Button variant="ghost" size="sm" className="text-muted-foreground">
            <ArrowLeft className="size-3.5" data-icon="inline-start" />
            Containers
          </Button>
        </Link>
        <StatusBadge status={container.status as 'running' | 'error'} />
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="sm"><Play className="size-3.5" data-icon="inline-start" />Start</Button>
          <Button variant="outline" size="sm"><Square className="size-3.5" data-icon="inline-start" />Stop</Button>
          <Button variant="outline" size="sm"><RefreshCw className="size-3.5" data-icon="inline-start" />Restart</Button>
        </div>
      </div>

      <Tabs defaultValue="overview">
        <TabsList className="mb-4 bg-secondary border border-border">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="logs">Logs</TabsTrigger>
          <TabsTrigger value="stats">Stats</TabsTrigger>
          <TabsTrigger value="env">Environment</TabsTrigger>
          <TabsTrigger value="volumes">Volumes</TabsTrigger>
          <TabsTrigger value="terminal" className="flex items-center gap-1.5">
            <TerminalIcon className="size-3" />Terminal
          </TabsTrigger>
        </TabsList>

        {/* Overview */}
        <TabsContent value="overview">
          <Card className="glass border-border">
            <CardContent className="pt-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  {[
                    ['Container Name', container.name],
                    ['Image', container.image],
                    ['Status', container.status],
                    ['Ports', container.ports || '—'],
                    ['Network', container.network],
                    ['Uptime', container.uptime],
                    ['CPU', `${container.cpu}%`],
                    ['Memory', `${container.memory}%`],
                    ['Project', container.project],
                  ].map(([label, value]) => (
                    <div key={label} className="flex items-center justify-between py-2 border-b border-border/40 last:border-0">
                      <span className="text-xs text-muted-foreground">{label}</span>
                      <span className="text-xs text-foreground font-medium font-mono">{value}</span>
                    </div>
                  ))}
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-3 uppercase tracking-wide font-medium">Real-time Stats</p>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: 'CPU', value: container.cpu, color: 'bg-primary', max: 100 },
                      { label: 'Memory', value: container.memory, color: 'bg-chart-2', max: 100 },
                    ].map(({ label, value, color, max }) => (
                      <div key={label} className="glass rounded-lg p-3">
                        <p className="text-xs text-muted-foreground mb-2">{label}</p>
                        <p className="text-2xl font-bold text-primary mb-2">{value}%</p>
                        <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                          <div
                            className={`h-full ${color} rounded-full transition-all`}
                            style={{ width: `${(value / max) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Logs */}
        <TabsContent value="logs">
          <Card className="glass border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Container Logs</CardTitle>
            </CardHeader>
            <CardContent className="px-0">
              <div className="terminal mx-5 rounded-lg p-4 h-80 overflow-y-auto">
                {containerLogs.map((line, i) => (
                  <p key={i} className="text-xs font-mono text-green-400 leading-relaxed">
                    {line}
                  </p>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Stats */}
        <TabsContent value="stats">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="glass border-border">
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">CPU Usage</CardTitle>
              </CardHeader>
              <CardContent className="px-2 pb-4">
                <ChartContainer config={{ value: { label: 'CPU %', color: 'var(--color-chart-1)' } }} className="h-44">
                  <AreaChart data={cpuHistory}>
                    <defs>
                      <linearGradient id="cCpu" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-chart-1)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="var(--color-chart-1)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="time" tick={{ fontSize: 9, fill: 'var(--color-muted-foreground)' }} tickLine={false} axisLine={false} interval={5} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 9, fill: 'var(--color-muted-foreground)' }} tickLine={false} axisLine={false} width={28} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Area type="monotone" dataKey="value" stroke="var(--color-chart-1)" fill="url(#cCpu)" strokeWidth={1.5} dot={false} />
                  </AreaChart>
                </ChartContainer>
              </CardContent>
            </Card>
            <Card className="glass border-border">
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Memory Usage</CardTitle>
              </CardHeader>
              <CardContent className="px-2 pb-4">
                <ChartContainer config={{ value: { label: 'RAM %', color: 'var(--color-chart-2)' } }} className="h-44">
                  <AreaChart data={memoryHistory}>
                    <defs>
                      <linearGradient id="cMem" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-chart-2)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="var(--color-chart-2)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="time" tick={{ fontSize: 9, fill: 'var(--color-muted-foreground)' }} tickLine={false} axisLine={false} interval={5} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 9, fill: 'var(--color-muted-foreground)' }} tickLine={false} axisLine={false} width={28} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Area type="monotone" dataKey="value" stroke="var(--color-chart-2)" fill="url(#cMem)" strokeWidth={1.5} dot={false} />
                  </AreaChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Environment Variables */}
        <TabsContent value="env">
          <Card className="glass border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Environment Variables</CardTitle>
            </CardHeader>
            <CardContent className="px-0 pb-2">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left text-xs text-muted-foreground font-medium py-2 px-5 uppercase tracking-wide">Key</th>
                    <th className="text-left text-xs text-muted-foreground font-medium py-2 px-3 uppercase tracking-wide">Value</th>
                  </tr>
                </thead>
                <tbody>
                  {envVars.map((ev) => (
                    <tr key={ev.key} className="border-b border-border/40 hover:bg-secondary/30">
                      <td className="py-2.5 px-5 text-xs font-mono text-primary">{ev.key}</td>
                      <td className="py-2.5 px-3 text-xs font-mono text-muted-foreground">{ev.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Volumes */}
        <TabsContent value="volumes">
          <Card className="glass border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Mounted Volumes</CardTitle>
            </CardHeader>
            <CardContent className="px-0 pb-2">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    {['Source', 'Target', 'Mode'].map((h) => (
                      <th key={h} className="text-left text-xs text-muted-foreground font-medium py-2 px-5 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {containerVolumes.map((v, i) => (
                    <tr key={i} className="border-b border-border/40 hover:bg-secondary/30">
                      <td className="py-2.5 px-5 text-xs font-mono text-muted-foreground">{v.source}</td>
                      <td className="py-2.5 px-5 text-xs font-mono text-foreground">{v.target}</td>
                      <td className="py-2.5 px-5">
                        <span className={`text-xs px-2 py-0.5 rounded font-medium ${v.mode === 'ro' ? 'bg-secondary text-muted-foreground' : 'bg-primary/10 text-primary'}`}>
                          {v.mode}
                        </span>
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
              <p className="text-sm font-semibold text-foreground">Container Shell — <span className="font-mono text-primary">{container.name}</span></p>
              <p className="text-xs text-muted-foreground">Interactive shell inside the container. Try <span className="font-mono text-primary">env</span>, <span className="font-mono text-primary">ps</span>, <span className="font-mono text-primary">df</span>, or <span className="font-mono text-primary">uptime</span>.</p>
            </div>
            <ResourceTerminal mode="generic" defaultHeight={440} />
          </div>
        </TabsContent>
      </Tabs>
    </PageShell>
  )
}
