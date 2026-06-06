import type { Metadata } from "next";
import { IBM_Plex_Mono, Cormorant_Garamond } from "next/font/google";
import "./globals.css";

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["300", "400"],
  variable: "--font-plex-mono",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-cormorant",
});

export const metadata: Metadata = {
  title: "memory",
  description: "an interactive memory",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${ibmPlexMono.variable} ${cormorant.variable} bg-background text-text-primary antialiased font-mono selection:bg-surface selection:text-text-secondary`}>
        {children}
      </body>
    </html>
  );
}
