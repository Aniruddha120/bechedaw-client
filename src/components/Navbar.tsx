"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Menu,
  X,
  ShoppingBag,
  LayoutDashboard,
  Package,
  Settings,
  LogOut,
  ChevronDown,
  Store,
  Bell,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";

interface NotificationItem {
  _id: string;
  title: string;
  message: string;
  link?: string;
  read: boolean;
  createdAt: string;
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = useCallback(() => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    apiFetch<{ notifications: NotificationItem[]; unreadCount: number }>("/notifications")
      .then((d) => {
        setNotifications(d.notifications || []);
        setUnreadCount(d.unreadCount || 0);
      })
      .catch(() => {});
  }, [user]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const markAllRead = async () => {
    try {
      await apiFetch("/notifications/read-all", { method: "PATCH" });
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch {
      // ignore
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/listings?search=${encodeURIComponent(searchQuery.trim())}`);
      setMobileOpen(false);
    }
  };

  const dashboardHref =
    user?.role === "admin"
      ? "/dashboard/admin"
      : user?.role === "seller"
      ? "/dashboard/seller"
      : "/dashboard/user";

  const ordersHref =
    user?.role === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders";

  const profileHref =
    user?.role === "seller" ? "/dashboard/seller/profile" : "/dashboard/user/profile";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">
            Bechedaw<span className="text-emerald-600">.com</span>
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 lg:flex">
          <Link href="/" className="hover:text-emerald-600 transition-colors">
            Home
          </Link>
          <Link href="/listings" className="hover:text-emerald-600 transition-colors">
            Browse Listings
          </Link>
          <Link href="/categories" className="hover:text-emerald-600 transition-colors">
            Categories
          </Link>
          <Link href="/about" className="hover:text-emerald-600 transition-colors">
            About Us
          </Link>
          <Link href="/contact" className="hover:text-emerald-600 transition-colors">
            Contact
          </Link>
        </nav>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="hidden flex-1 max-w-xs md:flex">
          <div className="relative w-full">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search pre-owned goods..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-3.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-600"
            >
              <Search className="h-4 w-4" />
            </button>
          </div>
        </form>

        {/* Auth / Profile */}
        <div className="hidden items-center gap-3 md:flex">
          {!user ? (
            <>
              <Link
                href="/login"
                className="rounded-xl px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 transition-colors"
              >
                Register
              </Link>
            </>
          ) : (
            <>
            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen((p) => !p);
                  if (!notifOpen) loadNotifications();
                }}
                aria-label="Notifications"
                className="relative rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div
                  onMouseLeave={() => setNotifOpen(false)}
                  className="absolute right-0 mt-2 max-h-96 w-80 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-lg"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 px-2 pb-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
                      Notifications
                    </p>
                    {unreadCount > 0 && (
                      <button onClick={markAllRead} className="text-xs font-semibold text-emerald-600">
                        Mark all read
                      </button>
                    )}
                  </div>
                  {notifications.length === 0 ? (
                    <p className="px-2 py-4 text-center text-xs text-slate-500">No notifications yet.</p>
                  ) : (
                    notifications.map((n) => (
                      <Link
                        key={n._id}
                        href={n.link || dashboardHref}
                        onClick={async () => {
                          setNotifOpen(false);
                          if (!n.read) {
                            try {
                              await apiFetch(`/notifications/${n._id}/read`, { method: "PATCH" });
                              loadNotifications();
                            } catch {
                              // ignore
                            }
                          }
                        }}
                        className={`block rounded-lg px-2 py-2 hover:bg-slate-50 ${
                          n.read ? "opacity-70" : ""
                        }`}
                      >
                        <p className="text-xs font-bold text-slate-900">{n.title}</p>
                        <p className="mt-0.5 text-xs text-slate-600">{n.message}</p>
                      </Link>
                    ))
                  )}
                </div>
              )}
            </div>
            <div className="relative">
              <button
                onClick={() => setDropdownOpen((p) => !p)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <img
                  src={user.profileImage}
                  alt={user.name}
                  className="h-7 w-7 rounded-full object-cover"
                />
                <span className="max-w-[110px] truncate">{user.name}</span>
                <ChevronDown className="h-4 w-4 text-slate-400" />
              </button>

              {dropdownOpen && (
                <div
                  onMouseLeave={() => setDropdownOpen(false)}
                  className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"
                >
                  <div className="border-b border-slate-100 px-3 py-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
                      {user.role}
                    </p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                  </div>
                  <Link
                    href={dashboardHref}
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Link>
                  {user.role === "seller" && (
                    <Link
                      href="/dashboard/seller/listings"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                    >
                      <Store className="h-4 w-4" />
                      My Listings
                    </Link>
                  )}
                  <Link
                    href={ordersHref}
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                  >
                    <Package className="h-4 w-4" />
                    My Orders
                  </Link>
                  <Link
                    href={profileHref}
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                  >
                    <Settings className="h-4 w-4" />
                    Profile Settings
                  </Link>
                  <button
                    onClick={() => {
                      logout();
                      setDropdownOpen(false);
                      router.push("/");
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileOpen((p) => !p)}
          aria-label="Toggle Menu"
          className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 md:hidden"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <form onSubmit={handleSearch} className="mb-4">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search pre-owned goods..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-3.5 pr-10 text-sm"
              />
              <button
                type="submit"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500"
              >
                <Search className="h-4 w-4" />
              </button>
            </div>
          </form>
          <div className="flex flex-col gap-2 text-sm font-medium text-slate-700">
            <Link href="/" onClick={() => setMobileOpen(false)} className="py-1.5">
              Home
            </Link>
            <Link href="/listings" onClick={() => setMobileOpen(false)} className="py-1.5">
              Browse Listings
            </Link>
            <Link href="/categories" onClick={() => setMobileOpen(false)} className="py-1.5">
              Categories
            </Link>
            <Link href="/about" onClick={() => setMobileOpen(false)} className="py-1.5">
              About Us
            </Link>
            <Link href="/contact" onClick={() => setMobileOpen(false)} className="py-1.5">
              Contact
            </Link>
            <hr className="my-2 border-slate-200" />
            {!user ? (
              <div className="flex gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl border border-slate-200 py-2 text-center"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl bg-emerald-600 py-2 text-center text-white"
                >
                  Register
                </Link>
              </div>
            ) : (
              <>
                <Link href={dashboardHref} onClick={() => setMobileOpen(false)} className="py-1.5">
                  Dashboard
                </Link>
                {user.role === "seller" && (
                  <Link
                    href="/dashboard/seller/listings"
                    onClick={() => setMobileOpen(false)}
                    className="py-1.5"
                  >
                    My Listings
                  </Link>
                )}
                <Link href={ordersHref} onClick={() => setMobileOpen(false)} className="py-1.5">
                  My Orders
                </Link>
                <Link href={profileHref} onClick={() => setMobileOpen(false)} className="py-1.5">
                  Profile Settings
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                    router.push("/");
                  }}
                  className="py-1.5 text-left text-red-600"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
