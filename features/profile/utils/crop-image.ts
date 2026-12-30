import type { Area } from "react-easy-crop";

export async function cropImage(image: HTMLImageElement, area: Area, rotation: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const context = canvas.getContext("2d");
  if (!context || !area.width || !area.height) throw new Error("Recorte indisponível");

  // O Cropper mede a área a partir do canto superior esquerdo da imagem já girada.
  const { naturalWidth: width, naturalHeight: height } = image;
  const swap = rotation % 180 !== 0;
  context.imageSmoothingQuality = "high";
  context.scale(canvas.width / area.width, canvas.height / area.height);
  context.translate((swap ? height : width) / 2 - area.x, (swap ? width : height) / 2 - area.y);
  context.rotate(rotation * Math.PI / 180);
  context.drawImage(image, -width / 2, -height / 2);

  // PNG evita uma segunda compressão com perdas antes da conversão para WebP no servidor.
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Falha ao exportar o recorte");
  return new File([blob], "avatar.png", { type: blob.type });
}
