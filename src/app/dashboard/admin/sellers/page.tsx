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

interface SellerDetails {
  listings: Array<{ _id: string; title: string; price: number; status: string }>;
  sales: Array<{ _id: string; amount: number; status: string; paymentStatus: string }>;
}

export default function AdminSellersPage() {
  const [sellers, setSellers] = useState<AdminSeller[]>([]);
  const [filter, setFilter] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [details, setDetails] = useState<Record<string, SellerDetails>>({});

  const load = (status = "") => {
    setLoading(true);
    apiFetch<{ sellers: AdminSeller[] }>(
      `/admin/sellers${status ? `?sellerStatus=${status}` : ""}`
    )
      .then((d) => setSellers(d.sellers || []))
      .catch((err) => toast.error(err instanceof Error ? err.message : "Failed to load sellers"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load(filter);
  }, [filter]);

  const updateStatus = async (id: string, sellerStatus: string) => {
    if (sellerStatus === "rejected" && !confirm("Reject this seller?")) return;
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

  const suspend = async (id: string) => {
    if (!confirm("Suspend and ban this seller?")) return;
    try {
      await apiFetch(`/admin/sellers/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ sellerStatus: "rejected", isBanned: true }),
      });
      toast.success("Seller suspended and banned");
      load(filter);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to suspend seller");
    }
  };

  const toggleDetails = async (id: string) => {
    if (expanded === id) {
      setExpanded(null);
      return;
    }
    setExpanded(id);
    if (!details[id]) {
      try {
        const d = await apiFetch<SellerDetails & { seller: AdminSeller }>(`/admin/sellers/${id}`);
        setDetails((prev) => ({ ...prev, [id]: d }));
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to load seller details");
      }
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
              <React.Fragment key={s._id}>
                <tr>
                  <td className="py-3 pr-4 font-medium">{s.name}</td>
                  <td className="py-3 pr-4 text-slate-600">{s.businessName || "—"}</td>
                  <td className="py-3 pr-4 capitalize">{s.sellerStatus}</td>
                  <td className="space-x-2 py-3">
                    <button
                      onClick={() => toggleDetails(s._id)}
                      className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold"
                    >
                      {expanded === s._id ? "Hide" : "Details"}
                    </button>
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
                    <button
                      onClick={() => suspend(s._id)}
                      className="rounded-lg bg-slate-800 px-3 py-1 text-xs font-semibold text-white"
                    >
                      Suspend
                    </button>
                  </td>
                </tr>
                {expanded === s._id && (
                  <tr>
                    <td colSpan={4} className="bg-slate-50 px-3 py-3 text-xs">
                      {details[s._id] ? (
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <p className="font-semibold text-slate-700">
                              Listings ({details[s._id].listings.length})
                            </p>
                            {details[s._id].listings.length === 0 ? (
                              <p className="text-slate-500">No listings.</p>
                            ) : (
                              details[s._id].listings.map((l) => (
                                <p key={l._id} className="text-slate-600">
                                  {l.title} — ৳{l.price.toLocaleString()} ({l.status})
                                </p>
                              ))
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-700">
                              Sales ({details[s._id].sales.length})
                            </p>
                            {details[s._id].sales.length === 0 ? (
                              <p className="text-slate-500">No sales yet.</p>
                            ) : (
                              details[s._id].sales.map((o) => (
                                <p key={o._id} className="text-slate-600">
                                  ৳{o.amount.toLocaleString()} — {o.status} ({o.paymentStatus})
                                </p>
                              ))
                            )}
                          </div>
                        </div>
                      ) : (
                        <p className="text-slate-500">Loading details...</p>
                      )}
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
        {loading && <p className="py-8 text-center text-sm text-slate-500">Loading sellers...</p>}
        {!loading && sellers.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-500">No sellers found.</p>
        )}
      </div>
    </DashboardShell>
  );
}
