import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SociAI | Premium AI Social Content Studio",
  description:
    "SociAI, markalar için Gemini destekli premium sosyal medya içerikleri üreten modern bir AI SaaS arayüzüdür.",
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-[var(--background)] text-white">
        {children}
      </body>
    </html>
  );
}
