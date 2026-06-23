'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  FolderOpen,
  Container,
  Database,
  Zap,
  Archive,
  Globe,
  Cloud,
  Users,
  ShieldCheck,
  KeyRound,
  BarChart3,
  ScrollText,
  Settings,
  ServerCog,
  ChevronRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

const navItems = [
  { label: 'Dashboard', href: '/', icon: LayoutDashboard },
  { label: 'Projects', href: '/projects', icon: FolderOpen },
  { label: 'Containers', href: '/containers', icon: Container },
  { label: 'PostgreSQL', href: '/postgres', icon: Database },
  { label: 'Redis', href: '/redis', icon: Zap },
  { label: 'Object Storage', href: '/storage', icon: Archive },
  { label: 'Domains', href: '/domains', icon: Globe },
  { label: 'Tunnel', href: '/tunnel', icon: Cloud },
  { label: 'Users', href: '/users', icon: Users },
  { label: 'Authentication', href: '/auth', icon: ShieldCheck },
  { label: 'API Keys', href: '/api-keys', icon: KeyRound },
  { label: 'Metrics', href: '/metrics', icon: BarChart3 },
  { label: 'Logs', href: '/logs', icon: ScrollText },
  { label: 'Settings', href: '/settings', icon: Settings },
]

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <aside className="fixed left-0 top-0 h-screen w-56 flex flex-col border-r border-border bg-sidebar z-40">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 py-4 border-b border-border">
        <div className="size-7 rounded bg-primary flex items-center justify-center neon-glow">
          <ServerCog className="size-4 text-primary-foreground" />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-semibold text-foreground leading-tight">DevPlatform</span>
          <span className="text-xs text-muted-foreground leading-tight">Self-Hosted PaaS</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-2 px-2">
        <ul className="flex flex-col gap-0.5">
          {navItems.map(({ label, href, icon: Icon }) => {
            const active = href === '/' ? pathname === '/' : pathname.startsWith(href)
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={cn(
                    'flex items-center gap-2.5 px-3 py-2 rounded text-sm transition-all duration-150',
                    active
                      ? 'bg-accent text-accent-foreground font-medium neon-glow'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                  )}
                >
                  <Icon className={cn('size-4 shrink-0', active && 'text-primary')} />
                  <span className="truncate">{label}</span>
                  {active && <ChevronRight className="ml-auto size-3 text-primary opacity-60" />}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="border-t border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="size-7 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center">
            <span className="text-xs font-bold text-primary">AC</span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-medium text-foreground truncate">Alex Chen</span>
            <span className="text-xs text-muted-foreground truncate">Owner</span>
          </div>
        </div>
      </div>
    </aside>
  )
}
