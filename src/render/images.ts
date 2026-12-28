import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import type { GameSpecMoodboardItem } from "../types.js";

export const DEFAULT_MAX_INLINE_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB

const EXTENSION_MIME: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

export interface ResolvedMoodboardImage {
  kind: "none" | "remote" | "relative" | "inlined" | "missing";
  src?: string;
  originalRef?: string;
  mimeType?: string;
  sizeBytes?: number;
  warning?: string;
}

export interface ResolveImagesOptions {
  specDir: string;
  inlineImages?: boolean;
  maxInlineImageBytes?: number;
}

export interface ResolvedMoodboardEntry {
  item: GameSpecMoodboardItem;
  image: ResolvedMoodboardImage;
}

export function resolveMoodboardImages(
  moodboard: GameSpecMoodboardItem[] | undefined,
  options: ResolveImagesOptions
): { entries: ResolvedMoodboardEntry[]; warnings: string[] } {
  if (!moodboard || moodboard.length === 0) {
    return { entries: [], warnings: [] };
  }

  const inlineImages = Boolean(options.inlineImages);
  const maxBytes = options.maxInlineImageBytes ?? DEFAULT_MAX_INLINE_IMAGE_BYTES;
  const warnings: string[] = [];

  const entries = moodboard.map((item) => {
    const image = resolveSingleMoodboardImage(item, options.specDir, inlineImages, maxBytes);
    if (image.warning) {
      warnings.push(image.warning);
    }
    return { item, image };
  });

  return { entries, warnings };
}

function resolveSingleMoodboardImage(
  item: GameSpecMoodboardItem,
  specDir: string,
  inlineImages: boolean,
  maxBytes: number
): ResolvedMoodboardImage {
  if (item.imageUrl && !item.imagePath) {
    return {
      kind: "remote",
      src: item.imageUrl,
      originalRef: item.imageUrl,
    };
  }

  if (item.imagePath) {
    const rawPath = item.imagePath;
    if (/^https?:\/\//i.test(rawPath)) {
      return {
        kind: "remote",
        src: rawPath,
        originalRef: rawPath,
      };
    }

    if (!inlineImages) {
      return {
        kind: "relative",
        src: rawPath,
        originalRef: rawPath,
      };
    }

    const resolvedAbs = path.resolve(specDir, rawPath);
    if (!existsSync(resolvedAbs)) {
      return {
        kind: "missing",
        originalRef: rawPath,
        warning: `Moodboard image "${rawPath}" (for "${item.title}") was not found at ${resolvedAbs}; rendering fallback card.`,
      };
    }

    const ext = path.extname(resolvedAbs).toLowerCase();
    const mimeType = EXTENSION_MIME[ext];
    if (!mimeType) {
      return {
        kind: "missing",
        originalRef: rawPath,
        warning: `Unsupported moodboard image extension "${ext}" for "${rawPath}"; supported: png, jpg, jpeg, webp, gif, svg.`,
      };
    }

    const buffer = readFileSync(resolvedAbs);
    const sizeBytes = buffer.byteLength;
    let warning: string | undefined;

    if (sizeBytes > maxBytes) {
      const sizeMb = (sizeBytes / (1024 * 1024)).toFixed(2);
      const limitMb = (maxBytes / (1024 * 1024)).toFixed(2);
      warning = `Inlined moodboard image "${rawPath}" is ${sizeMb} MB (exceeds ${limitMb} MB threshold); output HTML may be large.`;
    }

    const base64 = buffer.toString("base64");
    return {
      kind: "inlined",
      src: `data:${mimeType};base64,${base64}`,
      originalRef: rawPath,
      mimeType,
      sizeBytes,
      warning,
    };
  }

  if (item.imageUrl) {
    return {
      kind: "remote",
      src: item.imageUrl,
      originalRef: item.imageUrl,
    };
  }

  return { kind: "none" };
}
