import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { Navbar } from "@/components/layout/Navbar";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { Footer } from "@/components/layout/Footer";
import { ToastBanner } from "@/components/notifications/ToastBanner";

export const metadata: Metadata = {
  title: "AYE TRUSTED — Surplus Food Rescue Network | Tamil Nadu",
  description:
    "Connecting Mahal/event donors and individual/family donors with verified NGOs across Tamil Nadu for safe, Email OTP verified surplus food rescue.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 selection:bg-emerald-100 selection:text-emerald-950">
        {/* Mobile-safe fixed backdrop texture layer */}
        <div
          aria-hidden="true"
          className="no-print pointer-events-none fixed inset-0 -z-10 bg-cover bg-center opacity-100"
          style={{
            backgroundImage:
              "linear-gradient(rgba(248, 250, 252, 0.91), rgba(248, 250, 252, 0.95)), url('/images/community-pattern-bg.jpg')",
          }}
        />
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <MobileBottomNav />
          <ToastBanner />
        </AuthProvider>
      </body>
    </html>
  );
}
