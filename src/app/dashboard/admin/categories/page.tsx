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
  isActive: boolean;
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Cat[]>([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [isActive, setIsActive] = useState(true);

  const load = () => {
    setLoading(true);
    apiFetch<{ categories: Cat[] }>("/categories?includeInactive=true")
      .then((d) => setCategories(d.categories || []))
      .catch((err) => toast.error(err instanceof Error ? err.message : "Failed to load categories"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setEditId(null);
    setName("");
    setDescription("");
    setImage("");
    setIsActive(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editId) {
        await apiFetch(`/categories/${editId}`, {
          method: "PATCH",
          body: JSON.stringify({ name, description, image, isActive }),
        });
        toast.success("Category updated");
      } else {
        await apiFetch("/categories", {
          method: "POST",
          body: JSON.stringify({ name, description, image, isActive }),
        });
        toast.success("Category created");
      }
      resetForm();
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save category");
    }
  };

  const startEdit = (c: Cat) => {
    setEditId(c._id);
    setName(c.name);
    setDescription(c.description);
    setImage(c.image);
    setIsActive(c.isActive);
  };

  const toggleActive = async (c: Cat) => {
    try {
      await apiFetch(`/categories/${c._id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !c.isActive }),
      });
      toast.success(c.isActive ? "Category deactivated" : "Category activated");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update category");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this category?")) return;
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

      <form
        onSubmit={handleSubmit}
        className="mt-5 grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-5"
      >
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
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
          />
          Active
        </label>
        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            {editId ? "Update" : "Add Category"}
          </button>
          {editId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="mt-6 space-y-2">
        {categories.map((c) => (
          <div
            key={c._id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5"
          >
            <div>
              <p className="font-bold text-slate-900">
                {c.name}{" "}
                <span
                  className={`ml-1 text-xs font-semibold ${c.isActive ? "text-emerald-600" : "text-slate-400"}`}
                >
                  {c.isActive ? "Active" : "Inactive"}
                </span>
              </p>
              <p className="text-xs text-slate-500">{c.description}</p>
            </div>
            <div className="space-x-3">
              <button
                onClick={() => startEdit(c)}
                className="text-xs font-semibold text-emerald-600 hover:underline"
              >
                Edit
              </button>
              <button
                onClick={() => toggleActive(c)}
                className="text-xs font-semibold text-amber-600 hover:underline"
              >
                {c.isActive ? "Deactivate" : "Activate"}
              </button>
              <button
                onClick={() => handleDelete(c._id)}
                className="text-xs font-semibold text-red-600 hover:underline"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
        {loading && <p className="py-8 text-center text-sm text-slate-500">Loading categories...</p>}
        {!loading && categories.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-500">No categories yet.</p>
        )}
      </div>
    </DashboardShell>
  );
}
