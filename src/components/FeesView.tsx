import React, { useMemo, useState } from 'react';
import { CheckCircle2, CreditCard, Receipt, Search, X } from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { FeeRecord, FeeStatus } from '../types/school';
import { useISTClock } from '../utils/istTime';
import { EmptyState, StatusBadge } from './BrandAssets';

type FeeFilter = 'All' | FeeStatus;

export function FeesView() {
  const { feeRecords, metrics, userProfile, recordFeePayment } = useSchool();
  const ist = useISTClock();
  const canRecordPayment =
    userProfile?.role === 'admin' || userProfile?.role === 'principal';
  const [filter, setFilter] = useState<FeeFilter>('All');
  const [query, setQuery] = useState('');
  const [payingFee, setPayingFee] = useState<FeeRecord | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'NetBanking' | 'Cash'>(
    'UPI'
  );
  const [receiptFee, setReceiptFee] = useState<FeeRecord | null>(null);

  const filteredRecords = useMemo(() => {
    const q = query.trim().toLowerCase();
    return feeRecords
      .filter((f) => (filter === 'All' ? true : f.status === filter))
      .filter((f) => {
        if (!q) return true;
        return (
          f.studentName.toLowerCase().includes(q) ||
          f.className.toLowerCase().includes(q) ||
          String(f.rollNo).includes(q)
        );
      });
  }, [feeRecords, filter, query]);

  const overdueCount = useMemo(
    () => feeRecords.filter((f) => f.status === 'Overdue').length,
    [feeRecords]
  );

  const confirmPayment = async () => {
    if (!payingFee) return;
    await recordFeePayment(payingFee.id, paymentMethod);
    setPayingFee(null);
  };

  return (
    <div className="space-y-6">
      {/* Module Hero Header: Fees AMBER */}
      <div className="vp-card p-5 sm:p-6 flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-white grid place-items-center shrink-0 shadow-lg shadow-amber-500/25">
          <CreditCard className="w-6 h-6" />
        </div>
        <div className="min-w-0">
          <h1 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Fee collection &amp; ledger
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            {ist.termLabel} ({ist.monthYearLabel}) tuition &amp; transport billing status
          </p>
        </div>
      </div>

      {/* 3 Clickable Summary Filter Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => setFilter(filter === 'Paid' ? 'All' : 'Paid')}
          className={`text-left rounded-[20px] p-5 text-white bg-gradient-to-br from-emerald-500 to-green-600 shadow-lg shadow-emerald-500/20 hover:-translate-y-0.5 transition-all cursor-pointer ${
            filter === 'Paid' ? 'ring-2 ring-[#F5B942] ring-offset-2 ring-offset-[#F6F7FB] dark:ring-offset-[#0B1020]' : ''
          }`}
        >
          <div className="text-xs font-semibold text-emerald-50">Collected fees</div>
          <div className="mt-2 text-2xl sm:text-3xl font-extrabold font-mono-num truncate">
            {metrics.feesCollectedLabel}
          </div>
          <div className="text-xs text-emerald-50 mt-1 tabular-nums">
            {metrics.collectionPercent}% of total billed · {ist.monthName}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setFilter(filter === 'Pending' ? 'All' : 'Pending')}
          className={`text-left rounded-[20px] p-5 text-slate-950 bg-gradient-to-br from-[#F5B942] to-amber-500 shadow-lg shadow-amber-500/25 hover:-translate-y-0.5 transition-all cursor-pointer ${
            filter === 'Pending' ? 'ring-2 ring-[#2563EB] ring-offset-2 ring-offset-[#F6F7FB] dark:ring-offset-[#0B1020]' : ''
          }`}
        >
          <div className="text-xs font-bold text-amber-950">Pending fees</div>
          <div className="mt-2 text-2xl sm:text-3xl font-extrabold font-mono-num truncate">
            {metrics.pendingFeesLabel}
          </div>
          <div className="text-xs font-medium text-amber-950/85 mt-1 tabular-nums">
            {metrics.pendingStudentsCount} {metrics.pendingStudentsCount === 1 ? 'record' : 'records'} awaiting settlement
          </div>
        </button>

        <button
          type="button"
          onClick={() => setFilter(filter === 'Overdue' ? 'All' : 'Overdue')}
          className={`text-left rounded-[20px] p-5 text-white bg-gradient-to-br from-[#EC4899] to-rose-600 shadow-lg shadow-pink-500/20 hover:-translate-y-0.5 transition-all cursor-pointer ${
            filter === 'Overdue' ? 'ring-2 ring-[#F5B942] ring-offset-2 ring-offset-[#F6F7FB] dark:ring-offset-[#0B1020]' : ''
          }`}
        >
          <div className="text-xs font-semibold text-pink-50">Overdue follow-ups</div>
          <div className="mt-2 text-2xl sm:text-3xl font-extrabold font-mono-num">{overdueCount}</div>
          <div className="text-xs text-pink-50 mt-1">Click to filter overdue dues</div>
        </button>
      </div>

      {/* Filters */}
      <div className="vp-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-amber-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search student or class..."
            className="w-full vp-input pl-10 pr-3.5 py-2.5 text-sm rounded-xl"
          />
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-[#F6F7FB] dark:bg-[#0B1020]/70 border border-slate-200/70 dark:border-slate-800 rounded-xl self-start vp-scroll-x max-w-full">
          {(['All', 'Paid', 'Pending', 'Overdue'] as FeeFilter[]).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                filter === status
                  ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Ledger Table */}
      <div className="vp-card overflow-hidden">
        {filteredRecords.length === 0 ? (
          <EmptyState
            icon={CreditCard}
            title="No fee records match your current filter"
            description="Switch filters or clear your search query to view all billing records."
            actionLabel={filter !== 'All' || query ? 'Show all records' : undefined}
            onAction={
              filter !== 'All' || query
                ? () => {
                    setFilter('All');
                    setQuery('');
                  }
                : undefined
            }
            accentClass="from-amber-400 to-amber-600"
          />
        ) : (
          <div className="overflow-x-auto vp-scroll">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-[#F6F7FB]/80 dark:bg-[#0B1020]/55">
                  <th className="py-3.5 px-4">Student</th>
                  <th className="py-3.5 px-4">Class</th>
                  <th className="py-3.5 px-4">Term</th>
                  <th className="py-3.5 px-4 text-right">Amount</th>
                  <th className="py-3.5 px-4">Due Date</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                {filteredRecords.map((rec) => (
                  <tr
                    key={rec.id}
                    className="hover:bg-amber-500/5 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 text-xs font-bold grid place-items-center shrink-0">
                          {rec.studentName.slice(0, 1).toUpperCase()}
                        </span>
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-white">
                            {rec.studentName}
                          </div>
                          <div className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
                            Roll #{rec.rollNo}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300 whitespace-nowrap font-medium">
                      {rec.className}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400 text-xs whitespace-nowrap">
                      {rec.term}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono-num font-bold text-slate-900 dark:text-white whitespace-nowrap">
                      ₹{rec.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4 font-mono-num text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {rec.dueDate}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusBadge
                        tone={
                          rec.status === 'Paid'
                            ? 'green'
                            : rec.status === 'Pending'
                            ? 'amber'
                            : 'coral'
                        }
                      >
                        {rec.status}
                      </StatusBadge>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      {rec.status === 'Paid' ? (
                        <button
                          type="button"
                          onClick={() => setReceiptFee(rec)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                        >
                          <Receipt className="w-3.5 h-3.5" />
                          <span>Receipt</span>
                        </button>
                      ) : canRecordPayment ? (
                        <button
                          type="button"
                          onClick={() => setPayingFee(rec)}
                          className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 vp-btn-lift text-slate-950 text-xs font-bold shadow-sm cursor-pointer"
                        >
                          Record payment
                        </button>
                      ) : (
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          Pay at school desk
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Record Payment Modal */}
      {payingFee && (
        <div
          className="fixed inset-0 z-50 bg-[#0B1020]/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setPayingFee(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="vp-modal max-w-md w-full max-h-[90dvh] vp-scroll p-6 space-y-5"
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Record fee payment
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {payingFee.studentName} · {payingFee.className}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPayingFee(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/12 to-[#F5B942]/18 border border-amber-500/30 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                {payingFee.term}
              </span>
              <span className="text-lg font-extrabold font-mono-num text-amber-800 dark:text-[#F5B942]">
                ₹{payingFee.amount.toLocaleString('en-IN')}
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Payment method
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['UPI', 'NetBanking', 'Card', 'Cash'] as const).map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      paymentMethod === method
                        ? 'border-amber-500 bg-amber-500/15 text-amber-800 dark:text-[#F5B942]'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPayingFee(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmPayment}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 vp-btn-lift text-white text-xs font-semibold cursor-pointer"
              >
                Confirm ₹{payingFee.amount.toLocaleString('en-IN')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Receipt Modal */}
      {receiptFee && (
        <div
          className="fixed inset-0 z-50 bg-[#0B1020]/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setReceiptFee(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="vp-modal max-w-md w-full max-h-[90dvh] vp-scroll p-6 space-y-5"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Official fee receipt
                  </h2>
                  <p className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
                    {receiptFee.receiptNo || 'VP-2026-4810'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReceiptFee(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs border-y border-slate-200/70 dark:border-slate-800 py-4">
              <div className="flex justify-between gap-3">
                <span className="text-slate-500 dark:text-slate-400 shrink-0">Student</span>
                <span className="font-semibold text-slate-900 dark:text-white text-right break-words">
                  {receiptFee.studentName} (Roll #{receiptFee.rollNo})
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500 dark:text-slate-400 shrink-0">Class</span>
                <span className="font-semibold text-slate-900 dark:text-white text-right">
                  {receiptFee.className}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500 dark:text-slate-400 shrink-0">Billing Term</span>
                <span className="font-semibold text-slate-900 dark:text-white text-right">
                  {receiptFee.term}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500 dark:text-slate-400 shrink-0">Payment Mode</span>
                <span className="font-semibold text-slate-900 dark:text-white text-right">
                  {receiptFee.paymentMethod || 'UPI'} · {receiptFee.paidDate || ist.isoDate}
                </span>
              </div>
              <div className="flex justify-between gap-3 pt-2 border-t border-slate-200/70 dark:border-slate-800 text-sm">
                <span className="font-bold text-slate-900 dark:text-white">Amount Paid</span>
                <span className="font-mono-num font-extrabold text-emerald-600 dark:text-emerald-400">
                  ₹{receiptFee.amount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Print
              </button>
              <button
                type="button"
                onClick={() => setReceiptFee(null)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 text-xs font-bold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
