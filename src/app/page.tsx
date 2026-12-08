import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ShieldCheck, Star, Clock, MapPin, Search } from "lucide-react";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const { category, q } = await searchParams;

  const categories = await prisma.serviceCategory.findMany({
    orderBy: { name: "asc" },
  });

  const services = await prisma.service.findMany({
    where: {
      isActive: true,
      ...(category && category !== "all"
        ? { category: { slug: category } }
        : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { description: { contains: q, mode: "insensitive" } },
              { provider: { city: { contains: q, mode: "insensitive" } } },
            ],
          }
        : {}),
    },
    include: {
      category: true,
      provider: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      {/* Hero Banner */}
      <section className="bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 py-16 text-white">
        <div className="mx-auto max-w-6xl px-4 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-3.5 py-1 text-xs font-semibold text-blue-300 ring-1 ring-blue-400/30">
            <ShieldCheck className="h-4 w-4" />
            100% Background-Verified Local Professionals
          </span>

          <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl">
            Trusted Home Services, Delivered Right to Your Doorstep
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-300 sm:text-lg">
            Compare top-rated plumbers, electricians, cleaners, and appliance specialists in your
            neighborhood with upfront pricing and OTP-verified job safety.
          </p>

          {/* Search Bar */}
          <form
            action="/"
            method="GET"
            className="mx-auto mt-8 flex max-w-xl flex-col gap-2 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3 h-5 w-5 text-slate-400" />
              <input
                type="text"
                name="q"
                defaultValue={q || ""}
                placeholder="Search 'AC service', 'leak repair', or city..."
                className="w-full rounded-xl bg-white py-2.5 pl-11 pr-4 text-sm text-slate-900 shadow-lg focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg hover:bg-blue-500"
            >
              Find Pros
            </button>
          </form>
        </div>
      </section>

      {/* Main Content */}
      <section id="services" className="mx-auto max-w-6xl px-4 py-12">
        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/"
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              !category || category === "all"
                ? "bg-blue-600 text-white shadow-sm"
                : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100"
            }`}
          >
            All Services
          </Link>

          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/?category=${cat.slug}`}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                category === cat.slug
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100"
              }`}
            >
              {cat.name}
            </Link>
          ))}
        </div>

        {/* Service Listings Grid */}
        <div className="mt-8">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">
              Available Services ({services.length})
            </h2>
            {(q || category) && (
              <Link href="/" className="text-sm font-medium text-blue-600 hover:underline">
                Clear filters
              </Link>
            )}
          </div>

          {services.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <p className="text-slate-600">No services matched your search.</p>
              <Link
                href="/"
                className="mt-3 inline-block text-sm font-semibold text-blue-600 hover:underline"
              >
                View all available services
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => (
                <div
                  key={service.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
                >
                  <div>
                    {/* Category + Duration */}
                    <div className="flex items-center justify-between text-xs">
                      <span className="rounded-md bg-blue-50 px-2.5 py-1 font-semibold text-blue-700">
                        {service.category.name}
                      </span>
                      <span className="flex items-center gap-1 text-slate-500">
                        <Clock className="h-3.5 w-3.5" />
                        {service.durationMinutes} mins
                      </span>
                    </div>

                    {/* Title & Description */}
                    <h3 className="mt-3 text-lg font-bold text-slate-900">{service.title}</h3>
                    <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">
                      {service.description}
                    </p>

                    {/* Provider Info */}
                    <div className="mt-4 rounded-xl bg-slate-50 p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-800">
                          {service.provider.businessName}
                        </span>
                        {service.provider.verificationStatus === "VERIFIED" && (
                          <span className="flex items-center gap-1 text-xs font-medium text-emerald-700">
                            <ShieldCheck className="h-4 w-4 text-emerald-600" />
                            Verified
                          </span>
                        )}
                      </div>

                      <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {service.provider.city} ({service.provider.serviceRadiusKm} km radius)
                        </span>
                        <span className="flex items-center gap-1 font-semibold text-amber-600">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {service.provider.averageRating.toFixed(1)} ({service.provider.totalReviews})
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Price & Book CTA */}
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <div>
                      <span className="text-xs text-slate-500">Starts at</span>
                      <p className="text-xl font-extrabold text-slate-900">
                        ₹{Number(service.basePrice).toFixed(0)}
                      </p>
                    </div>

                    <Link
                      href={`/book/${service.id}`}
                      className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                    >
                      Book Now
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
