// Makes photos small enough to send: at most 1280 px on the longest side, as JPEG.
// This runs in the browser, so the full-size photo never leaves the phone.
import { AppError } from "./errors";

export const MAX_SIDE = 1280;
const JPEG_QUALITY = 0.8;

/** Shrinks a size to fit inside a square, keeping its shape. Never enlarges. */
export function fitWithin(width: number, height: number, max = MAX_SIDE) {
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

async function drawToJpeg(source: CanvasImageSource, width: number, height: number): Promise<Blob> {
  if (!width || !height) throw new AppError("bad_photo");
  const size = fitWithin(width, height);
  const canvas = document.createElement("canvas");
  canvas.width = size.width;
  canvas.height = size.height;
  canvas.getContext("2d")?.drawImage(source, 0, 0, size.width, size.height);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY),
  );
  if (!blob) throw new AppError("bad_photo");
  return blob;
}

/** Takes the current picture from the live camera. */
export function photoFromVideo(video: HTMLVideoElement): Promise<Blob> {
  return drawToJpeg(video, video.videoWidth, video.videoHeight);
}

/** Converts a chosen file, or a sample photo, to a small JPEG. */
export async function photoFromFile(file: Blob): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new AppError("bad_photo");
  }
  try {
    return await drawToJpeg(bitmap, bitmap.width, bitmap.height);
  } finally {
    bitmap.close();
  }
}
