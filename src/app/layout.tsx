import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rotom Dex AI | Global Pokémon Database",
  description: "Your personal smart Pokedex assistant for identifying Pokémon, mastering type matchups, and exploring movesets.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
