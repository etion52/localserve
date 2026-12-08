"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminVerifyButtons({
  providerId,
  currentStatus,
}: {
  providerId: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function updateStatus(status: "VERIFIED" | "REJECTED") {
    setLoading(true);
    await fetch(`/api/admin/providers/${providerId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setLoading(false);
    router.refresh();
  }

  return (
    <div className="flex gap-2">
      {currentStatus !== "VERIFIED" && (
        <button
          disabled={loading}
          onClick={() => updateStatus("VERIFIED")}
          className="cursor-pointer rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          Approve &amp; Verify
        </button>
      )}
      {currentStatus !== "REJECTED" && (
        <button
          disabled={loading}
          onClick={() => updateStatus("REJECTED")}
          className="cursor-pointer rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
        >
          Reject
        </button>
      )}
    </div>
  );
}
