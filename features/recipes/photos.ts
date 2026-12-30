export const maxPhotos = 6;
export const maxBytes = 4 * 1024 * 1024;

// Uma capa antiga continua sendo um caminho simples; galerias guardam a ordem.
export function photoPaths(value?: string | null): string[] {
  if (!value) return [];
  if (!value.startsWith("[")) return [value];
  try {
    const paths: unknown = JSON.parse(value);
    if (Array.isArray(paths) && paths.every(item => typeof item === "string")) return paths;
  } catch {
    return [];
  }
  return [];
}

export function encodePhotos(paths: string[]) {
  return paths.length > 1 ? JSON.stringify(paths) : paths[0] ?? null;
}
