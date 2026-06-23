import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "UMKM Smart Growth OS — Platform Bisnis All-in-One untuk UMKM",
  description:
    "Satu platform untuk mengelola penjualan, keuangan, stok, iklan, dan analisis bisnis — semua terintegrasi dan dibantu AI. Khusus dirancang untuk UMKM Indonesia.",
  keywords: "UMKM, bisnis, dashboard, AI, keuangan, analitik, iklan, inventory",
  openGraph: {
    title: "UMKM Smart Growth OS",
    description: "Platform Bisnis All-in-One untuk UMKM Indonesia",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased" style={{ fontFamily: "'Inter', sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
