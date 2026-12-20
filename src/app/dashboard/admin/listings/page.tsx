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
}

export default function AdminListingsPage() {
  const [listings, setListings] = useState<AdminListing[]>([]);

  const load = () => {
    apiFetch<{ listings: AdminListing[] }>("/listings/admin/all")
      .then((d) => setListings(d.listings || []))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const moderate = async (id: string, body: Record<string, unknown>) => {
    try {
      await apiFetch(`/listings/${id}/moderate`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      toast.success("Listing updated");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update listing");
    }
  };

  return (
    <DashboardShell allowedRoles={["admin"]}>
      <h1 className="text-2xl font-extrabold text-slate-900">Manage Listings</h1>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="py-3 pr-4">Title</th>
              <th className="py-3 pr-4">Price</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {listings.map((l) => (
              <tr key={l._id}>
                <td className="py-3 pr-4 font-medium">{l.title}</td>
                <td className="py-3 pr-4">৳{l.price.toLocaleString()}</td>
                <td className="py-3 pr-4 capitalize">{l.status}</td>
                <td className="py-3 space-x-2">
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
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
