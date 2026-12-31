import "@fontsource-variable/nunito/index.css";
import "./globals.css";
import { ToastContainer } from "react-toastify";
import type { Viewport } from "next";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  interactiveWidget: "resizes-content",
};

export const metadata = { robots: { index: false, follow: false }, title: ".bake | Receitas", icons: { icon: "/bake.svg" } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-peach font-sans font-semibold leading-[normal] text-cocoa [--toastify-font-family:var(--font-sans)]">
        {children}
        <ToastContainer position="top-center" autoClose={3500} limit={1} />
      </body>
    </html>
  );
}
