import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans, Noto_Sans_Bengali } from "next/font/google";
import { MotionProvider } from "@/components/motion";
import { salon } from "@/data/salon";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const bengali = Noto_Sans_Bengali({
  variable: "--font-noto-bengali",
  subsets: ["bengali"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${salon.name} · Unisex Hair & Beauty Salon in Champadanga`,
    template: `%s · ${salon.name}`,
  },
  description: `${salon.name} (${salon.nameBn}) — haircuts, beard grooming, hair colour, facials and bridal makeup on Champadanga Road, Moktarpur, West Bengal. Rated ${salon.rating}★ on Google. Book on WhatsApp.`,
  keywords: [
    "salon in Champadanga",
    "hair salon Champadanga",
    "unisex salon Hooghly",
    "Devdas Family Saloon",
    "haircut Moktarpur",
    "bridal makeup Champadanga",
  ],
  openGraph: {
    title: salon.name,
    description: salon.tagline,
    type: "website",
    locale: "en_IN",
  },
};

export const viewport: Viewport = {
  themeColor: "#F8F6F2",
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "HairSalon",
  name: salon.name,
  alternateName: salon.nameBn,
  telephone: salon.phoneDisplay,
  address: {
    "@type": "PostalAddress",
    streetAddress: salon.address.line1,
    addressLocality: "Champadanga",
    addressRegion: "West Bengal",
    postalCode: "712401",
    addressCountry: "IN",
  },
  geo: { "@type": "GeoCoordinates", latitude: salon.geo.lat, longitude: salon.geo.lng },
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: salon.rating,
    reviewCount: salon.reviewCount,
  },
  priceRange: "₹₹",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-IN"
      className={`${cormorant.variable} ${jakarta.variable} ${bengali.variable} h-full`}
    >
      <body className="flex min-h-full flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
