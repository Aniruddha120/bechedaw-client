"use client";

import React, { useEffect, useState } from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

interface AdminAnalytics {
  stats: {
    totalUsers: number;
    totalSellers: number;
    pendingApplications: number;
    listings: { active: number; pending: number; sold: number };
    totalOrders: number;
    totalRevenue: number;
  };
  popularCategories: Array<{ name: string; count: number }>;
  monthlyOrders: Array<{ month: string; orders: number; revenue: number }>;
  monthlyListings: Array<{ month: string; listings: number; approved: number }>;
  applicationTrends: Array<{
    month: string;
    total: number;
    approved: number;
    pending: number;
    rejected: number;
  }>;
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminAnalytics | null>(null);

  useEffect(() => {
    apiFetch<AdminAnalytics>("/analytics/admin")
      .then(setData)
      .catch(() => {});
  }, []);

  return (
    <DashboardShell allowedRoles={["admin"]}>
      <h1 className="text-2xl font-extrabold text-slate-900">Admin Platform Overview</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase text-slate-500">Total Users</p>
          <p className="mt-1 text-2xl font-black text-slate-900">{data?.stats.totalUsers ?? 0}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase text-slate-500">Total Sellers</p>
          <p className="mt-1 text-2xl font-black text-slate-900">{data?.stats.totalSellers ?? 0}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase text-slate-500">Active / Pending Listings</p>
          <p className="mt-1 text-2xl font-black text-slate-900">
            {data?.stats.listings.active ?? 0} / {data?.stats.listings.pending ?? 0}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase text-slate-500">Platform Revenue</p>
          <p className="mt-1 text-2xl font-black text-emerald-700">
            ৳{(data?.stats.totalRevenue ?? 0).toLocaleString()}
          </p>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 p-4">
          <h2 className="text-base font-bold text-slate-900">Monthly Order Trends</h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.monthlyOrders || []}>
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="orders" fill="#059669" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 p-4">
          <h2 className="text-base font-bold text-slate-900">Popular Categories</h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.popularCategories || []}>
                <XAxis dataKey="name" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="count" fill="#d97706" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 p-4">
          <h2 className="text-base font-bold text-slate-900">Monthly Listing Trends</h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.monthlyListings || []}>
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="listings" fill="#059669" radius={[6, 6, 0, 0]} />
                <Bar dataKey="approved" fill="#34d399" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 p-4">
          <h2 className="text-base font-bold text-slate-900">Seller Application Trends</h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.applicationTrends || []}>
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="approved" fill="#059669" radius={[6, 6, 0, 0]} />
                <Bar dataKey="pending" fill="#d97706" radius={[6, 6, 0, 0]} />
                <Bar dataKey="rejected" fill="#dc2626" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
