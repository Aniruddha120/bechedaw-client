"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

interface OrderItem {
  _id: string;
  amount: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
  listingId?: { title: string };
}

export default function UserOrdersPage() {
  const [orders, setOrders] = useState<OrderItem[]>([]);

  useEffect(() => {
    apiFetch<{ orders: OrderItem[] }>("/orders/my-orders")
      .then((d) => setOrders(d.orders || []))
      .catch(() => {});
  }, []);

  return (
    <DashboardShell allowedRoles={["user"]}>
      <h1 className="text-2xl font-extrabold text-slate-900">My Orders</h1>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="py-3 pr-4">Listing</th>
              <th className="py-3 pr-4">Amount</th>
              <th className="py-3 pr-4">Payment</th>
              <th className="py-3 pr-4">Order Status</th>
              <th className="py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((o) => (
              <tr key={o._id}>
                <td className="py-3 pr-4 font-medium text-slate-900">
                  {o.listingId?.title || "Item"}
                </td>
                <td className="py-3 pr-4">৳{o.amount.toLocaleString()}</td>
                <td className="py-3 pr-4 capitalize">{o.paymentStatus}</td>
                <td className="py-3 pr-4 capitalize">{o.status}</td>
                <td className="py-3">
                  <Link
                    href={`/dashboard/user/orders/${o._id}`}
                    className="font-semibold text-emerald-600 hover:underline"
                  >
                    Details
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-500">No orders found.</p>
        )}
      </div>
    </DashboardShell>
  );
}
