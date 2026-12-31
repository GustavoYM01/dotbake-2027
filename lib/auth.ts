import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { hashPassword, verifyPassword } from "better-auth/crypto";
import { emailOTP } from "better-auth/plugins/email-otp";
import { sendVerificationCode } from "@/services/email/verification";
import { nextCookies } from "better-auth/next-js";
import { scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { prisma } from "./prisma";

const deriveLegacy = promisify(scrypt);
const prefix = "better-auth:";

export const auth = betterAuth({
  appName: ".bake",
  database: prismaAdapter(prisma, { provider: "postgresql", transaction: true }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    password: {
      // Os dois formatos usam sal:hash, mas com parâmetros de scrypt diferentes.
      hash: async (password) => prefix + await hashPassword(password),
      async verify({ password, hash }) {
        if (hash.startsWith(prefix)) {
          return verifyPassword({ password, hash: hash.slice(prefix.length) });
        }
        if (!/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(hash)) return false;
        const [salt, key] = hash.split(":");
        const derived = await deriveLegacy(password, salt, 64) as Buffer;
        return timingSafeEqual(derived, Buffer.from(key, "hex"));
      },
    },
  },
  emailVerification: {
    autoSignInAfterVerification: true,
    async beforeEmailVerification(user) {
      await prisma.session.deleteMany({ where: { userId: user.id } });
    },
  },
  plugins: [
    emailOTP({
      otpLength: 6,
      expiresIn: 300,
      allowedAttempts: 5,
      storeOTP: "hashed",
      async sendVerificationOTP({ email, otp, type }) {
        if (type !== "email-verification") throw new Error("Tipo de código inválido");
        await sendVerificationCode(email, otp);
      },
    }),
    nextCookies(),
  ],
});
