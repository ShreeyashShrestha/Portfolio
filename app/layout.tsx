import type { Metadata, Viewport } from "next";
import { Inter, Geist } from "next/font/google";
import "./globals.css";
import ResponsiveNav from "@/components/Home/Navbar/ResponsiveNav";
import { cn } from "@/lib/utils";
import Footer from "@/components/Home/Footer/Footer";
import ScrollToTop from "@/components/Helper/ScrollToTop";
import Preloader from "@/components/Helper/Preloader";
import { SITE_URL } from "@/lib/seo";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

const font = Inter({
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default:
      "Shreeyash Shrestha | Full-Stack Web Developer, Data Engineer, Data Scientist, Data Analyst",
    template: "%s | Shreeyash Shrestha",
  },
  description:
    "Shreeyash Shrestha is a full-stack web developer trained in data engineering at Dlytica Academy, with a Data Science specialization in BCS (Hons) and data analytics coursework at IIMS College, Taylor's University.",
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={cn(
        "h-full",
        "antialiased",
        "bg-background",
        font.className,
        "font-sans",
        geist.variable,
      )}
    >
      <body className="min-h-full flex flex-col">
        <Preloader />
        <ResponsiveNav />
        {children}
        <Footer />
        <ScrollToTop />
      </body>
    </html>
  );
}
