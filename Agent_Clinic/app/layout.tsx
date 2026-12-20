import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Main } from "./components/Main";
import "./globals.css";
import "./components/layout.css";

export const metadata: Metadata = {
  title: "AgentClinic",
  description: "Where agents go for relief from their humans."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-neutral-900 antialiased">
        <Header />
        <Main>{children}</Main>
        <Footer />
      </body>
    </html>
  );
}
