import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import ScrollProgress from "@/components/ScrollProgress";
import BackgroundBlobs from "@/components/BackgroundBlobs";
import { Providers } from "@/providers/Providers";

export const metadata: Metadata = {
  title: "ElectroStore | Premium Electronics & Gadgets",
  description: "Discover the latest and greatest in electronics. Shop laptops, smartphones, accessories, and more with AI-powered recommendations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <div className="noise-overlay" />
          <BackgroundBlobs />
          <ScrollProgress />
          <Navbar />
          <main>{children}</main>
        </Providers>
      </body>
    </html>
  );
}
