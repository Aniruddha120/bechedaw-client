import React from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <ShieldAlert className="h-14 w-14 text-red-500" />
      <h1 className="mt-4 text-3xl font-extrabold text-slate-900">Unauthorized Access</h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        You do not have permission to view this page. Please sign in with an authorized account.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
      >
        Return to Homepage
      </Link>
    </div>
  );
}
