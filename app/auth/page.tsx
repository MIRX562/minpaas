'use client'

import { useState } from 'react'
import { PageShell } from '@/components/layout/page-shell'
import { StatCard } from '@/components/ui/stat-card'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { FormField, FormInput } from '@/components/dialogs/form-field'
import { ConfirmDeleteDialog } from '@/components/dialogs/confirm-delete-dialog'
import { userSessions } from '@/lib/mock-data'
import {
  ShieldCheck,
  KeyRound,
  Monitor,
  LogOut,
  Lock,
  Clock,
  Eye,
  EyeOff,
  AlertTriangle,
  CheckCircle2,
  Users,
} from 'lucide-react'

type Session = typeof userSessions[0]

export default function AuthPage() {
  // Password policy
  const [minLength, setMinLength]       = useState('12')
  const [requireSymbol, setRequireSymbol] = useState(true)
  const [requireNumber, setRequireNumber] = useState(true)
  const [requireUpper, setRequireUpper]   = useState(true)
  const [sessionTimeout, setSessionTimeout] = useState('24')
  const [maxSessions, setMaxSessions]     = useState('5')
  const [lockoutAfter, setLockoutAfter]   = useState('5')

  // Active sessions
  const [sessions, setSessions] = useState<Session[]>(userSessions)
  const [revokeTarget, setRevokeTarget] = useState<Session | null>(null)

  // Change password form
  const [currentPw, setCurrentPw]   = useState('')
  const [newPw, setNewPw]           = useState('')
  const [confirmPw, setConfirmPw]   = useState('')
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew]         = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [pwSaved, setPwSaved]         = useState(false)

  function revokeSession() {
    if (!revokeTarget) return
    setSessions((prev) => prev.filter((s) => s.id !== revokeTarget.id))
    setRevokeTarget(null)
  }

  function revokeAllOthers() {
    setSessions((prev) => prev.filter((s) => s.current))
  }

  const pwStrength = (() => {
    if (newPw.length === 0) return null
    let score = 0
    if (newPw.length >= 12)        score++
    if (/[A-Z]/.test(newPw))       score++
    if (/[0-9]/.test(newPw))       score++
    if (/[^A-Za-z0-9]/.test(newPw)) score++
    if (score <= 1) return { label: 'Weak',   color: 'bg-destructive', width: 'w-1/4' }
    if (score === 2) return { label: 'Fair',   color: 'bg-yellow-500',  width: 'w-2/4' }
    if (score === 3) return { label: 'Good',   color: 'bg-chart-3',     width: 'w-3/4' }
    return              { label: 'Strong', color: 'bg-primary',      width: 'w-full' }
  })()

  const pwMismatch = confirmPw.length > 0 && newPw !== confirmPw
  const canSavePw  = currentPw.length > 0 && newPw.length >= 8 && newPw === confirmPw

  function handleSavePw() {
    if (!canSavePw) return
    setPwSaved(true)
    setCurrentPw(''); setNewPw(''); setConfirmPw('')
    setTimeout(() => setPwSaved(false), 3000)
  }

  return (
    <PageShell title="Authentication" subtitle="Local account management, password policy, and session control">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <StatCard title="Active Sessions"   value={sessions.length}   icon={Monitor} />
        <StatCard title="Session TTL"       value={`${sessionTimeout}h`} icon={Clock} />
        <StatCard title="Min Password Len"  value={minLength}         icon={Lock} />
        <StatCard title="Lockout Threshold" value={`${lockoutAfter} tries`} icon={ShieldCheck} accent />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">

        {/* Password Policy */}
        <Card className="glass border-border">
          <CardHeader className="pt-4 pb-3 px-5">
            <CardTitle className="text-sm flex items-center gap-2">
              <Lock className="size-4 text-primary" />
              Password Policy
            </CardTitle>
            <CardDescription className="text-xs">Applied to all local user accounts on this platform</CardDescription>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Minimum length" hint="characters">
                  <FormInput
                    type="number" min="6" max="64"
                    value={minLength}
                    onChange={(e) => setMinLength(e.target.value)}
                  />
                </FormField>
                <FormField label="Lockout after" hint="failed attempts">
                  <FormInput
                    type="number" min="1" max="20"
                    value={lockoutAfter}
                    onChange={(e) => setLockoutAfter(e.target.value)}
                  />
                </FormField>
              </div>
              <Separator />
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-foreground">Require uppercase letter</p>
                    <p className="text-xs text-muted-foreground mt-0.5">At least one A–Z character</p>
                  </div>
                  <Switch checked={requireUpper} onCheckedChange={setRequireUpper} />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-foreground">Require number</p>
                    <p className="text-xs text-muted-foreground mt-0.5">At least one 0–9 digit</p>
                  </div>
                  <Switch checked={requireNumber} onCheckedChange={setRequireNumber} />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-foreground">Require symbol</p>
                    <p className="text-xs text-muted-foreground mt-0.5">At least one special character</p>
                  </div>
                  <Switch checked={requireSymbol} onCheckedChange={setRequireSymbol} />
                </div>
              </div>
              <Separator />
              <div className="flex items-end justify-between gap-2">
                <div className="flex flex-col gap-1">
                  <p className="text-xs font-medium text-foreground">Current policy summary</p>
                  <p className="text-xs text-muted-foreground">
                    Min {minLength} chars
                    {requireUpper  && ', uppercase'}
                    {requireNumber && ', number'}
                    {requireSymbol && ', symbol'}
                  </p>
                </div>
                <Badge variant="outline" className="text-xs shrink-0">Active</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Session Settings */}
        <Card className="glass border-border">
          <CardHeader className="pt-4 pb-3 px-5">
            <CardTitle className="text-sm flex items-center gap-2">
              <Clock className="size-4 text-chart-2" />
              Session Settings
            </CardTitle>
            <CardDescription className="text-xs">Control how user sessions are created and expired</CardDescription>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Session timeout" hint="idle hours before expiry">
                  <FormInput
                    type="number" min="1" max="720"
                    value={sessionTimeout}
                    onChange={(e) => setSessionTimeout(e.target.value)}
                  />
                </FormField>
                <FormField label="Max concurrent sessions" hint="per user account">
                  <FormInput
                    type="number" min="1" max="20"
                    value={maxSessions}
                    onChange={(e) => setMaxSessions(e.target.value)}
                  />
                </FormField>
              </div>
              <Separator />
              <div className="flex flex-col gap-2 rounded-lg border border-border bg-secondary/30 p-3">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Current session rules</p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                  <span className="text-muted-foreground">Timeout</span>
                  <span className="text-foreground font-mono">{sessionTimeout}h idle</span>
                  <span className="text-muted-foreground">Max per user</span>
                  <span className="text-foreground font-mono">{maxSessions} sessions</span>
                  <span className="text-muted-foreground">Login method</span>
                  <span className="text-foreground">Username + password</span>
                  <span className="text-muted-foreground">Token type</span>
                  <span className="text-foreground">HTTP-only cookie</span>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/5 p-3 text-xs text-muted-foreground">
                <Users className="size-3.5 text-primary shrink-0" />
                Only local accounts are supported. External identity providers are disabled.
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Change Password */}
      <Card className="glass border-border mb-4">
        <CardHeader className="pt-4 pb-3 px-5">
          <CardTitle className="text-sm flex items-center gap-2">
            <KeyRound className="size-4 text-chart-3" />
            Change Password
          </CardTitle>
          <CardDescription className="text-xs">Update the password for the currently logged-in admin account</CardDescription>
        </CardHeader>
        <CardContent className="px-5 pb-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField label="Current password" required>
              <div className="relative">
                <FormInput
                  type={showCurrent ? 'text' : 'password'}
                  placeholder="••••••••••••"
                  value={currentPw}
                  onChange={(e) => setCurrentPw(e.target.value)}
                  className="pr-8"
                />
                <button
                  type="button"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  onClick={() => setShowCurrent((v) => !v)}
                >
                  {showCurrent ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                </button>
              </div>
            </FormField>

            <FormField label="New password" required hint={pwStrength ? `Strength: ${pwStrength.label}` : undefined}>
              <div className="relative">
                <FormInput
                  type={showNew ? 'text' : 'password'}
                  placeholder="••••••••••••"
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  className="pr-8"
                />
                <button
                  type="button"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  onClick={() => setShowNew((v) => !v)}
                >
                  {showNew ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                </button>
              </div>
              {pwStrength && (
                <div className="h-1 w-full rounded-full bg-secondary mt-1 overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-300 ${pwStrength.color} ${pwStrength.width}`} />
                </div>
              )}
            </FormField>

            <FormField
              label="Confirm new password"
              required
              hint={pwMismatch ? 'Passwords do not match' : undefined}
            >
              <div className="relative">
                <FormInput
                  type={showConfirm ? 'text' : 'password'}
                  placeholder="••••••••••••"
                  value={confirmPw}
                  onChange={(e) => setConfirmPw(e.target.value)}
                  className={`pr-8 ${pwMismatch ? 'border-destructive focus:ring-destructive' : ''}`}
                />
                <button
                  type="button"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  onClick={() => setShowConfirm((v) => !v)}
                >
                  {showConfirm ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                </button>
              </div>
              {pwMismatch && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertTriangle className="size-3" /> Passwords do not match
                </p>
              )}
            </FormField>
          </div>

          <div className="flex items-center gap-3 mt-4">
            <Button
              size="sm"
              className="neon-glow"
              disabled={!canSavePw}
              onClick={handleSavePw}
            >
              <Lock className="size-3.5" data-icon="inline-start" />
              Update Password
            </Button>
            {pwSaved && (
              <span className="flex items-center gap-1 text-xs text-primary">
                <CheckCircle2 className="size-3.5" /> Password updated successfully
              </span>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Active Sessions */}
      <Card className="glass border-border">
        <CardHeader className="pt-4 pb-3 px-5 flex-row items-center justify-between">
          <div>
            <CardTitle className="text-sm flex items-center gap-2">
              <Monitor className="size-4 text-chart-4" />
              Active Sessions
            </CardTitle>
            <CardDescription className="text-xs mt-0.5">{sessions.length} session{sessions.length !== 1 ? 's' : ''} active across all devices</CardDescription>
          </div>
          {sessions.filter((s) => !s.current).length > 0 && (
            <Button
              variant="outline" size="sm"
              className="text-xs text-destructive border-destructive/30 hover:bg-destructive/10 h-7"
              onClick={revokeAllOthers}
            >
              <LogOut className="size-3" data-icon="inline-start" />
              Revoke all others
            </Button>
          )}
        </CardHeader>
        <CardContent className="px-0 pb-2">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                {['Device', 'IP Address', 'Location', 'Created', ''].map((h, i) => (
                  <th key={i} className="text-left text-xs text-muted-foreground font-medium py-2 px-5 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sessions.map((s) => (
                <tr key={s.id} className="border-b border-border/40 hover:bg-secondary/30 transition-colors">
                  <td className="py-2.5 px-5">
                    <div className="flex items-center gap-2">
                      <Monitor className="size-3.5 text-muted-foreground shrink-0" />
                      <span className="text-xs text-foreground">{s.device}</span>
                      {s.current && <Badge className="text-xs py-0 px-1.5 h-4">Current</Badge>}
                    </div>
                  </td>
                  <td className="py-2.5 px-5 text-xs font-mono text-muted-foreground">{s.ip}</td>
                  <td className="py-2.5 px-5 text-xs text-muted-foreground">{s.location}</td>
                  <td className="py-2.5 px-5 text-xs text-muted-foreground">{s.created}</td>
                  <td className="py-2.5 px-5">
                    {!s.current && (
                      <Button
                        variant="ghost" size="sm"
                        className="h-6 px-2 text-xs text-destructive hover:text-destructive gap-1"
                        onClick={() => setRevokeTarget(s)}
                      >
                        <LogOut className="size-3" />
                        Revoke
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
              {sessions.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-xs text-muted-foreground">No active sessions</td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <ConfirmDeleteDialog
        open={!!revokeTarget}
        onOpenChange={(v) => !v && setRevokeTarget(null)}
        title="Revoke session?"
        description={`This will immediately log out the session on "${revokeTarget?.device}" from ${revokeTarget?.location}. The user will need to log in again.`}
        confirmLabel="Revoke Session"
        onConfirm={revokeSession}
      />
    </PageShell>
  )
}
