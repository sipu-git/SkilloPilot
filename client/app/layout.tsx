import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans, JetBrains_Mono, Geist } from "next/font/google";
import { ApolloWrapper } from "@/lib/apollo/apollo-wrapper";
import { AuthSessionSync } from "@/features/auth/auth-session-sync";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { ReduxProvider } from "@/lib/redux/provider";
import "./globals.css";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "SkillPilot AI",
    template: "%s · SkillPilot AI",
  },
  description:
    "Evidence-based resume Q&A and job description comparison powered by the SkillPilot Apollo GraphQL API.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f6f4ef",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(inter.variable, plusJakarta.variable, jetbrainsMono.variable, "font-sans", geist.variable)}
    >
      <body className="min-h-dvh bg-background text-foreground antialiased transition-colors duration-150">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-[#122038] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white focus:shadow-lg"
        >
          Skip to main content
        </a>
        <ReduxProvider>
          <ThemeProvider>
            <ApolloWrapper>
              <AuthSessionSync>{children}</AuthSessionSync>
            </ApolloWrapper>
          </ThemeProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}
