import { z } from "zod";

export const imageTypes = ["image/jpeg", "image/png", "image/webp"];
export const imageSchema = z.file()
  .min(1, "O arquivo está vazio.")
  .max(5 * 1024 * 1024, "A foto deve ter até 5 MB.")
  .mime(imageTypes, "Escolha uma imagem JPEG, PNG ou WebP.");
