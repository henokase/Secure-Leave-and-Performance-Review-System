import React from 'react';

const HomePage: React.FC = () => {
  return (
    <div className="space-y-12">
      <section className="grid gap-10 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/80 px-3 py-1 text-xs font-medium text-slate-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Production-ready security for HR teams
          </div>
          <div className="space-y-3">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight text-slate-50">
              Secure leave &amp; performance reviews in one place.
            </h1>
            <p className="text-sm md:text-base text-slate-300 max-w-xl">
              Manage time off, performance cycles, and approvals with built-in multi-factor authentication,
              role-based access control, and full audit trails.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="/register"
              className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-500 transition-colors"
            >
              Get started
            </a>
            <a
              href="/login"
              className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-transparent px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-900/70 transition-colors"
            >
              Sign in
            </a>
            <p className="text-xs text-slate-400">
              MFA &amp; encrypted access enforced for all accounts.
            </p>
          </div>
        </div>

        <div className="relative">
          <div className="pointer-events-none absolute inset-0 -z-10 rounded-3xl bg-gradient-to-br from-blue-600/20 via-slate-900 to-slate-950 blur-3xl" />
          <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-4 shadow-xl shadow-slate-950/80 backdrop-blur">
            <div className="mb-4 flex items-center justify-between text-xs text-slate-400">
              <span>Team overview</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                All systems operational
              </span>
            </div>
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2">
                <div>
                  <p className="text-[11px] text-slate-400">Pending leave requests</p>
                  <p className="text-sm font-semibold text-slate-50">4 employees</p>
                </div>
                <span className="rounded-full bg-amber-500/10 px-2 py-1 text-[11px] font-medium text-amber-300">Requires review</span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2">
                <div>
                  <p className="text-[11px] text-slate-400">Active performance cycles</p>
                  <p className="text-sm font-semibold text-slate-50">2 cycles</p>
                </div>
                <span className="text-[11px] text-slate-400">Next review in 3 days</span>
              </div>
              <div className="grid grid-cols-3 gap-3 text-[11px]">
                <div className="rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2">
                  <p className="text-slate-400">MFA enforced</p>
                  <p className="mt-1 text-sm font-semibold text-slate-50">100%</p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2">
                  <p className="text-slate-400">High risk logins</p>
                  <p className="mt-1 text-sm font-semibold text-emerald-400">0</p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2">
                  <p className="text-slate-400">Audit events / 24h</p>
                  <p className="mt-1 text-sm font-semibold text-slate-50">1,248</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-lg md:text-xl font-semibold text-slate-50">Built for HR and security teams</h2>
            <p className="text-sm text-slate-400 max-w-2xl">
              Replace scattered spreadsheets with a single system of record for leave, performance, and access—all with
              strong authentication by default.
            </p>
          </div>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2">Leave management</p>
            <h3 className="text-sm font-semibold text-slate-50 mb-2">Frictionless requests &amp; approvals</h3>
            <p className="text-sm text-slate-400 mb-3">
              Submit, track, and approve leave with clear policies and real-time balances for every employee.
            </p>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li>• Support for multiple leave types</li>
              <li>• Manager and HR approval flows</li>
              <li>• Calendar-friendly overviews</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2">Performance</p>
            <h3 className="text-sm font-semibold text-slate-50 mb-2">Structured, fair reviews</h3>
            <p className="text-sm text-slate-400 mb-3">
              Run consistent cycles with goals, feedback, and evidence in one place.
            </p>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li>• Goal tracking and reminders</li>
              <li>• 360° feedback workflows</li>
              <li>• Exportable review summaries</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2">Security</p>
            <h3 className="text-sm font-semibold text-slate-50 mb-2">Security by default</h3>
            <p className="text-sm text-slate-400 mb-3">
              MFA on every login, role-based access per clearance level, and full audit logs out of the box.
            </p>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li>• TOTP-based MFA</li>
              <li>• Role &amp; clearance-aware permissions</li>
              <li>• Immutable audit log of access and changes</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;