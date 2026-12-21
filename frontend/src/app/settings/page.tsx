
"use client";

import { useState } from "react";
import {
  Settings,
  User,
  Building2,
  Bell,
  Save,
  ShieldCheck,
  Mail,
  Phone,
  IndianRupee,
} from "lucide-react";

export default function SettingsPage() {
  const [gymName, setGymName] = useState("GymRenew Fitness");
  const [adminName, setAdminName] = useState("Administrator");
  const [email, setEmail] = useState("admin@gymrenew.com");
  const [phone, setPhone] = useState("");
  const [currency, setCurrency] = useState("INR");
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [renewalReminders, setRenewalReminders] = useState(true);
  const [success, setSuccess] = useState("");

  function saveSettings() {
    setSuccess("Settings saved for this session.");
    setTimeout(() => setSuccess(""), 3000);
  }

  return (
    <main className="min-h-screen bg-[#0b1017] p-6 text-white md:p-10">
      <div className="mx-auto max-w-5xl space-y-8">

        {/* Header */}
        <header>
          <div className="mb-2 flex items-center gap-3">
            <div className="rounded-xl bg-emerald-400/10 p-3">
              <Settings className="text-emerald-400" size={25} />
            </div>
            <h1 className="text-3xl font-bold">Settings</h1>
          </div>
          <p className="text-sm text-slate-400">
            Manage your gym information and application preferences.
          </p>
        </header>

        {/* Gym Information */}
        <section className="rounded-2xl border border-slate-800 bg-[#131c26] p-6">
          <div className="mb-6 flex items-center gap-3">
            <Building2 className="text-emerald-400" size={22} />
            <div>
              <h2 className="font-semibold">Gym Information</h2>
              <p className="text-xs text-slate-500">Basic gym details</p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Gym Name">
              <input className="field" value={gymName}
                onChange={(e) => setGymName(e.target.value)} />
            </Field>
            <Field label="Currency">
              <select className="field" value={currency}
                onChange={(e) => setCurrency(e.target.value)}>
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </Field>
          </div>
        </section>

        {/* Admin Profile */}
        <section className="rounded-2xl border border-slate-800 bg-[#131c26] p-6">
          <div className="mb-6 flex items-center gap-3">
            <User className="text-emerald-400" size={22} />
            <div>
              <h2 className="font-semibold">Admin Profile</h2>
              <p className="text-xs text-slate-500">Administrator contact details</p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Admin Name">
              <input className="field" value={adminName}
                onChange={(e) => setAdminName(e.target.value)} />
            </Field>
            <Field label="Email Address">
              <input className="field" type="email" value={email}
                onChange={(e) => setEmail(e.target.value)} />
            </Field>
            <Field label="Phone Number">
              <input className="field" type="tel" value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter phone number" />
            </Field>
          </div>
        </section>

        {/* Notifications */}
        <section className="rounded-2xl border border-slate-800 bg-[#131c26] p-6">
          <div className="mb-6 flex items-center gap-3">
            <Bell className="text-emerald-400" size={22} />
            <div>
              <h2 className="font-semibold">Notifications</h2>
              <p className="text-xs text-slate-500">Manage reminder preferences</p>
            </div>
          </div>

          <div className="space-y-5">
            <Toggle
              title="Email Notifications"
              description="Receive updates about gym activities."
              checked={emailNotifications}
              onChange={setEmailNotifications}
            />
            <div className="border-t border-slate-800" />
            <Toggle
              title="Membership Renewal Reminders"
              description="Enable membership renewal follow-up preferences."
              checked={renewalReminders}
              onChange={setRenewalReminders}
            />
          </div>
        </section>

        {/* Security */}
        <section className="rounded-2xl border border-slate-800 bg-[#131c26] p-6">
          <div className="flex items-center gap-3">
            <ShieldCheck className="text-emerald-400" size={22} />
            <div>
              <h2 className="font-semibold">Security</h2>
              <p className="text-xs text-slate-500">
                Account security settings can be connected to the authentication backend.
              </p>
            </div>
          </div>
          <p className="mt-4 text-sm text-slate-400">
            Password management and login security are not connected yet.
          </p>
        </section>

        {/* Save */}
        <div className="flex flex-wrap items-center gap-4">
          <button
            onClick={saveSettings}
            className="flex items-center gap-2 rounded-xl bg-emerald-400 px-6 py-3 font-semibold text-[#07130e] hover:bg-emerald-300"
          >
            <Save size={18} />
            Save Settings
          </button>

          {success && (
            <p role="status" className="text-sm text-emerald-400">
              {success}
            </p>
          )}
        </div>

      </div>
    </main>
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

function Toggle({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-slate-200">{title}</p>
        <p className="mt-1 text-xs text-slate-500">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-emerald-400" : "bg-slate-600"
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
            checked ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}
