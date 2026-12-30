export default function Loading() {
  return (
    <div role="status" className="mx-auto max-w-4xl space-y-6">
      <span className="sr-only">Carregando receitas?</span>
      <div aria-hidden className="flex items-center gap-4">
        <div className="h-10 w-36 bg-[url(/bake.svg)] bg-contain bg-center bg-no-repeat motion-safe:animate-pulse"/>
        <div className="h-px flex-1 bg-field"/>
      </div>
      <div aria-hidden className="grid gap-6 rounded-3xl border border-field bg-cream p-6 shadow-card sm:grid-cols-[14rem_1fr]">
        <div className="aspect-[2/1] rounded-2xl bg-peach motion-safe:animate-pulse sm:aspect-square"/>
        <div className="space-y-5 self-center motion-safe:animate-pulse">
          <div className="h-4 w-1/4 rounded-full bg-peach"/>
          <div className="h-8 w-4/5 rounded-xl bg-[#edb69e]"/>
          <div className="h-4 rounded-full bg-[#ffe6d3]"/>
          <div className="h-4 w-2/3 rounded-full bg-[#ffe6d3]"/>
        </div>
      </div>
      <div aria-hidden className="grid gap-5 sm:grid-cols-2">
        {[0, 1].map(i => <div key={i} className="space-y-4 rounded-3xl border border-field bg-cream p-6 motion-safe:animate-pulse">
          <div className="h-6 w-1/2 rounded-lg bg-peach"/>
          {[0,1,2].map(j => <div key={j} className="h-4 rounded-full bg-[#ffe6d3] last:w-3/4"/>)}
        </div>)}
      </div>
    </div>
  );
}
