import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Crossover LLC — Real Estate Dashboard",
  description: "Live performance across STR and self-storage assets.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
