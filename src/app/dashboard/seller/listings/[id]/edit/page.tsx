"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

interface EditableListing {
  _id: string;
  title: string;
  description: string;
  categoryId?: { _id: string; name: string } | string;
  condition: string;
  price: number;
  location: string;
  images: string[];
  status: string;
}

function EditListingContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [categories, setCategories] = useState<Array<{ _id: string; name: string }>>([]);
  const [form, setForm] = useState<EditableListing | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      apiFetch<{ categories: Array<{ _id: string; name: string }> }>("/categories"),
      apiFetch<{ listings: EditableListing[] }>("/listings/my-listings"),
    ])
      .then(([catRes, listRes]) => {
        setCategories(catRes.categories || []);
        const found = (listRes.listings || []).find((l) => l._id === id);
        if (!found) {
          toast.error("Listing not found");
          router.push("/dashboard/seller/listings");
          return;
        }
        const catId =
          typeof found.categoryId === "string" ? found.categoryId : found.categoryId?._id || "";
        setForm({ ...found, categoryId: catId });
        setImageUrl(found.images?.[0] || "");
      })
      .catch((err) => toast.error(err instanceof Error ? err.message : "Failed to load listing"));
  }, [id, router]);

  if (!form) {
    return (
      <DashboardShell allowedRoles={["seller"]}>
        <p className="py-8 text-center text-sm text-slate-500">Loading listing...</p>
      </DashboardShell>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiFetch(`/listings/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          categoryId: form.categoryId,
          condition: form.condition,
          price: Number(form.price),
          location: form.location,
          images: [imageUrl],
        }),
      });
      toast.success("Listing updated");
      router.push("/dashboard/seller/listings");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update listing");
    } finally {
      setSubmitting(false);
    }
  };

  const setField = (key: keyof EditableListing, value: string | number) =>
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));

  return (
    <DashboardShell allowedRoles={["seller"]}>
      <h1 className="text-2xl font-extrabold text-slate-900">Edit Listing</h1>
      <p className="mt-1 text-sm capitalize text-slate-500">Current status: {form.status}</p>
      <form onSubmit={handleSubmit} className="mt-6 max-w-xl space-y-4">
        <input
          type="text"
          required
          value={form.title}
          onChange={(e) => setField("title", e.target.value)}
          placeholder="Product Title"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
        />
        <textarea
          required
          rows={4}
          value={form.description}
          onChange={(e) => setField("description", e.target.value)}
          placeholder="Detailed product description..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <select
            value={String(form.categoryId || "")}
            onChange={(e) => setField("categoryId", e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
          >
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={form.condition}
            onChange={(e) => setField("condition", e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
          >
            <option value="new">New</option>
            <option value="like-new">Like New</option>
            <option value="used">Used</option>
            <option value="refurbished">Refurbished</option>
          </select>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="number"
            required
            min="1"
            value={form.price}
            onChange={(e) => setField("price", e.target.value)}
            placeholder="Price (BDT)"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
          />
          <input
            type="text"
            required
            value={form.location}
            onChange={(e) => setField("location", e.target.value)}
            placeholder="Location (e.g. Dhaka)"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
          />
        </div>
        <input
          type="url"
          required
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="Product Image URL"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
        />
        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          {submitting ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </DashboardShell>
  );
}

export default function EditListingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-500">
          Loading listing...
        </div>
      }
    >
      <EditListingContent />
    </Suspense>
  );
}
