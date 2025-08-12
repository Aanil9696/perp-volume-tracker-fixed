import "./globals.css";
import { ReactNode } from "react";

export const metadata = {
  title: "Perp Volume Tracker",
  description: "Daily perp volumes stacked by venue",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
