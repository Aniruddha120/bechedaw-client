"use client";

import React, { useEffect, useState } from "react";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

interface Txn {
  _id: string;
  transactionId: string;
  amount: number;
  method: string;
  status: string;
}

export default function AdminTransactionsPage() {
  const [payments, setPayments] = useState<Txn[]>([]);

  useEffect(() => {
    apiFetch<{ payments: Txn[] }>("/payments/admin/all")
      .then((d) => setPayments(d.payments || []))
      .catch(() => {});
  }, []);

  return (
    <DashboardShell allowedRoles={["admin"]}>
      <h1 className="text-2xl font-extrabold text-slate-900">Transactions</h1>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="py-3 pr-4">Transaction ID</th>
              <th className="py-3 pr-4">Amount</th>
              <th className="py-3 pr-4">Method</th>
              <th className="py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {payments.map((p) => (
              <tr key={p._id}>
                <td className="py-3 pr-4 font-mono text-xs">{p.transactionId}</td>
                <td className="py-3 pr-4">৳{p.amount.toLocaleString()}</td>
                <td className="py-3 pr-4 capitalize">{p.method}</td>
                <td className="py-3 capitalize">{p.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
