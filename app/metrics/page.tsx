'use client'

import { PageShell } from '@/components/layout/page-shell'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  BarChart, Bar, LineChart, Line, ResponsiveContainer,
} from 'recharts'
import { cpuHistory, memoryHistory, networkMetrics, diskMetrics, containerHistory } from '@/lib/mock-data'
import { Cpu, MemoryStick, Network, HardDrive, Container } from 'lucide-react'

const sections = [
  {
    title: 'CPU Usage',
    icon: Cpu,
    iconColor: 'text-primary',
    data: cpuHistory,
    color: 'var(--color-chart-1)',
    gradId: 'mCpu',
    label: 'CPU %',
    domain: [0, 100] as [number, number],
  },
  {
    title: 'Memory Usage',
    icon: MemoryStick,
    iconColor: 'text-chart-2',
    data: memoryHistory,
    color: 'var(--color-chart-2)',
    gradId: 'mMem',
    label: 'RAM %',
    domain: [0, 100] as [number, number],
  },
  {
    title: 'Disk Usage',
    icon: HardDrive,
    iconColor: 'text-chart-4',
    data: diskMetrics,
    color: 'var(--color-chart-4)',
    gradId: 'mDisk',
    label: 'Disk %',
    domain: [0, 100] as [number, number],
  },
  {
    title: 'Container Count',
    icon: Container,
    iconColor: 'text-chart-3',
    data: containerHistory,
    color: 'var(--color-chart-3)',
    gradId: 'mCont',
    label: 'Containers',
    domain: [10, 22] as [number, number],
  },
]

export default function MetricsPage() {
  return (
    <PageShell title="Metrics" subtitle="System performance over the last 2 hours">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {sections.map(({ title, icon: Icon, iconColor, data, color, gradId, label, domain }) => (
          <Card key={title} className="glass border-border">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                <Icon className={`size-3.5 ${iconColor}`} /> {title}
              </CardTitle>
            </CardHeader>
            <CardContent className="px-2 pb-4">
              <ChartContainer config={{ value: { label, color } }} className="h-44">
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={color} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="time" tick={{ fontSize: 9, fill: 'var(--color-muted-foreground)' }} tickLine={false} axisLine={false} interval={5} />
                  <YAxis domain={domain} tick={{ fontSize: 9, fill: 'var(--color-muted-foreground)' }} tickLine={false} axisLine={false} width={28} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area type="monotone" dataKey="value" stroke={color} fill={`url(#${gradId})`} strokeWidth={1.5} dot={false} />
                </AreaChart>
              </ChartContainer>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Network Traffic */}
      <Card className="glass border-border">
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-2">
            <Network className="size-3.5 text-primary" /> Network Traffic (MB/s)
          </CardTitle>
        </CardHeader>
        <CardContent className="px-2 pb-4">
          <ChartContainer
            config={{
              ingress: { label: 'Ingress MB/s', color: 'var(--color-chart-1)' },
              egress: { label: 'Egress MB/s', color: 'var(--color-chart-2)' },
            }}
            className="h-52"
          >
            <BarChart data={networkMetrics}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="time" tick={{ fontSize: 9, fill: 'var(--color-muted-foreground)' }} tickLine={false} axisLine={false} interval={5} />
              <YAxis tick={{ fontSize: 9, fill: 'var(--color-muted-foreground)' }} tickLine={false} axisLine={false} width={28} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="ingress" fill="var(--color-chart-1)" radius={[2, 2, 0, 0]} opacity={0.8} />
              <Bar dataKey="egress" fill="var(--color-chart-2)" radius={[2, 2, 0, 0]} opacity={0.8} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </PageShell>
  )
}
