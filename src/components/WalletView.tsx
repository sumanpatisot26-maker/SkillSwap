import {
  Wallet,
  ShieldCheck,
  ArrowDownLeft,
  ArrowUpRight,
  RotateCcw,
  Download,
  Coins,
  ReceiptText,
} from 'lucide-react';
import type { LedgerType, Member, SkillSwapState } from '../types/skillswap';
import { exportLedgerCsv, getWalletSummary } from '../core/skillSwapEngine';
import { formatShortDateTime } from '../utils/format';

interface WalletViewProps {
  state: SkillSwapState;
  activeMember: Member;
  onNotifySuccess: (msg: string) => void;
}

const TYPE_STYLES: Record<LedgerType, { badge: string; icon: typeof ArrowUpRight }> = {
  Booking: {
    badge: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300',
    icon: ArrowUpRight,
  },
  Refund: {
    badge: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300',
    icon: RotateCcw,
  },
  Earning: {
    badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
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
      {/* Header + Reconciliation Badge + Export */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border border-violet-200/80 dark:border-slate-800 bg-white dark:bg-[#161936] p-5 shadow-sm">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#111329] dark:text-white flex items-center gap-2.5">
            <Wallet className="h-6 w-6 text-[#8B5CF6]" />
            <span>{activeMember.name}’s Credit Wallet</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Every booking deduction, cancellation refund, and mentor earning is recorded in an immutable ledger.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            data-testid="reconciliation-badge"
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold ${
              summary.isReconciled
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'border-rose-300 bg-rose-50 text-rose-800'
            }`}
          >
            <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>
              Reconciled: {summary.startingCredits} + ({summary.ledgerSum >= 0 ? `+${summary.ledgerSum}` : summary.ledgerSum}) = {summary.balance} cr
            </span>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 dark:border-slate-700 bg-[#F5F3FF] dark:bg-slate-900 hover:bg-violet-100 dark:hover:bg-slate-800 px-3.5 py-2 text-xs font-bold text-[#28245C] dark:text-white transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-[#8B5CF6]" />
            <span>Export Ledger CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-violet-200/80 dark:border-slate-800 bg-gradient-to-br from-[#111329] to-[#28245C] p-4 text-white shadow-md col-span-2 lg:col-span-1">
          <span className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
            <Coins className="h-3.5 w-3.5 text-[#22D3EE]" />
            Current Balance
          </span>
          <p
            data-testid="wallet-balance"
            className="mt-1.5 font-display text-3xl font-extrabold text-white"
          >
            {summary.balance} <span className="text-sm font-semibold text-[#22D3EE]">credits</span>
          </p>
        </div>

        <div className="rounded-2xl border border-violet-200/80 dark:border-slate-800 bg-white dark:bg-[#161936] p-4 shadow-sm">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Starting Credits
          </span>
          <p className="mt-1.5 font-display text-2xl font-extrabold text-[#111329] dark:text-white">
            {summary.startingCredits}
          </p>
        </div>

        <div className="rounded-2xl border border-violet-200/80 dark:border-slate-800 bg-white dark:bg-[#161936] p-4 shadow-sm">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Spent
          </span>
          <p className="mt-1.5 font-display text-2xl font-extrabold text-rose-600 dark:text-rose-400">
            -{summary.totalSpent}
          </p>
        </div>

        <div className="rounded-2xl border border-violet-200/80 dark:border-slate-800 bg-white dark:bg-[#161936] p-4 shadow-sm">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Refunded
          </span>
          <p className="mt-1.5 font-display text-2xl font-extrabold text-cyan-600 dark:text-cyan-400">
            +{summary.totalRefunded}
          </p>
        </div>

        <div className="rounded-2xl border border-violet-200/80 dark:border-slate-800 bg-white dark:bg-[#161936] p-4 shadow-sm">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Earned
          </span>
          <p className="mt-1.5 font-display text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
            +{summary.totalEarned}
          </p>
        </div>
      </div>

      {/* Transaction Ledger */}
      <section className="rounded-2xl border border-violet-200/80 dark:border-slate-800 bg-white dark:bg-[#161936] shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-[#111329] dark:text-white flex items-center gap-2">
            <ReceiptText className="h-4 w-4 text-[#8B5CF6]" />
            <span>Transaction Ledger ({summary.entries.length})</span>
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">Newest first</span>
        </div>

        {summary.entries.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <ReceiptText className="h-9 w-9 text-violet-300 mx-auto" />
            <p className="font-display text-sm font-bold text-[#111329] dark:text-white">
              No transactions yet
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              {activeMember.name} starts with {summary.startingCredits} credits. Book a session in the Marketplace or complete a mentoring session to see ledger activity here.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-3 px-5">Date / Time</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Booking ID</th>
                    <th className="py-3 px-4">Related Session</th>
                    <th className="py-3 px-5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  {summary.entries.map((entry) => {
                    const style = TYPE_STYLES[entry.type];
                    const Icon = style.icon;
                    return (
                      <tr
                        key={entry.id}
                        className="hover:bg-violet-50/40 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="py-3.5 px-5 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {formatShortDateTime(entry.createdAt)}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${style.badge}`}
                          >
                            <Icon className="h-3 w-3" />
                            {entry.type}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="font-mono text-xs font-semibold text-[#28245C] dark:text-cyan-300 bg-violet-50 dark:bg-slate-900 px-2 py-0.5 rounded">
                            {entry.bookingId}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-[#111329] dark:text-white text-xs sm:text-sm">
                            {entry.sessionTitle}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {entry.description}
                          </p>
                        </td>
                        <td
                          className={`py-3.5 px-5 text-right font-display font-extrabold whitespace-nowrap ${
                            entry.amount > 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : entry.amount < 0
                                ? 'text-rose-600 dark:text-rose-400'
                                : 'text-slate-500'
                          }`}
                        >
                          {entry.amount > 0 ? `+${entry.amount}` : entry.amount} cr
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800">
              {summary.entries.map((entry) => {
                const style = TYPE_STYLES[entry.type];
                const Icon = style.icon;
                return (
                  <div key={entry.id} className="p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${style.badge}`}
                      >
                        <Icon className="h-3 w-3" />
                        {entry.type}
                      </span>
                      <span
                        className={`font-display text-sm font-extrabold ${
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
                    <p className="text-sm font-bold text-[#111329] dark:text-white">
                      {entry.sessionTitle}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{entry.description}</p>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                      <span className="font-mono font-semibold text-[#28245C] dark:text-cyan-300">
                        {entry.bookingId}
                      </span>
                      <span>{formatShortDateTime(entry.createdAt)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
