import "server-only";
import sharp from "sharp";

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const ALLOWED_FORMATS = new Set(["jpeg", "png", "webp", "avif", "heif", "tiff"]);

export interface ProcessedImage {
  buffer: Buffer;
  contentType: "image/webp";
  width: number;
  height: number;
}

/**
 * Re-encodes uploads to WebP and strips EXIF/metadata (including GPS).
 * Sharp does not preserve metadata unless `withMetadata()` is called.
 */
export async function processImage(
  input: Buffer,
  { maxWidth = 1600, maxHeight = 2000, quality = 82 } = {},
): Promise<ProcessedImage> {
  if (input.byteLength > MAX_IMAGE_BYTES) {
    throw new Error("Image is larger than 8MB.");
  }
  const image = sharp(input, { failOn: "error", limitInputPixels: 40_000_000 });
  const metadata = await image.metadata();
  if (!metadata.format || !ALLOWED_FORMATS.has(metadata.format)) {
    throw new Error("Unsupported image format.");
  }

  const output = await image
    .rotate()
    .resize({ width: maxWidth, height: maxHeight, fit: "inside", withoutEnlargement: true })
    .webp({ quality })
    .toBuffer({ resolveWithObject: true });

  return {
    buffer: output.data,
    contentType: "image/webp",
    width: output.info.width,
    height: output.info.height,
  };
}

export async function createVerificationPreview(input: Buffer) {
  return processImage(input, { maxWidth: 1400, maxHeight: 1800, quality: 88 });
}
