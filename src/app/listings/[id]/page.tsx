"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { MapPin, Eye, Star, Heart, ShieldCheck, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

interface ListingDetail {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  condition: string;
  location: string;
  views: number;
  status: string;
  categoryId?: { _id: string; name: string };
  sellerId?: {
    _id: string;
    name: string;
    profileImage: string;
    businessName?: string;
    businessDescription?: string;
  };
}

function ListingDetailsContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, refreshUser } = useAuth();

  const [listing, setListing] = useState<ListingDetail | null>(null);
  const [sellerStats, setSellerStats] = useState<{
    averageRating: number;
    totalReviews: number;
  }>({ averageRating: 0, totalReviews: 0 });
  const [loading, setLoading] = useState(true);
  const [shippingAddress, setShippingAddress] = useState("");
  const [buying, setBuying] = useState(false);

  useEffect(() => {
    apiFetch<{
      listing: ListingDetail;
      sellerStats: { averageRating: number; totalReviews: number };
    }>(`/listings/${id}`)
      .then((d) => {
        setListing(d.listing);
        setSellerStats(d.sellerStats);
      })
      .catch(() => toast.error("Failed to load listing"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleWishlist = async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    try {
      const res = await apiFetch<{ message: string }>(`/auth/wishlist/${id}`, {
        method: "POST",
      });
      toast.success(res.message);
      await refreshUser();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update wishlist");
    }
  };

  const handleBuyNow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push("/login");
      return;
    }
    if (!shippingAddress.trim()) {
      toast.error("Please enter your shipping address");
      return;
    }
    setBuying(true);
    try {
      const orderRes = await apiFetch<{ order: { _id: string } }>("/orders", {
        method: "POST",
        body: JSON.stringify({ listingId: id, shippingAddress }),
      });

      const payRes = await apiFetch<{
        url?: string;
        verifyUrl?: string;
        sandbox?: boolean;
      }>("/payments/create-checkout", {
        method: "POST",
        body: JSON.stringify({ orderId: orderRes.order._id }),
      });

      if (payRes.url) {
        window.location.href = payRes.url;
      } else if (payRes.verifyUrl) {
        window.location.href = payRes.verifyUrl;
      } else {
        router.push(`/dashboard/user/orders/${orderRes.order._id}`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Checkout failed");
      setBuying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (!listing) {
    return <div className="p-12 text-center text-slate-600">Listing not found.</div>;
  }

  const isWishlisted = user?.wishlist?.includes(listing._id);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Image */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <img
            src={listing.images?.[0]}
            alt={listing.title}
            className="h-[380px] w-full object-cover sm:h-[460px]"
          />
        </div>

        {/* Details */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
              {listing.categoryId?.name || "General"}
            </span>
            <button
              onClick={handleWishlist}
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                isWishlisted
                  ? "border-red-200 bg-red-50 text-red-600"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Heart className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} />
              {isWishlisted ? "Saved" : "Save"}
            </button>
          </div>

          <h1 className="mt-3 text-3xl font-extrabold text-slate-900">{listing.title}</h1>
          <p className="mt-2 text-2xl font-black text-emerald-700">
            ৳{listing.price.toLocaleString()}
          </p>

          <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-600">
            <span className="capitalize">Condition: <strong>{listing.condition}</strong></span>
            <span className="flex items-center gap-1">
              <MapPin className="h-4 w-4 text-slate-400" />
              {listing.location}
            </span>
            <span className="flex items-center gap-1">
              <Eye className="h-4 w-4 text-slate-400" />
              {listing.views} views
            </span>
          </div>

          <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
            {listing.description}
          </p>

          {/* Seller Card */}
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-3">
              <img
                src={listing.sellerId?.profileImage}
                alt={listing.sellerId?.name || "Seller"}
                className="h-11 w-11 rounded-full object-cover"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <p className="font-bold text-slate-900">
                    {listing.sellerId?.businessName || listing.sellerId?.name}
                  </p>
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                </div>
                <div className="flex items-center gap-1 text-xs text-slate-500">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <span>
                    {sellerStats.averageRating} ({sellerStats.totalReviews} reviews)
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Buy Now Form */}
          <form onSubmit={handleBuyNow} className="mt-6 space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Shipping Address
            </label>
            <input
              type="text"
              required
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              placeholder="House, Road, Area, City"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={buying || listing.status === "sold"}
              className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow hover:bg-emerald-700 disabled:opacity-50"
            >
              {listing.status === "sold"
                ? "Sold Out"
                : buying
                ? "Processing Checkout..."
                : `Buy Now — ৳${listing.price.toLocaleString()}`}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function ListingDetailsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-slate-500">Loading listing...</div>}>
      <ListingDetailsContent />
    </Suspense>
  );
}
