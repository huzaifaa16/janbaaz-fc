import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";

export const metadata: Metadata = {
  title: "JANBAAZ FC - Match Summary & History Manager",
  description: "Modern professional football match tracking, squad management, and sports analytics.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="bg-navy-900 text-slate-100 antialiased selection:bg-pitch selection:text-white">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
