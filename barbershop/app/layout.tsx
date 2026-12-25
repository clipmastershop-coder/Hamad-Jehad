import type { Metadata, Viewport } from "next";
import { Familjen_Grotesk, Federo } from "next/font/google";
import { SAMPLE, hours, services, site } from "@/config/site";
import { clock } from "@/lib/slots";
import "./globals.css";

const display = Federo({ subsets: ["latin"], weight: "400", variable: "--font-display", display: "swap" });
const body = Familjen_Grotesk({ subsets: ["latin"], variable: "--font-body", display: "swap" });

const url = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3100";

export const metadata: Metadata = {
  metadataBase: new URL(url),
  title: site.title,
  description: site.description,
  alternates: { canonical: "/" },
  robots: SAMPLE ? { index: false, follow: false } : { index: true, follow: true },
  openGraph: {
    type: "website",
    siteName: `${site.name} ${site.category}`,
    title: site.title,
    description: site.description,
    url: "/",
    locale: "en_GB",
    images: [{ url: "/images/share.jpg", width: 1200, height: 630, alt: "A barber shaving a reclining customer with a straight razor" }],
  },
  other: process.env.NEXT_PUBLIC_PREVIEW === "1"
    ? { "claude:search": "Concept website for a men's barbershop named Mässing: black and brass, cinematic photographs, a 3D straight razor that opens on scroll, services with prices, a gallery and a trial booking form. A barber shop landing page and salon site." }
    : undefined,
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#0E0C0A", colorScheme: "dark" };

/** Only published with real, confirmed details. */
function structuredData() {
  if (SAMPLE || !site.address || !site.phone) return null;
  const day = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  return {
    "@context": "https://schema.org",
    "@type": "BarberShop",
    name: `${site.name} ${site.category}`,
    description: site.description,
    url,
    image: `${url}/images/share.jpg`,
    telephone: site.phone.e164,
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address.street,
      postalCode: site.address.postalCode,
      addressLocality: site.address.city,
      addressCountry: site.address.country,
    },
    openingHoursSpecification: Object.entries(hours).flatMap(([d, h]) =>
      h ? [{ "@type": "OpeningHoursSpecification", dayOfWeek: day[Number(d)], opens: clock(h[0]), closes: clock(h[1]) }] : [],
    ),
    makesOffer: services.map((s) => ({
      "@type": "Offer",
      price: s.price,
      priceCurrency: site.currency,
      itemOffered: { "@type": "Service", name: s.name, description: s.note },
    })),
    sameAs: site.social.flatMap((s) => (s.url ? [s.url] : [])),
    potentialAction: { "@type": "ReserveAction", target: `${url}/#book` },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const ld = structuredData();
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        {children}
        {ld && (
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
        )}
      </body>
    </html>
  );
}
