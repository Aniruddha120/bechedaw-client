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

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState("");

  const load = (q = "") => {
    apiFetch<{ users: AdminUser[] }>(`/admin/users?search=${encodeURIComponent(q)}`)
      .then((d) => setUsers(d.users || []))
      .catch(() => {});
  };

  useEffect(() => {
    load(search);
  }, [search]);

  const toggleBan = async (id: string, isBanned: boolean) => {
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
    try {
      await apiFetch(`/admin/users/${id}/promote`, { method: "PATCH" });
      toast.success("User promoted to approved seller");
      load(search);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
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
              <tr key={u._id}>
                <td className="py-3 pr-4 font-medium">{u.name}</td>
                <td className="py-3 pr-4 text-slate-600">{u.email}</td>
                <td className="py-3 pr-4">{u.isBanned ? "Banned" : "Active"}</td>
                <td className="py-3 space-x-2">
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
            ))}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
