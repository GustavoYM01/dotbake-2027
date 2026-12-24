import "@fontsource-variable/nunito/index.css";
import "./globals.css";
import { ToastContainer } from "react-toastify";

export const metadata = { title: ".bake | Receitas", icons: { icon: "/bake.svg" } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR"><body>
    <main><section className="auth-card"><div className="logo" role="img" aria-label=".bake" />{children}</section></main>
    <ToastContainer position="top-center" autoClose={3500} limit={1} />
  </body></html>;
}
