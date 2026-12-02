/**
 * ─────────────────────────────────────────────────────────────────────────
 *  SINGLE SOURCE OF TRUTH for all salon information shown on the site.
 *
 *  ✅ VERIFIED (from the salon's Google Maps listing):
 *     name, rating, reviewCount, address, plusCode, phone, geo.
 *
 *  ✏️  PLACEHOLDER (generated — please confirm with the owner and edit):
 *     tagline, whatsapp, hours, offDay, services & prices, instagram.
 * ─────────────────────────────────────────────────────────────────────────
 */

export type Service = {
  name: string;
  price: number;
  /** Show "from ₹…" when the final price depends on hair length etc. */
  from?: boolean;
  duration?: string;
  note?: string;
};

export type ServiceCategory = {
  id: string;
  label: string;
  blurb: string;
  image: { src: string; alt: string };
  services: Service[];
};

const PHONE_E164 = "+919564291671";

export const salon = {
  // ✅ verified
  name: "Devdas Family Saloon",
  shortName: "Devdas",
  rating: 4.5,
  reviewCount: 8,
  phoneDisplay: "+91 95642 91671",
  phoneHref: `tel:${PHONE_E164}`,
  address: {
    line1: "Champadanga Road, Moktarpur",
    line2: "Champadanga, West Bengal 712401",
    plusCode: "RXRG+XJR",
    landmark: "Near Tirupati Shopping Mall & Joyguru E-bike Centre",
  },
  geo: { lat: 22.8424875, lng: 87.9739407 },

  // ✏️ placeholders
  tagline: "Crafted cuts for the whole family.",
  whatsappNumber: "919564291671", // assumed same as phone
  instagram: "" as string, // add full URL to show an Instagram link

  links: {
    directions:
      "https://www.google.com/maps/dir/?api=1&destination=Devdas+Family+Saloon,+Champadanga,+West+Bengal+712401",
    reviews:
      "https://www.google.com/maps/search/?api=1&query=Devdas+Family+Saloon+Champadanga",
    mapEmbed:
      "https://www.google.com/maps?q=Devdas+Family+Saloon,+Champadanga@22.8424875,87.9739407&z=17&output=embed",
  },
} as const;

/** Opening hours — index matches JS `Date.getDay()` (0 = Sunday). 24h "HH:MM". */
export const hours: { day: string; open: string | null; close: string | null }[] = [
  { day: "Sunday", open: "08:00", close: "21:00" },
  { day: "Monday", open: "09:00", close: "21:00" },
  { day: "Tuesday", open: null, close: null }, // weekly off
  { day: "Wednesday", open: "09:00", close: "21:00" },
  { day: "Thursday", open: "09:00", close: "21:00" },
  { day: "Friday", open: "09:00", close: "21:00" },
  { day: "Saturday", open: "09:00", close: "21:00" },
];

export const OFF_DAY_INDEX = 2; // Tuesday

const U = (id: string) => `https://images.unsplash.com/photo-${id}`;

export const images = {
  hero: { src: U("1622286342621-4bd786c2447c"), alt: "Barber shaping a textured crop with comb and fingers" },
  tools: { src: U("1527799820374-dcf8d9d4a388"), alt: "Hair dryer, brushes and styling combs laid out on a white surface" },
  interior: { src: U("1585747860715-2ba37e788b70"), alt: "Warm-lit salon interior with leather barber chairs and mirrors" },
  gallery: [
    { src: U("1503951914875-452162b0f3f1"), alt: "Close shave with a straight razor in low warm light", tall: true },
    { src: U("1516975080664-ed2fc6a32937"), alt: "Makeup brushes in a cup on a vanity" },
    { src: U("1580618672591-eb180b1a973f"), alt: "Stylist blow-drying wavy hair with a round brush" },
    { src: U("1599351431202-1e0f0137899a"), alt: "Detailed beard line-up with a straight razor", tall: true },
    { src: U("1616394584738-fc6e612e71b9"), alt: "Calming face mask applied during a facial" },
    { src: U("1595476108010-b4d1f102b1b1"), alt: "Relaxing hair wash at the backwash basin", tall: true },
    { src: U("1522337360788-8b13dee7a37e"), alt: "Long, glossy caramel-toned waves" },
    { src: U("1605497788044-5a32c7078486"), alt: "Barber finishing a fade with a blow-dryer" },
  ],
} as const;

export const categories: ServiceCategory[] = [
  {
    id: "men",
    label: "Men",
    blurb: "Precision cuts, clean fades and classic shaves.",
    image: { src: U("1503951914875-452162b0f3f1"), alt: "Barber giving a classic shave" },
    services: [
      { name: "Haircut", price: 100, duration: "30 min" },
      { name: "Kids haircut (under 10)", price: 80, duration: "20 min" },
      { name: "Beard trim & shape", price: 50, duration: "15 min" },
      { name: "Clean shave", price: 60, duration: "20 min" },
      { name: "Haircut + beard combo", price: 140, duration: "45 min" },
      { name: "Head massage (oil)", price: 120, duration: "20 min" },
      { name: "Hair colour / black", price: 250, from: true, duration: "40 min" },
      { name: "De-tan face pack", price: 199, duration: "25 min" },
    ],
  },
  {
    id: "women",
    label: "Women",
    blurb: "Cuts, colour and care tailored to your hair.",
    image: { src: U("1562322140-8baeececf3df"), alt: "Stylist blow-drying a client's bob" },
    services: [
      { name: "Haircut & styling", price: 250, from: true, duration: "45 min" },
      { name: "Blow-dry", price: 200, duration: "30 min" },
      { name: "Hair spa", price: 499, from: true, duration: "60 min" },
      { name: "Global hair colour", price: 999, from: true, duration: "90 min" },
      { name: "Highlights", price: 1499, from: true, duration: "2 hr" },
      { name: "Keratin / smoothening", price: 2999, from: true, duration: "3 hr" },
    ],
  },
  {
    id: "skin",
    label: "Skin",
    blurb: "Facials and clean-ups for a calm, healthy glow.",
    image: { src: U("1570172619644-dfd03ed5d881"), alt: "Therapist applying a facial mask with a brush" },
    services: [
      { name: "Clean-up", price: 299, duration: "30 min" },
      { name: "Fruit facial", price: 399, duration: "45 min" },
      { name: "Gold facial", price: 699, duration: "60 min" },
      { name: "Bleach (face)", price: 149, duration: "20 min" },
      { name: "Threading (eyebrows)", price: 30, duration: "10 min" },
      { name: "Waxing (full arms)", price: 199, from: true, duration: "25 min" },
    ],
  },
  {
    id: "bridal",
    label: "Groom & Bridal",
    blurb: "Wedding-day looks, planned with you in advance.",
    image: { src: U("1487412947147-5cebf100ffc2"), alt: "Makeup artist applying lipstick for an event look" },
    services: [
      { name: "Groom package", price: 1499, from: true, note: "Cut, shave, facial & styling" },
      { name: "Party makeup", price: 1499, from: true, duration: "60 min" },
      { name: "Bridal makeup", price: 4999, from: true, note: "Trial session available" },
      { name: "Saree draping & hair-do", price: 499, from: true, duration: "40 min" },
    ],
  },
];

export type Review = {
  author: string;
  rating: number;
  date: string;
  service: string;
  text: string;
};

/** ✏️ Sample Google reviews — replace with real customer reviews when ready. */
export const reviews: Review[] = [
  {
    author: "Subhajit Mondal",
    rating: 5,
    date: "2 months ago",
    service: "Haircut & beard",
    text: "Very neat fade and beard line-up without rushing. Clean towels, polite behaviour, and very reasonable rates compared to nearby salons.",
  },
  {
    author: "Ananya Chatterjee",
    rating: 5,
    date: "3 months ago",
    service: "Hair spa & facial",
    text: "Went for a hair spa and fruit facial before a family function. Calm atmosphere, genuine products, and they actually listen to what you want.",
  },
  {
    author: "Rakesh Jana",
    rating: 4,
    date: "5 months ago",
    service: "Family visit",
    text: "Brought my son for his haircut and got mine done too. Patient with kids and easy to reach right on Champadanga Road. Booking on WhatsApp saves waiting time.",
  },
];

/** Formats a price in Indian Rupees with Indian digit grouping (₹1,499). */
export function formatINR(n: number) {
  return `₹${n.toLocaleString("en-IN")}`;
}

/** Builds a wa.me deep link with a pre-filled message. */
export function whatsappLink(message?: string) {
  const base = `https://wa.me/${salon.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/** "09:00" → "9:00 AM" */
export function to12h(t: string) {
  const [h, m] = t.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh}:${String(m).padStart(2, "0")} ${suffix}`;
}
