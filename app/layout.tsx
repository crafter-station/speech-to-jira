import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { QueryProvider } from "@/providers/query-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Speech to Jira — Voice-powered Kanban",
  description:
    "Speak your tasks and watch a Jira-like kanban board build itself in real-time with AI-powered task detection.",
  openGraph: {
    title: "Speech to Jira",
    description:
      "Speak your tasks. Watch the board build itself.",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Speech to Jira — Voice-powered Kanban",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Speech to Jira",
    description: "Speak your tasks. Watch the board build itself.",
    images: ["/og-twitter.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased noise scanlines`}
      >
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
