import type { Metadata, Viewport } from "next";
import { Patrick_Hand } from "next/font/google";
import BottomNav from "@/components/BottomNav";
import "./globals.css";
import Providers from "@/components/Providers";
import localFont from "next/font/local";
import VaultGate from "@/components/VaultGate";
import Guide from "@/components/Guide";
import Script from "next/script";

const hand = localFont({
  src: "../node_modules/@fontsource/patrick-hand/files/patrick-hand-latin-400-normal.woff2",
  variable: "--font-hand",
  display: "swap",
  fallback: ["Comic Sans MS", "cursive"],
});


export const metadata: Metadata = {
  title: "Dayleaf",
  description: "Document every day of your life.",
  appleWebApp: { capable: true, title: "Dayleaf" },
  metadataBase: new URL("https://mydayleaf.vercel.app"),
};

export const viewport: Viewport = {
  themeColor: "#b7d3c0",
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={hand.variable} suppressHydrationWarning>
      <body className="font-sans antialiased">
        <Script id="theme" strategy="beforeInteractive">
          {`if (localStorage.getItem("dayleaf-theme") === "dark") document.documentElement.dataset.theme = "dark";`}
        </Script>
        <link rel="apple-touch-icon" href="/pwa/180.png" />
        <Providers>
            <div className="mx-auto flex min-h-dvh max-w-md flex-col">
              <main className="flex flex-1 flex-col px-5 pt-[calc(env(safe-area-inset-top)+1rem)] pb-[calc(env(safe-area-inset-bottom)+6rem)]">
                <VaultGate>{children}<Guide /></VaultGate>
              </main>
              <BottomNav />
            </div>
        </Providers>
      </body>
    </html>
  );
}
