import {
  Wallet,
  ShieldCheck,
  ArrowDownLeft,
  ArrowUpRight,
  RotateCcw,
  Download,
  ReceiptText,
  CreditCard,
} from 'lucide-react';
import type { LedgerType, Member, SkillSwapState } from '../types/skillswap';
import { exportLedgerCsv, getWalletSummary } from '../core/skillSwapEngine';
import { formatShortDateTime } from '../utils/format';
import { Coin3DSymbol } from './SkillSwap3DSymbols';

interface WalletViewProps {
  state: SkillSwapState;
  activeMember: Member;
  onNotifySuccess: (msg: string) => void;
}

const TYPE_STYLES: Record<
  LedgerType,
  { badge: string; iconWrap: string; icon: typeof ArrowUpRight }
> = {
  Booking: {
    badge: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/20',
    iconWrap: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400',
    icon: ArrowUpRight,
  },
  Refund: {
    badge: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/20',
    iconWrap: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400',
    icon: ArrowDownLeft,
  },
  Earning: {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/20',
    iconWrap: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
    icon: ArrowDownLeft,
  },
};

export function WalletView({ state, activeMember, onNotifySuccess }: WalletViewProps) {
  const summary = getWalletSummary(state, activeMember.id);

  const handleExportCsv = () => {
    const csv = exportLedgerCsv(state, activeMember.id);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const slug = activeMember.name.toLowerCase().replace(/\s+/g, '-');
    a.download = `skillswap-ledger-${slug}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onNotifySuccess(`Exported ${summary.entries.length} ledger transactions to CSV.`);
  };

  return (
    <div className="space-y-6">
      {/* Time-Credit Pass Hero Card */}
      <section className="rounded-2xl bg-gradient-to-br from-[#1B0D36] via-[#2C1654] to-[#4A2585] dark:from-slate-900 dark:via-slate-800 dark:to-indigo-950 p-6 sm:p-7 text-white shadow-xl border border-[#FFBF45]/45 dark:border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-[#FFBF45]/45 dark:border-white/15 px-3 py-1 text-xs font-semibold text-[#FFBF45] dark:text-indigo-200">
                <CreditCard className="h-3.5 w-3.5" />
                Time-Credit Pass
              </span>

              <span
                data-testid="reconciliation-badge"
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                  summary.isReconciled
                    ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
                    : 'border-rose-400/40 bg-rose-500/20 text-rose-200'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Ledger Reconciled ✓</span>
                <span className="font-mono text-[11px] opacity-90">
                  (10 {summary.ledgerSum >= 0 ? `+ ${summary.ledgerSum}` : `- ${Math.abs(summary.ledgerSum)}`} = {summary.balance})
                </span>
              </span>
            </div>

            <div>
              <p className="text-xs font-medium text-[#E5DAFF] dark:text-slate-400">
                {activeMember.name} · Available Balance
              </p>
              <div className="mt-1 flex items-center gap-3">
                <Coin3DSymbol className="h-11 w-11 shrink-0" />
                <span
                  data-testid="wallet-balance"
                  className="font-mono text-4xl sm:text-5xl font-bold tracking-tight tabular-nums text-[#FFBF45] dark:text-white"
                >
                  {summary.balance}
                </span>
                <span className="text-sm font-semibold text-[#E5DAFF] dark:text-indigo-300 self-end pb-1">credits</span>
              </div>
            </div>
          </div>

          {/* Breakdown Pills + Export CSV */}
          <div className="flex flex-col sm:items-end gap-3.5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full lg:w-auto">
              <div className="rounded-xl bg-white/8 border border-white/10 px-3.5 py-2.5">
                <span className="text-[11px] text-slate-400 block">Starting</span>
                <span className="font-mono text-base font-bold tabular-nums text-white">
                  {summary.startingCredits}
                </span>
              </div>
              <div className="rounded-xl bg-white/8 border border-white/10 px-3.5 py-2.5">
                <span className="text-[11px] text-slate-400 block">Spent</span>
                <span className="font-mono text-base font-bold tabular-nums text-rose-300">
                  -{summary.totalSpent}
                </span>
              </div>
              <div className="rounded-xl bg-white/8 border border-white/10 px-3.5 py-2.5">
                <span className="text-[11px] text-slate-400 block">Refunded</span>
                <span className="font-mono text-base font-bold tabular-nums text-sky-300">
                  +{summary.totalRefunded}
                </span>
              </div>
              <div className="rounded-xl bg-white/8 border border-white/10 px-3.5 py-2.5">
                <span className="text-[11px] text-slate-400 block">Earned</span>
                <span className="font-mono text-base font-bold tabular-nums text-emerald-300">
                  +{summary.totalEarned}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FFBF45] to-[#F59E0B] text-[#1B0D36] hover:brightness-105 dark:bg-none dark:bg-white dark:text-slate-900 dark:hover:bg-indigo-50 px-4 py-2 text-xs font-extrabold shadow-xs transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[#1B0D36] dark:text-indigo-600" />
              <span>Export Ledger CSV</span>
            </button>
          </div>
        </div>
      </section>

      {/* Financial Transaction Feed */}
      <section className="rounded-2xl border border-[#C4B5FD] dark:border-slate-800 bg-[#EDE5FC]/95 dark:bg-[#111827] shadow-md overflow-hidden">
        <div className="px-5 py-4 border-b border-[#C4B5FD] dark:border-slate-800 flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-[#1F0F3D] dark:text-white flex items-center gap-2">
            <Wallet className="h-4 w-4 text-[#7138F5] dark:text-indigo-400" />
            <span>Transaction Ledger ({summary.entries.length})</span>
          </h2>
          <span className="text-xs text-[#5A4288] dark:text-slate-400">
            Reverse chronological
          </span>
        </div>

        {summary.entries.length === 0 ? (
          <div className="p-12 text-center space-y-2.5">
            <div className="h-11 w-11 rounded-2xl bg-[#DDD2F6] dark:bg-slate-800 flex items-center justify-center mx-auto">
              <ReceiptText className="h-5 w-5 text-[#4B3278] dark:text-slate-400" />
            </div>
            <p className="font-display text-sm font-bold text-[#1F0F3D] dark:text-white">
              No ledger entries yet
            </p>
            <p className="text-xs text-[#5A4288] dark:text-slate-400 max-w-sm mx-auto">
              {activeMember.name} holds {summary.startingCredits} starting credits. Book a skill session or complete a mentoring session to see transactions recorded here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#C4B5FD]/60 dark:divide-slate-800/80">
            {summary.entries.map((entry) => {
              const style = TYPE_STYLES[entry.type];
              const Icon = entry.type === 'Refund' ? RotateCcw : style.icon;
              return (
                <div
                  key={entry.id}
                  className="px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:bg-white/45 dark:hover:bg-slate-900/40 transition-colors"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div
                      className={`h-9 w-9 shrink-0 rounded-xl flex items-center justify-center ${style.iconWrap}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-bold ${style.badge}`}
                        >
                          {entry.type}
                        </span>
                        <span className="font-mono text-xs font-semibold text-[#FFBF45] dark:text-slate-300 bg-[#28154C] dark:bg-slate-800 px-2 py-0.5 rounded-md">
                          {entry.bookingId}
                        </span>
                        <span className="font-mono text-[11px] text-[#5A4288] dark:text-slate-400">
                          {formatShortDateTime(entry.createdAt)}
                        </span>
                      </div>

                      <p className="text-sm font-bold text-[#1F0F3D] dark:text-white truncate">
                        {entry.sessionTitle}
                      </p>
                      <p className="text-xs text-[#4B3278] dark:text-slate-400">
                        {entry.description}
                      </p>
                    </div>
                  </div>

                  <div className="sm:text-right pl-12 sm:pl-0 shrink-0">
                    <span
                      className={`font-mono text-base font-bold tabular-nums ${
                        entry.amount > 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : entry.amount < 0
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-slate-500'
                      }`}
                    >
                      {entry.amount > 0 ? `+${entry.amount}` : entry.amount} cr
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
