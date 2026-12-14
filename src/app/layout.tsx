import type { Metadata, Viewport } from "next";
import { DM_Mono, Inter } from "next/font/google";
import { headers } from "next/headers";
import { preconnect } from "react-dom";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { validateSupabaseUrl } from "@/lib/auth/supabase-url";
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

// Opens the connection to Supabase Auth while the document loads. The SDK
// sends CORS requests without credentials, hence crossOrigin "anonymous".
// Local mode also gets the hint when Supabase is configured: a low, accepted cost.
function preconnectToSupabase() {
  const supabaseUrl = validateSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  if (!supabaseUrl) return;

  preconnect(new URL(supabaseUrl).origin, { crossOrigin: "anonymous" });
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Request-time headers opt the document into dynamic rendering for its nonce.
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  preconnectToSupabase();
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
