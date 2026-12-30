"use client";

import { useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { BookOpen, Search } from "lucide-react";
import { secondary } from "./ui";

type Card = { id: string; title: string; card: ReactNode };

function normalize(text: string) {
  return text.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

export function RecipeSearch({ cards, initialQuery }: { cards: Card[]; initialQuery: string }) {
  const [query, setQuery] = useState(initialQuery);
  const input = useRef<HTMLInputElement>(null);
  const index = useMemo(() => cards.map(item => ({
    ...item, name: normalize(item.title),
  })), [cards]);
  const term = normalize(query);
  const results = term ? index.filter(item => item.name.includes(term)) : index;

  function change(value: string) {
    setQuery(value);
    const url = new URL(window.location.href);
    if (value) url.searchParams.set("q", value);
    else url.searchParams.delete("q");
    window.history.replaceState(null, "", url);
  }

  return <>
    {cards.length > 0 && <div role="search" className="my-7 flex max-w-md items-center rounded-control border border-field bg-white px-4 focus-within:border-focus">
      <input ref={input} type="search" value={query} onChange={event => change(event.target.value)}
        maxLength={120} placeholder="Buscar pelo nome da receita" aria-label="Buscar receita"
        className="min-w-0 flex-1 py-3 outline-none"/>
      <Search aria-hidden size={21} className="text-accent"/>
    </div>}
    <span role="status" className="sr-only">Receitas encontradas: {results.length}</span>
    {results.length ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {results.map(item => <div key={item.id} className="contents">{item.card}</div>)}
    </div> : <div className="mx-auto max-w-md py-16 text-center">
      <BookOpen className="mx-auto mb-5 text-brand" size={58} strokeWidth={1.5}/>
      {cards.length ? <>
        <h2 className="text-2xl font-black">Nenhuma receita encontrada</h2>
        <p className="my-4 text-muted">Tente outro nome ou volte à lista completa.</p>
        <button className={secondary} onClick={() => { change(""); input.current?.focus(); }}>Ver todas</button>
      </> : <>
        <h2 className="text-2xl font-black">Que tal começar seu livro?</h2>
        <p className="my-4 text-muted">Adicione sua primeira receita para ter os ingredientes e o passo a passo sempre à mão.</p>
        <Link className={secondary} href="/receitas/nova">Criar primeira receita</Link>
      </>}
    </div>}
  </>;
}
