"use client";

import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

interface Application {
  _id: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: string;
  createdAt: string;
  userId?: { name: string; email: string };
}

export default function AdminApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    apiFetch<{ applications: Application[] }>("/seller-applications/admin/all")
      .then((d) => setApplications(d.applications || []))
      .catch((err) => toast.error(err instanceof Error ? err.message : "Failed to load applications"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const review = async (id: string, status: "approved" | "rejected") => {
    if (status === "rejected" && !confirm("Reject this seller application?")) return;
    try {
      await apiFetch(`/seller-applications/${id}/review`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      toast.success(`Application ${status}`);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to review application");
    }
  };

  return (
    <DashboardShell allowedRoles={["admin"]}>
      <h1 className="text-2xl font-extrabold text-slate-900">Seller Applications</h1>
      <p className="mt-1 text-sm text-slate-500">
        Review pending applications from users who want to become verified sellers.
      </p>
      {loading ? (
        <p className="py-8 text-center text-sm text-slate-500">Loading applications...</p>
      ) : applications.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-500">
          No seller applications yet.
        </p>
      ) : (
        <div className="mt-6 space-y-3">
          {applications.map((a) => (
            <div key={a._id} className="rounded-xl border border-slate-200 p-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <p className="font-bold text-slate-900">
                    {a.businessName}{" "}
                    <span className="ml-1 text-xs font-semibold uppercase text-emerald-700">
                      {a.status}
                    </span>
                  </p>
                  <p className="text-xs text-slate-500">
                    {a.userId?.name} ({a.userId?.email})
                  </p>
                  <p className="mt-2 text-sm text-slate-600">{a.businessDescription}</p>
                  <p className="mt-1 break-all text-xs text-slate-500">NID/Doc: {a.nidOrDocument}</p>
                </div>
                {a.status === "pending" && (
                  <div className="flex shrink-0 gap-2">
                    <button
                      onClick={() => review(a._id, "approved")}
                      className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => review(a._id, "rejected")}
                      className="rounded-lg bg-red-600 px-3 py-1 text-xs font-semibold text-white"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
