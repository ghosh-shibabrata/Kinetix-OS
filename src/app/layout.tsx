import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Kinetix OS v2.4 Clinical — Enterprise Rehab Operations & WhatsApp Cloud API",
  description:
    "Enterprise clinical operations platform for automated WhatsApp Cloud API patient intake, post-surgical priority triage, therapist dispatch, and rehab package management. Engineered by Tessimo Technology.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans antialiased bg-[#FAFAFA] text-zinc-950 selection:bg-teal-100 selection:text-teal-950">
        {children}
      </body>
    </html>
  );
}
