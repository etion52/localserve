"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";

export default function ReviewForm({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const [punctuality, setPunctuality] = useState(5);
  const [quality, setQuality] = useState(5);
  const [value, setValue] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bookingId,
        punctualityRating: punctuality,
        qualityRating: quality,
        valueRating: value,
        comment,
      }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Failed to submit review");
      return;
    }

    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs"
    >
      <p className="font-bold text-slate-800">Rate Your Experience</p>
      {error && <p className="mt-1 text-red-600">{error}</p>}

      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        {[
          { label: "Punctuality", val: punctuality, set: setPunctuality },
          { label: "Work Quality", val: quality, set: setQuality },
          { label: "Value for Money", val: value, set: setValue },
        ].map((item) => (
          <div key={item.label} className="rounded-lg bg-white p-2.5 ring-1 ring-slate-200">
            <span className="block font-medium text-slate-600">{item.label}</span>
            <div className="mt-1 flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => item.set(star)}
                  className="cursor-pointer"
                >
                  <Star
                    className={`h-4 w-4 ${
                      star <= item.val
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-300"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <input
        type="text"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Write a quick review about the service..."
        className="mt-3 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
      />

      <button
        type="submit"
        disabled={loading}
        className="mt-3 cursor-pointer rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? "Submitting..." : "Submit Verified Review"}
      </button>
    </form>
  );
}
