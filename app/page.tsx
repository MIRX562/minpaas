'use client'

import { PageShell } from '@/components/layout/page-shell'
import { StatCard } from '@/components/ui/stat-card'
import { StatusBadge } from '@/components/ui/status-badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, LineChart, Line } from 'recharts'
import { Cpu, MemoryStick, HardDrive, Container, FolderOpen, Database, Zap, Archive, Activity } from 'lucide-react'
import { systemStats, cpuHistory, memoryHistory, containerHistory, recentActivity } from '@/lib/mock-data'

const chartConfig = {
  value: { label: 'Value', color: 'var(--color-chart-1)' },
}

export default function DashboardPage() {
  return (
    <PageShell title="Dashboard" subtitle="System overview and recent activity">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <StatCard title="CPU Usage" value={systemStats.cpu} unit="%" icon={Cpu} accent trend={3} />
        <StatCard title="RAM Usage" value={systemStats.ram} unit="%" icon={MemoryStick} trend={-2} />
        <StatCard title="Disk Usage" value={systemStats.disk} unit="%" icon={HardDrive} trend={1} />
        <StatCard title="Containers" value={systemStats.activeContainers} icon={Container} accent />
        <StatCard title="Projects" value={systemStats.runningProjects} icon={FolderOpen} />
        <StatCard title="Databases" value={systemStats.databases} icon={Database} />
        <StatCard title="Redis Memory" value={systemStats.redisMemoryMB} unit="MB" icon={Zap} trend={5} />
        <StatCard title="MinIO Storage" value={systemStats.minioStorageGB} unit="GB" icon={Archive} trend={8} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="glass border-border">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-2">
              <Cpu className="size-3.5 text-primary" /> CPU History
            </CardTitle>
          </CardHeader>
          <CardContent className="px-2 pb-4">
            <ChartContainer config={chartConfig} className="h-32">
              <AreaChart data={cpuHistory}>
                <defs>
                  <linearGradient id="cpuGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-chart-1)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--color-chart-1)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="time" tick={{ fontSize: 9, fill: 'var(--color-muted-foreground)' }} tickLine={false} axisLine={false} interval={7} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 9, fill: 'var(--color-muted-foreground)' }} tickLine={false} axisLine={false} width={28} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area type="monotone" dataKey="value" stroke="var(--color-chart-1)" fill="url(#cpuGrad)" strokeWidth={1.5} dot={false} />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="glass border-border">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-2">
              <MemoryStick className="size-3.5 text-chart-2" /> Memory History
            </CardTitle>
          </CardHeader>
          <CardContent className="px-2 pb-4">
            <ChartContainer config={{ value: { label: 'RAM %', color: 'var(--color-chart-2)' } }} className="h-32">
              <AreaChart data={memoryHistory}>
                <defs>
                  <linearGradient id="memGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-chart-2)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--color-chart-2)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="time" tick={{ fontSize: 9, fill: 'var(--color-muted-foreground)' }} tickLine={false} axisLine={false} interval={7} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 9, fill: 'var(--color-muted-foreground)' }} tickLine={false} axisLine={false} width={28} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area type="monotone" dataKey="value" stroke="var(--color-chart-2)" fill="url(#memGrad)" strokeWidth={1.5} dot={false} />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="glass border-border">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-2">
              <Container className="size-3.5 text-chart-3" /> Container Count
            </CardTitle>
          </CardHeader>
          <CardContent className="px-2 pb-4">
            <ChartContainer config={{ value: { label: 'Containers', color: 'var(--color-chart-3)' } }} className="h-32">
              <LineChart data={containerHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="time" tick={{ fontSize: 9, fill: 'var(--color-muted-foreground)' }} tickLine={false} axisLine={false} interval={7} />
                <YAxis domain={[10, 22]} tick={{ fontSize: 9, fill: 'var(--color-muted-foreground)' }} tickLine={false} axisLine={false} width={28} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line type="monotone" dataKey="value" stroke="var(--color-chart-3)" strokeWidth={1.5} dot={false} />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <Card className="glass border-border">
        <CardHeader className="pb-3 pt-4 px-5">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Activity className="size-4 text-primary" /> Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent className="px-0 pb-2">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-xs text-muted-foreground font-medium py-2 px-5 uppercase tracking-wide">Event</th>
                <th className="text-left text-xs text-muted-foreground font-medium py-2 px-3 uppercase tracking-wide hidden sm:table-cell">Severity</th>
                <th className="text-right text-xs text-muted-foreground font-medium py-2 px-5 uppercase tracking-wide">Time</th>
              </tr>
            </thead>
            <tbody>
              {recentActivity.map((item) => (
                <tr key={item.id} className="border-b border-border/40 hover:bg-secondary/40 transition-colors">
                  <td className="py-2.5 px-5">
                    <span className="text-xs text-foreground">{item.message}</span>
                  </td>
                  <td className="py-2.5 px-3 hidden sm:table-cell">
                    <StatusBadge status={item.severity as 'success' | 'info' | 'warning'} label={item.severity} />
                  </td>
                  <td className="py-2.5 px-5 text-right">
                    <span className="text-xs text-muted-foreground">{item.time}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </PageShell>
  )
}
