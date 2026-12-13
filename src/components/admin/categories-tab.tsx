import { useState } from "react";
import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";

import { ImageUploadField } from "@/components/admin/image-upload-field";
import type { Category } from "@/data/seed";
import { slugify } from "@/data/tunisia";
import { RouterLink } from "@/lib/site-router";
import { useStudioStore } from "@/lib/store";

const inputClass =
  "w-full border border-border/80 bg-background/80 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none transition focus:border-foreground";

export function AdminCategoriesTab() {
  const { categories, products, createCategory, updateCategory, deleteCategory } = useStudioStore();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState<string>("");
  const [featured, setFeatured] = useState(true);
  const [error, setError] = useState("");

  function resetForm() {
    setEditingId(null);
    setName("");
    setSlug("");
    setTagline("");
    setDescription("");
    setImage("");
    setFeatured(true);
    setError("");
  }

  function startEdit(cat: Category) {
    setEditingId(cat.id);
    setName(cat.name);
    setSlug(cat.slug);
    setTagline(cat.tagline);
    setDescription(cat.description);
    setImage(cat.image);
    setFeatured(cat.featured);
    setError("");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    if (!image.trim()) {
      setError("Veuillez importer une image de couverture depuis votre appareil.");
      return;
    }
    setError("");

    const payload = {
      name: name.trim(),
      slug: slugify(slug.trim() || name.trim()),
      tagline: tagline.trim() || "Collection Marco Benucci",
      description: description.trim() || "Pièces sélectionnées par notre atelier de La Marsa.",
      image: image.trim(),
      featured,
    };

    if (editingId) {
      updateCategory(editingId, payload);
    } else {
      createCategory(payload);
    }
    resetForm();
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
      <form
        onSubmit={handleSubmit}
        className="xl:col-span-5 border border-border/80 bg-secondary/30 p-6 space-y-4"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="eyebrow text-accent">
              {editingId ? "— Modifier la catégorie" : "— Nouvelle catégorie"}
            </p>
            <h2 className="font-display text-3xl mt-1">
              {editingId ? "Édition catégorie" : "Créer une catégorie"}
            </h2>
          </div>
          {editingId ? (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-muted-foreground underline hover:text-foreground"
            >
              Annuler
            </button>
          ) : null}
        </div>

        <label className="block space-y-1">
          <span className="eyebrow text-[10px] text-muted-foreground">Nom *</span>
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!editingId) setSlug(slugify(e.target.value));
            }}
            placeholder="Accessoires"
            className={inputClass}
            required
          />
        </label>

        <label className="block space-y-1">
          <span className="eyebrow text-[10px] text-muted-foreground">Slug URL</span>
          <input
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="accessoires"
            className={`${inputClass} font-mono`}
          />
        </label>

        <label className="block space-y-1">
          <span className="eyebrow text-[10px] text-muted-foreground">Sous-titre court</span>
          <input
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder="Ceintures cuir, écharpes, maroquinerie"
            className={inputClass}
          />
        </label>

        <label className="block space-y-1">
          <span className="eyebrow text-[10px] text-muted-foreground">Description</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Présentation affichée dans l'en-tête de la catégorie..."
            className={`${inputClass} min-h-20 resize-y`}
          />
        </label>

        <ImageUploadField
          label="Image de couverture"
          value={image}
          onChange={setImage}
          required
        />

        {error ? <p className="text-xs text-red-300">{error}</p> : null}

        <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
            className="accent-accent"
          />
          <span>Mettre en avant sur la page d'accueil</span>
        </label>

        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground py-3.5 eyebrow hover:bg-accent hover:text-accent-foreground transition"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{editingId ? "Enregistrer" : "Créer la catégorie"}</span>
        </button>
      </form>

      <div className="xl:col-span-7 border border-border/80 bg-card/40 p-6 space-y-4">
        <div>
          <p className="eyebrow text-muted-foreground">— Structure boutique</p>
          <h2 className="font-display text-3xl mt-1">Catégories ({categories.length})</h2>
        </div>

        <div className="space-y-3">
          {categories.map((cat) => {
            const count = products.filter((p) => p.categorySlug === cat.slug).length;
            return (
              <div
                key={cat.id}
                className="flex flex-col sm:flex-row gap-4 border border-border/70 bg-background/50 p-4"
              >
                <div className="h-24 w-20 shrink-0 overflow-hidden bg-muted border border-border/50">
                  <img src={cat.image} alt={cat.name} className="h-full w-full object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-2xl leading-tight">{cat.name}</h3>
                      <p className="font-mono text-xs text-muted-foreground">/{cat.slug}</p>
                    </div>
                    <span className="border border-border px-2.5 py-1 font-mono text-xs text-foreground/80">
                      {count} {count > 1 ? "pièces" : "pièce"}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-foreground/70">{cat.tagline}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {cat.featured ? (
                      <span className="border border-accent/40 bg-accent/10 px-2 py-0.5 text-[11px] text-accent">
                        En vedette accueil
                      </span>
                    ) : null}
                    <RouterLink
                      to={`/collections?category=${encodeURIComponent(cat.slug)}`}
                      className="inline-flex items-center gap-1.5 border border-border/70 px-3 py-1.5 text-xs text-accent hover:border-accent transition"
                    >
                      <ExternalLink className="h-3 w-3" />
                      <span>Voir en boutique</span>
                    </RouterLink>
                    <button
                      type="button"
                      onClick={() => startEdit(cat)}
                      className="inline-flex items-center gap-1.5 border border-border/70 px-3 py-1.5 text-xs hover:border-foreground transition"
                    >
                      <Pencil className="h-3 w-3" />
                      <span>Modifier</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (
                          confirm(
                            `Supprimer la catégorie "${cat.name}" ? Les produits existants seront conservés.`,
                          )
                        ) {
                          deleteCategory(cat.id);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 border border-border/70 px-3 py-1.5 text-xs text-red-300 hover:border-red-400 transition"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Supprimer</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
