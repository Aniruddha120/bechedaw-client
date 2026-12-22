export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold text-slate-900">Terms of Service</h1>
      <p className="mt-4 text-sm leading-relaxed text-slate-600">
        By using Bechedaw.com you agree to list and purchase pre-owned goods honestly, provide
        accurate product details, and complete payments through our secure checkout. Sellers must
        be verified and approved by our admin team before listing items.
      </p>
      <h2 className="mt-8 text-xl font-bold text-slate-900">Marketplace Rules</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-600">
        <li>Listings are reviewed and may be approved, rejected, or removed by admins.</li>
        <li>Prohibited, stolen, or misleading items are not allowed.</li>
        <li>Reviews can only be submitted for delivered orders, once per order.</li>
        <li>Payments are verified server-side before orders are confirmed.</li>
      </ul>
      <h2 className="mt-8 text-xl font-bold text-slate-900">Account Conduct</h2>
      <p className="mt-3 text-sm leading-relaxed text-slate-600">
        Admins may suspend or ban accounts that violate these terms. Contact support@bechedaw.com
        for questions or disputes.
      </p>
    </div>
  );
}
