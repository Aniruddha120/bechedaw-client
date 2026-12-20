"use client";

import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

interface AdminOrder {
  _id: string;
  amount: number;
  status: string;
  paymentStatus: string;
  listingId?: { title: string };
  buyerId?: { name: string };
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);

  const load = () => {
    apiFetch<{ orders: AdminOrder[] }>("/orders/admin/all")
      .then((d) => setOrders(d.orders || []))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const refundOrder = async (id: string) => {
    try {
      await apiFetch(`/orders/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: "refunded" }),
      });
      toast.success("Order refunded");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to refund");
    }
  };

  return (
    <DashboardShell allowedRoles={["admin"]}>
      <h1 className="text-2xl font-extrabold text-slate-900">Manage Orders</h1>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="py-3 pr-4">Listing</th>
              <th className="py-3 pr-4">Buyer</th>
              <th className="py-3 pr-4">Amount</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((o) => (
              <tr key={o._id}>
                <td className="py-3 pr-4 font-medium">{o.listingId?.title}</td>
                <td className="py-3 pr-4">{o.buyerId?.name}</td>
                <td className="py-3 pr-4">৳{o.amount.toLocaleString()}</td>
                <td className="py-3 pr-4 capitalize">
                  {o.status} ({o.paymentStatus})
                </td>
                <td className="py-3">
                  {o.status !== "refunded" && (
                    <button
                      onClick={() => refundOrder(o._id)}
                      className="rounded-lg bg-amber-600 px-3 py-1 text-xs font-semibold text-white"
                    >
                      Refund
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
