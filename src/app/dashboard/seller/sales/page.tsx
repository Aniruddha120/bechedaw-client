"use client";

import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

interface SaleOrder {
  _id: string;
  amount: number;
  status: string;
  paymentStatus: string;
  listingId?: { title: string };
  buyerId?: { name: string; email: string };
}

export default function SellerSalesPage() {
  const [orders, setOrders] = useState<SaleOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    apiFetch<{ orders: SaleOrder[] }>("/orders/seller-sales")
      .then((d) => setOrders(d.orders || []))
      .catch((err) => toast.error(err instanceof Error ? err.message : "Failed to load sales"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: string, status: string) => {
    try {
      await apiFetch(`/orders/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      toast.success(`Order marked as ${status}`);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update status");
    }
  };

  return (
    <DashboardShell allowedRoles={["seller"]}>
      <h1 className="text-2xl font-extrabold text-slate-900">My Sales</h1>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="py-3 pr-4">Listing</th>
              <th className="py-3 pr-4">Buyer</th>
              <th className="py-3 pr-4">Amount</th>
              <th className="py-3 pr-4">Payment</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((o) => (
              <tr key={o._id}>
                <td className="py-3 pr-4 font-medium text-slate-900">{o.listingId?.title}</td>
                <td className="py-3 pr-4">
                  <span className="block">{o.buyerId?.name}</span>
                  <span className="block text-xs text-slate-500">{o.buyerId?.email}</span>
                </td>
                <td className="py-3 pr-4">৳{o.amount.toLocaleString()}</td>
                <td className="py-3 pr-4 capitalize">{o.paymentStatus}</td>
                <td className="py-3 pr-4 capitalize">{o.status}</td>
                <td className="py-3 space-x-2">
                  {o.status === "confirmed" && (
                    <button
                      onClick={() => updateStatus(o._id, "shipped")}
                      className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white"
                    >
                      Mark Shipped
                    </button>
                  )}
                  {o.status === "shipped" && (
                    <button
                      onClick={() => updateStatus(o._id, "delivered")}
                      className="rounded-lg bg-slate-800 px-3 py-1 text-xs font-semibold text-white"
                    >
                      Mark Delivered
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <p className="py-8 text-center text-sm text-slate-500">Loading sales...</p>}
        {!loading && orders.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-500">No sales yet.</p>
        )}
      </div>
    </DashboardShell>
  );
}
