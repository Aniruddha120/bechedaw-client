"use client";

import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

interface AdminListing {
  _id: string;
  title: string;
  price: number;
  status: string;
  isFeatured: boolean;
  sellerId?: { name: string };
}

export default function AdminListingsPage() {
  const [listings, setListings] = useState<AdminListing[]>([]);
  const [filter, setFilter] = useState("pending");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [loading, setLoading] = useState(true);

  const load = (status = "", q = "", sortBy = "newest") => {
    setLoading(true);
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (q.trim()) params.set("search", q.trim());
    params.set("sort", sortBy);
    apiFetch<{ listings: AdminListing[] }>(`/listings/admin/all?${params.toString()}`)
      .then((d) => setListings(d.listings || []))
      .catch((err) => toast.error(err instanceof Error ? err.message : "Failed to load listings"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load(filter, search, sort);
  }, [filter, search, sort]);

  const moderate = async (id: string, body: Record<string, unknown>) => {
    try {
      await apiFetch(`/listings/${id}/moderate`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      toast.success("Listing updated");
      load(filter, search, sort);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update listing");
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Remove this listing permanently?")) return;
    try {
      await apiFetch(`/listings/${id}`, { method: "DELETE" });
      toast.success("Listing removed");
      load(filter, search, sort);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to remove listing");
    }
  };

  return (
    <DashboardShell allowedRoles={["admin"]}>
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h1 className="text-2xl font-extrabold text-slate-900">Manage Listings</h1>
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search listings..."
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm"
          />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm"
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm"
          >
            <option value="">All Listings</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="sold">Sold</option>
          </select>
        </div>
      </div>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="py-3 pr-4">Title</th>
              <th className="py-3 pr-4">Seller</th>
              <th className="py-3 pr-4">Price</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {listings.map((l) => (
              <tr key={l._id}>
                <td className="py-3 pr-4 font-medium">{l.title}</td>
                <td className="py-3 pr-4 text-slate-600">{l.sellerId?.name || "—"}</td>
                <td className="py-3 pr-4">৳{l.price.toLocaleString()}</td>
                <td className="py-3 pr-4 capitalize">{l.status}</td>
                <td className="space-x-2 py-3">
                  <button
                    onClick={() => moderate(l._id, { status: "approved" })}
                    className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => moderate(l._id, { status: "rejected" })}
                    className="rounded-lg bg-red-600 px-2.5 py-1 text-xs font-semibold text-white"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => moderate(l._id, { isFeatured: !l.isFeatured })}
                    className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold"
                  >
                    {l.isFeatured ? "Unfeature" : "Feature"}
                  </button>
                  <button
                    onClick={() => remove(l._id)}
                    className="rounded-lg border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600"
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <p className="py-8 text-center text-sm text-slate-500">Loading listings...</p>}
        {!loading && listings.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-500">No listings found.</p>
        )}
      </div>
    </DashboardShell>
  );
}
