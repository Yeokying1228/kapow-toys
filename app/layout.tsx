import type { Metadata } from "next";
import { Bangers, Rubik } from "next/font/google";
import "./globals.css";

const display = Bangers({
  variable: "--font-display",
  weight: "400",
  subsets: ["latin"],
});

const body = Rubik({
  variable: "--font-body",
  weight: ["400", "600", "800", "900"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "KAPOW! Toys — Marvel & SpongeBob Figures",
  description:
    "Loud, bold, collectible. Action figures and toys from the Marvel universe and Bikini Bottom.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
