import sharp from "sharp";

export async function processPhoto(file: File): Promise<{ bytes: Buffer } | { error: string }> {
  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()), {
      limitInputPixels: 40_000_000,
      failOn: "error",
    });
    const { format, pages } = await image.metadata();
    // O navegador pode inferir o MIME pela extensão. Valide os bytes antes de recodificar.
    if (!["jpeg", "png", "webp"].includes(format)) {
      return { error: "O conteúdo do arquivo não é JPEG, PNG ou WebP." };
    }
    if ((pages ?? 1) > 1) {
      return { error: "Escolha uma foto estática, sem animação." };
    }
    const bytes = await image.rotate().resize(512, 512, { fit: "cover" })
      .webp({ quality: 85 }).toBuffer();
    return { bytes };
  } catch (error) {
    if (error instanceof Error && /pixel limit/i.test(error.message)) {
      return { error: "A foto ultrapassa 40 megapixels. Reduza a resolução e tente novamente." };
    }
    return { error: "Não foi possível ler a foto. Exporte a imagem novamente como PNG ou JPEG." };
  }
}
