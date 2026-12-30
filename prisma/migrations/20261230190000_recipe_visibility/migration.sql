ALTER TABLE "Recipe" ADD COLUMN "isPublic" BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX "Recipe_isPublic_createdAt_idx" ON "Recipe"("isPublic", "createdAt");
