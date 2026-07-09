import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "VentureOS | Turn Your Idea Into a Fundable Venture",
  description: "VentureOS deploys 10+ specialized AI agents to validate your idea, build your pitch deck, estimate costs, assess risks, and plan your 90-day MVP — in minutes.",
  openGraph: {
    title: "VentureOS | AI-Powered Startup OS",
    description: "Validate your startup idea and generate fundable materials in minutes with 10+ AI agents.",
    images: [
      {
        url: "/og-image.jpg", // placeholder
        width: 1200,
        height: 630,
        alt: "VentureOS",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} antialiased scroll-smooth`}>
      <body className="min-h-screen flex flex-col font-sans text-foreground bg-background">
        {children}
      </body>
    </html>
  );
}
