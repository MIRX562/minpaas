'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Copy, Check, ChevronDown, ChevronUp } from 'lucide-react'
import { cn } from '@/lib/utils'

interface RawConfigViewerProps {
  filename: string
  content: string
  language?: 'yaml' | 'toml' | 'conf' | 'env' | 'json' | 'ini'
  defaultCollapsed?: boolean
  className?: string
}

// Very lightweight token-level syntax coloring via regex substitution
function tokenize(line: string, lang: string): React.ReactNode {
  // Comment lines
  if (/^\s*#/.test(line) || /^\s*;/.test(line)) {
    return <span className="text-muted-foreground/60 italic">{line}</span>
  }
  // Section headers [section] (ini/conf)
  if (/^\s*\[.+\]/.test(line)) {
    return <span className="text-chart-3 font-semibold">{line}</span>
  }
  // Key = value or key: value
  const kvMatch = line.match(/^(\s*)([\w.\-/]+)(\s*[:=]\s*)(.*)$/)
  if (kvMatch) {
    const [, indent, key, sep, val] = kvMatch
    const isKeyword = /^(true|false|yes|no|on|off|null|none)$/i.test(val.trim())
    const isNumber = /^\d[\d.]*$/.test(val.trim())
    const isString = /^["']/.test(val.trim())
    const valColor =
      isKeyword ? 'text-chart-2' :
      isNumber ? 'text-chart-3' :
      isString ? 'text-green-400' :
      'text-foreground'
    return (
      <>
        {indent}
        <span className="text-primary/90">{key}</span>
        <span className="text-muted-foreground">{sep}</span>
        <span className={valColor}>{val}</span>
      </>
    )
  }
  // YAML list items
  if (/^\s*-\s/.test(line)) {
    return (
      <>
        <span className="text-muted-foreground">{line.match(/^(\s*-\s)/)?.[1]}</span>
        <span className="text-foreground">{line.replace(/^\s*-\s/, '')}</span>
      </>
    )
  }
  return <span className="text-foreground">{line}</span>
}

export function RawConfigViewer({ filename, content, language = 'conf', defaultCollapsed = false, className }: RawConfigViewerProps) {
  const [copied, setCopied] = useState(false)
  const [collapsed, setCollapsed] = useState(defaultCollapsed)

  const lines = content.split('\n')

  function handleCopy() {
    navigator.clipboard.writeText(content).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className={cn('rounded-lg border border-border overflow-hidden', className)}>
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#0d0d0d] border-b border-border">
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            <span className="size-2.5 rounded-full bg-border" />
            <span className="size-2.5 rounded-full bg-border" />
            <span className="size-2.5 rounded-full bg-border" />
          </div>
          <span className="text-[10px] font-mono text-muted-foreground ml-1">{filename}</span>
          <span className="text-[9px] px-1.5 py-0.5 rounded bg-secondary text-muted-foreground/70 uppercase tracking-wide">{language}</span>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="size-5 text-muted-foreground hover:text-foreground" onClick={handleCopy}>
            {copied ? <Check className="size-3 text-primary" /> : <Copy className="size-3" />}
          </Button>
          <Button variant="ghost" size="icon" className="size-5 text-muted-foreground hover:text-foreground" onClick={() => setCollapsed((v) => !v)}>
            {collapsed ? <ChevronDown className="size-3" /> : <ChevronUp className="size-3" />}
          </Button>
        </div>
      </div>

      {/* Content */}
      {!collapsed && (
        <div className="overflow-x-auto bg-[#0a0a0a]">
          <table className="w-full text-xs font-mono leading-relaxed">
            <tbody>
              {lines.map((line, i) => (
                <tr key={i} className="hover:bg-white/[0.02]">
                  <td className="select-none text-right pr-4 pl-3 py-0 text-muted-foreground/40 w-10 border-r border-border/30">
                    {i + 1}
                  </td>
                  <td className="pl-4 pr-3 py-0 whitespace-pre">
                    {tokenize(line, language)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
