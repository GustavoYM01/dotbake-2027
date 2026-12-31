import "server-only";
import { storageClient } from "./client";
import { randomUUID } from "node:crypto";

function bucket() {
  const client = storageClient();
  if (!client) throw new Error("Storage indisponível");
  return client.storage.from(process.env.SUPABASE_BUCKET_RECIPES || "recipes");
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
  return removeCovers(author, [path]);
}

export async function removeCovers(author: string, paths: string[]) {
  const files = paths.filter(path => owned(path, author));
  for (let i = 0; i < files.length; i += 100) {
    const { error } = await bucket().remove(files.slice(i, i + 100));
    if (error) throw error;
  }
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
