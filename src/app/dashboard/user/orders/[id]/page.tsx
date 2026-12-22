"use client";

import React, { Suspense, useEffect, useState, useCallback } from "react";
import { useParams, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

interface OrderDetail {
  _id: string;
  amount: number;
  status: string;
  paymentStatus: string;
  shippingAddress: string;
  listingId?: { title: string; price: number };
  sellerId?: { name: string; businessName?: string };
}

function OrderDetailsContent() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [existingReview, setExistingReview] = useState<{ rating: number; comment: string } | null>(
    null
  );
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const loadOrder = useCallback(async () => {
    try {
      const data = await apiFetch<{
        order: OrderDetail;
        review?: { rating: number; comment: string } | null;
      }>(`/orders/${id}`);
      setOrder(data.order);
      setExistingReview(data.review || null);
    } catch {
      toast.error("Failed to load order");
    }
  }, [id]);

  useEffect(() => {
    const payment = searchParams.get("payment");
    const sessionId = searchParams.get("session_id");
    const txn = searchParams.get("txn");
    if (payment === "success" && (sessionId || txn)) {
      apiFetch("/payments/verify", {
        method: "POST",
        body: JSON.stringify({ orderId: id, sessionId, transactionId: txn }),
      })
        .then(() => {
          toast.success("Payment verified!");
          loadOrder();
        })
        .catch(() => loadOrder());
    } else {
      loadOrder();
    }
  }, [id, searchParams, loadOrder]);

  const markDelivered = async () => {
    try {
      await apiFetch(`/orders/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: "delivered" }),
      });
      toast.success("Order marked as delivered!");
      loadOrder();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update order");
    }
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/reviews", {
        method: "POST",
        body: JSON.stringify({ orderId: id, rating, comment }),
      });
      toast.success("Review submitted!");
      setComment("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to submit review");
    }
  };

  return (
    <DashboardShell allowedRoles={["user", "seller", "admin"]}>
      <h1 className="text-2xl font-extrabold text-slate-900">Order Details</h1>
      {order ? (
        <div className="mt-6 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm">
            <p className="font-bold text-slate-900">{order.listingId?.title}</p>
            <p className="mt-1 text-slate-600">
              Seller: {order.sellerId?.businessName || order.sellerId?.name}
            </p>
            <p className="mt-1 text-slate-600">Shipping: {order.shippingAddress}</p>
            <p className="mt-2 font-bold text-emerald-700">
              Amount: ৳{order.amount.toLocaleString()}
            </p>
            <p className="mt-1 capitalize">
              Order Status: <strong>{order.status}</strong> • Payment:{" "}
              <strong>{order.paymentStatus}</strong>
            </p>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-200 pt-3 text-xs">
              {["pending", "confirmed", "shipped", "delivered"].map((step, idx) => {
                const steps = ["pending", "confirmed", "shipped", "delivered"];
                const current = steps.indexOf(order.status);
                const reached = current >= idx || order.status === "delivered";
                return (
                  <span
                    key={step}
                    className={`rounded-full px-2.5 py-1 font-semibold capitalize ${
                      reached ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-500"
                    }`}
                  >
                    {step}
                  </span>
                );
              })}
            </div>
          </div>

          {order.status === "shipped" && (
            <button
              onClick={markDelivered}
              className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Mark as Delivered
            </button>
          )}

          {order.status === "delivered" && existingReview && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm">
              <p className="font-bold text-emerald-900">Your Review ({existingReview.rating}/5 ★)</p>
              <p className="mt-1 text-emerald-800">{existingReview.comment}</p>
            </div>
          )}

          {order.status === "delivered" && !existingReview && (
            <form
              onSubmit={submitReview}
              className="space-y-3 rounded-xl border border-slate-200 p-5"
            >
              <h2 className="text-base font-bold text-slate-900">Leave a Review</h2>
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {r} Stars
                  </option>
                ))}
              </select>
              <textarea
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience with this seller..."
                className="w-full rounded-xl border border-slate-200 p-3 text-sm"
              />
              <button
                type="submit"
                className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white"
              >
                Submit Review
              </button>
            </form>
          )}
        </div>
      ) : (
        <p className="mt-6 text-sm text-slate-500">Loading order...</p>
      )}
    </DashboardShell>
  );
}

export default function OrderDetailsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading...</div>}>
      <OrderDetailsContent />
    </Suspense>
  );
}
