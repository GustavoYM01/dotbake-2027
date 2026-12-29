import "@fontsource-variable/nunito/index.css";
import "./globals.css";
import { ToastContainer } from "react-toastify";

export const metadata = { title: ".bake | Receitas", icons: { icon: "/bake.svg" } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-peach font-sans font-semibold leading-[normal] text-cocoa [--toastify-font-family:var(--font-sans)]">
        <main className="grid min-h-svh place-items-center bg-[url(/bakery.svg)] bg-size-[100%_100%] bg-center bg-no-repeat px-4.5 py-8.5 mobile:bg-cover mobile:px-4 mobile:py-5.5">
          <section className="w-full max-w-[460px] min-w-0 rounded-[32px] border border-[#fff6eb] bg-cream px-11.5 pt-10.5 pb-9 text-center shadow-card mobile:rounded-3xl mobile:px-[23px] mobile:py-8 compact:py-[25px]">
            <div
              className="mx-auto mb-6.5 aspect-434/110 w-39 bg-[url(/bake.svg)] bg-contain bg-center bg-no-repeat mobile:mb-5 mobile:w-35 compact:my-3"
              role="img"
              aria-label=".bake"
            />
            {children}
          </section>
        </main>
        <ToastContainer position="top-center" autoClose={3500} limit={1} />
      </body>
    </html>
  );
}
