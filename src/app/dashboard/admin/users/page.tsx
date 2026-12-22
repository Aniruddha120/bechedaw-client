"use client";

import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

interface AdminUser {
  _id: string;
  name: string;
  email: string;
  isBanned: boolean;
}

interface UserDetails {
  orders: Array<{
    _id: string;
    amount: number;
    status: string;
    paymentStatus: string;
    listingId?: { title: string };
  }>;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [details, setDetails] = useState<Record<string, UserDetails>>({});

  const load = (q = "") => {
    setLoading(true);
    apiFetch<{ users: AdminUser[] }>(`/admin/users?search=${encodeURIComponent(q)}`)
      .then((d) => setUsers(d.users || []))
      .catch((err) => toast.error(err instanceof Error ? err.message : "Failed to load users"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load(search);
  }, [search]);

  const toggleBan = async (id: string, isBanned: boolean) => {
    if (!isBanned && !confirm("Ban this user?")) return;
    try {
      await apiFetch(`/admin/users/${id}/ban`, {
        method: "PATCH",
        body: JSON.stringify({ isBanned: !isBanned }),
      });
      toast.success(isBanned ? "User unbanned" : "User banned");
      load(search);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    }
  };

  const promote = async (id: string) => {
    if (!confirm("Promote this user to an approved seller?")) return;
    try {
      await apiFetch(`/admin/users/${id}/promote`, { method: "PATCH" });
      toast.success("User promoted to approved seller");
      load(search);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    }
  };

  const toggleDetails = async (id: string) => {
    if (expanded === id) {
      setExpanded(null);
      return;
    }
    setExpanded(id);
    if (!details[id]) {
      try {
        const d = await apiFetch<UserDetails & { user: AdminUser }>(`/admin/users/${id}`);
        setDetails((prev) => ({ ...prev, [id]: d }));
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to load user details");
      }
    }
  };

  return (
    <DashboardShell allowedRoles={["admin"]}>
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h1 className="text-2xl font-extrabold text-slate-900">Manage Users</h1>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email..."
          className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm"
        />
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="py-3 pr-4">Name</th>
              <th className="py-3 pr-4">Email</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <React.Fragment key={u._id}>
                <tr>
                  <td className="py-3 pr-4 font-medium">{u.name}</td>
                  <td className="py-3 pr-4 text-slate-600">{u.email}</td>
                  <td className="py-3 pr-4">{u.isBanned ? "Banned" : "Active"}</td>
                  <td className="space-x-2 py-3">
                    <button
                      onClick={() => toggleDetails(u._id)}
                      className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold"
                    >
                      {expanded === u._id ? "Hide" : "Details"}
                    </button>
                    <button
                      onClick={() => toggleBan(u._id, u.isBanned)}
                      className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold"
                    >
                      {u.isBanned ? "Unban" : "Ban"}
                    </button>
                    <button
                      onClick={() => promote(u._id)}
                      className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white"
                    >
                      Promote to Seller
                    </button>
                  </td>
                </tr>
                {expanded === u._id && (
                  <tr>
                    <td colSpan={4} className="bg-slate-50 px-3 py-3 text-xs">
                      {details[u._id] ? (
                        details[u._id].orders.length === 0 ? (
                          <p className="text-slate-500">No orders placed by this user.</p>
                        ) : (
                          <div className="space-y-1">
                            <p className="font-semibold text-slate-700">Orders</p>
                            {details[u._id].orders.map((o) => (
                              <p key={o._id} className="text-slate-600">
                                {o.listingId?.title || "Listing"} — ৳{o.amount.toLocaleString()} •{" "}
                                {o.status} • {o.paymentStatus}
                              </p>
                            ))}
                          </div>
                        )
                      ) : (
                        <p className="text-slate-500">Loading details...</p>
                      )}
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
        {loading && <p className="py-8 text-center text-sm text-slate-500">Loading users...</p>}
        {!loading && users.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-500">No users found.</p>
        )}
      </div>
    </DashboardShell>
  );
}
