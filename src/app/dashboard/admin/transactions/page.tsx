"use client";

import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

interface Txn {
  _id: string;
  transactionId: string;
  amount: number;
  method: string;
  status: string;
  orderId?: {
    _id: string;
    status: string;
    listingId?: { title: string };
    buyerId?: { name: string; email: string };
    sellerId?: { name: string; businessName?: string };
  };
}

export default function AdminTransactionsPage() {
  const [payments, setPayments] = useState<Txn[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ payments: Txn[] }>("/payments/admin/all")
      .then((d) => setPayments(d.payments || []))
      .catch((err) => toast.error(err instanceof Error ? err.message : "Failed to load transactions"))
      .finally(() => setLoading(false));
  }, []);

  const totalRevenue = payments
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <DashboardShell allowedRoles={["admin"]}>
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h1 className="text-2xl font-extrabold text-slate-900">Transactions</h1>
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm">
          Paid Revenue: <strong className="text-emerald-700">৳{totalRevenue.toLocaleString()}</strong>
        </div>
      </div>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="py-3 pr-4">Transaction ID</th>
              <th className="py-3 pr-4">Order ID</th>
              <th className="py-3 pr-4">Buyer</th>
              <th className="py-3 pr-4">Seller</th>
              <th className="py-3 pr-4">Amount</th>
              <th className="py-3 pr-4">Method</th>
              <th className="py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {payments.map((p) => (
              <tr key={p._id}>
                <td className="py-3 pr-4 font-mono text-xs">{p.transactionId}</td>
                <td className="py-3 pr-4 font-mono text-xs">
                  {p.orderId?._id || "—"}
                  {p.orderId?.listingId?.title && (
                    <span className="block font-sans text-slate-500">
                      {p.orderId.listingId.title}
                    </span>
                  )}
                </td>
                <td className="py-3 pr-4">{p.orderId?.buyerId?.name || "—"}</td>
                <td className="py-3 pr-4">
                  {p.orderId?.sellerId?.businessName || p.orderId?.sellerId?.name || "—"}
                </td>
                <td className="py-3 pr-4">৳{p.amount.toLocaleString()}</td>
                <td className="py-3 pr-4 capitalize">{p.method}</td>
                <td className="py-3 capitalize">{p.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <p className="py-8 text-center text-sm text-slate-500">Loading transactions...</p>}
        {!loading && payments.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-500">No transactions yet.</p>
        )}
      </div>
    </DashboardShell>
  );
}
