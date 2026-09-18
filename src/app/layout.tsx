import type { Metadata, Viewport } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import Header from "@/components/header";
import Footer from "@/components/footer";
import BottomNav from "@/components/bottom-nav";
import ToastProvider from "@/components/toast";
import ServiceWorkerRegistrar from "@/components/sw-register";
import JsonLd from "@/components/json-ld";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const SITE_URL = "https://unloved.cloud";
const BRAND_NAME = "UnLoved - Unsoed Preloved";
const DEFAULT_TITLE = "UnLoved — Marketplace Preloved & Karya Mahasiswa Unsoed";
const DEFAULT_DESCRIPTION =
  "Barkas dan katalog jual beli barang preloved & karya PMW civitas akademika Unsoed. Titip jual, deal langsung via WhatsApp, tanpa biaya admin.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${BRAND_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  appleWebApp: { capable: true, title: "UnLoved", statusBarStyle: "default" },
  openGraph: {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    url: SITE_URL,
    siteName: BRAND_NAME,
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
};

export const viewport: Viewport = {
  // cover is what makes env(safe-area-inset-*) resolve to anything but zero;
  // resizes-content stops the keyboard from shoving fixed bars off-screen.
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFBF8" },
    { media: "(prefers-color-scheme: dark)", color: "#14120F" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${fraunces.variable} ${jakarta.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Applies the saved theme before first paint, otherwise a dark-mode
            user gets a white flash on every navigation. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var d=document.documentElement;var t=localStorage.getItem("theme");if(t==="dark"||t==="light"){d.setAttribute("data-theme",t)}var u=navigator.userAgent;var p=/iPad|iPhone|iPod/.test(u)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1)?"ios":/Android/.test(u)?"android":"other";d.setAttribute("data-platform",p);if(window.matchMedia("(display-mode: standalone)").matches||navigator.standalone){d.setAttribute("data-standalone","")}}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-background text-text-primary font-body">
        <JsonLd />
        <ToastProvider>
          <Header />
          <main className="flex-1 w-full pt-20 pb-tabbar sm:pb-0">{children}</main>
          <Footer />
          <BottomNav />
        </ToastProvider>
        <ServiceWorkerRegistrar />
        <Analytics />
      </body>
    </html>
  );
}
