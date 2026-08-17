import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Analytics } from "@vercel/analytics/next";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    template: "%s | Teuku Vaickal Rizki Irdian | Fullstack Developer & AI Engineer",
    default: "Teuku Vaickal Rizki Irdian | Fullstack Developer & AI Engineer",
  },
  description: "Portfolio website of Teuku Vaickal Rizki Irdian | Fullstack Developer & AI Engineer.",
  metadataBase: new URL("https://icaluwu.site"),
  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        <Providers>{children}</Providers>
        <Analytics />
      </body>
    </html>
  );
}
