import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ConvexClientProvider } from "./ConvexClientProvider";
import Link from "next/link";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Are you Happy Today?",
  description: "A daily global mood poll. One tap. See how the world is feeling right now.",
  metadataBase: new URL("https://happypoll.vercel.app"), // ← update to your production URL
  openGraph: {
    title: "Are you Happy Today?",
    description: "A daily global mood poll. One tap. See how the world is feeling right now.",
    url: "https://happypoll.vercel.app",
    siteName: "Happy?",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Are you Happy Today?",
    description: "A daily global mood poll. One tap. See how the world is feeling right now.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <ConvexClientProvider>
          <div className="site-wrapper">
            <header className="mood-header">
              <Link href="/" className="mood-logo">Happy?</Link>
              <Link href="/history" className="header-history">30 day history →</Link>
            </header>
            {children}
          </div>
        </ConvexClientProvider>
      </body>
    </html>
  );
}
