"use client";

import { useState } from "react";
import {
  getPriority,
  PriorityResponse,
} from "@/lib/priority-api";

function formatField(value: unknown): string {
  if (typeof value === "string") return value;

  if (value === null || value === undefined) {
    return "Not provided by AI engine";
  }

  if (typeof value === "object") {
    return JSON.stringify(value, null, 2);
  }

  return String(value);
}

export default function PriorityTestPage() {
  const [result, setResult] = useState<PriorityResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function testPriority() {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await getPriority({
        member_ref: "MBR_TEST001",
        membership_ref: "MS_TEST001",
        outstanding_paise: 200000,
        overdue_days: 15,
        days_to_expiry: 5,
        outstanding_percentage: 60,
        is_frozen: false,
        data_review_required: false,
        email_opt_out: false,
        sms_opt_out: false,
      });

      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold">
          AI Priority API Test
        </h1>

        <p className="text-slate-400">
          Test the AI priority service using synthetic member data.
        </p>

        <button
          onClick={testPriority}
          disabled={loading}
          className="rounded-lg bg-emerald-500 px-6 py-3 font-semibold text-black disabled:opacity-50"
        >
          {loading ? "Checking Priority..." : "Test AI Priority"}
        </button>

        {error && (
          <div className="rounded-lg border border-red-500 bg-red-900/30 p-4">
            Error: {error}
          </div>
        )}

        {result && (
          <div className="rounded-xl border border-slate-700 bg-slate-900 p-6 space-y-5">
            <h2 className="text-xl font-semibold">
              AI Priority Result
            </h2>

            <p>Member: {result.member_ref}</p>
            <p>Membership: {result.membership_ref}</p>
            <p>Score: {result.priority_score}</p>
            <p>Level: {result.priority_level}</p>
            <p>Status: {result.status}</p>

            <div>
              <h3 className="font-semibold mb-2">Reasons</h3>
              <ul className="list-disc pl-5 text-slate-300 space-y-1">
                {Array.isArray(result.reasons)
                  ? result.reasons.map((reason, index) => (
                      <li key={index}>{reason}</li>
                    ))
                  : typeof result.reasons === "string"
                    ? result.reasons.split(";").map((reason, index) => (
                        <li key={index}>{reason.trim()}</li>
                      ))
                    : <li>No reasons available</li>}
              </ul>
            </div>

            <div className="rounded-lg border border-slate-700 bg-slate-800/70 p-4">
              <h3 className="font-semibold text-emerald-400 mb-2">
                Score Breakdown
              </h3>
              <pre className="whitespace-pre-wrap break-words text-sm text-slate-300">
                {formatField(result.score_breakdown)}
              </pre>
            </div>

            <div className="rounded-lg border border-slate-700 bg-slate-800/70 p-4">
              <h3 className="font-semibold text-emerald-400 mb-2">
                Priority Score Explanation
              </h3>
              <p className="whitespace-pre-wrap break-words text-sm text-slate-300">
                {formatField(result.priority_explanation)}
              </p>
            </div>

            <p>
              Recommended action: {result.recommended_action}
            </p>
          </div>
        )}
      </div>
    </main>
  );
}