"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";

interface CategoryItem {
  _id: string;
  name: string;
  description: string;
  image: string;
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);

  useEffect(() => {
    apiFetch<{ categories: CategoryItem[] }>("/categories")
      .then((d) => setCategories(d.categories || []))
      .catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold text-slate-900">All Categories</h1>
      <p className="mt-2 text-sm text-slate-600">
        Browse verified pre-owned products organized by category.
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <Link
            key={cat._id}
            href={`/listings?category=${cat._id}`}
            className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
          >
            <div className="h-44 w-full overflow-hidden bg-slate-100">
              <img
                src={cat.image}
                alt={cat.name}
                className="h-full w-full object-cover transition-transform group-hover:scale-105"
              />
            </div>
            <div className="p-5">
              <h2 className="text-lg font-bold text-slate-900">{cat.name}</h2>
              <p className="mt-1 text-sm text-slate-600">{cat.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
