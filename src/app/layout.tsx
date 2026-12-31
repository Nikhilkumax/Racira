import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AdSenseVerification } from "@/components/AdSenseVerification";
import { PrivacyChoices } from "@/components/PrivacyChoices";
import { ROOT_SITE } from "@/lib/site-identity";
import "./globals.css";



const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  ...(process.env.NEXT_PUBLIC_ADSENSE_VERIFY === "meta" ? { other: { "google-adsense-account": "ca-pub-2583149493013973" } } : {}),
  metadataBase: new URL("https://racira.com"),
  title: ROOT_SITE.title,
  description: "A unified platform for the everyday tools you actually use — fast, private, and built for the browser.",
  icons: {
    icon: '/icon.png',
    shortcut: '/icon.png',
    apple: '/icon.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* The regional default overrides the global fallback before Google loads.
            EEA = EU 27 plus Iceland, Liechtenstein and Norway; GB and CH follow. */}
        <script id="racira-consent-default" dangerouslySetInnerHTML={{ __html: "window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){dataLayer.push(arguments)};gtag('consent','default',{ad_storage:'granted',analytics_storage:'granted',ad_user_data:'granted',ad_personalization:'granted'});gtag('consent','default',{ad_storage:'denied',analytics_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',region:['AT','BE','BG','CY','CZ','DE','DK','EE','ES','FI','FR','GR','HR','HU','IE','IS','IT','LI','LT','LU','LV','MT','NL','NO','PL','PT','RO','SE','SI','SK','GB','CH']});gtag('set','ads_data_redaction',true);" }} />
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@3.x/dist/tabler-icons.min.css" />
        <AdSenseVerification />
      </head>
      <body className={inter.className}>

        <ThemeProvider>
          {children}
          <PrivacyChoices />
        </ThemeProvider>
      </body>
    </html>
  );
}
