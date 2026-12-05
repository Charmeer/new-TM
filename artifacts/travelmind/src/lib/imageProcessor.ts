/**
 * Browser-side image validation, resizing (max 1600px long side), and WebP conversion.
 */

export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_IMAGE_LONG_SIDE = 1600;
export const MAX_POST_IMAGES = 6;

export interface ProcessedImageResult {
  blob: Blob;
  previewUrl: string;
  width: number;
  height: number;
  originalName: string;
}

export function validateImageFile(file: File): string | null {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type as (typeof ACCEPTED_IMAGE_TYPES)[number])) {
    return `"${file.name}" is not a supported format. Please use JPEG, PNG, or WebP.`;
  }
  if (file.size > MAX_IMAGE_BYTES) {
    const mb = (file.size / (1024 * 1024)).toFixed(1);
    return `"${file.name}" is ${mb} MB. Maximum file size is 5 MB.`;
  }
  return null;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not decode the selected image."));
    img.src = src;
  });
}

function canvasToWebpBlob(canvas: HTMLCanvasElement, quality = 0.85): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
          return;
        }
        reject(new Error("Could not convert image to WebP in this browser."));
      },
      "image/webp",
      quality,
    );
  });
}

/**
 * Resizes an image file to at most 1600px on its longest edge and converts it to WebP.
 * Returns the WebP blob and a fresh object URL for preview (caller must revoke previewUrl).
 */
export async function processImageToWebp(file: File): Promise<ProcessedImageResult> {
  const sourceObjectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(sourceObjectUrl);
    const naturalW = img.naturalWidth || img.width;
    const naturalH = img.naturalHeight || img.height;

    const longSide = Math.max(naturalW, naturalH);
    const scale = longSide > MAX_IMAGE_LONG_SIDE ? MAX_IMAGE_LONG_SIDE / longSide : 1;
    const targetW = Math.max(1, Math.round(naturalW * scale));
    const targetH = Math.max(1, Math.round(naturalH * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas 2D context is unavailable.");
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const webpBlob = await canvasToWebpBlob(canvas, 0.85);
    const previewUrl = URL.createObjectURL(webpBlob);

    return {
      blob: webpBlob,
      previewUrl,
      width: targetW,
      height: targetH,
      originalName: file.name,
    };
  } finally {
    URL.revokeObjectURL(sourceObjectUrl);
  }
}

/**
 * Converts a processed WebP Blob into a data URL so the in-memory mock store
 * retains the image safely even after the picker revokes its preview object URLs.
 * When a real backend is added, upload the Blob directly instead.
 */
export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Failed to read processed image."));
      }
    };
    reader.onerror = () => reject(new Error("Failed to read processed image."));
    reader.readAsDataURL(blob);
  });
}
