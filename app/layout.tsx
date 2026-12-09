import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { WelcomeGate } from "@/components/welcome-gate";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Food For Everyone | Fresh Moi Moi at Your UNiversity",
    template: "%s | Food For Everyone",
  },
  description:
    "Freshly made, hygienic Moi Moi delivered to students and staff around Your UNiversity and Benin City.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <Script id="welcome-state" strategy="beforeInteractive">
          {`const cookieSeen = document.cookie.split("; ").includes("foodForEveryoneIntroSeen=true");
          try {
            if (localStorage.getItem("food-for-everyone-intro-seen") === "true" || cookieSeen) {
              document.documentElement.dataset.introSeen = "true";
            }
          } catch {
            if (cookieSeen) {
              document.documentElement.dataset.introSeen = "true";
            }
          }`}
        </Script>
      </head>
      <body className="min-h-full flex flex-col">
        <WelcomeGate>
          <a className="skip-link" href="#main-content">
            Get Started
          </a>
          <SiteHeader />
          {children}
          <SiteFooter />
        </WelcomeGate>
      </body>
    </html>
  );
}
