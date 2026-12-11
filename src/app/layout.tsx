import type { Metadata, Viewport } from "next";
import { DM_Mono, Inter } from "next/font/google";
import { headers } from "next/headers";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { themeScript } from "@/lib/theme";
import { ApplySavedTheme } from "@/components/theme/apply-saved-theme";
import "./globals.css";
import "./fidelity.css";
import "./(workspace)/portfolio-lists.css";
import "./liquid-glass.css";

// Self-hosted at build time; globals.css maps these to --font and --font-data.
const interFont = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

// DM Mono is not a variable font, so only the weights in use are loaded.
const dataFont = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-dm-mono",
});

export const viewport: Viewport = {
  viewportFit: "cover",
};
export const metadata: Metadata = {
  title: "Rendimentos · A tua carteira, em perspetiva",
  description:
    "Acompanha os teus investimentos, transações e rentabilidade num único lugar.",
};
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Request-time headers opt the document into dynamic rendering for its nonce.
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <html
      lang="pt-PT"
      className={`${interFont.variable} ${dataFont.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          nonce={nonce}
          dangerouslySetInnerHTML={{ __html: themeScript }}
        />
      </head>
      <body>
        <ApplySavedTheme />
        {children}
        {process.env.VERCEL === "1" ? <SpeedInsights /> : null}
      </body>
    </html>
  );
}
