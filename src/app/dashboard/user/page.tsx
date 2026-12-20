"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

interface UserAnalytics {
  stats: { totalOrders: number; totalSpent: number; wishlistCount: number };
  recentOrders: Array<{
    _id: string;
    amount: number;
    status: string;
    paymentStatus: string;
    listingId?: { title: string };
  }>;
  recentReviews: Array<{
    _id: string;
    rating: number;
    comment: string;
    listingId?: { title: string };
  }>;
}

export default function UserDashboardPage() {
  const [data, setData] = useState<UserAnalytics | null>(null);

  useEffect(() => {
    apiFetch<UserAnalytics>("/analytics/user")
      .then(setData)
      .catch(() => {});
  }, []);

  return (
    <DashboardShell allowedRoles={["user"]}>
      <h1 className="text-2xl font-extrabold text-slate-900">Buyer Overview</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase text-slate-500">Total Orders</p>
          <p className="mt-1 text-2xl font-black text-slate-900">{data?.stats.totalOrders ?? 0}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase text-slate-500">Total Spent</p>
          <p className="mt-1 text-2xl font-black text-emerald-700">
            ৳{(data?.stats.totalSpent ?? 0).toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase text-slate-500">Wishlist Items</p>
          <p className="mt-1 text-2xl font-black text-slate-900">
            {data?.stats.wishlistCount ?? 0}
          </p>
        </div>
      </div>

      <div className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Recent Orders</h2>
          <Link href="/dashboard/user/orders" className="text-sm font-semibold text-emerald-600">
            View all
          </Link>
        </div>
        <div className="mt-3 space-y-2">
          {data?.recentOrders?.length ? (
            data.recentOrders.map((o) => (
              <Link
                key={o._id}
                href={`/dashboard/user/orders/${o._id}`}
                className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 hover:bg-slate-50"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {o.listingId?.title || "Marketplace Item"}
                  </p>
                  <p className="text-xs text-slate-500">
                    Status: <span className="capitalize">{o.status}</span> • Payment:{" "}
                    <span className="capitalize">{o.paymentStatus}</span>
                  </p>
                </div>
                <span className="text-sm font-bold text-slate-900">
                  ৳{o.amount.toLocaleString()}
                </span>
              </Link>
            ))
          ) : (
            <p className="text-sm text-slate-500">No orders placed yet.</p>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
