import type { Metadata } from "next";
import { Figtree, Noto_Sans_Arabic } from "next/font/google";
import "./globals.css";

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-figtree",
});

const notoUrdu = Noto_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "600", "700"],
  variable: "--font-urdu",
});

export const metadata: Metadata = {
  title: "Central Pet Inc. — Flyer Maker",
  description: "Print-ready retail flyer maker for Central Pet Inc. (Scarborough, ON)",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${figtree.variable} ${notoUrdu.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
