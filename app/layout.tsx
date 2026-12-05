import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { portfolio } from "./data/portfolio";
import { VisitorBeacon } from "./components/VisitorBeacon";
import "./globals.css";

const siteUrl = new URL("https://chitthwayportfolio.com");
const { name, title } = portfolio.person;
const pageTitle = `${name} | ${title}`;
const pageDescription = `${title}. Computer Science graduate in Perth, Western Australia.`;
// Bump the version when the card changes so link previews fetch it again.
const socialImage = "/portfolio-social-card.jpg?v=2";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: pageTitle,
  description: pageDescription,
  keywords: [
    "CHIT THWAY",
    "Software Engineer",
    "Quality Assurance",
    "QA Testing",
    "Troubleshooting",
    "Computer Science Graduate",
    "Perth",
  ],
  authors: [{ name: "CHIT THWAY" }],
  creator: "CHIT THWAY",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    title: pageTitle,
    description: pageDescription,
    siteName: "CHIT THWAY — Portfolio",
    images: [
      {
        url: socialImage,
        width: 1200,
        height: 627,
        type: "image/jpeg",
        alt: pageTitle,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: pageDescription,
    images: [socialImage],
  },
  robots: { index: true, follow: true },
  icons: {
    icon: { url: "/favicon.png", type: "image/png" },
    shortcut: "/favicon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f5f3" },
    { media: "(prefers-color-scheme: dark)", color: "#111210" },
  ],
  colorScheme: "light dark",
};

const themeBootScript = `
  (() => {
    try {
      const storedTheme = window.localStorage.getItem("portfolio-theme");
      document.documentElement.dataset.theme =
        storedTheme === "light" || storedTheme === "dark" ? storedTheme : "light";
    } catch {
      document.documentElement.dataset.theme = "light";
    }
  })();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <VisitorBeacon />
        {children}
      </body>
    </html>
  );
}
