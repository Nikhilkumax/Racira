import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Racira Design",
  description: "Racira Design Studio",
  robots: { index: false, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    
      <>
        {children}
      </>
    
  );
}
