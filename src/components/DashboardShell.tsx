"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Loader2, Menu, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface NavItem {
  label: string;
  href: string;
}

const USER_NAV: NavItem[] = [
  { label: "Overview", href: "/dashboard/user" },
  { label: "My Orders", href: "/dashboard/user/orders" },
  { label: "My Reviews", href: "/dashboard/user/reviews" },
  { label: "Become a Seller", href: "/dashboard/user/become-seller" },
  { label: "Profile", href: "/dashboard/user/profile" },
];

const SELLER_NAV: NavItem[] = [
  { label: "Overview", href: "/dashboard/seller" },
  { label: "My Listings", href: "/dashboard/seller/listings" },
  { label: "Create Listing", href: "/dashboard/seller/listings/create" },
  { label: "My Sales", href: "/dashboard/seller/sales" },
  { label: "My Purchases", href: "/dashboard/seller/purchases" },
  { label: "Profile", href: "/dashboard/seller/profile" },
];

const ADMIN_NAV: NavItem[] = [
  { label: "Overview", href: "/dashboard/admin" },
  { label: "Manage Users", href: "/dashboard/admin/users" },
  { label: "Seller Applications", href: "/dashboard/admin/applications" },
  { label: "Manage Sellers", href: "/dashboard/admin/sellers" },
  { label: "Manage Listings", href: "/dashboard/admin/listings" },
  { label: "Manage Categories", href: "/dashboard/admin/categories" },
  { label: "Manage Orders", href: "/dashboard/admin/orders" },
  { label: "Transactions", href: "/dashboard/admin/transactions" },
  { label: "Manage Reviews", href: "/dashboard/admin/reviews" },
];

export default function DashboardShell({
  allowedRoles,
  children,
}: {
  allowedRoles: ("admin" | "user" | "seller")[];
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace("/login");
      } else if (!allowedRoles.includes(user.role)) {
        router.replace("/unauthorized");
      } else if (
        user.role === "seller" &&
        user.sellerStatus !== "approved" &&
        pathname !== "/dashboard/seller"
      ) {
        router.replace("/dashboard/seller");
      }
    }
  }, [user, loading, allowedRoles, router]);

  const pendingSeller =
    user?.role === "seller" && user.sellerStatus !== "approved" && pathname !== "/dashboard/seller";

  if (loading || !user || !allowedRoles.includes(user.role) || pendingSeller) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  const navItems =
    user.role === "admin"
      ? ADMIN_NAV
      : user.role === "seller"
      ? user.sellerStatus === "approved"
        ? SELLER_NAV
        : SELLER_NAV.slice(0, 1)
      : USER_NAV;

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:px-8">
      {/* Mobile Sidebar Toggle */}
      <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 lg:hidden">
        <div className="flex items-center gap-3">
          <img
            src={user.profileImage}
            alt={user.name}
            className="h-9 w-9 rounded-full object-cover"
          />
          <div>
            <p className="text-sm font-bold text-slate-900">{user.name}</p>
            <p className="text-xs uppercase text-emerald-600">{user.role} Dashboard</p>
          </div>
        </div>
        <button
          onClick={() => setSidebarOpen((p) => !p)}
          className="rounded-xl border border-slate-200 p-2 text-slate-600"
        >
          {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? "block" : "hidden"
        } w-full shrink-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:block lg:w-64 lg:self-start`}
      >
        <div className="hidden items-center gap-3 border-b border-slate-100 pb-4 lg:flex">
          <img
            src={user.profileImage}
            alt={user.name}
            className="h-10 w-10 rounded-full object-cover"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-900">{user.name}</p>
            <p className="text-xs font-semibold uppercase text-emerald-600">{user.role}</p>
          </div>
        </div>

        <nav className="mt-3 space-y-1">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`block rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-emerald-600 text-white"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="min-w-0 flex-1 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        {children}
      </div>
    </div>
  );
}
