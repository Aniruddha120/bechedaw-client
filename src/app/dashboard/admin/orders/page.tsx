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
  shippingAddress: string;
  createdAt: string;
  listingId?: { title: string };
  buyerId?: { name: string; email: string };
  sellerId?: { name: string; businessName?: string };
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    search: "",
    status: "",
    paymentStatus: "",
    from: "",
    to: "",
  });

  const load = () => {
    setLoading(true);
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    apiFetch<{ orders: AdminOrder[] }>(`/orders/admin/all?${params.toString()}`)
      .then((d) => setOrders(d.orders || []))
      .catch((err) => toast.error(err instanceof Error ? err.message : "Failed to load orders"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  const refundOrder = async (id: string) => {
    if (!confirm("Refund this order?")) return;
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
      <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        <input
          type="text"
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          placeholder="Search order ID / buyer..."
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
        />
        <select
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
          <option value="refunded">Refunded</option>
        </select>
        <select
          value={filters.paymentStatus}
          onChange={(e) => setFilters({ ...filters, paymentStatus: e.target.value })}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
        >
          <option value="">All Payments</option>
          <option value="unpaid">Unpaid</option>
          <option value="paid">Paid</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>
        <input
          type="date"
          value={filters.from}
          onChange={(e) => setFilters({ ...filters, from: e.target.value })}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
        />
        <input
          type="date"
          value={filters.to}
          onChange={(e) => setFilters({ ...filters, to: e.target.value })}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
        />
      </div>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="py-3 pr-4">Listing</th>
              <th className="py-3 pr-4">Buyer</th>
              <th className="py-3 pr-4">Seller</th>
              <th className="py-3 pr-4">Amount</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((o) => (
              <React.Fragment key={o._id}>
                <tr>
                  <td className="py-3 pr-4 font-medium">{o.listingId?.title}</td>
                  <td className="py-3 pr-4">{o.buyerId?.name}</td>
                  <td className="py-3 pr-4">{o.sellerId?.businessName || o.sellerId?.name}</td>
                  <td className="py-3 pr-4">৳{o.amount.toLocaleString()}</td>
                  <td className="py-3 pr-4 capitalize">
                    {o.status} ({o.paymentStatus})
                  </td>
                  <td className="space-x-2 py-3">
                    <button
                      onClick={() => setExpanded(expanded === o._id ? null : o._id)}
                      className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold"
                    >
                      {expanded === o._id ? "Hide" : "Details"}
                    </button>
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
                {expanded === o._id && (
                  <tr>
                    <td colSpan={6} className="bg-slate-50 px-3 py-3 text-xs text-slate-600">
                      <p>Order ID: {o._id}</p>
                      <p>Buyer: {o.buyerId?.name} ({o.buyerId?.email})</p>
                      <p>Shipping: {o.shippingAddress}</p>
                      <p>Placed: {new Date(o.createdAt).toLocaleString()}</p>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
        {loading && <p className="py-8 text-center text-sm text-slate-500">Loading orders...</p>}
        {!loading && orders.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-500">No orders found.</p>
        )}
      </div>
    </DashboardShell>
  );
}
