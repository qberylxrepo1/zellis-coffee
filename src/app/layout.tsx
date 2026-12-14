import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Zellis Coffee · Taman Merdeka, Melaka — Order Direct",
  description:
    "Order specialty coffee, matcha, cream crown drinks, and loaded sides directly from Zellis Coffee Taman Merdeka. Pay via Billplz FPX/Card, delivered via Lalamove or GrabExpress.",
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/apple-touch-icon.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${jakarta.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#FFFDF5] text-[#3E2723]">
        {children}
      </body>
    </html>
  );
}
