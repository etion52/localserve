import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import BookingForm from "@/components/BookingForm";
import { ShieldCheck, Star, Clock, MapPin } from "lucide-react";

export default async function BookServicePage({
  params,
}: {
  params: Promise<{ serviceId: string }>;
}) {
  const user = await getSession();
  if (!user) {
    redirect("/login");
  }

  const { serviceId } = await params;

  const [service, dbUser] = await Promise.all([
    prisma.service.findUnique({
      where: { id: serviceId },
      include: { category: true, provider: true },
    }),
    prisma.user.findUnique({ where: { id: user.id } }),
  ]);

  if (!service) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="grid gap-8 md:grid-cols-5">
        {/* Left: Service & Pro Summary */}
        <div className="md:col-span-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
              {service.category.name}
            </span>
            <h1 className="mt-3 text-xl font-bold text-slate-900">{service.title}</h1>
            <p className="mt-2 text-sm text-slate-600">{service.description}</p>

            <div className="mt-4 flex items-center gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {service.durationMinutes} mins
              </span>
              <span className="text-lg font-extrabold text-slate-900">
                ₹{Number(service.basePrice).toFixed(0)}
              </span>
            </div>

            <hr className="my-5 border-slate-100" />

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Service Provider
              </p>
              <p className="mt-1 font-bold text-slate-900">{service.provider.businessName}</p>
              <div className="mt-1 flex items-center gap-2 text-xs text-slate-600">
                <span className="flex items-center gap-1 text-emerald-700">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Verified Pro
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 font-semibold text-amber-600">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {service.provider.averageRating.toFixed(1)}
                </span>
              </div>
              <p className="mt-2 flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5" />
                {service.provider.baseAddress}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Booking Form */}
        <div className="md:col-span-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold text-slate-900">Schedule Your Service</h2>
            <p className="mt-1 mb-6 text-sm text-slate-500">
              Choose a convenient time slot and address.
            </p>

            <BookingForm
              serviceId={service.id}
              price={Number(service.basePrice)}
              defaultAddress={dbUser?.address || ""}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
