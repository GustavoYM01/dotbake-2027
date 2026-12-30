import { z } from "zod";
import { imageSchema } from "@/services/images/validation";
import { signup } from "@/features/auth/validation";

export const profileSchema = z.object({
  name: signup.shape.name,
  bio: z.string().trim().max(250, "Use até 250 caracteres na bio."),
  photo: imageSchema.nullable(),
  remove: z.boolean(),
});

export type Profile = {
  name: string;
  email: string;
  bio: string | null;
  image: string | null;
};
