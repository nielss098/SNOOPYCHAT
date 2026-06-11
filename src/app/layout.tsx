import type { Metadata } from "next";
import { Providers } from "@/components/Providers";
import { Header, Footer } from "@/components/layout/Header";
import { CloudBackground, PawPrints } from "@/components/decorations/SnoopyDecorations";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "SNOOPYCHAT BETA - vai travar",
    template: "%s | SNOOPYCHAT",
  },
  description:
    "Oi.",
  keywords: ["snoopy", "blog", "social", "charlie brown", "woodstock"],
  openGraph: {
    title: "SNOOPYCHAT",
    description: "Um cantinho pro meu amor",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen flex flex-col cloud-bg">
        <Providers>
          <CloudBackground />
          <PawPrints />
          <Header />
          <main className="flex-1 relative z-10">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
