import type { Metadata, Viewport } from "next";
import { Manrope, Sora } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import CompareBar from "@/components/CompareBar";
import { StoreProvider } from "@/lib/store";

const display = Sora({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const body = Manrope({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  title: { default: "ShopSense AI — shop smarter", template: "%s · ShopSense AI" },
  description: "AI-powered shopping: smart search, personalised picks, price analysis and a conversational assistant.",
};
export const viewport: Viewport = { themeColor: "#070a16", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <StoreProvider>
          <Navbar />
          <main className="min-h-[70vh]">{children}</main>
          <footer className="mt-20 border-t border-ink-700 py-10 text-center text-sm text-slate-500">
            © {new Date().getFullYear()} ShopSense AI. Demo catalog; no real payments are processed.
          </footer>
          <CompareBar />
        </StoreProvider>
      </body>
    </html>
  );
}
