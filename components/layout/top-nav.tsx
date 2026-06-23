'use client'

import { Bell, Search, ChevronDown, Settings, LogOut, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface TopNavProps {
  title: string
  subtitle?: string
}

export function TopNav({ title, subtitle }: TopNavProps) {
  return (
    <header className="sticky top-0 z-30 h-14 flex items-center gap-4 border-b border-border bg-background/90 backdrop-blur px-6">
      <div className="flex-1 flex flex-col">
        <h1 className="text-sm font-semibold text-foreground leading-tight">{title}</h1>
        {subtitle && <p className="text-xs text-muted-foreground leading-tight">{subtitle}</p>}
      </div>

      {/* Search */}
      <div className="relative hidden md:flex items-center">
        <Search className="absolute left-3 size-3.5 text-muted-foreground" />
        <Input
          placeholder="Search..."
          className="pl-8 h-8 w-52 text-xs bg-secondary border-border focus-visible:ring-primary"
        />
      </div>

      {/* Notifications */}
      <Button variant="ghost" size="icon" className="relative size-8 text-muted-foreground hover:text-foreground">
        <Bell className="size-4" />
        <span className="absolute top-1 right-1 size-2 rounded-full bg-primary" />
      </Button>

      {/* User menu */}
      <DropdownMenu>
        <DropdownMenuTrigger className="flex items-center gap-2 h-8 px-2 rounded text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors outline-none">
          <div className="size-6 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center">
            <span className="text-xs font-bold text-primary">AC</span>
          </div>
          <span className="text-xs hidden sm:block">Alex Chen</span>
          <ChevronDown className="size-3" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem>
            <User className="size-3.5" />
            Profile
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Settings className="size-3.5" />
            Settings
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="text-destructive">
            <LogOut className="size-3.5" />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}
