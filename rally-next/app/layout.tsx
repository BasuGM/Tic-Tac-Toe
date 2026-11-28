import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import "./globals.css";

export const metadata: Metadata = {
  title: "Rally Grid · Tic-Tac-Toe",
  description: "Play Tic-Tac-Toe with a friend or challenge the CPU.",
};

export const viewport: Viewport = {
  themeColor: "#101612",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
