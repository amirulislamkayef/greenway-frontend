import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AiAssistant from "@/components/AiAssistant";
import { Toaster } from "@/components/ui/toast";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata = {
  title: "greenWay - Smart Waste Collection & Recycling",
  description: "Schedule waste collection, track pickups, pay online and recycle responsibly with greenWay.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#F8FAF7] text-[#1F2937]">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <AiAssistant />
        <Toaster />
      </body>
    </html>
  );
}
