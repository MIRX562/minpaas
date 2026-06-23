'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Maximize2, Minimize2, RotateCcw, Copy } from 'lucide-react'

// ── Command handlers per resource type ────────────────────────────────────────
type CommandHandler = (cmd: string, args: string[]) => string | string[]

const pgHandler: CommandHandler = (cmd, args) => {
  const full = [cmd, ...args].join(' ')
  if (cmd === 'psql' || full.includes('psql')) return [
    'psql (16.2)',
    'Type "help" for help.',
    '',
    'postgres=#',
  ]
  if (cmd === '\\l' || cmd === '\\list') return [
    '                              List of databases',
    ' Name         |  Owner   | Encoding | Collate | Ctype',
    '--------------+----------+----------+---------+------',
    ' shop_db      | postgres | UTF8     | C       | C',
    ' auth_db      | postgres | UTF8     | C       | C',
    ' analytics_db | postgres | UTF8     | C       | C',
    ' cms_db       | postgres | UTF8     | C       | C',
    '(4 rows)',
  ]
  if (cmd === '\\dt' || cmd === '\\d') return [
    '             List of relations',
    ' Schema |    Name    | Type  |  Owner',
    '--------+------------+-------+----------',
    ' public | users      | table | postgres',
    ' public | orders     | table | postgres',
    ' public | products   | table | postgres',
    ' public | sessions   | table | postgres',
    '(4 rows)',
  ]
  if (cmd.toLowerCase().startsWith('select') || full.toLowerCase().startsWith('select')) return [
    ' id | email                    | created_at',
    '----+--------------------------+----------------------------',
    '  1 | alice@example.com        | 2025-01-15 09:12:03.421+00',
    '  2 | bob@example.com          | 2025-02-03 14:22:11.089+00',
    '  3 | carol@example.com        | 2025-03-20 07:45:58.334+00',
    '(3 rows)',
  ]
  if (cmd === '\\du') return [
    '                  List of roles',
    ' Role name  |           Attributes',
    '------------+-------------------------------',
    ' postgres   | Superuser, Create role, ...',
    ' app_user   | ',
    ' readonly   | Cannot login',
  ]
  if (cmd === '\\q' || cmd === 'exit') return ['']
  if (cmd === 'help') return [
    'You are using psql, the command-line interface to PostgreSQL.',
    'Type:  \\copyright for distribution terms',
    '       \\h for help with SQL commands',
    '       \\? for help with psql commands',
    '       \\q to quit',
  ]
  return [`ERROR:  syntax error at or near "${cmd}"`, `LINE 1: ${full}`, '        ^']
}

const redisHandler: CommandHandler = (cmd, args) => {
  const upper = cmd.toUpperCase()
  if (cmd === 'redis-cli') return ['127.0.0.1:6379>']
  if (upper === 'PING') return ['PONG']
  if (upper === 'INFO') return [
    '# Server',
    'redis_version:7.2.3',
    'redis_mode:standalone',
    'os:Linux 5.15.0 x86_64',
    '',
    '# Memory',
    `used_memory_human:312.45M`,
    `maxmemory_human:512.00M`,
    '',
    '# Stats',
    'total_commands_processed:4829301',
    `keyspace_hits:3912400`,
    `keyspace_misses:916901`,
  ]
  if (upper === 'KEYS' || upper === 'SCAN') return [
    '1) "cache:products:list"',
    '2) "session:usr:abc123"',
    '3) "queue:email:pending"',
    '4) "lock:checkout:42"',
    '5) "rate:ip:192.168.1.1"',
  ]
  if (upper === 'DBSIZE') return ['(integer) 24831']
  if (upper === 'GET') {
    const key = args[0] ?? ''
    if (key.startsWith('session:')) return ['"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."']
    if (key.startsWith('cache:')) return ['"[{\\"id\\":1,\\"name\\":\\"Widget A\\"}]"']
    return ['(nil)']
  }
  if (upper === 'SET') return ['OK']
  if (upper === 'DEL') return ['(integer) 1']
  if (upper === 'TTL') return [`(integer) ${Math.floor(Math.random() * 3600)}`]
  if (upper === 'FLUSHDB') return ['OK']
  if (upper === 'CLIENT') return ['OK']
  if (upper === 'QUIT' || upper === 'EXIT') return ['OK']
  return [`(error) ERR unknown command '${cmd}', with args beginning with: ${args.join(' ')}`]
}

const mcHandler: CommandHandler = (cmd, args) => {
  const sub = args[0] ?? ''
  if (cmd === 'mc' && !sub) return [
    'mc - MinIO Client',
    '',
    'Usage: mc [flags] <subcommand>',
    '',
    'Subcommands: ls, cp, mv, rm, stat, cat, pipe, head, diff, find, mirror, ...',
  ]
  if (cmd === 'mc' && sub === 'ls') return [
    `[2025-06-10 08:14]   0B shop-assets/`,
    `[2025-06-12 11:20]   0B user-uploads/`,
    `[2025-06-15 14:05]   0B media-processed/`,
    `[2025-06-18 09:30]   0B backups/`,
  ]
  if (cmd === 'mc' && sub === 'stat') {
    const bucket = args[1] ?? 'shop-assets'
    return [
      `Name      : ${bucket}`,
      `Date      : 2025-06-10 08:14:00 UTC`,
      `Size      : 4.8 GiB`,
      `Type      : folder`,
      `Metadata  : x-amz-acl: private`,
    ]
  }
  if (cmd === 'mc' && sub === 'cp') return ['...copied 1 object']
  if (cmd === 'mc' && (sub === 'admin' || sub === 'config')) return [
    'AccessKey : dvp_minio_access_key_abc123',
    'SecretKey : ••••••••••••',
    'API       : s3v4',
    'URL       : https://minio.dev.example.com',
  ]
  if (cmd === 'mc' && sub === 'mb') return [`Bucket created successfully: local/${args[1]}`]
  if (cmd === 'mc' && sub === 'rb') return [`Removed: local/${args[1]}`]
  if (cmd === 'exit' || cmd === 'quit') return ['']
  return [`mc: <ERROR> Unable to run "${[cmd, ...args].join(' ')}" - check subcommand syntax`]
}

const traefikHandler: CommandHandler = (cmd, args) => {
  if (cmd === 'traefik' && !args.length) return [
    'traefik v3.1.2 — The Cloud Native Application Proxy',
    '',
    'Usage: traefik [command] [flags]',
    'Commands: version, healthcheck, start',
  ]
  if (cmd === 'traefik' && args[0] === 'version') return [
    'Version:      3.1.2',
    'Codename:     bouncinbubbles',
    'Go version:   go1.22.4',
    'Built:        2025-05-30T14:22:00Z',
    'OS/Arch:      linux/amd64',
  ]
  if (cmd === 'traefik' && args[0] === 'healthcheck') return ['OK']
  if (cmd === 'curl' && args.includes('/api/rawdata')) return [
    '{"routers":{"shop@docker":{"entryPoints":["websecure"],"service":"shop","rule":"Host(`shop.dev.example.com`)"},"api@docker":{"entryPoints":["websecure"],"service":"api","rule":"Host(`api.dev.example.com`)"}}}'
  ]
  if (cmd === 'curl' && args.includes('/ping')) return ['OK']
  if (cmd === 'curl' && args.includes('/metrics')) return [
    '# TYPE traefik_entrypoint_requests_total counter',
    'traefik_entrypoint_requests_total{code="200",entrypoint="websecure",method="GET"} 48293',
    'traefik_entrypoint_requests_total{code="404",entrypoint="websecure",method="GET"} 124',
  ]
  if (cmd === 'ps' || cmd === 'top') return [
    'PID  USER     COMMAND',
    '  1  root     traefik --configFile=/etc/traefik/traefik.yml',
  ]
  if (cmd === 'cat') return [`cat: no such file: ${args[0] ?? ''}`]
  if (cmd === 'exit') return ['']
  return [`bash: ${cmd}: command not found`]
}

const genericHandler: CommandHandler = (cmd, args) => {
  if (cmd === 'ls') return ['app  bin  dev  etc  home  lib  proc  tmp  usr  var']
  if (cmd === 'pwd') return ['/app']
  if (cmd === 'whoami') return ['root']
  if (cmd === 'hostname') return ['container-' + Math.random().toString(36).slice(2, 9)]
  if (cmd === 'date') return [new Date().toUTCString()]
  if (cmd === 'env') return [
    'PATH=/usr/local/sbin:/usr/local/bin:/usr/bin:/bin',
    'HOSTNAME=container-abc123',
    'DATABASE_URL=postgres://postgres@postgres:5432/shop_db',
    'REDIS_URL=redis://redis-primary:6379',
    'NODE_ENV=production',
    'PORT=3000',
  ]
  if (cmd === 'ps' || cmd === 'top') return [
    '  PID USER     COMMAND',
    '    1 root     node /app/server.js',
    '   42 root     /bin/sh',
  ]
  if (cmd === 'df') return [
    'Filesystem      Size  Used Avail Use%',
    'overlay          40G   12G   26G  32%',
    'tmpfs            64M     0   64M   0%',
  ]
  if (cmd === 'uptime') return [`up ${Math.floor(Math.random() * 48)} hours, load average: 0.42, 0.38, 0.35`]
  if (cmd.startsWith('echo')) return [[cmd, ...args].join(' ').slice(5)]
  if (cmd === 'exit' || cmd === 'quit') return ['']
  if (cmd === 'help') return ['Supported: ls, pwd, whoami, hostname, date, env, ps, df, uptime, echo']
  return [`bash: ${cmd}: command not found`]
}

// ── Exported types ─────────────────────────────────────────────────────────────
export type TerminalMode = 'postgres' | 'redis' | 'storage' | 'traefik' | 'generic'

interface TerminalLine {
  type: 'input' | 'output' | 'info' | 'error'
  text: string
}

const PROMPTS: Record<TerminalMode, string> = {
  postgres: 'postgres=# ',
  redis: '127.0.0.1:6379> ',
  storage: '/ # ',
  traefik: '/ # ',
  generic: '$ ',
}

const WELCOME: Record<TerminalMode, string[]> = {
  postgres: ['Connected to PostgreSQL 16.2', 'Type \\l to list databases, \\dt to list tables, \\q to quit.', ''],
  redis: ['Connected to Redis 7.2.3 at 127.0.0.1:6379', 'Type PING to test, KEYS * to list, QUIT to exit.', ''],
  storage: ['MinIO Client (mc) ready — endpoint: https://minio.dev.example.com', 'Type `mc ls` to list buckets, `mc stat local/bucket` for details.', ''],
  traefik: ['Connected to Traefik container shell', 'Type `traefik version`, `traefik healthcheck`, or `curl http://localhost:8080/ping`.', ''],
  generic: ['Connected to container shell', 'Type `help` for available commands.', ''],
}

// ── Main Component ─────────────────────────────────────────────────────────────
interface ResourceTerminalProps {
  mode: TerminalMode
  className?: string
  defaultHeight?: number
}

export function ResourceTerminal({ mode, className, defaultHeight = 320 }: ResourceTerminalProps) {
  const prompt = PROMPTS[mode]
  const [lines, setLines] = useState<TerminalLine[]>(() =>
    WELCOME[mode].map((text) => ({ type: 'info' as const, text }))
  )
  const [input, setInput] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [histIdx, setHistIdx] = useState(-1)
  const [expanded, setExpanded] = useState(false)

  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [lines])

  const run = useCallback((raw: string) => {
    const trimmed = raw.trim()
    if (!trimmed) return

    const [cmd, ...args] = trimmed.split(/\s+/)

    const handler =
      mode === 'postgres' ? pgHandler :
      mode === 'redis' ? redisHandler :
      mode === 'storage' ? mcHandler :
      mode === 'traefik' ? traefikHandler :
      genericHandler

    // Also let generic handle non-mode-specific commands
    let result = handler(cmd, args)
    if (!Array.isArray(result)) result = [result]

    // Fall through to generic for shared commands
    const genericResult = genericHandler(cmd, args)
    const isUnknown = result[0]?.includes('command not found') || result[0]?.includes('ERROR') || result[0]?.includes('(error)')
    const hasGeneric = !genericResult[0]?.includes('command not found')
    const finalResult = (isUnknown && hasGeneric && mode !== 'postgres' && mode !== 'redis') ? genericResult : result

    setLines((prev) => [
      ...prev,
      { type: 'input', text: `${prompt}${trimmed}` },
      ...finalResult.map((t) => ({ type: (t.startsWith('ERROR') || t.startsWith('(error)') || t.startsWith('bash:') || t.startsWith('mc: <')) ? 'error' as const : 'output' as const, text: t })),
    ])
    setHistory((prev) => [trimmed, ...prev.slice(0, 49)])
    setHistIdx(-1)
  }, [mode, prompt])

  const handleKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      run(input)
      setInput('')
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      const next = Math.min(histIdx + 1, history.length - 1)
      setHistIdx(next)
      setInput(history[next] ?? '')
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      const next = Math.max(histIdx - 1, -1)
      setHistIdx(next)
      setInput(next === -1 ? '' : history[next] ?? '')
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault()
      setLines([])
    }
  }

  function handleClear() {
    setLines([])
  }

  function handleCopy() {
    const text = lines.map((l) => l.text).join('\n')
    navigator.clipboard.writeText(text).catch(() => {})
  }

  const height = expanded ? 520 : defaultHeight

  return (
    <div className={cn('rounded-lg border border-border overflow-hidden flex flex-col', className)}>
      {/* Toolbar */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#0d0d0d] border-b border-border shrink-0">
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            <span className="size-2.5 rounded-full bg-red-500/70" />
            <span className="size-2.5 rounded-full bg-yellow-500/70" />
            <span className="size-2.5 rounded-full bg-green-500/70" />
          </div>
          <span className="text-[10px] font-mono text-muted-foreground ml-1">
            {mode === 'postgres' ? 'psql' : mode === 'redis' ? 'redis-cli' : mode === 'storage' ? 'mc' : mode === 'traefik' ? 'cloudflared' : 'bash'}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="size-5 text-muted-foreground hover:text-foreground" onClick={handleCopy} title="Copy output">
            <Copy className="size-3" />
          </Button>
          <Button variant="ghost" size="icon" className="size-5 text-muted-foreground hover:text-foreground" onClick={handleClear} title="Clear (Ctrl+L)">
            <RotateCcw className="size-3" />
          </Button>
          <Button variant="ghost" size="icon" className="size-5 text-muted-foreground hover:text-foreground" onClick={() => setExpanded((v) => !v)} title={expanded ? 'Collapse' : 'Expand'}>
            {expanded ? <Minimize2 className="size-3" /> : <Maximize2 className="size-3" />}
          </Button>
        </div>
      </div>

      {/* Output */}
      <div
        className="flex-1 overflow-y-auto bg-[#0a0a0a] p-3 font-mono text-xs leading-relaxed cursor-text"
        style={{ height }}
        onClick={() => inputRef.current?.focus()}
      >
        {lines.map((line, i) => (
          <div key={i} className={cn(
            'whitespace-pre-wrap break-all',
            line.type === 'input' && 'text-foreground',
            line.type === 'output' && 'text-green-400/90',
            line.type === 'info' && 'text-muted-foreground',
            line.type === 'error' && 'text-red-400',
          )}>
            {line.text || '\u00a0'}
          </div>
        ))}

        {/* Active input line */}
        <div className="flex items-center text-foreground mt-0.5">
          <span className="text-primary shrink-0">{prompt}</span>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            className="flex-1 bg-transparent outline-none caret-primary text-foreground min-w-0"
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            aria-label="Terminal input"
          />
        </div>
        <div ref={bottomRef} />
      </div>
    </div>
  )
}
