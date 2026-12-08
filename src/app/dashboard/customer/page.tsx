import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import ReviewForm from "@/components/ReviewForm";
import { Calendar, Clock, MapPin, KeyRound, ShieldCheck, Star } from "lucide-react";

export default async function CustomerDashboardPage() {
  const user = await getSession();
  if (!user) redirect("/login");

  const bookings = await prisma.booking.findMany({
    where: { customerId: user.id },
    include: {
      service: true,
      provider: true,
      transaction: true,
      review: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Bookings</h1>
          <p className="text-sm text-slate-500">
            Track your service requests, share doorstep OTPs, and rate completed jobs.
          </p>
        </div>
        <Link
          href="/"
          className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          + Book New Service
        </Link>
      </div>

      {bookings.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-slate-600">You haven&apos;t booked any services yet.</p>
          <Link
            href="/"
            className="mt-3 inline-block text-sm font-semibold text-blue-600 hover:underline"
          >
            Browse trusted local professionals →
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                      {booking.status.replaceAll("_", " ")}
                    </span>
                    <span className="text-xs text-slate-400">#{booking.id.slice(-6)}</span>
                  </div>
                  <h2 className="mt-2 text-lg font-bold text-slate-900">
                    {booking.service.title}
                  </h2>
                  <p className="text-sm font-medium text-slate-600">
                    Provider: {booking.provider.businessName}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-xl font-extrabold text-slate-900">
                    ₹{Number(booking.totalAmount).toFixed(0)}
                  </p>
                  {booking.transaction && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {booking.transaction.status.replaceAll("_", " ")}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-600">
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  {new Date(booking.scheduledDate).toDateString()}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4 text-slate-400" />
                  {booking.timeSlot}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="h-4 w-4 text-slate-400" />
                  {booking.serviceAddress}
                </span>
              </div>

              {booking.status !== "COMPLETED" && booking.status !== "CANCELLED" && (
                <div className="mt-4 flex flex-wrap items-center gap-6 rounded-xl bg-amber-50/80 p-3.5 text-xs ring-1 ring-amber-200/70">
                  <div className="flex items-center gap-1.5 font-semibold text-amber-900">
                    <KeyRound className="h-4 w-4 text-amber-600" />
                    Doorstep Safety Codes:
                  </div>
                  <div>
                    <span className="text-slate-600">Start Job OTP: </span>
                    <span className="rounded bg-white px-2 py-0.5 font-mono text-sm font-bold text-slate-900 shadow-xs">
                      {booking.startOtp}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-600">Complete Job OTP: </span>
                    <span className="rounded bg-white px-2 py-0.5 font-mono text-sm font-bold text-slate-900 shadow-xs">
                      {booking.endOtp}
                    </span>
                  </div>
                </div>
              )}

              {/* Multi-Dimensional Review Box on Completed Jobs */}
              {booking.status === "COMPLETED" && !booking.review && (
                <ReviewForm bookingId={booking.id} />
              )}

              {booking.review && (
                <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  <span>
                    You rated this service <strong>{booking.review.overallRating}/5</strong>
                    {booking.review.comment ? ` — "${booking.review.comment}"` : ""}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
