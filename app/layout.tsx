import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import ServiceWorkerRegister from "@/components/service-worker-register";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Бюджет",
    template: "%s | Бюджет",
  },
  description:
    "Минималистичное приложение для учета доходов, расходов и дневного лимита с ручным выбором периода.",
  applicationName: "Бюджет",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Бюджет",
  },
  formatDetection: {
    telephone: false,
  },
  category: "finance",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0d1511",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[var(--color-bg)] font-sans text-[var(--color-ink)] antialiased"
      >
        <ServiceWorkerRegister />
        {children}
      </body>
    </html>
  );
}
