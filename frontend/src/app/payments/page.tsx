
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  getPayments,
  createPayment,
  PaymentData,
} from "@/lib/payments-api";
import {
  Wallet,
  TrendingUp,
  Receipt,
  Search,
  CreditCard,
  CalendarDays,
  User,
  IndianRupee,
  CheckCircle2,
} from "lucide-react";

type Payment = {
  id: number;
  memberName: string;
  plan: string;
  totalFee: number;
  amountPaid: number;
  outstanding: number;
  paymentDate: string;
  method: string;
  status: "Paid" | "Partial" | "Pending";
};

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [memberName, setMemberName] = useState("");
  const [plan, setPlan] = useState("Monthly");
  const [totalFee, setTotalFee] = useState("");
  const [amountPaid, setAmountPaid] = useState("");
  const [paymentDate, setPaymentDate] = useState("");
  const [method, setMethod] = useState("UPI");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const currentDate = new Date();
    const localDate = new Date(
      currentDate.getTime() - currentDate.getTimezoneOffset() * 60000
    )
      .toISOString()
      .slice(0, 10);

    setPaymentDate(localDate);
  }, []);
   useEffect(() => {
  const loadPayments = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getPayments();

      const formattedPayments: Payment[] = data.map(
        (p: PaymentData) => ({
          id: p.id,
          memberName: `Member #${p.member_id}`,
          plan: p.plan,
          totalFee: Number(p.total_fee),
          amountPaid: Number(p.amount_paid),
          outstanding: Number(p.outstanding),
          paymentDate: p.payment_date,
          method: p.method,
          status:
            p.outstanding === 0
              ? "Paid"
              : p.amount_paid === 0
              ? "Pending"
              : "Partial",
        })
      );

      setPayments(formattedPayments);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load payments"
      );
    } finally {
      setLoading(false);
    }
  };

  loadPayments();
}, []);
  const collected = payments.reduce((sum, p) => sum + p.amountPaid, 0);
  const outstanding = payments.reduce((sum, p) => sum + p.outstanding, 0);

  const filteredPayments = useMemo(
    () =>
      payments.filter((p) =>
        `${p.memberName} ${p.plan} ${p.method} ${p.status}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ),
    [payments, search]
  );

  function addPayment() {
    if (loading) return;

    const fee = Number(totalFee);
    const paid = Number(amountPaid);

    if (!memberName.trim() || !totalFee || amountPaid === "" || !paymentDate) {
      setError("Please fill in all required fields.");
      return;
    }

    if (
      !Number.isFinite(fee) ||
      !Number.isFinite(paid) ||
      fee <= 0 ||
      paid < 0 ||
      paid > fee
    ) {
      setError("Enter valid payment amounts. Paid amount cannot exceed total fee.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const balance = fee - paid;

      const payment: Payment = {
        id: Date.now(),
        memberName: memberName.trim(),
        plan,
        totalFee: fee,
        amountPaid: paid,
        outstanding: balance,
        paymentDate,
        method,
        status: balance === 0 ? "Paid" : paid === 0 ? "Pending" : "Partial",
      };

      setPayments((previous) => [...previous, payment]);
      setMemberName("");
      setTotalFee("");
      setAmountPaid("");
    } finally {
      setLoading(false);
    }
  }

  const currency = (value: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(value);

  return (
    <main className="min-h-screen bg-[#0b1017] p-6 text-white md:p-10">
      <div className="mx-auto max-w-7xl space-y-8">

        {/* Header */}
        <header>
          <div className="mb-2 flex items-center gap-3">
            <div className="rounded-xl bg-emerald-400/10 p-3">
              <Wallet size={25} className="text-emerald-400" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Payments</h1>
          </div>

          <p className="text-sm text-slate-400">
            Manage membership payments and outstanding balances.
          </p>
        </header>

        {/* Summary Cards */}
        <section className="grid gap-4 md:grid-cols-3">

          <SummaryCard
            title="Total Collected"
            value={currency(collected)}
            subtitle="Total payments received"
            icon={<TrendingUp size={22} />}
            iconColor="text-emerald-400"
          />

          <SummaryCard
            title="Outstanding Fees"
            value={currency(outstanding)}
            subtitle="Remaining member balances"
            icon={<Wallet size={22} />}
            iconColor="text-amber-400"
          />

          <SummaryCard
            title="Transactions"
            value={String(payments.length)}
            subtitle="Recorded payment entries"
            icon={<Receipt size={22} />}
            iconColor="text-blue-400"
          />

        </section>

        {/* Record Payment Form */}
        <section className="rounded-2xl border border-slate-800 bg-[#131c26] p-6">

          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-emerald-400/10 p-3">
              <CreditCard className="text-emerald-400" size={21} />
            </div>
            <div>
              <h2 className="text-lg font-semibold">Record a Payment</h2>
              <p className="mt-1 text-xs text-slate-500">
                Enter member payment details below.
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">

            <Field label="Member Name">
              <div className="relative">
                <User className="absolute left-3 top-3 text-slate-500" size={17} />
                <input
                  className="field"
                  value={memberName}
                  onChange={(e) => setMemberName(e.target.value)}
                  placeholder="Enter member name"
                />
              </div>
            </Field>

            <Field label="Membership Plan">
              <select
                className="field"
                value={plan}
                onChange={(e) => setPlan(e.target.value)}
              >
                <option>Monthly</option>
                <option>Quarterly</option>
                <option>Half-Yearly</option>
                <option>Yearly</option>
              </select>
            </Field>

            <Field label="Total Membership Fee">
              <div className="relative">
                <IndianRupee className="absolute left-3 top-3 text-slate-500" size={17} />
                <input
                  className="field"
                  type="number"
                  min="1"
                  value={totalFee}
                  onChange={(e) => setTotalFee(e.target.value)}
                  placeholder="e.g. 1500"
                />
              </div>
            </Field>

            <Field label="Amount Paid">
              <div className="relative">
                <IndianRupee className="absolute left-3 top-3 text-slate-500" size={17} />
                <input
                  className="field"
                  type="number"
                  min="0"
                  value={amountPaid}
                  onChange={(e) => setAmountPaid(e.target.value)}
                  placeholder="e.g. 1000"
                />
              </div>
            </Field>

            <Field label="Payment Date">
              <div className="relative">
                <CalendarDays className="absolute left-3 top-3 text-slate-500" size={17} />
                <input
                  className="field"
                  type="date"
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                />
              </div>
            </Field>

            <Field label="Payment Method">
              <select
                className="field"
                value={method}
                onChange={(e) => setMethod(e.target.value)}
              >
                <option>UPI</option>
                <option>Cash</option>
                <option>Card</option>
                <option>Bank Transfer</option>
              </select>
            </Field>

          </div>

          {error && (
            <p role="alert" className="mt-4 text-sm text-red-400">
              {error}
            </p>
          )}

          <button
            onClick={addPayment}
            disabled={loading}
            className="mt-6 flex items-center gap-2 rounded-xl bg-emerald-400 px-6 py-3 font-semibold text-[#07130e] transition hover:bg-emerald-300 disabled:opacity-50"
          >
            <CheckCircle2 size={18} />
            {loading ? "Processing..." : "Record Payment"}
          </button>

        </section>

        {/* Payment Records */}
        <section className="rounded-2xl border border-slate-800 bg-[#131c26] p-6">

          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">Payment Records</h2>
              <p className="mt-1 text-xs text-slate-500">
                View and track member transactions.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-slate-700 bg-[#0b1017] px-3 py-2.5">
              <Search size={17} className="text-slate-500" />
              <input
                className="w-40 bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
                placeholder="Search payments..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">

              <thead>
                <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-500">
                  <th className="p-4 font-medium">Member</th>
                  <th className="p-4 font-medium">Plan</th>
                  <th className="p-4 font-medium">Total Fee</th>
                  <th className="p-4 font-medium">Paid</th>
                  <th className="p-4 font-medium">Outstanding</th>
                  <th className="p-4 font-medium">Method</th>
                  <th className="p-4 font-medium">Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredPayments.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-slate-800/70 transition hover:bg-slate-800/20 last:border-0"
                  >
                    <td className="p-4 font-medium text-slate-200">
                      {p.memberName}
                      <p className="mt-1 text-xs text-slate-500">
                        {p.paymentDate}
                      </p>
                    </td>

                    <td className="p-4 text-slate-400">{p.plan}</td>
                    <td className="p-4 text-slate-300">{currency(p.totalFee)}</td>
                    <td className="p-4 font-medium text-emerald-400">
                      {currency(p.amountPaid)}
                    </td>
                    <td className="p-4 text-slate-300">
                      {currency(p.outstanding)}
                    </td>
                    <td className="p-4 text-slate-400">{p.method}</td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                          p.status === "Paid"
                            ? "border border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                            : p.status === "Partial"
                            ? "border border-amber-500/20 bg-amber-500/10 text-amber-400"
                            : "border border-red-500/20 bg-red-500/10 text-red-400"
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}

                {filteredPayments.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="p-12 text-center text-slate-500"
                    >
                      No payment records found.
                    </td>
                  </tr>
                )}
              </tbody>

            </table>
          </div>

          <div className="mt-5 border-t border-slate-800 pt-4 text-xs text-slate-500">
            Showing {filteredPayments.length} of {payments.length} transactions
          </div>

        </section>
      </div>
    </main>
  );
}

function SummaryCard({
  title,
  value,
  subtitle,
  icon,
  iconColor,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
  iconColor: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-[#131c26] p-6">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>
        <span className={iconColor}>{icon}</span>
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-slate-300">{label}</span>
      {children}
    </label>
  );
}
