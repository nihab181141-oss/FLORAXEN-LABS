import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Wallet, BadgeDollarSign, ReceiptText } from 'lucide-react';
import type { EmployeeOutletContext } from './EmployeeLayout';
import {
  subscribeEmployeeCommissions,
  subscribeEmployeePayments,
  subscribeEmployeeSalaries,
} from '@/lib/portalService';
import { convertCurrency, formatMoney } from '@/lib/portalFinance';
import type { CommissionRecord, PaymentRecord, SalaryRecord } from '@/types/portal';
import { EmptyState, KpiMetricTile, PortalPageHeader, StatusTag } from '@/components/portal/PortalUi';

export default function EmployeeEarnings() {
  const { employee, settings } = useOutletContext<EmployeeOutletContext>();
  const [salaries, setSalaries] = useState<SalaryRecord[]>([]);
  const [commissions, setCommissions] = useState<CommissionRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);

  useEffect(() => {
    const u1 = subscribeEmployeeSalaries(employee.id, setSalaries);
    const u2 = subscribeEmployeeCommissions(employee.id, setCommissions);
    const u3 = subscribeEmployeePayments(employee.id, setPayments);
    return () => {
      u1();
      u2();
      u3();
    };
  }, [employee.id]);

  const cur = employee.salaryCurrency;
  const totalComm = commissions.reduce(
    (s, c) => s + convertCurrency(c.amount, c.currency, cur, settings.exchangeRates),
    0
  );
  const totalPaid = payments.reduce(
    (s, p) => s + convertCurrency(p.amount, p.currency, cur, settings.exchangeRates),
    0
  );
  const outstanding = salaries.reduce(
    (s, r) => s + convertCurrency(Math.max(0, r.netPayable - r.paidAmount), r.currency, cur, settings.exchangeRates),
    0
  );

  return (
    <div className="space-y-6">
      <PortalPageHeader
        eyebrow="Compensation & History"
        title="My"
        accent="earnings"
        subtitle="Read-only breakdown of your base salary, approved commissions, payroll slips, and confirmed payouts."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiMetricTile
          tone="blue"
          label="Total Approved Commissions"
          value={formatMoney(totalComm, cur)}
          sublabel={`${employee.defaultCommissionRate}% default rate`}
          icon={<BadgeDollarSign className="w-4 h-4 text-[#CEFB3D]" />}
        />
        <KpiMetricTile
          tone="lime"
          label="Total Confirmed Payouts"
          value={formatMoney(totalPaid, cur)}
          sublabel={`${payments.length} transaction(s)`}
          icon={<ReceiptText className="w-4 h-4 text-[#075985]" />}
        />
        <KpiMetricTile
          tone="navy"
          label="Pending Balance"
          value={formatMoney(outstanding, cur)}
          sublabel="Across issued payroll sheets"
          icon={<Wallet className="w-4 h-4 text-[#CEFB3D]" />}
        />
      </div>

      <section className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200/80">
          <h2 className="font-krisha text-xl text-heading">Monthly Payroll Statements</h2>
        </div>
        {salaries.length === 0 ? (
          <EmptyState title="No payroll statements yet" description="Monthly payroll statements issued by management appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F4F9FD] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="text-left px-5 py-3">Month</th>
                  <th className="text-right px-4 py-3">Base</th>
                  <th className="text-right px-4 py-3">Comm. + Bonus</th>
                  <th className="text-right px-4 py-3">Deduct / Adv</th>
                  <th className="text-right px-4 py-3">Net Payable</th>
                  <th className="text-right px-4 py-3">Paid</th>
                  <th className="text-left px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {salaries.map((s) => (
                  <tr key={s.id}>
                    <td className="px-5 py-3 font-mono font-bold text-heading">{s.periodMonth}</td>
                    <td className="px-4 py-3 text-right font-mono text-xs">{formatMoney(s.baseSalary, s.currency)}</td>
                    <td className="px-4 py-3 text-right font-mono text-xs text-emerald-700">{formatMoney(s.commissionAmount + s.bonuses, s.currency)}</td>
                    <td className="px-4 py-3 text-right font-mono text-xs text-red-600">{formatMoney(s.deductions + s.advances, s.currency)}</td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-heading">{formatMoney(s.netPayable, s.currency)}</td>
                    <td className="px-4 py-3 text-right font-mono text-xs">{formatMoney(s.paidAmount, s.currency)}</td>
                    <td className="px-5 py-3"><StatusTag label={s.paymentStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200/80">
          <h2 className="font-krisha text-xl text-heading">Confirmed Payment History</h2>
        </div>
        {payments.length === 0 ? (
          <EmptyState title="No payments confirmed yet" description="Actual payout confirmations from management appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F4F9FD] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="text-left px-5 py-3">Date</th>
                  <th className="text-left px-4 py-3">Category</th>
                  <th className="text-left px-4 py-3">Method / Reference</th>
                  <th className="text-right px-5 py-3">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="px-5 py-3 font-mono text-xs">{p.paidDate}</td>
                    <td className="px-4 py-3 font-semibold text-heading">{p.category}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">{p.paymentMethod}{p.reference ? ` · ${p.reference}` : ''}</td>
                    <td className="px-5 py-3 text-right font-mono font-bold text-emerald-700">{formatMoney(p.amount, p.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
