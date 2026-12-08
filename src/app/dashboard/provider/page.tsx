import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import ProviderJobActions from "@/components/ProviderJobActions";
import AddServiceForm from "@/components/AddServiceForm";
import { Wallet, ShieldCheck, Calendar, Clock, MapPin } from "lucide-react";

export default async function ProviderDashboardPage() {
  const user = await getSession();
  if (!user || user.role !== "PROVIDER") redirect("/login");

  const [provider, categories] = await Promise.all([
    prisma.providerProfile.findUnique({
      where: { userId: user.id },
      include: {
        wallet: true,
        services: { include: { category: true } },
        bookings: {
          include: { service: true, customer: true, transaction: true },
          orderBy: { createdAt: "desc" },
        },
      },
    }),
    prisma.serviceCategory.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!provider) redirect("/");

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900">{provider.businessName}</h1>
            {provider.verificationStatus === "VERIFIED" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                Verified Pro
              </span>
            )}
          </div>
          <p className="text-sm text-slate-500">
            Manage incoming customer jobs, publish new services, and track wallet payouts.
          </p>
        </div>

        <AddServiceForm categories={categories} />
      </div>

      {/* Wallet Cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase text-slate-400">
            <Wallet className="h-4 w-4 text-emerald-600" />
            Available Balance
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            ₹{Number(provider.wallet?.availableBalance || 0).toFixed(2)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase text-slate-400">Pending in Escrow</p>
          <p className="mt-2 text-2xl font-extrabold text-amber-600">
            ₹{Number(provider.wallet?.pendingEscrow || 0).toFixed(2)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase text-slate-400">Lifetime Net Earnings (85%)</p>
          <p className="mt-2 text-2xl font-extrabold text-blue-600">
            ₹{Number(provider.wallet?.totalEarned || 0).toFixed(2)}
          </p>
        </div>
      </div>

      {/* Active Services List */}
      <h2 className="mt-10 text-lg font-bold text-slate-900">
        My Listed Services ({provider.services.length})
      </h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {provider.services.map((srv) => (
          <div
            key={srv.id}
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4"
          >
            <div>
              <span className="text-xs font-semibold text-blue-600">{srv.category.name}</span>
              <p className="font-bold text-slate-900">{srv.title}</p>
            </div>
            <span className="font-extrabold text-slate-900">₹{Number(srv.basePrice).toFixed(0)}</span>
          </div>
        ))}
      </div>

      {/* Incoming Jobs */}
      <h2 className="mt-10 text-lg font-bold text-slate-900">
        Service Jobs ({provider.bookings.length})
      </h2>

      {provider.bookings.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No customer bookings yet.
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {provider.bookings.map((booking) => (
            <div
              key={booking.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                    {booking.status.replaceAll("_", " ")}
                  </span>
                  <h3 className="mt-2 text-lg font-bold text-slate-900">{booking.service.title}</h3>
                  <p className="text-sm text-slate-600">
                    Customer: <strong>{booking.customer.name}</strong> ({booking.customer.phone || booking.customer.email})
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-lg font-extrabold text-slate-900">
                    ₹{Number(booking.totalAmount).toFixed(0)}
                  </p>
                  {booking.transaction && (
                    <p className="text-xs text-emerald-700">
                      Your 85% Share: ₹{Number(booking.transaction.providerShare).toFixed(2)}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-600">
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

              {booking.customerNotes && (
                <p className="mt-2 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-600">
                  <strong>Note:</strong> {booking.customerNotes}
                </p>
              )}

              <ProviderJobActions bookingId={booking.id} status={booking.status} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
