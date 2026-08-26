import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "S-Connect",
  description: "Career circles and mentorship requests for students"
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#f3f6f5"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
