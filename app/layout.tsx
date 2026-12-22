import type { Metadata } from "next";
import { Geist, DM_Serif_Display, Caveat } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { PopupProvider } from "@/components/PopupProvider";
import StoreShell from "@/components/StoreShell";
import WebVitals from "@/components/WebVitals";
import { getAnnouncement } from "@/lib/store-data";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const dmSerifDisplay = DM_Serif_Display({
  variable: "--font-dm-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const caveatScript = Caveat({
  variable: "--font-script",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://latiendasilvestrista.com';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'La Tienda Silvestrista',
    template: '%s | La Tienda Silvestrista',
  },
  description:
    'Tienda oficial de moda silvestrista. Camisetas, gorras, sombreros, manillas y vasos con diseños exclusivos. Envíos a toda Colombia.',
  keywords: [
    'tienda silvestrista', 'la tienda silvestrista', 'camisetas silvestristas',
    'moda silvestrista', 'ropa vallenato', 'gorras silvestristas',
    'merchandise silvestrista', 'tienda oficial silvestrista', 'moda vallenata',
  ],
  authors: [{ name: 'La Tienda Silvestrista' }],
  creator: 'La Tienda Silvestrista',
  openGraph: {
    type: 'website',
    locale: 'es_CO',
    url: SITE_URL,
    siteName: 'La Tienda Silvestrista',
    title: 'La Tienda Silvestrista',
    description: 'Tienda oficial de moda silvestrista. Camisetas, gorras, sombreros y más. Envíos a toda Colombia.',
    images: [{ url: '/images/hero_colombia.jpg', width: 1200, height: 630, alt: 'La Tienda Silvestrista' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'La Tienda Silvestrista',
    description: 'Tienda oficial de moda silvestrista. Envíos a toda Colombia.',
    images: ['/images/hero_colombia.jpg'],
  },
  robots: { index: true, follow: true },
  alternates: { canonical: SITE_URL },
};

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'La Tienda Silvestrista',
  url: SITE_URL,
  logo: `${SITE_URL}/images/hero_colombia.jpg`,
  description: 'Tienda oficial de moda silvestrista.',
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: '+57-300-434-0482',
    contactType: 'customer service',
    availableLanguage: 'Spanish',
  },
};

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'La Tienda Silvestrista',
  url: SITE_URL,
};

async function getAnnouncementSettings(): Promise<{ text: string; enabled: boolean } | undefined> {
  try {
    return (await getAnnouncement()) ?? undefined;
  } catch { /* fallback to defaults */ }
  return undefined;
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const announcement = await getAnnouncementSettings();

  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${dmSerifDisplay.variable} ${caveatScript.variable} h-full`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#F7F3EC] text-[#141210]">
        <WebVitals />
        <CartProvider>
          <PopupProvider>
            <StoreShell announcement={announcement}>
              {children}
            </StoreShell>
          </PopupProvider>
        </CartProvider>
      </body>
    </html>
  );
}
