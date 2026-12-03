import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Decathlon Morph — Description Produit Caméléon | Nuit de l'Info 2026",
  description:
    "Expérience e-commerce polymorphe pilotée par Product DNA, IA Contextuelle sécurisée et Accessibilité Augmentée pour le défi Decathlon Digital.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-white text-[#001018] antialiased selection:bg-[#3643BA] selection:text-white">
        <a
          href="#main-product-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-[#3643BA] focus:px-5 focus:py-2.5 focus:text-sm focus:font-bold focus:text-white focus:shadow-lg"
        >
          Aller directement au contenu produit
        </a>
        {children}
      </body>
    </html>
  );
}
