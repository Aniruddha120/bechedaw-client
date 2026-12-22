"use client";

import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

interface AdminSeller {
  _id: string;
  name: string;
  email: string;
  businessName?: string;
  sellerStatus?: string;
}

export default function AdminSellersPage() {
  const [sellers, setSellers] = useState<AdminSeller[]>([]);
  const [filter, setFilter] = useState("pending");

  const load = (status = "") => {
    apiFetch<{ sellers: AdminSeller[] }>(
      `/admin/sellers${status ? `?sellerStatus=${status}` : ""}`
    )
      .then((d) => setSellers(d.sellers || []))
      .catch(() => {});
  };

  useEffect(() => {
    load(filter);
  }, [filter]);

  const updateStatus = async (id: string, sellerStatus: string) => {
    try {
      await apiFetch(`/admin/sellers/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ sellerStatus }),
      });
      toast.success(`Seller ${sellerStatus}`);
      load(filter);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update seller");
    }
  };

  return (
    <DashboardShell allowedRoles={["admin"]}>
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h1 className="text-2xl font-extrabold text-slate-900">Manage Sellers</h1>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm"
        >
          <option value="">All Sellers</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="py-3 pr-4">Seller</th>
              <th className="py-3 pr-4">Business</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sellers.map((s) => (
              <tr key={s._id}>
                <td className="py-3 pr-4 font-medium">{s.name}</td>
                <td className="py-3 pr-4 text-slate-600">{s.businessName || "—"}</td>
                <td className="py-3 pr-4 capitalize">{s.sellerStatus}</td>
                <td className="py-3 space-x-2">
                  <button
                    onClick={() => updateStatus(s._id, "approved")}
                    className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => updateStatus(s._id, "rejected")}
                    className="rounded-lg bg-red-600 px-3 py-1 text-xs font-semibold text-white"
                  >
                    Reject
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
