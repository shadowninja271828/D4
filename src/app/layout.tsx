import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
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

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://samplesaloon-eight.vercel.app";
const OG_IMAGE =
  "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=1200&h=630&fit=crop&q=80&auto=format&fm=jpg";

const DEFAULT_TITLE = `${salon.name} · Unisex Hair & Beauty Salon in ${salon.address.city}`;
const DEFAULT_DESCRIPTION = `${salon.name} — haircuts, beard grooming, hair colour, facials and bridal makeup on ${salon.address.street}, ${salon.address.locality}, ${salon.address.city}. Rated ${salon.rating}★ on Google. Book on WhatsApp.`;

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  title: {
    default: DEFAULT_TITLE,
    template: `%s · ${salon.name}`,
  },
  description: DEFAULT_DESCRIPTION,
  keywords: [
    `salon in ${salon.address.locality}`,
    `hair salon ${salon.address.city}`,
    `unisex salon ${salon.address.city}`,
    salon.name,
    `haircut ${salon.address.locality}`,
    `bridal makeup ${salon.address.city}`,
  ],
  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
  openGraph: {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    url: `${SITE_URL}/`,
    siteName: salon.name,
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: `${salon.name} — ${salon.tagline}`,
        type: "image/jpeg",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [OG_IMAGE],
  },
};

export const viewport: Viewport = {
  themeColor: "#F8F6F2",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "HairSalon",
  name: salon.name,
  telephone: salon.phoneDisplay,
  address: {
    "@type": "PostalAddress",
    streetAddress: salon.address.line1,
    addressLocality: salon.address.city,
    addressRegion: salon.address.region,
    postalCode: salon.address.postalCode,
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
      className={`${cormorant.variable} ${jakarta.variable} h-full`}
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
