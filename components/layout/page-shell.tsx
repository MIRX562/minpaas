import { AppSidebar } from './app-sidebar'
import { TopNav } from './top-nav'

interface PageShellProps {
  title: string
  subtitle?: string
  children: React.ReactNode
}

export function PageShell({ title, subtitle, children }: PageShellProps) {
  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar />
      <div className="flex-1 flex flex-col ml-56">
        <TopNav title={title} subtitle={subtitle} />
        <main className="flex-1 p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
