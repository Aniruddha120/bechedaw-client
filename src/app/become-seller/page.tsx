"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

export default function BecomeSellerPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [nidOrDocument, setNidOrDocument] = useState("");
  const [existingApp, setExistingApp] = useState<{ status: string; businessName: string } | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }
    if (user?.role === "seller" && user?.sellerStatus === "approved") {
      router.push("/dashboard/seller");
      return;
    }
    if (user) {
      apiFetch<{ application: { status: string; businessName: string } | null }>(
        "/seller-applications/my-application"
      )
        .then((d) => setExistingApp(d.application))
        .catch(() => {});
    }
  }, [user, authLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiFetch<{ application: { status: string; businessName: string } }>(
        "/seller-applications",
        {
          method: "POST",
          body: JSON.stringify({ businessName, businessDescription, nidOrDocument }),
        }
      );
      setExistingApp(res.application);
      toast.success("Seller application submitted!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to submit application");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-14">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-extrabold text-slate-900">Become a Verified Seller</h1>
        <p className="mt-1 text-sm text-slate-600">
          Submit your business details and NID/document for admin verification.
        </p>

        {existingApp && existingApp.status !== "rejected" ? (
          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5">
            <p className="text-sm font-semibold text-slate-900">
              Application for: {existingApp.businessName}
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Status:{" "}
              <span className="font-bold uppercase text-emerald-700">{existingApp.status}</span>
            </p>
          </div>
        ) : (
          <>
          {existingApp?.status === "rejected" && (
            <p className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              Your previous application was rejected. You can submit a new application below.
            </p>
          )}
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <input
              type="text"
              required
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="Business / Store Name"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
            />
            <textarea
              required
              rows={3}
              value={businessDescription}
              onChange={(e) => setBusinessDescription(e.target.value)}
              placeholder="Describe what you plan to sell..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              required
              value={nidOrDocument}
              onChange={(e) => setNidOrDocument(e.target.value)}
              placeholder="NID Number or Document URL"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {submitting ? "Submitting..." : "Submit Application"}
            </button>
          </form>
          </>
        )}
      </div>
    </div>
  );
}
