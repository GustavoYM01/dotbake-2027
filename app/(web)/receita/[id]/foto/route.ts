import { io } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCovers } from "@/features/recipes/covers";
import { photoPaths } from "@/features/recipes/photos";
import { webVisibility } from "@/features/recipes/server/recipe-queries";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  await io();
  const { id } = await params;
  const recipe = await prisma.recipe.findFirst({
    where: { id, ...webVisibility }, select: { authorId: true, imageUrl: true },
  });
  const path = photoPaths(recipe?.imageUrl)[0];
  if (!recipe || !path) return new Response(null, { status: 404 });
  const url = (await getCovers(recipe.authorId, [path])).get(path);
  if (!url) return new Response(null, { status: 404 });
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) return new Response(null, { status: 502 });
  return new Response(response.body, { headers: {
    "Content-Type": "image/webp", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff",
  } });
}
