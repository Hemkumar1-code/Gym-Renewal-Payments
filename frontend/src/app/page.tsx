
import Link from "next/link";
import {
  LayoutDashboard,
  Users,
  Wallet,
  Bell,
  Settings,
  TrendingUp,
  Clock,
  ArrowUpRight,
  BrainCircuit,
  CreditCard,
  Dumbbell,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Members", href: "/members", icon: Users },
  { name: "Payments", href: "/payments", icon: Wallet },
  { name: "Reminders", href: "/reminders", icon: Bell },
  { name: "Settings", href: "/settings", icon: Settings },
];

const stats = [
  {
    title: "Total Members",
    value: "120",
    note: "Registered members",
    icon: Users,
    color: "text-emerald-400",
    bg: "bg-emerald-400/10",
  },
  {
    title: "Payments Received",
    value: "₹85,000",
    note: "Sample payment data",
    icon: Wallet,
    color: "text-blue-400",
    bg: "bg-blue-400/10",
  },
  {
    title: "Outstanding Fees",
    value: "₹15,000",
    note: "Pending collections",
    icon: CreditCard,
    color: "text-amber-400",
    bg: "bg-amber-400/10",
  },
  {
    title: "Pending Reminders",
    value: "08",
    note: "Follow-ups required",
    icon: Bell,
    color: "text-rose-400",
    bg: "bg-rose-400/10",
  },
];

const actions = [
  {
    title: "Manage Members",
    description: "Add and view gym members",
    href: "/members",
    icon: Users,
    color: "text-emerald-400",
  },
  {
    title: "Manage Payments",
    description: "Track member payments",
    href: "/payments",
    icon: Wallet,
    color: "text-blue-400",
  },
  {
    title: "View Reminders",
    description: "Manage member follow-ups",
    href: "/reminders",
    icon: Bell,
    color: "text-amber-400",
  },
  {
    title: "AI Priority",
    description: "Test AI recommendations",
    href: "/priority-test",
    icon: BrainCircuit,
    color: "text-purple-400",
  },
];

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-[#0b1017] text-slate-100">

      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-slate-800 bg-[#101720] p-6 md:flex md:flex-col">

          <div className="mb-12 flex items-center gap-3">
            <div className="rounded-xl bg-emerald-400 p-2 text-slate-950">
              <Dumbbell size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">
                GymRenew
              </h1>
              <p className="text-xs text-slate-400">
                Management System
              </p>
            </div>
          </div>

          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-slate-500">
            Main Menu
          </p>

          <nav className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = item.href === "/";

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    active
                      ? "bg-emerald-400/10 text-emerald-400"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <Icon size={19} />
                  {item.name}
                  {active && (
                    <span className="ml-auto h-2 w-2 rounded-full bg-emerald-400" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto rounded-2xl border border-emerald-400/20 bg-emerald-400/5 p-4">
            <BrainCircuit className="mb-3 text-emerald-400" size={26} />
            <h3 className="font-semibold">AI Assistance</h3>
            <p className="mt-2 text-xs leading-5 text-slate-400">
              Review payment priorities and member follow-ups.
            </p>
            <Link
              href="/priority-test"
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-400 hover:text-emerald-300"
            >
              Test AI Priority <ArrowUpRight size={15} />
            </Link>
          </div>

        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1 p-5 md:p-8">

          {/* Header */}
          <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="mb-2 text-sm text-emerald-400">
                Welcome back, Admin
              </p>
              <h2 className="text-3xl font-bold tracking-tight">
                Dashboard
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                Here's what's happening with your gym today.
              </p>
            </div>

            <div className="rounded-xl border border-slate-700 bg-[#131c26] px-4 py-3">
              <p className="text-xs text-slate-400">Account</p>
              <p className="mt-1 text-sm font-semibold">Gym Admin</p>
            </div>
          </header>

          {/* Mobile Navigation */}
          <div className="mb-7 flex gap-2 overflow-x-auto md:hidden">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm ${
                  item.href === "/"
                    ? "bg-emerald-400 text-slate-950"
                    : "border border-slate-700 bg-[#131c26] text-slate-300"
                }`}
              >
                {item.name}
              </Link>
            ))}
          </div>

          {/* Statistics */}
          <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="rounded-2xl border border-slate-800 bg-[#131c26] p-5 transition hover:border-slate-600"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-400">
                      {stat.title}
                    </p>
                    <div className={`rounded-xl p-3 ${stat.bg}`}>
                      <Icon size={21} className={stat.color} />
                    </div>
                  </div>

                  <h3 className="mt-5 text-3xl font-bold">
                    {stat.value}
                  </h3>

                  <p className="mt-2 text-xs text-slate-500">
                    {stat.note}
                  </p>
                </div>
              );
            })}
          </section>

          {/* Quick Actions */}
          <section className="mt-10">
            <div className="mb-5">
              <h3 className="text-xl font-bold">Quick Actions</h3>
              <p className="mt-1 text-sm text-slate-400">
                Manage your gym activities.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {actions.map((action) => {
                const Icon = action.icon;

                return (
                  <Link
                    key={action.title}
                    href={action.href}
                    className="group rounded-2xl border border-slate-800 bg-[#131c26] p-5 transition hover:-translate-y-1 hover:border-emerald-400/40"
                  >
                    <Icon
                      size={27}
                      className={`${action.color} mb-5`}
                    />
                    <h4 className="font-semibold transition group-hover:text-emerald-400">
                      {action.title}
                    </h4>
                    <p className="mt-2 text-sm text-slate-400">
                      {action.description}
                    </p>
                    <div className="mt-5 flex justify-end">
                      <ArrowUpRight
                        size={18}
                        className="text-slate-500 transition group-hover:text-emerald-400"
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Overview Cards */}
          <section className="mt-10 grid gap-5 lg:grid-cols-2">

            <div className="rounded-2xl border border-slate-800 bg-[#131c26] p-6">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-emerald-400/10 p-3">
                  <TrendingUp className="text-emerald-400" size={22} />
                </div>
                <div>
                  <h3 className="font-bold">Payment Overview</h3>
                  <p className="text-xs text-slate-400">
                    Payment management
                  </p>
                </div>
              </div>

              <p className="mt-5 text-sm leading-6 text-slate-400">
                Monitor member payments and outstanding membership fees.
              </p>

              <Link
                href="/payments"
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-400 hover:text-emerald-300"
              >
                View Payments <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#131c26] p-6">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-amber-400/10 p-3">
                  <Clock className="text-amber-400" size={22} />
                </div>
                <div>
                  <h3 className="font-bold">Follow-up Management</h3>
                  <p className="text-xs text-slate-400">
                    Member follow-up tracking
                  </p>
                </div>
              </div>

              <p className="mt-5 text-sm leading-6 text-slate-400">
                Review pending reminders and follow up with members.
              </p>

              <Link
                href="/reminders"
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-400 hover:text-emerald-300"
              >
                View Reminders <ArrowUpRight size={16} />
              </Link>
            </div>

          </section>

          <footer className="mt-12 border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
            © 2026 GymRenew Management System
          </footer>

        </main>
      </div>
    </div>
  );
}
