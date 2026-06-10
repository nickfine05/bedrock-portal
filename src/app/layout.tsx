import type { Metadata } from "next";
import { Source_Serif_4, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

// Serif — headlines AND all numbers. Weight 400 only; the spec forbids bold.
const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-source-serif",
  display: "swap",
});

// Inter — body copy + button labels.
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

// JetBrains Mono — eyebrows, markers, metadata, inputs, footer.
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Bedrock Commerce — Operating Portal",
  description: "Creator deal portal. Numbers, not narratives.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${sourceSerif.variable} ${inter.variable} ${jetbrains.variable}`}
    >
      <body>
        {/* fixed ~1.2% white-noise grain across every dark surface */}
        <div className="grain" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
