import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Build in Public",
  description: "An AI-built product, shipped in public. Powered by Google Jules.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
