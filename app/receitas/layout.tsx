import { Navigation } from "@/features/recipes/Navigation";

export const metadata = { title: "Meu livro de receitas | .bake" };

export default function RecipesLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-[#fff6ec]">
    <Navigation/>
    <main className="mx-auto max-w-6xl px-4 py-7 sm:px-8 sm:py-11">{children}</main>
  </div>;
}
