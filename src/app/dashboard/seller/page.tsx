"use client";

import React, { useEffect, useState } from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import DashboardShell from "@/components/DashboardShell";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";

interface SellerAnalytics {
  stats: {
    listings: { active: number; pending: number; sold: number };
    totalOrders: number;
    totalRevenue: number;
    pendingShipments: number;
  };
  monthlyRevenue: Array<{ month: string; revenue: number; orders: number }>;
}

export default function SellerDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<SellerAnalytics | null>(null);

  useEffect(() => {
    if (user?.sellerStatus === "approved") {
      apiFetch<SellerAnalytics>("/analytics/seller")
        .then(setData)
        .catch(() => {});
    }
  }, [user]);

  return (
    <DashboardShell allowedRoles={["seller"]}>
      {user?.sellerStatus !== "approved" ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
          <h1 className="text-xl font-bold text-amber-900">
            Seller Account Status: <span className="uppercase">{user?.sellerStatus || "pending"}</span>
          </h1>
          <p className="mt-2 text-sm text-amber-800">
            Your seller account is currently awaiting admin approval. Once approved, you will be
            able to create listings and manage sales here.
          </p>
        </div>
      ) : (
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Seller Overview</h1>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase text-slate-500">Active Listings</p>
              <p className="mt-1 text-2xl font-black text-slate-900">
                {data?.stats.listings.active ?? 0}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase text-slate-500">Orders Received</p>
              <p className="mt-1 text-2xl font-black text-slate-900">
                {data?.stats.totalOrders ?? 0}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase text-slate-500">Sales Revenue</p>
              <p className="mt-1 text-2xl font-black text-emerald-700">
                ৳{(data?.stats.totalRevenue ?? 0).toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase text-slate-500">Pending Shipments</p>
              <p className="mt-1 text-2xl font-black text-amber-600">
                {data?.stats.pendingShipments ?? 0}
              </p>
            </div>
          </div>

          <div className="mt-8 rounded-2xl border border-slate-200 p-4">
            <h2 className="text-base font-bold text-slate-900">Monthly Revenue Trend</h2>
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.monthlyRevenue || []}>
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="revenue" fill="#059669" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
