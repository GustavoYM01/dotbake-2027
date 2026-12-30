import { z } from "zod";
import { signup } from "@/features/auth/validation";

export const avatarTypes = ["image/jpeg", "image/png", "image/webp"];
export const avatarSchema = z.file()
  .min(1, "O arquivo está vazio.")
  .max(5 * 1024 * 1024, "A foto deve ter até 5 MB.")
  .mime(avatarTypes, "Escolha uma imagem JPEG, PNG ou WebP.");

export const profileSchema = z.object({
  name: signup.shape.name,
  bio: z.string().trim().max(250, "Use até 250 caracteres na bio."),
  photo: avatarSchema.nullable(),
  remove: z.boolean(),
});

export type Profile = {
  name: string;
  email: string;
  bio: string | null;
  image: string | null;
};
