import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const title = "Supachai Chaisopha | AI-Assisted Developer";
const description =
  "Portfolio of Supachai Chaisopha, an AI-Assisted Developer and Computer Engineering graduate with experience in data support and workflow automation.";

// The picture for shared links is app/opengraph-image.png
export const metadata: Metadata = {
  // Change this when the website gets its own domain
  metadataBase: new URL("https://supachai-portfolio-rho.vercel.app"),
  title,
  description,
  openGraph: { type: "website", title, description },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      {/* Browser extensions add attributes to body, which React would report */}
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
