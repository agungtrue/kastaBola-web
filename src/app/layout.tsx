import type { Metadata } from "next";
import { Inter, Oswald } from "next/font/google";
import { Toaster } from "sonner";
import { GoogleOAuthProvider } from "@react-oauth/google";
import QueryProvider from "@/providers/QueryProvider";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AuthSessionSync } from "@/components/AuthSessionSync";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const oswald = Oswald({ subsets: ["latin"], variable: "--font-oswald" });

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "https://kastabola.id",
  ),
  title: {
    default: "KastaBola.id | Portal Ekosistem Digital Komunitas Sepakbola",
    template: "%s | KastaBola.id",
  },
  description:
    "Ekosistem digital all-in-one! Dari main bareng, entertainment, tools Event Organizer, hingga pencatatan statistik karier tim & pemain.",
  openGraph: {
    type: "website",
    siteName: "KastaBola.id",
    locale: "id_ID",
    title: "KastaBola.id | Portal Ekosistem Digital Komunitas Sepakbola",
    description:
      "Ekosistem digital all-in-one! Dari main bareng, entertainment, tools Event Organizer, hingga pencatatan statistik karier tim & pemain.",
    images: [
      {
        url: "/og-default.jpg",
        width: 1200,
        height: 630,
        alt: "KastaBola.id — Authentic Football Ecosystem",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "KastaBola.id | Portal Ekosistem Digital Komunitas Sepakbola",
    description:
      "Ekosistem digital all-in-one! Dari main bareng, entertainment, tools Event Organizer, hingga pencatatan statistik karier tim & pemain.",
    images: ["/og-default.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

  return (
    <html
      lang="id"
      className={`${inter.variable} ${oswald.variable} scroll-smooth`}
      suppressHydrationWarning
    >
      <body className="bg-brand-dark text-white antialiased">
        <GoogleOAuthProvider clientId={googleClientId}>
          <QueryProvider>
            <ThemeProvider
              attribute="class"
              defaultTheme="light"
              enableSystem
              disableTransitionOnChange
            >
              <AuthSessionSync />
              {children}
            </ThemeProvider>
            <Toaster
              position="bottom-right"
              theme="system"
              toastOptions={{
                style: {
                  background: "#14181F",
                  border: "1px solid #1F2937",
                  color: "#FFFFFF",
                  borderRadius: "1rem",
                  fontSize: "12px",
                  fontFamily: "monospace",
                },
              }}
            />
          </QueryProvider>
        </GoogleOAuthProvider>
      </body>
    </html>
  );
}
