"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, CreditCard, Banknote } from "lucide-react";

interface BookingFormProps {
  serviceId: string;
  price: number;
  defaultAddress: string;
}

const TIME_SLOTS = [
  "09:00 AM - 10:30 AM",
  "11:00 AM - 12:30 PM",
  "02:00 PM - 03:30 PM",
  "04:30 PM - 06:00 PM",
];

export default function BookingForm({ serviceId, price, defaultAddress }: BookingFormProps) {
  const router = useRouter();
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];

  const [scheduledDate, setScheduledDate] = useState(tomorrow);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [serviceAddress, setServiceAddress] = useState(defaultAddress);
  const [customerNotes, setCustomerNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"MOCK_ONLINE" | "CASH_ON_SERVICE">(
    "MOCK_ONLINE"
  );
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleBooking(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        serviceId,
        scheduledDate,
        timeSlot,
        serviceAddress,
        customerNotes,
        paymentMethod,
      }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Booking failed");
      return;
    }

    router.push("/dashboard/customer");
    router.refresh();
  }

  return (
    <form onSubmit={handleBooking} className="space-y-5">
      {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-slate-700">Select Date</label>
          <input
            type="date"
            required
            min={tomorrow}
            value={scheduledDate}
            onChange={(e) => setScheduledDate(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">Preferred Time Slot</label>
          <select
            value={timeSlot}
            onChange={(e) => setTimeSlot(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          >
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Service Address</label>
        <input
          type="text"
          required
          value={serviceAddress}
          onChange={(e) => setServiceAddress(e.target.value)}
          placeholder="Flat / House No., Building, Landmark, Pincode"
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">
          Problem Description / Notes (Optional)
        </label>
        <textarea
          rows={3}
          value={customerNotes}
          onChange={(e) => setCustomerNotes(e.target.value)}
          placeholder="Describe the issue (e.g., Kitchen sink pipe dripping slowly)"
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
        />
      </div>

      {/* Payment Mode Selector (Future Gateway Ready) */}
      <div>
        <label className="block text-sm font-medium text-slate-700">Payment Option</label>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setPaymentMethod("MOCK_ONLINE")}
            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-left transition ${
              paymentMethod === "MOCK_ONLINE"
                ? "border-blue-600 bg-blue-50/60 ring-1 ring-blue-600"
                : "border-slate-200 hover:bg-slate-50"
            }`}
          >
            <CreditCard className="mt-0.5 h-5 w-5 text-blue-600" />
            <div>
              <p className="text-sm font-semibold text-slate-900">Escrow Pay (Simulated)</p>
              <p className="text-xs text-slate-500">
                Held safely until job completion OTP is verified.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setPaymentMethod("CASH_ON_SERVICE")}
            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-left transition ${
              paymentMethod === "CASH_ON_SERVICE"
                ? "border-blue-600 bg-blue-50/60 ring-1 ring-blue-600"
                : "border-slate-200 hover:bg-slate-50"
            }`}
          >
            <Banknote className="mt-0.5 h-5 w-5 text-emerald-600" />
            <div>
              <p className="text-sm font-semibold text-slate-900">Pay After Service</p>
              <p className="text-xs text-slate-500">Pay directly once the work is done.</p>
            </div>
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">
        <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
        <span>
          Your booking generates a unique <strong>4-digit Doorstep OTP</strong> so only your
          verified pro can start and close the job.
        </span>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full cursor-pointer rounded-xl bg-blue-600 py-3 text-sm font-bold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? "Confirming Booking..." : `Confirm Booking • ₹${price.toFixed(0)}`}
      </button>
    </form>
  );
}
