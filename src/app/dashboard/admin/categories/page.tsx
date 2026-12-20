"use client";

import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

interface Cat {
  _id: string;
  name: string;
  description: string;
  image: string;
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Cat[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");

  const load = () => {
    apiFetch<{ categories: Cat[] }>("/categories?includeInactive=true")
      .then((d) => setCategories(d.categories || []))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/categories", {
        method: "POST",
        body: JSON.stringify({ name, description, image }),
      });
      toast.success("Category created");
      setName("");
      setDescription("");
      setImage("");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create category");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/categories/${id}`, { method: "DELETE" });
      toast.success("Category deleted");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Cannot delete category");
    }
  };

  return (
    <DashboardShell allowedRoles={["admin"]}>
      <h1 className="text-2xl font-extrabold text-slate-900">Manage Categories</h1>

      <form onSubmit={handleCreate} className="mt-5 grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-4">
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Category Name"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
        />
        <input
          type="text"
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
        />
        <input
          type="url"
          required
          value={image}
          onChange={(e) => setImage(e.target.value)}
          placeholder="Image URL"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Add Category
        </button>
      </form>

      <div className="mt-6 space-y-2">
        {categories.map((c) => (
          <div
            key={c._id}
            className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5"
          >
            <div>
              <p className="font-bold text-slate-900">{c.name}</p>
              <p className="text-xs text-slate-500">{c.description}</p>
            </div>
            <button
              onClick={() => handleDelete(c._id)}
              className="text-xs font-semibold text-red-600 hover:underline"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </DashboardShell>
  );
}
