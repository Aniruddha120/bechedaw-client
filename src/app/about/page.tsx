import React from "react";
import { ShieldCheck, Users, CheckCircle2 } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">About Bechedaw.com</h1>
      <p className="mt-4 text-base leading-relaxed text-slate-600">
        Bechedaw.com is a full-stack, role-based community marketplace built to make buying and
        selling pre-owned goods in Bangladesh safe, structured, and transparent.
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {[
          {
            icon: ShieldCheck,
            title: "Verified Sellers",
            desc: "Every seller is reviewed and approved by our admin team before they can list items.",
          },
          {
            icon: CheckCircle2,
            title: "Moderated Listings",
            desc: "Listings go through moderation to prevent spam, fraud, and misleading prices.",
          },
          {
            icon: Users,
            title: "Community Trust",
            desc: "Only buyers with delivered orders can leave ratings and reviews.",
          },
        ].map((item) => (
          <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <item.icon className="h-7 w-7 text-emerald-600" />
            <h2 className="mt-3 text-lg font-bold text-slate-900">{item.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
