import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ufirst Ops",
  description: "Internal monitoring & support for Flow by UFIRST",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
