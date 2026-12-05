import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import LayoutWrapper from "@/components/LayoutWrapper";
import LiveTracker from "@/components/Common/LiveTracker";
import { CartProvider } from "@/lib/cart";
import JsonLd from "@/components/Common/JsonLd";
import {
  FACEBOOK_URL,
  PHONE,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  absoluteUrl,
} from "@/lib/site";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Kickwear – Football Jerseys in Bangladesh | Cash on Delivery",
    template: "%s | Kickwear",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_BD",
    url: SITE_URL,
    title: "Kickwear – Football Jerseys in Bangladesh",
    description: SITE_DESCRIPTION,
    images: [{ url: "/logo.png", alt: "Kickwear" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kickwear – Football Jerseys in Bangladesh",
    description: SITE_DESCRIPTION,
    images: ["/logo.png"],
  },
  robots: { index: true, follow: true },
};

const organizationLd = {
  "@context": "https://schema.org",
  "@type": "Store",
  name: SITE_NAME,
  url: SITE_URL,
  logo: absoluteUrl("/logo.png"),
  image: absoluteUrl("/logo.png"),
  telephone: PHONE,
  priceRange: "৳৳",
  areaServed: "BD",
  sameAs: [FACEBOOK_URL],
};

const websiteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: SITE_URL,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full w-full flex-col overflow-x-hidden *:min-w-0">
        <JsonLd data={organizationLd} />
        <JsonLd data={websiteLd} />
        <CartProvider>
          <LiveTracker />
          <LayoutWrapper>{children}</LayoutWrapper>
        </CartProvider>
      </body>
    </html>
  );
}