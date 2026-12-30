import { useMemo, useRef, useState, type ReactNode } from "react";

export type Card = {
  id: string; title: string; card: ReactNode;
  category?: string; difficulty: string | null;
};

function normalize(text: string) {
  return text.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

export function useRecipeSearch(cards: Card[], initialQuery: string) {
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

  return { query, input, change, category, setCategory, categories, difficulty, setDifficulty, order, setOrder, reset, results };
}
