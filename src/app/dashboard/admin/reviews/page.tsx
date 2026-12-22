"use client";

import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

interface AdminReview {
  _id: string;
  rating: number;
  comment: string;
  reviewerId?: { name: string };
  listingId?: { title: string };
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    apiFetch<{ reviews: AdminReview[] }>("/reviews/admin/all")
      .then((d) => setReviews(d.reviews || []))
      .catch((err) => toast.error(err instanceof Error ? err.message : "Failed to load reviews"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Remove this review?")) return;
    try {
      await apiFetch(`/reviews/${id}`, { method: "DELETE" });
      toast.success("Review removed");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to remove review");
    }
  };

  return (
    <DashboardShell allowedRoles={["admin"]}>
      <h1 className="text-2xl font-extrabold text-slate-900">Manage Reviews</h1>
      <div className="mt-6 space-y-3">
        {reviews.map((r) => (
          <div
            key={r._id}
            className="flex items-center justify-between rounded-xl border border-slate-200 p-4"
          >
            <div>
              <p className="font-bold text-slate-900">
                {r.listingId?.title} — {r.rating}/5 ★
              </p>
              <p className="text-sm text-slate-600">{r.comment}</p>
              <p className="text-xs text-slate-400">By {r.reviewerId?.name}</p>
            </div>
            <button
              onClick={() => handleDelete(r._id)}
              className="text-xs font-semibold text-red-600 hover:underline"
            >
              Remove
            </button>
          </div>
        ))}
        {loading && <p className="py-8 text-center text-sm text-slate-500">Loading reviews...</p>}
        {!loading && reviews.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-500">No reviews yet.</p>
        )}
      </div>
    </DashboardShell>
  );
}
