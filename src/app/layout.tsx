import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BechedawAssistant from "@/components/BechedawAssistant";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "Bechedaw.com — Community Buy & Sell Marketplace",
  description:
    "Trusted community marketplace for verified pre-owned goods in Bangladesh. Secure payments, moderated listings, and buyer reviews.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="flex min-h-screen flex-col bg-slate-50 font-sans text-slate-900 antialiased">
        <AuthProvider>
          <Toaster position="top-right" />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <BechedawAssistant />
        </AuthProvider>
      </body>
    </html>
  );
}
