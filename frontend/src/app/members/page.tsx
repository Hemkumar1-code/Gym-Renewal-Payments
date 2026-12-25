
"use client";

import { useEffect, useState } from "react";
import {
  Users,
  UserPlus,
  Clock3,
  X,
  CheckCircle2,
} from "lucide-react";
import {
  getMembers,
  createMember,
  type MemberData,
} from "@/lib/members-api";

interface Member {
  id: number;
  name: string;
  email: string;
  phone: string;
  plan: string;
  fee: number;
  startDate: string;
  renewalDate: string;
}

const planMonths: Record<string, number> = {
  Monthly: 1,
  Quarterly: 3,
  "Half-Yearly": 6,
  Yearly: 12,
};

function getTodayLocalDate() {
  const now = new Date();

  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}

function calculateRenewalDate(startDate: string, plan: string) {
  const date = new Date(`${startDate}T12:00:00`);
  date.setMonth(date.getMonth() + planMonths[plan]);

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function getDaysRemaining(renewalDate: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const renewal = new Date(`${renewalDate}T00:00:00`);

  return Math.ceil(
    (renewal.getTime() - today.getTime()) / 86400000
  );
}

function formatDate(date: string) {
  if (!date) return "Not set";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function mapMember(member: MemberData): Member {
  return {
    id: member.id,
    name: member.name,
    email: member.email,
    phone: member.phone,
    plan: member.plan,
    fee: Number(member.fee),
    startDate: member.start_date,
    renewalDate: member.renewal_date,
  };
}

const inputStyle =
  "w-full rounded-xl border border-slate-700 bg-[#0b1017] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/10";

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

    const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    plan: "Monthly",
    fee: "",
    startDate: "",
  });

  useEffect(() => {
    setForm((previous) => ({
      ...previous,
      startDate: getTodayLocalDate(),
    }));
  }, []);

  useEffect(() => {
    async function loadMembers() {
      try {
        setError("");
        const data = await getMembers();
        setMembers(data.map(mapMember));
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load members"
        );
      } finally {
        setLoading(false);
      }
    }

    loadMembers();
  }, []);

  async function addMember(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!form.startDate || !form.fee || Number(form.fee) <= 0) {
      setError("Please enter a valid membership fee and start date.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const savedMember = await createMember({
        name: form.name,
        email: form.email,
        phone: form.phone,
        plan: form.plan,
        fee: Number(form.fee),
        start_date: form.startDate,
        renewal_date: calculateRenewalDate(
          form.startDate,
          form.plan
        ),
      });

      setMembers((previous) => [
        ...previous,
        mapMember(savedMember),
      ]);

            setForm({
        name: "",
        email: "",
        phone: "",
        plan: "Monthly",
        fee: "",
        startDate: getTodayLocalDate(),
      });

      setShowForm(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save member"
      );
    } finally {
      setSaving(false);
    }
  }

  const activeCount = members.filter(
    (member) => getDaysRemaining(member.renewalDate) >= 0
  ).length;

  const expiredCount = members.length - activeCount;

  const dueSoonCount = members.filter((member) => {
    const days = getDaysRemaining(member.renewalDate);
    return days >= 0 && days <= 7;
  }).length;

  return (
    <main className="min-h-screen bg-[#0b1017] p-5 text-slate-100 md:p-8">
      <div className="mx-auto max-w-7xl space-y-8">

        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2 text-emerald-400">
              <Users size={20} />
              <span className="text-xs font-semibold uppercase tracking-widest">
                GymRenew Workspace
              </span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight">
              Member Management
            </h1>

            <p className="mt-2 text-sm text-slate-400">
              Manage memberships, renewals and member information.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-300"
          >
            <UserPlus size={18} />
            Add Member
          </button>
        </header>

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        <section className="grid gap-4 sm:grid-cols-3">
          <SummaryCard
            title="Total Members"
            value={members.length}
            icon={<Users size={20} />}
            color="text-emerald-400"
          />

          <SummaryCard
            title="Active Memberships"
            value={activeCount}
            icon={<CheckCircle2 size={20} />}
            color="text-emerald-400"
          />

          <SummaryCard
            title="Renewal Due Within 7 Days"
            value={dueSoonCount}
            icon={<Clock3 size={20} />}
            color="text-amber-400"
            subtitle={`Expired memberships: ${expiredCount}`}
          />
        </section>

        {showForm && (
          <section className="rounded-2xl border border-slate-800 bg-[#131c26] p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">
                  Register New Member
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Enter the member's details below.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={addMember} className="space-y-5">
              <div className="grid gap-5 md:grid-cols-2">

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Member Name
                  </label>
                  <input
                    required
                    placeholder="Enter member name"
                    className={inputStyle}
                    value={form.name}
                    onChange={(e) =>
                      setForm({ ...form, name: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Email Address
                  </label>
                  <input
                    required
                    type="email"
                    placeholder="Enter email address"
                    className={inputStyle}
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Phone Number
                  </label>
                  <input
                    required
                    type="tel"
                    minLength={10}
                    maxLength={20}
                    placeholder="Enter phone number"
                    className={inputStyle}
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Membership Plan
                  </label>
                  <select
                    className={inputStyle}
                    value={form.plan}
                    onChange={(e) =>
                      setForm({ ...form, plan: e.target.value })
                    }
                  >
                    <option>Monthly</option>
                    <option>Quarterly</option>
                    <option>Half-Yearly</option>
                    <option>Yearly</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Membership Fee (INR)
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    step="0.01"
                    placeholder="Enter membership fee"
                    className={inputStyle}
                    value={form.fee}
                    onChange={(e) =>
                      setForm({ ...form, fee: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Membership Start Date
                  </label>
                  <input
                    required
                    type="date"
                    className={inputStyle}
                    value={form.startDate}
                    onChange={(e) =>
                      setForm({ ...form, startDate: e.target.value })
                    }
                  />
                </div>
              </div>

              {form.startDate && (
                <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-4">
                  <p className="text-xs font-medium text-slate-400">
                    Calculated Renewal Date
                  </p>
                  <p className="mt-1 font-semibold text-emerald-400">
                    {formatDate(
                      calculateRenewalDate(form.startDate, form.plan)
                    )}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-emerald-400 px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Member"}
                </button>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-xl border border-slate-700 px-6 py-3 text-sm font-semibold text-slate-300 transition hover:bg-slate-800"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#131c26]">
          <div className="border-b border-slate-800 p-5">
            <h2 className="font-bold">Membership Records</h2>
            <p className="mt-1 text-sm text-slate-400">
              Track membership periods and upcoming renewals.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-[#1a2632] text-xs uppercase text-slate-400">
                <tr>
                  <th className="p-4">Member</th>
                  <th className="p-4">Plan</th>
                  <th className="p-4">Start Date</th>
                  <th className="p-4">Renewal Date</th>
                  <th className="p-4">Days Remaining</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Fee</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={7} className="p-10 text-center text-slate-400">
                      Loading members...
                    </td>
                  </tr>
                ) : members.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-10 text-center text-slate-500">
                      <Users size={30} className="mx-auto mb-3 opacity-50" />
                      No members added yet. Click Add Member to get started.
                    </td>
                  </tr>
                ) : (
                  members.map((member) => {
                    const days = getDaysRemaining(member.renewalDate);
                    const expired = days < 0;

                    return (
                      <tr
                        key={member.id}
                        className="border-t border-slate-800 transition hover:bg-slate-800/30"
                      >
                        <td className="p-4">
                          <p className="font-semibold text-white">
                            {member.name}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {member.email}
                          </p>
                        </td>

                        <td className="p-4 text-slate-300">{member.plan}</td>
                        <td className="p-4 text-slate-400">
                          {formatDate(member.startDate)}
                        </td>
                        <td className="p-4 text-slate-400">
                          {formatDate(member.renewalDate)}
                        </td>
                        <td className="p-4 text-slate-300">
                          {expired ? "Expired" : `${days} days`}
                        </td>
                        <td className="p-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              expired
                                ? "bg-red-400/10 text-red-300"
                                : days <= 7
                                ? "bg-amber-400/10 text-amber-300"
                                : "bg-emerald-400/10 text-emerald-300"
                            }`}
                          >
                            {expired
                              ? "Expired"
                              : days <= 7
                              ? "Due Soon"
                              : "Active"}
                          </span>
                        </td>
                        <td className="p-4 font-semibold text-slate-200">
                          ₹{member.fee.toLocaleString("en-IN")}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        <p className="text-center text-xs text-slate-500">
          GymRenew · Membership & Renewal Management
        </p>
      </div>
    </main>
  );
}

function SummaryCard({
  title,
  value,
  icon,
  color,
  subtitle,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  subtitle?: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-[#131c26] p-5 transition hover:border-slate-600">
      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>
        <div className={`rounded-xl bg-slate-800 p-2.5 ${color}`}>
          {icon}
        </div>
      </div>

      <h2 className="text-3xl font-bold">{value}</h2>

      {subtitle && (
        <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
      )}
    </div>
  );
}
