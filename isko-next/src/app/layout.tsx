import type { Metadata } from "next";
import localFont from "next/font/local";
import { Montserrat } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({ subsets: ["latin"], variable: "--font-montserrat" });
const bigJohn = localFont({ src: "../fonts/big-john.otf", variable: "--font-big-john" });
const slimJoe = localFont({ src: "../fonts/slim-joe.otf", variable: "--font-slim-joe" });

export const metadata: Metadata = {
  title: { default: "TESDA Scholarship Program", template: "%s | TESDA Scholarship" },
  description: "Apply for a TESDA scholarship, upload your requirements and track your application.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${montserrat.variable} ${bigJohn.variable} ${slimJoe.variable}`}>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
