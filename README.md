## Autenticação (Better Auth)

Configure `BETTER_AUTH_URL` com a origem da aplicação (localmente,
`http://localhost:3000`) e `BETTER_AUTH_SECRET` no arquivo `.env`.
Gere um segredo por ambiente com
`node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"`.
Mantenha o segredo fora do Git e estável entre reinicializações.

As telas usam Server Actions para cadastro, login e saída. Sessões anteriores
à adoção do Better Auth exigem novo login, sem necessidade de trocar a senha.

## Banco de dados (PostgreSQL)

Use Node 22.18+ e execute `npm ci` para gerar o Prisma Client. Crie
`.env` na raiz do projeto e configure `DATABASE_URL` para um banco
PostgreSQL do projeto. Execute `npm run db:deploy` para aplicar as migrações.

Após alterar [o schema](./prisma/schema.prisma), execute
`npm run db:migrate -- --name descricao` em desenvolvimento e depois
`npx prisma generate`. Preserve as restrições CHECK da migração inicial:
notas de 1 a 5, posições e porções positivas, tempos não negativos e
quantidades positivas quando informadas. Para itens a gosto, omita a
quantidade e use o campo note.

Importe `{ prisma }` de `@/lib/prisma` apenas no servidor (Node.js).
O schema inclui os quatro modelos básicos do Better Auth, sem ativar login.
Ao integrar os logs, remova segredos e dados pessoais das mensagens e pilhas,
não grave credenciais ou tokens e defina um prazo de retenção.

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
## Fotos de perfil

Em `/perfil`, nome e bio são salvos no PostgreSQL mesmo sem Storage.
Para habilitar fotos, configure no servidor, em `.env`:

```dotenv
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_SECRET_KEY=
SUPABASE_BUCKET_AVATARS=avatars
```

Preencha a chave secreta apenas no servidor, sem prefixo `NEXT_PUBLIC_`.
Use um bucket público para leitura, sem liberar escrita aos clientes.
O servidor aceita JPEG, PNG e WebP de até 5 MB e grava WebP de 512 × 512.
Reinicie o servidor após configurar as variáveis.
