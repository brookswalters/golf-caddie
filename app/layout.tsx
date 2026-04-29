import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });

export const metadata: Metadata = {
  title: "Golf AI Caddie",
  description: "AI-powered golf caddie in your pocket",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Caddie",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#166534",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${geist.variable} h-full`}>
      <body className="h-full bg-green-950 text-white font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
