import { CATALOG_IMAGES_BUCKET, supabase } from "@/lib/supabase";

async function compressImageToBlob(file: File): Promise<Blob> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Impossible de charger l'image sélectionnée."));
      el.src = objectUrl;
    });

    const maxDim = 1200;
    let width = img.naturalWidth || img.width;
    let height = img.naturalHeight || img.height;

    if (width > maxDim || height > maxDim) {
      if (width >= height) {
        height = Math.round((height * maxDim) / width);
        width = maxDim;
      } else {
        width = Math.round((width * maxDim) / height);
        height = maxDim;
      }
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return file;
    }

    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((result) => resolve(result), "image/jpeg", 0.85),
    );
    return blob ?? file;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function sanitizeFileBase(name: string): string {
  return (
    name
      .replace(/\.[^/.]+$/, "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "image"
  );
}

/**
 * Compresses an image file and uploads it to the public Supabase Storage bucket
 * (`catalog-images`), returning its permanent public CDN URL.
 */
export async function uploadCatalogImage(file: File, folder = "uploads"): Promise<string> {
  const blob = await compressImageToBlob(file);
  const safeBase = sanitizeFileBase(file.name);
  const uniqueSuffix =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  const ext = blob.type === "image/png" ? "png" : blob.type === "image/webp" ? "webp" : "jpg";
  const storagePath = `${folder}/${Date.now()}-${safeBase}-${uniqueSuffix}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(CATALOG_IMAGES_BUCKET)
    .upload(storagePath, blob, {
      contentType: blob.type || "image/jpeg",
      cacheControl: "31536000",
      upsert: true,
    });

  if (uploadError) {
    throw new Error(
      uploadError.message.includes("row-level security")
        ? "Droits administrateur requis pour téléverser des images."
        : `Échec du téléversement : ${uploadError.message}`,
    );
  }

  const { data } = supabase.storage.from(CATALOG_IMAGES_BUCKET).getPublicUrl(storagePath);
  return data.publicUrl;
}
