import "server-only";
import { storageClient } from "./client";
import { randomUUID } from "node:crypto";

export function avatarStorage(userId: string) {
  const client = storageClient();
  if (!client) return null;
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
