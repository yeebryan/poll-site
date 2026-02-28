import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ConvexClientProvider } from "./ConvexClientProvider";


// all the html and body tags are in the layout.tsx file
// every page will have access to the convex client 
// children = whatever page the user is currently on.

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Pulse — Live Polls",
  description: "Real-time polls with live comments",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
<body
  className={`${geistSans.variable} ${geistMono.variable} antialiased`}
>
  <ConvexClientProvider>
    <div className="site-wrapper">
      <header className="site-header">
        <span className="site-logo">Pulse</span>
        <span className="site-tagline">live polls</span>
      </header>
      {children}
    </div>
  </ConvexClientProvider>
</body>
    </html>
  );
}