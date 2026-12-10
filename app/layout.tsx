import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { WelcomeGate } from "@/components/welcome-gate";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader, SiteHeaderFallback } from "@/components/site-header";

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

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const instant = false;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const cookieStore = await cookies();
  const introSeen =
    cookieStore.get("foodForEveryoneIntroSeen")?.value === "true";

  return (
    <html
      lang="en"
      data-intro-seen={introSeen ? "true" : undefined}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <WelcomeGate>
          <a className="skip-link" href="#main-content">
            Get Started
          </a>
          <Suspense fallback={<SiteHeaderFallback />}>
            <SiteHeader />
          </Suspense>
          {children}
          <SiteFooter />
        </WelcomeGate>
      </body>
    </html>
  );
}
