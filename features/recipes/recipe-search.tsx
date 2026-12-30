"use client";

import { useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { BookOpen, Search } from "lucide-react";
import { secondary } from "./ui";

import { difficulties } from "./validation";

type Card = {
  id: string; title: string; card: ReactNode;
  category?: string; difficulty: string | null; minutes: number;
};

const select = "recipe-select mt-1 w-full min-w-0 rounded-control border border-field bg-white px-2 text-sm font-bold focus:border-focus";


function normalize(text: string) {
  return text.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

export function RecipeSearch({ cards, initialQuery, personal, favoritesOnly }: { favoritesOnly: boolean; personal: boolean; cards: Card[]; initialQuery: string }) {
  const [query, setQuery] = useState(initialQuery);
  const input = useRef<HTMLInputElement>(null);
  const index = useMemo(() => cards.map(item => ({
    ...item, name: normalize(item.title),
  })), [cards]);
  const term = normalize(query);
  const [category, setCategory] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [order, setOrder] = useState("recent");
  const categories = useMemo(() => [...new Set(cards.map(c => c.category).filter(Boolean))], [cards]);
  const results = index.filter(item =>
    item.name.includes(term) &&
    (!category || item.category === category) &&
    (!difficulty || item.difficulty === difficulty)
  );
  if (order === "oldest") results.reverse();
  if (order === "az") results.sort((a, b) => a.title.localeCompare(b.title, "pt-BR"));

  function reset() {
    change("");
    setCategory("");
    setDifficulty("");
    setOrder("recent");
    input.current?.focus();
  }

  function change(value: string) {
    setQuery(value);
    const url = new URL(window.location.href);
    if (value) url.searchParams.set("q", value);
    else url.searchParams.delete("q");
    window.history.replaceState(null, "", url);
  }

  return <>
    {cards.length > 0 && <section role="search" className="my-7 space-y-4">
      <div className="flex items-center rounded-control border border-field bg-white px-4 focus-within:border-focus">
      <input ref={input} type="search" value={query} onChange={event => change(event.target.value)}
        maxLength={120} placeholder="Buscar pelo nome da receita" aria-label="Buscar receita"
        className="min-w-0 flex-1 py-3 outline-none"/>
      <Search aria-hidden size={21} className="text-accent"/>
      </div>
      <div className="grid grid-cols-1 gap-3 text-sm font-extrabold min-[390px]:grid-cols-2 md:grid-cols-4">
        <label>Categoria
          <select className={select} value={category} onChange={e => setCategory(e.target.value)}>
            <option value="">Todas</option>
            {categories.map(c => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label>Dificuldade
          <select className={select} value={difficulty} onChange={e => setDifficulty(e.target.value)}>
            <option value="">Todas</option>
            {Object.entries(difficulties).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label>Ordenar por
          <select className={select} value={order} onChange={e => setOrder(e.target.value)}>
            <option value="recent">Mais recentes</option>
            <option value="oldest">Mais antigas</option>
            <option value="az">Nome (A-Z)</option>
          </select>
        </label>
      </div>
      {(query || category || difficulty || order !== "recent") &&
        <button className="cursor-pointer text-sm font-black text-accent underline" onClick={reset}>Limpar filtros</button>}
    </section>}
    <span role="status" className="sr-only">Receitas encontradas: {results.length}</span>
    {results.length ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {results.map(item => <div key={item.id} className="contents">{item.card}</div>)}
    </div> : <div className="mx-auto max-w-md py-16 text-center">
      <BookOpen className="mx-auto mb-5 text-brand" size={58} strokeWidth={1.5}/>
      {cards.length ? <>
        <h2 className="text-2xl font-black">Nenhuma receita encontrada</h2>
        <p className="my-4 text-muted">Tente outro nome ou volte à lista completa.</p>
        <button className={secondary} onClick={reset}>Ver todas</button>
      </> : favoritesOnly ? <>
        <h2 className="text-2xl font-black">Você ainda não tem favoritas</h2>
        <p className="my-4 text-muted">Toque no coração de uma receita para salvá-la aqui.</p>
        <Link className={secondary} href="/receitas">Explorar receitas</Link>
      </> : !personal ? <>
        <h2 className="text-2xl font-black">Ainda não há receitas públicas</h2>
        <p className="my-4 text-muted">Para compartilhar uma receita, altere a visibilidade em Minhas receitas.</p>
        <Link className={secondary} href="/minhas-receitas">Minhas receitas</Link>
      </> : <>
        <h2 className="text-2xl font-black">Que tal começar seu livro?</h2>
        <p className="my-4 text-muted">Adicione sua primeira receita para ter os ingredientes e o passo a passo sempre à mão.</p>
        <Link className={secondary} href="/receitas/nova">Criar primeira receita</Link>
      </>}
    </div>}
  </>;
}
