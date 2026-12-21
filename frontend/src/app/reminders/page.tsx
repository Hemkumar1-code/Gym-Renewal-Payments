
"use client";

import { useState } from "react";
import {
  Bell,
  Search,
  Clock,
  CheckCircle2,
  Send,
  CalendarDays,
  MessageSquare,
} from "lucide-react";

interface Reminder {
  id: number;
  name: string;
  message: string;
  date: string;
  status: "Pending" | "Sent";
}

const initialReminders: Reminder[] = [
  {
    id: 1,
    name: "Arun Kumar",
    message: "Membership renewal due soon",
    date: "2026-12-20",
    status: "Pending",
  },
  {
    id: 2,
    name: "Priya",
    message: "Outstanding payment reminder",
    date: "2026-12-21",
    status: "Pending",
  },
  {
    id: 3,
    name: "Rahul",
    message: "Membership renewal reminder",
    date: "2026-12-18",
    status: "Sent",
  },
];

export default function RemindersPage() {
  const [reminders, setReminders] = useState<Reminder[]>(initialReminders);
  const [search, setSearch] = useState("");

  const filteredReminders = reminders.filter((item) =>
    `${item.name} ${item.message}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const pendingCount = reminders.filter(
    (r) => r.status === "Pending"
  ).length;

  const sentCount = reminders.filter(
    (r) => r.status === "Sent"
  ).length;

  function markSent(id: number) {
    setReminders((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, status: "Sent" } : item
      )
    );
  }

  return (
    <main className="min-h-screen bg-[#0b1017] p-6 text-white md:p-10">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-8">
          <div className="mb-2 flex items-center gap-3">
            <div className="rounded-xl bg-emerald-400/10 p-3">
              <Bell className="text-emerald-400" size={25} />
            </div>
            <h1 className="text-3xl font-bold tracking-tight">
              Reminders
            </h1>
          </div>

          <p className="text-sm text-slate-400">
            Manage membership renewals and outstanding payment follow-ups.
          </p>
        </div>

        {/* Summary Cards */}
        <div className="mb-7 grid gap-4 sm:grid-cols-3">

          <div className="rounded-2xl border border-slate-800 bg-[#131c26] p-6">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-slate-400">Total Reminders</p>
              <Bell className="text-emerald-400" size={21} />
            </div>
            <h2 className="text-3xl font-bold">{reminders.length}</h2>
            <p className="mt-2 text-xs text-slate-500">
              All scheduled follow-ups
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#131c26] p-6">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-slate-400">Pending</p>
              <Clock className="text-amber-400" size={21} />
            </div>
            <h2 className="text-3xl font-bold">{pendingCount}</h2>
            <p className="mt-2 text-xs text-slate-500">
              Awaiting follow-up
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#131c26] p-6">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-slate-400">Sent</p>
              <CheckCircle2 className="text-emerald-400" size={21} />
            </div>
            <h2 className="text-3xl font-bold">{sentCount}</h2>
            <p className="mt-2 text-xs text-slate-500">
              Marked as completed
            </p>
          </div>

        </div>

        {/* Reminder Records */}
        <div className="rounded-2xl border border-slate-800 bg-[#131c26] p-6">

          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">
                Reminder Records
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Track your member follow-ups
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-slate-700 bg-[#0b1017] px-3 py-2.5">
              <Search size={17} className="text-slate-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search reminders..."
                className="w-40 bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">

              <thead>
                <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-4 font-medium">Member</th>
                  <th className="px-4 py-4 font-medium">Reminder</th>
                  <th className="px-4 py-4 font-medium">Date</th>
                  <th className="px-4 py-4 font-medium">Status</th>
                  <th className="px-4 py-4 font-medium">Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredReminders.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-slate-800/70 transition hover:bg-slate-800/20 last:border-0"
                  >
                    <td className="px-4 py-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-400/10 text-xs font-semibold text-emerald-400">
                          {item.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium text-slate-200">
                          {item.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-5 text-slate-400">
                      <div className="flex items-center gap-2">
                        <MessageSquare size={15} className="text-slate-500" />
                        {item.message}
                      </div>
                    </td>

                    <td className="px-4 py-5 text-slate-400">
                      <div className="flex items-center gap-2">
                        <CalendarDays size={15} className="text-slate-500" />
                        {item.date}
                      </div>
                    </td>

                    <td className="px-4 py-5">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                          item.status === "Sent"
                            ? "border border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                            : "border border-amber-500/20 bg-amber-500/10 text-amber-400"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="px-4 py-5">
                      <button
                        disabled={item.status === "Sent"}
                        onClick={() => markSent(item.id)}
                        className="flex items-center gap-2 rounded-lg bg-emerald-400/10 px-3 py-2 text-xs font-medium text-emerald-400 transition hover:bg-emerald-400/20 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Send size={13} />
                        {item.status === "Sent" ? "Completed" : "Mark as Sent"}
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredReminders.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-12 text-center text-slate-500"
                    >
                      No reminders found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-5 border-t border-slate-800 pt-4 text-xs text-slate-500">
            Showing {filteredReminders.length} of {reminders.length} reminders
          </div>

        </div>
      </div>
    </main>
  );
}
