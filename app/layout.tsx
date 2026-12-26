
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Resume OS | Your Career, Reimagined",
  description:
    "Your personal AI-powered resume workspace. One master resume, every opportunity tailored.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
