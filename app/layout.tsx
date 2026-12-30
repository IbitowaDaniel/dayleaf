import type { Metadata, Viewport } from "next";
import { Inter, Source_Serif_4 } from "next/font/google";
import BottomNav from "@/components/BottomNav";
import "./globals.css";
import Providers from "@/components/Providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const serif = Source_Serif_4({ subsets: ["latin"], variable: "--font-source-serif" });

export const metadata: Metadata = {
  title: "Dayleaf",
  description: "Document every day of your life.",
};

export const viewport: Viewport = {
  themeColor: "#080e19",
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${serif.variable}`}>
      <body className="font-sans antialiased">
        <Providers>
        <div className="mx-auto flex min-h-dvh max-w-md flex-col">
          <main className="flex flex-1 flex-col px-5 pt-[calc(env(safe-area-inset-top)+1rem)] pb-[calc(env(safe-area-inset-bottom)+6rem)]">
            {children}
          </main>
          <BottomNav />
        </div>
        </Providers>
      </body>
    </html>
  );
}
