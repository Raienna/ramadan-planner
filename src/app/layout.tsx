import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import Nav from "@/components/Nav";
import Providers from "@/components/Providers";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  title: "Ramadan Planner",
  description: "Susun jadwal harian selama Ramadan",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={jakarta.variable}>
      <body className="min-h-screen antialiased">
        <Providers>
          <Nav />
          <main className="p-4 pb-24 md:ml-56 md:p-8">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
