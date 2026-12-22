"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

interface SellerListing {
  _id: string;
  title: string;
  price: number;
  status: string;
  views: number;
  createdAt: string;
}

export default function SellerListingsPage() {
  const [listings, setListings] = useState<SellerListing[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    apiFetch<{ listings: SellerListing[] }>("/listings/my-listings")
      .then((d) => setListings(d.listings || []))
      .catch((err) => toast.error(err instanceof Error ? err.message : "Failed to load listings"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this listing?")) return;
    try {
      await apiFetch(`/listings/${id}`, { method: "DELETE" });
      toast.success("Listing deleted");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete");
    }
  };

  return (
    <DashboardShell allowedRoles={["seller"]}>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-900">My Listings</h1>
        <Link
          href="/dashboard/seller/listings/create"
          className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          + Create Listing
        </Link>
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="py-3 pr-4">Title</th>
              <th className="py-3 pr-4">Price</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3 pr-4">Views</th>
              <th className="py-3 pr-4">Created</th>
              <th className="py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {listings.map((l) => (
              <tr key={l._id}>
                <td className="py-3 pr-4 font-medium text-slate-900">{l.title}</td>
                <td className="py-3 pr-4">৳{l.price.toLocaleString()}</td>
                <td className="py-3 pr-4 capitalize">{l.status}</td>
                <td className="py-3 pr-4">{l.views}</td>
                <td className="py-3 pr-4 text-slate-500">
                  {new Date(l.createdAt).toLocaleDateString()}
                </td>
                <td className="space-x-3 py-3">
                  <Link
                    href={`/dashboard/seller/listings/${l._id}/edit`}
                    className="font-semibold text-emerald-600 hover:underline"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(l._id)}
                    className="font-semibold text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <p className="py-8 text-center text-sm text-slate-500">Loading listings...</p>}
        {!loading && listings.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-500">No listings yet.</p>
        )}
      </div>
    </DashboardShell>
  );
}
