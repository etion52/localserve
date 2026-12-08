import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import AdminVerifyButtons from "@/components/AdminVerifyButtons";
import { ShieldCheck, Users, IndianRupee } from "lucide-react";

export default async function AdminDashboardPage() {
  const user = await getSession();
  if (!user || user.role !== "ADMIN") redirect("/login");

  const [providers, revenueStats, totalBookings] = await Promise.all([
    prisma.providerProfile.findMany({
      include: { user: true, _count: { select: { services: true, bookings: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.transaction.aggregate({
      where: { status: "PAID" },
      _sum: { platformFee: true, grossAmount: true },
    }),
    prisma.booking.count(),
  ]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900">Platform Admin Console</h1>
      <p className="text-sm text-slate-500">
        Verify service providers, monitor platform commissions, and oversee trust &amp; safety.
      </p>

      {/* Platform Metrics */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase text-slate-400">
            <IndianRupee className="h-4 w-4 text-emerald-600" />
            Platform Commission Earned (15%)
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-700">
            ₹{Number(revenueStats._sum.platformFee || 0).toFixed(2)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase text-slate-400">
            <Users className="h-4 w-4 text-blue-600" />
            Registered Providers
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{providers.length}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase text-slate-400">Total Bookings</p>
          <p className="mt-2 text-2xl font-extrabold text-blue-600">{totalBookings}</p>
        </div>
      </div>

      {/* Provider Verification Queue */}
      <h2 className="mt-10 text-lg font-bold text-slate-900">Service Providers</h2>
      <div className="mt-4 space-y-3">
        {providers.map((pro) => (
          <div
            key={pro.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div>
              <div className="flex items-center gap-2.5">
                <h3 className="font-bold text-slate-900">{pro.businessName}</h3>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    pro.verificationStatus === "VERIFIED"
                      ? "bg-emerald-50 text-emerald-700"
                      : pro.verificationStatus === "REJECTED"
                      ? "bg-red-50 text-red-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {pro.verificationStatus}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Owner: {pro.user.name} ({pro.user.email}) • {pro.city} ({pro.pincode}) •{" "}
                {pro._count.services} services
              </p>
            </div>

            <AdminVerifyButtons
              providerId={pro.id}
              currentStatus={pro.verificationStatus}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
