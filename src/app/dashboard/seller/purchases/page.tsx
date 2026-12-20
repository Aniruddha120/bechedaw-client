"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

export default function SellerPurchasesPage() {
  const [orders, setOrders] = useState<
    Array<{ _id: string; amount: number; status: string; paymentStatus: string; listingId?: { title: string } }>
  >([]);

  useEffect(() => {
    apiFetch<{ orders: typeof orders }>("/orders/my-orders")
      .then((d) => setOrders(d.orders || []))
      .catch(() => {});
  }, []);

  return (
    <DashboardShell allowedRoles={["seller"]}>
      <h1 className="text-2xl font-extrabold text-slate-900">My Purchases</h1>
      <div className="mt-6 space-y-2">
        {orders.map((o) => (
          <Link
            key={o._id}
            href={`/dashboard/user/orders/${o._id}`}
            className="flex items-center justify-between rounded-xl border border-slate-200 p-4 hover:bg-slate-50"
          >
            <div>
              <p className="font-semibold text-slate-900">{o.listingId?.title}</p>
              <p className="text-xs text-slate-500 capitalize">
                {o.status} • {o.paymentStatus}
              </p>
            </div>
            <span className="font-bold">৳{o.amount.toLocaleString()}</span>
          </Link>
        ))}
        {orders.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-500">No purchases yet.</p>
        )}
      </div>
    </DashboardShell>
  );
}
