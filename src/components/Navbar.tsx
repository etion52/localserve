"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Wrench, LogOut, LayoutDashboard, CalendarCheck } from "lucide-react";
import { SessionUser } from "@/lib/auth";

export default function Navbar({ user }: { user: SessionUser | null }) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 text-xl font-bold text-slate-900">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
            <Wrench className="h-5 w-5" />
          </div>
          <span>
            Local<span className="text-blue-600">Serve</span>
          </span>
        </Link>

        {/* Navigation Links */}
        <nav className="flex items-center gap-4 text-sm font-medium">
          <Link href="/#services" className="text-slate-600 hover:text-blue-600">
            Explore Services
          </Link>

          {!user ? (
            <>
              <Link
                href="/login"
                className="rounded-lg px-3.5 py-2 text-slate-700 hover:bg-slate-100"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-blue-600 px-4 py-2 text-white shadow-sm hover:bg-blue-700"
              >
                Join Now
              </Link>
            </>
          ) : (
            <>
              {user.role === "ADMIN" ? (
                <Link
                  href="/dashboard/admin"
                  className="flex items-center gap-1.5 rounded-lg bg-purple-50 px-3.5 py-2 text-purple-700 hover:bg-purple-100"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Admin Console
                </Link>
              ) : user.role === "PROVIDER" ? (
                <Link
                  href="/dashboard/provider"
                  className="flex items-center gap-1.5 rounded-lg bg-blue-50 px-3.5 py-2 text-blue-700 hover:bg-blue-100"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Pro Dashboard
                </Link>
              ) : (
                <Link
                  href="/dashboard/customer"
                  className="flex items-center gap-1.5 rounded-lg bg-blue-50 px-3.5 py-2 text-blue-700 hover:bg-blue-100"
                >
                  <CalendarCheck className="h-4 w-4" />
                  My Bookings
                </Link>
              )}

              <span className="hidden text-slate-500 sm:inline">Hi, {user.name.split(" ")}</span>

              <button
                onClick={handleLogout}
                className="flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-slate-600 hover:bg-slate-100"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
