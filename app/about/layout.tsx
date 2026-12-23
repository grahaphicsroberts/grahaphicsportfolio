import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About — SVP, Head of Information Design at Universal Music Group",
  description:
    "Senior design leader at the frontier of AI, information design, and digital storytelling — from The New York Times, Google, and Havas to Universal Music Group.",
  alternates: { canonical: "/about" },
};

export default function AboutLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
