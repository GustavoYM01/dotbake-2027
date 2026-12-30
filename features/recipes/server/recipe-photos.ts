import "server-only";
import { imageSchema } from "@/services/images/validation";
import { processPhoto } from "@/services/images/process-photo";
import { uploadCover, removeCover } from "@/services/storage/recipes";
import type { audit } from "@/lib/observability";
import type { RecipeErrorCode } from "../types/recipe-error";
import { encodePhotos, exceedsGalleryLimit } from "../photos";

type RecipeLog = Pick<ReturnType<typeof audit<RecipeErrorCode>>, "error" | "fail">;

// Each save owns its staged uploads. Delete old files only after the database write succeeds.
export function recipePhotos(authorId: string, log: RecipeLog) {
  const uploaded: string[] = [];
  async function cleanup(path: string) {
    try { await removeCover(authorId, path); }
    catch (cause) { await log.error({ code: "COVER_DELETE_FAILED", status: 502, cause }); }
  }

  const discard = (paths: string[]) => Promise.all(paths.map(cleanup));
  const rollback = () => discard(uploaded);

  async function stage(form: FormData, existing: string[]) {
    const removed = new Set(form.getAll("removePhoto"));
    const retained = existing.filter((_, i) => !removed.has(String(i)));
    const previous = existing.filter(path => !retained.includes(path));
    const files = form.getAll("photos").filter((file): file is File => file instanceof File && !!file.size);
    if (exceedsGalleryLimit(files, retained.length)) {
      return log.fail({ code: "GALLERY_LIMIT", message: "Até 6 fotos e 4 MB por envio." });
    }
    const buffers: Buffer[] = [];
    for (const file of files) {
      if (!imageSchema.safeParse(file).success) return log.fail({ code: "INVALID_COVER", message: "Escolha JPEG, PNG ou WebP." });
      const photo = await processPhoto(file);
      if ("error" in photo) return log.fail({ code: "INVALID_COVER", message: photo.error });
      buffers.push(photo.bytes);
    }
    try {
      for (const bytes of buffers) uploaded.push(await uploadCover(authorId, bytes));
    } catch (error) {
      await rollback();
      return log.fail({ code: "COVER_UPLOAD_FAILED", message: "Não foi possível enviar as fotos. Tente novamente.", status: 502, cause: error });
    }
    return { previous, imageUrl: encodePhotos([...retained, ...uploaded]) };
  }

  return { stage, discard, rollback };
}
