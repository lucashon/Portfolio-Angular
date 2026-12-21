/**
 * Reduz e converte imagens para webp antes do upload (prints de 2 MB viram ~150 KB).
 * SVG, GIF e PDF passam sem alteração.
 */
export async function optimizeImage(file: File, maxWidth = 1600, quality = 0.85): Promise<File> {
  if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) return file;

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxWidth / bitmap.width);
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', quality));
  if (!blob || blob.size >= file.size) return file; // não piora o que já era leve

  const name = file.name.replace(/\.[^.]+$/, '') + '.webp';
  return new File([blob], name, { type: 'image/webp' });
}
