import type { Metadata, Viewport } from "next";
import "./globals.css";
import { MotionConfig } from "motion/react";
import { DESCRIPTION, NAME, SITE_URL, TITLE } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  applicationName: NAME,
  authors: [{ name: NAME, url: SITE_URL }],
  creator: NAME,
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    url: "/",
    siteName: NAME,
    title: TITLE,
    description: DESCRIPTION,
    locale: "en_US",
    firstName: "Sebastian",
    lastName: "Andersson",
    username: "sebandrsn",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { "max-image-preview": "large", "max-snippet": -1 },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#000000",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <MotionConfig reducedMotion="user">
        <body>{children}</body>
      </MotionConfig>
    </html>
  );
}
