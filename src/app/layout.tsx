import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Space_Grotesk, Unbounded } from "next/font/google";
import ExperienceProvider from "@/providers/ExperienceProvider";
import ScrollProvider from "@/providers/ScrollProvider";
import "./globals.css";

const unbounded = Unbounded({
  variable: "--font-unbounded",
  subsets: ["latin"],
  weight: ["300", "400", "600", "800"],
});

const grotesk = Space_Grotesk({
  variable: "--font-grotesk",
  subsets: ["latin"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["300", "400", "600"],
});

export const metadata: Metadata = {
  title: "PROJECT ELYSIUM",
  description:
    "An interactive cinematic experience — a floating civilization suspended above the clouds.",
  keywords: ["elysium", "webgl", "interactive", "experience", "3d"],
};

export const viewport: Viewport = {
  themeColor: "#04060f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body
        className={`${unbounded.variable} ${grotesk.variable} ${jetbrains.variable} antialiased`}
      >
        <ExperienceProvider>
          <ScrollProvider>{children}</ScrollProvider>
        </ExperienceProvider>
      </body>
    </html>
  );
}
