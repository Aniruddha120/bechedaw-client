import React from "react";
import Link from "next/link";
import { MapPin, Tag } from "lucide-react";

export interface ListingItem {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: { _id: string; name: string } | string;
  condition: string;
  location: string;
  views?: number;
  isFeatured?: boolean;
}

export default function ListingCard({ listing }: { listing: ListingItem }) {
  const categoryName =
    typeof listing.categoryId === "object" ? listing.categoryId?.name : "General";

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-md">
      <div className="relative h-48 w-full overflow-hidden bg-slate-100">
        <img
          src={
            listing.images?.[0] ||
            "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80"
          }
          alt={listing.title}
          className="h-full w-full object-cover"
        />
        <span className="absolute left-3 top-3 rounded-full bg-slate-900/80 px-2.5 py-1 text-xs font-medium capitalize text-white backdrop-blur">
          {listing.condition}
        </span>
        {listing.isFeatured && (
          <span className="absolute right-3 top-3 rounded-full bg-amber-500 px-2.5 py-1 text-xs font-semibold text-white">
            Featured
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-600">
          <Tag className="h-3.5 w-3.5" />
          <span>{categoryName}</span>
        </div>

        <h3 className="mt-1.5 line-clamp-1 text-base font-bold text-slate-900">
          {listing.title}
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-slate-600">{listing.description}</p>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between">
            <span className="text-lg font-extrabold text-slate-900">
              ৳{listing.price.toLocaleString()}
            </span>
            <span className="flex items-center gap-1 text-xs text-slate-500">
              <MapPin className="h-3.5 w-3.5" />
              {listing.location}
            </span>
          </div>

          <Link
            href={`/listings/${listing._id}`}
            className="mt-3 block w-full rounded-xl bg-emerald-600 py-2 text-center text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}
