import type { Metadata, Viewport } from "next";
import {
  Plus_Jakarta_Sans,
  Space_Grotesk,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono-code",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#10051D",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  ),
  title: {
    default: "SHINZO – Doorstep Auto Cleaning | Shine Wherever You Go.",
    template: "%s | SHINZO Doorstep Auto Cleaning",
  },
  description:
    "Premium doorstep car and bike waterless cleaning subscriptions designed around your schedule. Paint-safe, eco-friendly vehicle care right at your parking bay.",
  keywords: [
    "SHINZO",
    "doorstep car cleaning",
    "doorstep bike cleaning",
    "waterless car wash",
    "auto detailing subscription",
    "car care India",
  ],
  openGraph: {
    title: "SHINZO – Premium Doorstep Auto Care",
    description:
      "Your Vehicle. Our Care. Right at Your Doorstep. Explore monthly car & bike cleaning subscriptions.",
    type: "website",
    locale: "en_IN",
    siteName: "SHINZO",
    images: [
      {
        url: "/images/cta-car.jpg",
        width: 1600,
        height: 1067,
        alt: "SHINZO Doorstep Auto Cleaning",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SHINZO – Doorstep Auto Cleaning",
    description: "Shine Wherever You Go. Premium doorstep car & bike care.",
    images: ["/images/cta-car.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#10051D] text-white selection:bg-[#7200E8] selection:text-white flex flex-col">
        {children}
      </body>
    </html>
  );
}
