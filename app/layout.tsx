import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { SITE, SEARCH_KEYWORDS } from "@/constants";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { ButtonRipple } from "@/components/button-ripple";
import { ScrollReveal } from "@/components/scroll-reveal";

const generalSans = localFont({
  src: [
    { path: "./fonts/GeneralSans-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/GeneralSans-Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/GeneralSans-Semibold.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-general-sans",
  display: "swap",
});

const fraunces = localFont({
  src: [
    { path: "./fonts/Fraunces-Variable.woff2", weight: "300 700", style: "normal" },
    {
      path: "./fonts/Fraunces-Variable-Italic.woff2",
      weight: "300 700",
      style: "italic",
    },
  ],
  variable: "--font-fraunces",
  display: "swap",
  declarations: [{ prop: "font-optical-sizing", value: "auto" }],
});

const title = `Pintura de fachadas en Valencia | ${SITE.name}`;
const description =
  "Pintura a la cal artesanal para exteriores en Valencia. Renueva la fachada de tu casa con un acabado natural, transpirable y de estilo villa. Cotiza por m².";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: title,
    template: `%s | ${SITE.name}`,
  },
  description,
  keywords: SEARCH_KEYWORDS,
  applicationName: SITE.name,
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  publisher: SITE.name,
  category: "Hogar y servicios",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "es_VE",
    url: "/",
    siteName: SITE.name,
    title,
    description,
    images: [
      {
        url: "/images/og-image.jpg",
        width: 1200,
        height: 630,
        alt: `${SITE.name} — pintura a la cal para fachadas en Valencia`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/images/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  formatDetection: {
    telephone: true,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f1eadf" },
    { media: "(prefers-color-scheme: dark)", color: "#14120e" },
  ],
  colorScheme: "light dark",
  width: "device-width",
  initialScale: 1,
};

const localBusiness = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": `${SITE.url}/#negocio`,
  name: SITE.name,
  alternateName: "Pintura a la cal en Valencia",
  description: SITE.description,
  url: SITE.url,
  telephone: `+${SITE.whatsappNumber}`,
  image: `${SITE.url}/images/og-image.jpg`,
  logo: `${SITE.url}/icon.svg`,
  priceRange: "$$",
  address: {
    "@type": "PostalAddress",
    addressLocality: SITE.city,
    addressRegion: SITE.region,
    addressCountry: SITE.country,
  },
  areaServed: [
    { "@type": "City", name: "Valencia" },
    { "@type": "AdministrativeArea", name: "Estado Carabobo" },
    { "@type": "Country", name: "Venezuela" },
  ],
  knowsAbout: [
    "Pintura a la cal",
    "Pintura de fachadas",
    "Remodelación de exteriores",
    "Reacondicionamiento de fachadas",
    "Pintura para flipping de casas",
  ],
  makesOffer: {
    "@type": "Offer",
    itemOffered: {
      "@type": "Service",
      name: "Pintura a la cal para fachadas y exteriores",
      description:
        "Pintura artesanal a la cal para fachadas de casas en Valencia, Venezuela. Fórmula propia de cal, arena cernida y polvo de mármol.",
      areaServed: "Valencia, Carabobo, Venezuela",
    },
  },
};

const themeScript = `(function(){document.documentElement.classList.add("js");try{var t=localStorage.getItem("theme");var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d);document.documentElement.style.colorScheme=d?"dark":"light";}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="es-VE"
      suppressHydrationWarning
      className={`h-full ${generalSans.variable} ${fraunces.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-dvh flex-col bg-cream font-sans text-ink/85 antialiased">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-[6px] focus:bg-deep focus:px-4 focus:py-2 focus:text-sm focus:font-normal focus:text-on-deep focus:shadow-inset"
        >
          Saltar al contenido
        </a>
        <SiteHeader />
        <main id="contenido" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <WhatsAppButton />
        <ButtonRipple />
        <ScrollReveal />
        <Analytics />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(localBusiness).replace(/</g, "\\u003c"),
          }}
        />
      </body>
    </html>
  );
}
