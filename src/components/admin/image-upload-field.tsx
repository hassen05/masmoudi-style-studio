import { useId, useRef, useState } from "react";
import { ImagePlus, Trash2, Upload } from "lucide-react";

import { uploadCatalogImage } from "@/lib/image-upload";

type ImageUploadFieldProps = {
  label: string;
  value: string;
  onChange: (nextValue: string) => void;
  required?: boolean;
  folder?: string;
};

export function ImageUploadField({
  label,
  value,
  onChange,
  required = false,
  folder = "catalog",
}: ImageUploadFieldProps) {
  const inputId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Veuillez sélectionner un fichier image (JPG, PNG, WebP).");
      return;
    }

    setError("");
    setUploading(true);
    try {
      const publicUrl = await uploadCatalogImage(file, folder);
      onChange(publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors du téléversement de l'image.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={inputId} className="eyebrow text-[10px] text-muted-foreground">
          {label}
          {required ? " *" : ""}
        </label>
        {value ? (
          <button
            type="button"
            onClick={() => onChange("")}
            className="inline-flex items-center gap-1 text-[11px] text-red-300 hover:text-red-200 transition"
          >
            <Trash2 className="h-3 w-3" />
            <span>Retirer</span>
          </button>
        ) : null}
      </div>

      <input
        id={inputId}
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => void handleFile(e.target.files?.[0])}
        className="sr-only"
      />

      {value ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            void handleFile(e.dataTransfer.files?.[0]);
          }}
          className={`flex items-center gap-4 border p-3 transition ${
            dragging ? "border-accent bg-accent/10" : "border-border/80 bg-background/70"
          }`}
        >
          <div className="h-24 w-20 shrink-0 overflow-hidden border border-border/60 bg-muted">
            <img src={value} alt="Aperçu" className="h-full w-full object-cover" />
          </div>
          <div className="min-w-0 flex-1 space-y-2">
            <p className="text-xs text-foreground/80">
              {uploading ? "Optimisation de l'image..." : "Image sélectionnée"}
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 border border-border/80 px-3 py-1.5 eyebrow text-[10px] text-foreground hover:border-foreground transition"
            >
              <Upload className="h-3 w-3" />
              <span>Changer depuis l'appareil</span>
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            void handleFile(e.dataTransfer.files?.[0]);
          }}
          className={`flex w-full flex-col items-center justify-center gap-2 border border-dashed px-4 py-7 text-center transition ${
            dragging
              ? "border-accent bg-accent/10 text-foreground"
              : "border-border/80 bg-background/50 text-muted-foreground hover:border-foreground/70 hover:text-foreground"
          }`}
        >
          <ImagePlus className="h-6 w-6 text-accent" />
          <span className="text-xs font-medium text-foreground">
            {uploading ? "Optimisation en cours..." : "Importer une image depuis votre appareil"}
          </span>
          <span className="text-[11px] text-muted-foreground">
            Cliquez ou glissez-déposez (JPG, PNG, WebP)
          </span>
        </button>
      )}

      {error ? <p className="text-xs text-red-300">{error}</p> : null}
    </div>
  );
}
