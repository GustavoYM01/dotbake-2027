import { z } from "zod";

export const verificationCode = z.string().regex(/^[0-9]{6}$/, "Digite os seis números do código.");

export const login = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Informe um e-mail válido.").max(254, "E-mail muito longo.")),
  password: z.string().min(1, "Informe sua senha.").max(128, "Use no máximo 128 caracteres."),
});

export const signup = login.extend({
  name: z.string().trim().min(2, "Informe seu nome.").max(100, "Use até 100 caracteres."),
  password: login.shape.password.min(8, "Use pelo menos 8 caracteres."),
  confirm: z.string(),
}).refine(data => data.password === data.confirm, {
  path: ["confirm"], message: "As senhas não coincidem.",
});
