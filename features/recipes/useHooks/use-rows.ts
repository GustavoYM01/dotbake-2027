import { useRef, useState } from "react";

export function useRows<T>(initial: T[], empty: T) {
  const next = useRef(initial.length);
  const [rows, setRows] = useState(() => initial.map((value, key) => ({ key, value })));
  function add() {
    const key = next.current++;
    setRows(old => [...old, { key, value: empty }]);
  }
  return { rows, add, remove: (key: number) => setRows(old => old.filter(row => row.key !== key)) };
}
