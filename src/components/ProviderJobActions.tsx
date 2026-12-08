"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ProviderJobActions({
  bookingId,
  status,
}: {
  bookingId: string;
  status: string;
}) {
  const router = useRouter();
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function triggerAction(action: string, requireOtp = false) {
    setError("");
    setLoading(true);

    const res = await fetch(`/api/bookings/${bookingId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, otp: requireOtp ? otp : undefined }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Action failed");
      return;
    }

    setOtp("");
    router.refresh();
  }

  if (status === "COMPLETED" || status === "CANCELLED") {
    return null;
  }

  return (
    <div className="mt-4 border-t border-slate-100 pt-4">
      {error && <p className="mb-2 text-xs font-medium text-red-600">{error}</p>}

      {status === "REQUESTED" && (
        <div className="flex gap-2">
          <button
            disabled={loading}
            onClick={() => triggerAction("ACCEPT")}
            className="cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Accept Job
          </button>
          <button
            disabled={loading}
            onClick={() => triggerAction("CANCEL")}
            className="cursor-pointer rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            Decline
          </button>
        </div>
      )}

      {status === "ACCEPTED" && (
        <button
          disabled={loading}
          onClick={() => triggerAction("ON_THE_WAY")}
          className="cursor-pointer rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
        >
          Mark &quot;On The Way&quot;
        </button>
      )}

      {status === "ON_THE_WAY" && (
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            maxLength={4}
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            placeholder="4-digit Start OTP"
            className="w-36 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
          />
          <button
            disabled={loading || otp.length !== 4}
            onClick={() => triggerAction("START_JOB", true)}
            className="cursor-pointer rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            Verify &amp; Start Work
          </button>
        </div>
      )}

      {status === "IN_PROGRESS" && (
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            maxLength={4}
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            placeholder="4-digit End OTP"
            className="w-36 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
          />
          <button
            disabled={loading || otp.length !== 4}
            onClick={() => triggerAction("COMPLETE_JOB", true)}
            className="cursor-pointer rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            Verify &amp; Complete Job
          </button>
        </div>
      )}
    </div>
  );
}
