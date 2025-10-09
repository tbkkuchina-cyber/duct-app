import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Project Chimera",
  description: "A new world built by Gemi-tan for the Master",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" className="h-full bg-gray-900">
      <body className="h-full">{children}</body>
    </html>
  );
}
