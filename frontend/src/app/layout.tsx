import type { ReactNode } from "react";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lab de Monitoreo",
  description: "Demo academica de monitoreo para Uber y Netflix"
};

export default function RootLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="es" className="dark">
      <body className="bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950">{children}</body>
    </html>
  );
}
