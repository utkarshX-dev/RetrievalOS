import type { Metadata } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Providers from "@/components/providers";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "RetriveOs — Build, Evaluate & Operate AI Systems",
  description:
    "Build, evaluate, and operate AI systems grounded in your data. Orchestrate specialist agents, measure retrieval, run experiments, deploy hosted chat and APIs, and inspect every query.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#080B12] text-[#FFFFFF] font-sans selection:bg-[#2563EB] selection:text-[#080B12]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
