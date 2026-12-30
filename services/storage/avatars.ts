import "server-only";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";

export function avatarStorage(userId: string) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return null;

  const client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const bucket = client.storage.from(process.env.SUPABASE_BUCKET_AVATARS || "avatars");
  const publicUrl = (path: string) => bucket.getPublicUrl(path).data.publicUrl;

  return {
    async upload(bytes: Buffer) {
      const path = userId + "/" + randomUUID() + ".webp";
      const { error } = await bucket.upload(path, bytes, {
        contentType: "image/webp",
        upsert: false,
      });
      if (error) throw error;
      return publicUrl(path);
    },

    async remove(image: string) {
      // Nunca excluir imagens externas ou objetos de outro usuário.
      const filename = image.split("/").pop();
      if (!filename || !/^[a-f0-9-]{36}\.webp$/.test(filename)) return;
      const path = userId + "/" + filename;
      if (publicUrl(path) !== image) return;
      const { error } = await bucket.remove([path]);
      if (error) throw error;
    },
  };
}
