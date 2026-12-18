import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Central Pet Inc. — Flyer Maker",
  description: "Print-ready retail flyer maker for Central Pet Inc. (Scarborough, ON)",
  icons: {
    icon: "/assets/logos/official-parrot-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
