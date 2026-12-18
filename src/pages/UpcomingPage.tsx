import React, { useEffect, useState } from 'react';
import { AlertTriangle, CalendarClock, CheckCircle2, Info } from 'lucide-react';
import { UPCOMING_PROJECTS } from '../data/index';

function formatCountdown(targetIso: string | null, nowMs: number): string | null {
  if (!targetIso) return null;
  const targetMs = Date.parse(targetIso);
  if (Number.isNaN(targetMs)) return null;
  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return diff > -48 * 60 * 60 * 1000 ? 'Theatrical Release Window' : 'Released';
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  if (days === 0) return `${hours}h ${mins}m remaining`;
  return `${days}d ${hours}h remaining`;
}

export function UpcomingPage() {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 60000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="mx-auto max-w-[1420px] px-4 sm:px-6 pt-24 pb-20 space-y-8">
      <div className="border-b border-zinc-200 dark:border-white/10 pb-6">
        <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500">
          Verified Slate & Rumor Separation · {UPCOMING_PROJECTS.length} Projects
        </div>
        <h1 className="font-display font-bold text-3xl sm:text-5xl text-zinc-950 dark:text-white mt-1">
          Upcoming MCU Projects
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 max-w-2xl">
          Confirmed Marvel Studios release dates, verified cast announcements, rescheduled notes,
          and explicit separation between confirmed facts, credible reporting, and speculation.
        </p>
      </div>

      <div className="space-y-6">
        {UPCOMING_PROJECTS.map((proj) => {
          const countdown = formatCountdown(proj.releaseTimestamp, nowMs);
          return (
            <article
              key={proj.id}
              id={proj.slug}
              className="liquid-glass rounded-3xl p-6 sm:p-8 space-y-6"
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-5 border-b border-zinc-200 dark:border-white/10">
                <div className="space-y-1.5">
                  <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500">
                    {proj.format} · {proj.phase} · {proj.productionStatus}
                  </div>
                  <h2
                    className="font-display font-bold text-2xl sm:text-3xl"
                    style={{ color: proj.accentColor }}
                  >
                    {proj.title}
                  </h2>
                  <div className="text-sm font-mono-data text-zinc-700 dark:text-zinc-200">
                    Release Window: {proj.releaseDate}
                  </div>
                </div>

                {countdown && (
                  <div className="rounded-2xl px-4 py-3 bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 shrink-0">
                    <div className="text-[10px] font-mono-data uppercase text-zinc-500 flex items-center gap-1.5">
                      <CalendarClock className="w-3.5 h-3.5" />
                      <span>Confirmed Date Countdown</span>
                    </div>
                    <div className="font-display font-bold text-lg font-mono-data text-zinc-950 dark:text-white mt-0.5">
                      {countdown}
                    </div>
                  </div>
                )}
              </div>

              {proj.delayedOrRescheduledNote && (
                <div className="rounded-2xl p-3.5 bg-amber-500/10 border border-amber-500/30 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{proj.delayedOrRescheduledNote}</span>
                </div>
              )}

              {/* Strict 3-Column Epistemic Separation */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-2xl p-4 bg-zinc-50 dark:bg-white/[0.03] border border-emerald-500/30 space-y-2">
                  <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirmed Official Info</span>
                  </div>
                  <ul className="list-disc pl-4 space-y-1.5 text-xs text-zinc-700 dark:text-zinc-300">
                    {proj.confirmedInfo.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl p-4 bg-zinc-50 dark:bg-white/[0.03] border border-sky-500/30 space-y-2">
                  <div className="text-xs font-semibold text-sky-700 dark:text-sky-400 flex items-center gap-1.5">
                    <Info className="w-4 h-4" />
                    <span>Credible Reporting</span>
                  </div>
                  <ul className="list-disc pl-4 space-y-1.5 text-xs text-zinc-700 dark:text-zinc-300">
                    {proj.credibleReporting.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl p-4 bg-zinc-50 dark:bg-white/[0.03] border border-zinc-300 dark:border-white/15 space-y-2">
                  <div className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Rumors & Speculation (Unconfirmed)</span>
                  </div>
                  <ul className="list-disc pl-4 space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                    {proj.rumorsAndTheories.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Confirmed Cast */}
              <div>
                <div className="text-[11px] font-mono-data uppercase text-zinc-500 mb-2">
                  Officially Announced Cast
                </div>
                <div className="flex flex-wrap gap-2">
                  {proj.confirmedCast.map((member) => (
                    <div
                      key={`${member.actor}-${member.character}`}
                      className="px-3 py-1.5 rounded-xl text-xs bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10"
                    >
                      <span className="font-semibold text-zinc-950 dark:text-white">
                        {member.actor}
                      </span>
                      <span className="text-zinc-500"> as {member.character}</span>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
