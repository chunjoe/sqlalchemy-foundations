import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const publicBasePath = (() => {
  const value = process.env.PAGES_BASE_PATH;
  if (!value || value === "/") return "";

  const withLeadingSlash = value.startsWith("/") ? value : `/${value}`;
  return withLeadingSlash.replace(/\/+$/, "");
})();

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "SQLAlchemy 煉金術課堂",
    template: "%s｜SQLAlchemy 煉金術課堂",
  },
  description:
    "從交易、ORM Model 與 Alembic Migration，一路學到 MVCC、隔離層級與 row lock 的 SQLAlchemy 2.x 繁體中文互動課程。",
  openGraph: {
    title: "SQLAlchemy 煉金術課堂",
    description:
      "從你熟悉的 SQL 出發，掌握交易、ORM Model、Alembic Migration、MVCC 與 row lock。",
    locale: "zh_TW",
    type: "website",
    images: [
      {
        url: "/og-course-v2.png",
        width: 1729,
        height: 910,
        alt: "SQLAlchemy 煉金術課堂：交易、Migration 與 MVCC",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SQLAlchemy 煉金術課堂",
    description:
      "從你熟悉的 SQL 出發，掌握交易、ORM Model、Alembic Migration、MVCC 與 row lock。",
    images: ["/og-course-v2.png"],
  },
  icons: {
    icon: `${publicBasePath}/favicon.svg`,
    shortcut: `${publicBasePath}/favicon.svg`,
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
