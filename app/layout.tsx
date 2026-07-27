import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "SQLAlchemy 煉金術課堂",
    template: "%s｜SQLAlchemy 煉金術課堂",
  },
  description:
    "為熟悉 SQL、剛開始學 ORM 的開發者設計的 SQLAlchemy 2.0 繁體中文互動課程。",
  openGraph: {
    title: "SQLAlchemy 煉金術課堂",
    description:
      "從你熟悉的 SQL 出發，掌握 SQLAlchemy Core、ORM 與 SQL 真正執行的時機。",
    locale: "zh_TW",
    type: "website",
    images: [
      {
        url: "/og.png",
        width: 1731,
        height: 909,
        alt: "SQLAlchemy 煉金術課堂：SQL、Core 與 ORM",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SQLAlchemy 煉金術課堂",
    description:
      "從你熟悉的 SQL 出發，掌握 SQLAlchemy Core、ORM 與 SQL 真正執行的時機。",
    images: ["/og.png"],
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
