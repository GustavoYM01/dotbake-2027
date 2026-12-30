"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import { Navigation } from "@/features/recipes/Navigation";

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const profile = useSelectedLayoutSegment() === "perfil";
  return (
    <div className="flex min-h-dvh flex-col">
    {profile && <Navigation/>}
    <main className="grid flex-1 grid-cols-1 place-items-center bg-[url(/bakery.svg)] bg-cover bg-center bg-no-repeat px-3 py-5 sm:px-4.5 sm:py-8.5 compact:py-4 short:py-2">
      <section className="w-full max-w-[460px] min-w-0 rounded-3xl border border-[#fff6eb] bg-cream px-[clamp(1rem,6vw,2.875rem)] py-8 text-center shadow-card sm:rounded-[32px] sm:pt-10.5 sm:pb-9 compact:py-5 short:py-4">
        {!profile && <div
          className="mx-auto mb-5 aspect-434/110 w-35 bg-[url(/bake.svg)] bg-contain bg-center bg-no-repeat sm:mb-6.5 sm:w-39 compact:mb-3 short:w-28"
          role="img"
          aria-label=".bake"
        />}
        {children}
      </section>
    </main>
    </div>
  );
}
