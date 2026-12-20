"use client";

import React, { useEffect, useState } from "react";
import { Star } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

interface ReviewItem {
  _id: string;
  rating: number;
  comment: string;
  listingId?: { title: string };
  sellerId?: { name: string; businessName?: string };
}

export default function UserReviewsPage() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);

  useEffect(() => {
    apiFetch<{ reviews: ReviewItem[] }>("/reviews/my-reviews")
      .then((d) => setReviews(d.reviews || []))
      .catch(() => {});
  }, []);

  return (
    <DashboardShell allowedRoles={["user"]}>
      <h1 className="text-2xl font-extrabold text-slate-900">My Reviews</h1>
      <div className="mt-6 space-y-3">
        {reviews.map((r) => (
          <div key={r._id} className="rounded-xl border border-slate-200 p-4">
            <div className="flex items-center justify-between">
              <p className="font-bold text-slate-900">{r.listingId?.title || "Listing"}</p>
              <div className="flex items-center gap-1 text-amber-500">
                {Array.from({ length: r.rating }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
            </div>
            <p className="mt-2 text-sm text-slate-700">{r.comment}</p>
          </div>
        ))}
        {reviews.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-500">No reviews submitted yet.</p>
        )}
      </div>
    </DashboardShell>
  );
}
