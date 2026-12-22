"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  CheckCircle2,
  Lock,
  Star,
  Sparkles,
  UserPlus,
  Search,
  CreditCard,
  Award,
  ArrowRight,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import ListingCard, { ListingItem } from "@/components/ListingCard";

interface CategoryItem {
  _id: string;
  name: string;
  description: string;
  image: string;
}

interface ReviewItem {
  _id: string;
  rating: number;
  comment: string;
  reviewerId?: { name: string; profileImage?: string };
  listingId?: { title: string };
}

export default function HomePage() {
  const [featured, setFeatured] = useState<ListingItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadHome() {
      try {
        const [listRes, catRes, revRes] = await Promise.all([
          apiFetch<{ listings: ListingItem[] }>("/listings?featured=true&limit=4"),
          apiFetch<{ categories: CategoryItem[] }>("/categories"),
          apiFetch<{ reviews: ReviewItem[] }>("/reviews/public"),
        ]);
        setFeatured(listRes.listings || []);
        setCategories(catRes.categories || []);
        setReviews(revRes.reviews || []);
      } catch {
        // Handled gracefully with empty states
      } finally {
        setLoading(false);
      }
    }
    loadHome();
  }, []);

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-slate-900 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3.5 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30">
              <ShieldCheck className="h-4 w-4" />
              Verified Community Marketplace
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Buy &amp; Sell Pre-Owned Goods with{" "}
              <span className="text-emerald-400">Total Trust</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Bechedaw.com replaces chaotic social media groups with verified sellers, moderated
              listings, secure Stripe payments, and real buyer reviews.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/become-seller"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg hover:bg-emerald-700 transition-colors"
              >
                Start Selling
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/listings"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-800/70 px-6 py-3.5 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
              >
                Explore Listings
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="relative overflow-hidden rounded-2xl bg-slate-800 shadow-2xl ring-1 ring-white/10"
          >
            <img
              src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&q=90"
              alt="Community Marketplace"
              className="aspect-[16/10] w-full object-cover object-center"
            />
          </motion.div>
        </div>
      </section>

      {/* 2. Featured Listings */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Featured Listings</h2>
            <p className="mt-1 text-sm text-slate-600">
              Hand-picked, admin-approved pre-owned deals from verified sellers.
            </p>
          </div>
          <Link
            href="/listings"
            className="text-sm font-semibold text-emerald-600 hover:text-emerald-700"
          >
            View all &rarr;
          </Link>
        </div>

        {loading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div className="h-40 rounded-xl bg-slate-200" />
                <div className="mt-4 h-4 w-3/4 rounded bg-slate-200" />
                <div className="mt-2 h-4 w-1/2 rounded bg-slate-200" />
              </div>
            ))}
          </div>
        ) : featured.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-slate-600">No featured listings available right now.</p>
            <Link
              href="/listings"
              className="mt-3 inline-block text-sm font-semibold text-emerald-600"
            >
              Browse all listings
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((item) => (
              <ListingCard key={item._id} listing={item} />
            ))}
          </div>
        )}
      </section>

      {/* 3. How Bechedaw.com Works */}
      <section className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              How Bechedaw.com Works
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Four simple steps to buy or sell safely in your community.
            </p>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: UserPlus,
                title: "1. Create Your Account",
                desc: "Register as a Buyer or apply as a Verified Seller in minutes.",
              },
              {
                icon: Search,
                title: "2. List or Browse",
                desc: "Search moderated listings by category, price, condition, and city.",
              },
              {
                icon: CreditCard,
                title: "3. Secure Transaction",
                desc: "Pay safely online via Stripe with server-side verification.",
              },
              {
                icon: Award,
                title: "4. Receive & Review",
                desc: "Confirm delivery and leave a verified rating for the seller.",
              },
            ].map((step) => (
              <div
                key={step.title}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <step.icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">{step.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Popular Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Popular Categories</h2>
            <p className="mt-1 text-sm text-slate-600">Explore pre-owned goods by category.</p>
          </div>
          <Link href="/categories" className="text-sm font-semibold text-emerald-600">
            All categories &rarr;
          </Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
          {categories.slice(0, 6).map((cat) => (
            <Link
              key={cat._id}
              href={`/listings?category=${cat._id}`}
              className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
            >
              <div className="h-28 w-full overflow-hidden bg-slate-100">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-full object-cover transition-transform group-hover:scale-105"
                />
              </div>
              <div className="p-3 text-center">
                <h3 className="text-sm font-bold text-slate-900">{cat.name}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Why Choose Bechedaw.com */}
      <section className="bg-emerald-950 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-bold sm:text-3xl">Why Choose Bechedaw.com?</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { icon: ShieldCheck, title: "Verified Sellers", desc: "Admin-approved seller accounts." },
              { icon: CheckCircle2, title: "Moderated Listings", desc: "Every listing is reviewed." },
              { icon: Lock, title: "Secure Payments", desc: "Stripe-backed server verification." },
              { icon: Star, title: "Community Reviews", desc: "Ratings from real delivered orders." },
              { icon: Sparkles, title: "AI Shopping Assistant", desc: "Find items faster with Gemini AI." },
            ].map((b) => (
              <div key={b.title} className="rounded-2xl bg-white/5 p-5 ring-1 ring-white/10">
                <b.icon className="h-6 w-6 text-emerald-400" />
                <h3 className="mt-3 text-sm font-bold">{b.title}</h3>
                <p className="mt-1 text-xs text-slate-300">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Testimonials */}
      {reviews.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl">
            Community Reviews
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {reviews.slice(0, 3).map((rev) => (
              <div key={rev._id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-1 text-amber-500">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-3 text-sm text-slate-700">&ldquo;{rev.comment}&rdquo;</p>
                <p className="mt-4 text-xs font-semibold text-slate-900">
                  {rev.reviewerId?.name || "Verified Buyer"}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 7. CTA Section */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-emerald-600 px-6 py-12 text-center text-white shadow-xl sm:px-12">
          <h2 className="text-2xl font-extrabold sm:text-3xl">
            Have pre-owned items sitting at home?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-emerald-100">
            Join verified sellers on Bechedaw.com and turn your unused electronics, furniture, or
            books into cash safely.
          </p>
          <Link
            href="/become-seller"
            className="mt-6 inline-block rounded-xl bg-white px-6 py-3 text-sm font-bold text-emerald-700 shadow hover:bg-emerald-50 transition-colors"
          >
            Start Selling Today
          </Link>
        </div>
      </section>
    </div>
  );
}
