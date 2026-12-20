"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";
import { Mail, MapPin, Phone } from "lucide-react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Message sent! Our support team will reply soon.");
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold text-slate-900">Contact Us</h1>
      <p className="mt-2 text-sm text-slate-600">
        Have questions about an order, seller verification, or listings? Reach out to us.
      </p>

      <div className="mt-8 grid gap-8 md:grid-cols-2">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your Name"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your Email"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm"
          />
          <textarea
            required
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="How can we help?"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm"
          />
          <button
            type="submit"
            className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Send Message
          </button>
        </form>

        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3 text-sm text-slate-700">
            <MapPin className="h-5 w-5 text-emerald-600" />
            <span>Road 11, Banani, Dhaka 1213, Bangladesh</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-slate-700">
            <Phone className="h-5 w-5 text-emerald-600" />
            <span>+880 1711-000000</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-slate-700">
            <Mail className="h-5 w-5 text-emerald-600" />
            <span>support@bechedaw.com</span>
          </div>
        </div>
      </div>
    </div>
  );
}
