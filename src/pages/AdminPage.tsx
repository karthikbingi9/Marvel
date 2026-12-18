import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  KeyRound,
  Lock,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import type { DatabaseCoverageReport } from '../utils/mcuLogic';

interface AdminStatusResponse {
  configured: boolean;
  setupRequired: boolean;
  envManaged: boolean;
}

export function AdminPage() {
  // Held strictly in React memory (never persisted to localStorage/sessionStorage)
  const [bearerToken, setBearerToken] = useState<string | null>(null);
  const [statusInfo, setStatusInfo] = useState<AdminStatusResponse | null>(null);
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [auditReport, setAuditReport] = useState<DatabaseCoverageReport | null>(null);

  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/admin/status');
      if (res.ok) {
        const data = (await res.json()) as AdminStatusResponse;
        setStatusInfo(data);
      }
    } catch {
      setErrorMsg('Unable to reach server admin status endpoint.');
    }
  };

  useEffect(() => {
    void fetchStatus();
  }, []);

  const loadAudit = async (token: string) => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/audit', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        setErrorMsg(err.error || 'Failed to load database audit.');
        if (res.status === 401) setBearerToken(null);
        return;
      }
      const data = (await res.json()) as DatabaseCoverageReport;
      setAuditReport(data);
    } finally {
      setLoading(false);
    }
  };

  const handleFirstRunSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (passcode.length < 8) {
      setErrorMsg('Passcode must be at least 8 characters.');
      return;
    }
    if (passcode !== confirmPasscode) {
      setErrorMsg('Passcodes do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setErrorMsg(data.error || 'Admin setup failed.');
        return;
      }
      setPasscode('');
      setConfirmPasscode('');
      setBearerToken(data.token);
      await fetchStatus();
      await loadAudit(data.token);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!passcode) {
      setErrorMsg('Enter the admin passcode.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setErrorMsg(data.error || 'Authentication failed.');
        return;
      }
      setPasscode('');
      setBearerToken(data.token);
      await loadAudit(data.token);
    } finally {
      setLoading(false);
    }
  };

  const handleExportSnapshot = async () => {
    if (!bearerToken) return;
    const res = await fetch('/api/admin/export', {
      headers: { Authorization: `Bearer ${bearerToken}` },
    });
    if (!res.ok) {
      setErrorMsg('Export rejected by server authentication check.');
      return;
    }
    const text = await res.text();
    const blob = new Blob([text], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mcu-nexus-master-archive-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 pt-24 pb-20 space-y-8">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-2 font-mono-data text-xs uppercase tracking-widest text-zinc-500">
          <ShieldCheck className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
          <span>Archivist Console · Server-Verified Bearer Session</span>
        </div>
        <h1 className="font-display font-bold text-3xl sm:text-5xl text-zinc-950 dark:text-white">
          Database Audit & Coverage Console
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-2xl">
          Inspect dataset cross-reference integrity, verification timestamps, research gaps, and
          export verified encyclopedia JSON snapshots.
        </p>
      </header>

      {!bearerToken ? (
        <section className="liquid-glass rounded-2xl p-6 max-w-md space-y-5">
          {statusInfo?.setupRequired ? (
            <form onSubmit={(e) => void handleFirstRunSetup(e)} className="space-y-4">
              <div className="flex items-center gap-2 text-zinc-950 dark:text-white">
                <KeyRound className="w-4 h-4" style={{ color: 'var(--accent-secondary)' }} />
                <h2 className="font-display font-bold text-lg">First-Run Admin Claim Setup</h2>
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                No server passcode is configured yet. Claim this console by setting a passcode (8+
                characters), hashed server-side with scrypt. You can override this anytime with{' '}
                <code>ADMIN_PASSCODE</code> in server Secrets.
              </p>

              <div className="space-y-1">
                <label htmlFor="admin-setup-pass" className="text-xs font-medium">
                  Choose Admin Passcode
                </label>
                <input
                  id="admin-setup-pass"
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl text-sm bg-black/5 dark:bg-white/5 border border-zinc-300/60 dark:border-white/10"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="admin-setup-confirm" className="text-xs font-medium">
                  Confirm Passcode
                </label>
                <input
                  id="admin-setup-confirm"
                  type="password"
                  value={confirmPasscode}
                  onChange={(e) => setConfirmPasscode(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl text-sm bg-black/5 dark:bg-white/5 border border-zinc-300/60 dark:border-white/10"
                />
              </div>

              {errorMsg && <p className="text-xs text-red-500">{errorMsg}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl text-xs font-semibold text-white disabled:opacity-50"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                {loading ? 'Securing Console...' : 'Claim & Open Admin Console'}
              </button>
            </form>
          ) : (
            <form onSubmit={(e) => void handleLogin(e)} className="space-y-4">
              <div className="flex items-center gap-2 text-zinc-950 dark:text-white">
                <Lock className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                <h2 className="font-display font-bold text-lg">Admin Sign-In</h2>
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                {statusInfo?.envManaged
                  ? 'Passcode verified against server ADMIN_PASSCODE environment variable.'
                  : 'Enter the claimed server archivist passcode.'}
              </p>

              <div className="space-y-1">
                <label htmlFor="admin-login-pass" className="text-xs font-medium">
                  Admin Passcode
                </label>
                <input
                  id="admin-login-pass"
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl text-sm bg-black/5 dark:bg-white/5 border border-zinc-300/60 dark:border-white/10"
                />
              </div>

              {errorMsg && <p className="text-xs text-red-500">{errorMsg}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl text-xs font-semibold text-white disabled:opacity-50"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                {loading ? 'Verifying...' : 'Unlock Audit Console'}
              </button>
            </form>
          )}
        </section>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 text-xs font-mono-data text-emerald-500">
              <CheckCircle2 className="w-4 h-4" />
              <span>Authenticated via HMAC Bearer Token (In-Memory Only)</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void handleExportSnapshot()}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Master Archive JSON</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setBearerToken(null);
                  setAuditReport(null);
                }}
                className="px-3.5 py-2 rounded-xl text-xs font-medium border border-zinc-300/70 dark:border-white/15 flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          {auditReport && (
            <>
              <section className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {Object.entries(auditReport.counts).map(([k, v]) => (
                  <div key={k} className="liquid-glass rounded-2xl p-4">
                    <div className="font-mono-data text-[10px] uppercase text-zinc-500">{k}</div>
                    <div className="font-display font-bold text-2xl mt-1 tabular-nums">{v}</div>
                  </div>
                ))}
              </section>

              <div className="grid md:grid-cols-2 gap-6">
                <section className="liquid-glass rounded-2xl p-5 space-y-3">
                  <h2 className="font-display font-bold text-lg flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span>Schema & Cross-Link Health</span>
                  </h2>
                  <div className="text-xs space-y-1.5 text-zinc-600 dark:text-zinc-300 font-mono-data">
                    <div>
                      Validation Errors: <strong>{auditReport.validation.errors.length}</strong>
                    </div>
                    <div>
                      Plot Coverage: {auditReport.completeness.productionsWithPlot}/
                      {auditReport.counts.productions}
                    </div>
                    <div>
                      Cited Sources: {auditReport.completeness.productionsWithSources}/
                      {auditReport.counts.productions}
                    </div>
                    <div>
                      Character Power Stats: {auditReport.completeness.charactersWithStats}/
                      {auditReport.counts.characters}
                    </div>
                    <div>
                      Unresolved Mysteries tracked:{' '}
                      {auditReport.completeness.unresolvedMysteries}
                    </div>
                  </div>
                </section>

                <section className="liquid-glass rounded-2xl p-5 space-y-3">
                  <h2 className="font-display font-bold text-lg flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                    <span>
                      Warnings ({auditReport.validation.warnings.length}) & Research Gaps (
                      {auditReport.researchGaps.length})
                    </span>
                  </h2>
                  <div className="max-h-56 overflow-y-auto space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                    {auditReport.researchGaps.map((g) => (
                      <div key={g} className="p-2 rounded-lg bg-black/5 dark:bg-white/5">
                        [Gap] {g}
                      </div>
                    ))}
                    {auditReport.validation.warnings.map((w) => (
                      <div key={w} className="p-2 rounded-lg bg-black/5 dark:bg-white/5">
                        [Alias Warning] {w}
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
