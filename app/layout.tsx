import type { Metadata } from "next";
import { Archivo, STIX_Two_Text } from "next/font/google";
import Header from "@/components/Header";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  variable: "--font-archivo",
});

const stix = STIX_Two_Text({
  subsets: ["latin", "latin-ext", "greek"],
  style: ["normal", "italic"],
  variable: "--font-stix",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Mischa Hartmann, data science and AI", template: "%s | Mischa Hartmann" },
  description:
    "Portfolio of Mischa Hartmann, who studies data science and AI at FHNW: statistics, mathematics, programming and visualisation, told through 782 earthquakes.",
  openGraph: { siteName: "Mischa Hartmann", type: "website", locale: "en" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${stix.variable}`}>
      <body>
        <a className="skip-link" href="#content">
          Skip to content
        </a>
        <Header />
        <main id="content">{children}</main>
      </body>
    </html>
  );
}
