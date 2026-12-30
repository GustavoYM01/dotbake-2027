import "server-only";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";

function bucket() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Storage indisponível");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
    .storage.from(process.env.SUPABASE_BUCKET_RECIPES || "recipes");
}

function owned(path: string, author: string) {
  return path.startsWith(author + "/") && /^[a-f0-9-]{36}\.webp$/.test(path.slice(author.length + 1));
}

export async function uploadCover(author: string, bytes: Buffer) {
  const path = author + "/" + randomUUID() + ".webp";
  const { error } = await bucket().upload(path, bytes, { contentType: "image/webp" });
  if (error) throw error;
  return path;
}

export async function removeCover(author: string, path: string) {
  if (!owned(path, author)) return;
  const { error } = await bucket().remove([path]);
  if (error) throw error;
}

export async function coverUrls(author: string, paths: (string | null)[]) {
  const valid = paths.filter((p): p is string => !!p && owned(p, author));
  if (!valid.length) return new Map<string, string>();
  const { data, error } = await bucket().createSignedUrls(valid, 3600);
  if (error) throw error;
  const urls = new Map<string, string>();
  for (const item of data) {
    if (item.path && item.signedUrl) urls.set(item.path, item.signedUrl);
  }
  return urls;
}
