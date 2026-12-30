BEGIN;
SET LOCAL lock_timeout = '5s';
LOCK TABLE "Recipe" IN ACCESS EXCLUSIVE MODE;

UPDATE "Recipe"
SET "status" = 'DRAFT', "isPublic" = false, "publishedAt" = NULL
WHERE "status" IN ('IN_REVIEW', 'REJECTED');

ALTER TYPE "RecipeStatus" RENAME TO "RecipeStatus_with_review";
CREATE TYPE "RecipeStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');
ALTER TABLE "Recipe" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Recipe" ALTER COLUMN "status" TYPE "RecipeStatus"
  USING ("status"::text::"RecipeStatus");
ALTER TABLE "Recipe" ALTER COLUMN "status" SET DEFAULT 'DRAFT',
  DROP COLUMN "needsReview";
DROP TYPE "RecipeStatus_with_review";
COMMIT;
