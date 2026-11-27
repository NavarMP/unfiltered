"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { X, Sparkles, Sliders, Image as ImageIcon, Volume2 } from "lucide-react";
import { Poster, PosterCategory } from "@/types";

interface PosterTunerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (poster: Partial<Poster>) => Promise<void>;
  initialPoster?: Partial<Poster> | null;
}

const GRADIENT_PRESETS = [
  { label: "Emerald Teal", value: "from-emerald-500/20 to-teal-500/20", accent: "#10b981" },
  { label: "Crimson Ember", value: "from-red-500/20 to-orange-500/20", accent: "#f97316" },
  { label: "Cyber Indigo", value: "from-blue-500/20 to-purple-500/20", accent: "#6366f1" },
  { label: "Royal Amethyst", value: "from-purple-500/20 to-pink-500/20", accent: "#d946ef" },
  { label: "Gold Solar", value: "from-amber-500/20 to-yellow-500/20", accent: "#f59e0b" },
  { label: "Obsidian Slate", value: "from-slate-700/20 to-zinc-900/40", accent: "#94a3b8" },
];

export default function PosterTunerModal({
  isOpen,
  onClose,
  onSave,
  initialPoster,
}: PosterTunerModalProps) {
  const [formData, setFormData] = useState<Partial<Poster>>(
    initialPoster || {
      title: "",
      slug: "",
      description: "",
      content: "",
      category: "celebration",
      tags: ["poster", "interactive"],
      theme: {
        bgGradient: "from-emerald-500/20 to-teal-500/20",
        accentColor: "#10b981",
        fontStyle: "display",
        cardGlow: "rgba(16, 185, 129, 0.3)",
      },
      interactiveConfig: {
        particlesCount: 30,
        tiltStrength: 40,
        enable3D: true,
        shaderPreset: "particles",
      },
      status: "published",
    }
  );

  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const handleSave = async () => {
    if (!formData.title?.trim()) {
      alert("Please provide a title");
      return;
    }
    try {
      setSaving(true);
      await onSave(formData);
      onClose();
    } catch (err: any) {
      alert("Error saving poster: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-5xl bg-secondary/90 border border-white/10 rounded-[2.5rem] p-8 space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto my-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary/20 text-primary rounded-2xl">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-2xl font-display font-black">
                {formData._id ? "Edit Poster Engine" : "Design Interactive Poster"}
              </h2>
              <p className="text-xs text-muted-foreground">
                Configure real-time parametric 3D dynamics, shaders, and styling.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2.5 hover:bg-white/10 rounded-full transition-colors text-muted-foreground hover:text-foreground"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 2-Column Layout: Controls & Live Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Controls Column */}
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Poster Title
              </label>
              <input
                type="text"
                value={formData.title || ""}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    title: e.target.value,
                    slug:
                      prev.slug ||
                      e.target.value
                        .toLowerCase()
                        .replace(/[^\w\s-]/g, "")
                        .replace(/[\s_-]+/g, "-"),
                  }))
                }
                placeholder="e.g., Eid Mubarak 2026"
                className="w-full px-4 py-3 bg-secondary/50 border border-white/10 rounded-2xl text-sm font-semibold focus:outline-none focus:border-primary transition-colors"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Slug / URL Key
                </label>
                <input
                  type="text"
                  value={formData.slug || ""}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, slug: e.target.value.toLowerCase() }))
                  }
                  placeholder="eid-mubarak-2026"
                  className="w-full px-4 py-3 bg-secondary/50 border border-white/10 rounded-2xl text-xs font-mono focus:outline-none focus:border-primary transition-colors"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Category
                </label>
                <select
                  value={formData.category || "celebration"}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      category: e.target.value as PosterCategory,
                    }))
                  }
                  className="w-full px-4 py-3 bg-secondary/50 border border-white/10 rounded-2xl text-xs font-bold focus:outline-none focus:border-primary transition-colors"
                >
                  <option value="celebration">Celebration</option>
                  <option value="national">National</option>
                  <option value="art-tech">Art & Tech</option>
                  <option value="culture">Culture</option>
                  <option value="minimal">Minimal</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Description / Subtitle
              </label>
              <textarea
                rows={2}
                value={formData.description || ""}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, description: e.target.value }))
                }
                placeholder="A contemplative celebration of shared community and timeless light."
                className="w-full px-4 py-3 bg-secondary/50 border border-white/10 rounded-2xl text-xs focus:outline-none focus:border-primary transition-colors"
              />
            </div>

            {/* Theme Presets */}
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Atmosphere & Color Theme
              </label>
              <div className="grid grid-cols-3 gap-2">
                {GRADIENT_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        theme: {
                          ...prev.theme,
                          bgGradient: preset.value,
                          accentColor: preset.accent,
                          cardGlow: `${preset.accent}40`,
                        },
                      }))
                    }
                    className={`p-3 rounded-xl border text-left text-xs font-bold transition-all ${
                      formData.theme?.bgGradient === preset.value
                        ? "border-primary bg-primary/10 text-primary shadow-sm"
                        : "border-white/5 bg-secondary/40 text-muted-foreground hover:bg-secondary"
                    }`}
                  >
                    <div
                      className={`w-full h-4 rounded-lg bg-gradient-to-r ${preset.value} mb-1.5`}
                    />
                    <div className="truncate text-[11px]">{preset.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* 3D Sliders */}
            <div className="p-4 bg-secondary/40 border border-white/5 rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-foreground">Interactive 3D Dynamics</span>
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={formData.interactiveConfig?.enable3D !== false}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        interactiveConfig: {
                          ...prev.interactiveConfig,
                          enable3D: e.target.checked,
                        },
                      }))
                    }
                    className="w-4 h-4 rounded text-primary focus:ring-0"
                  />
                  <span>Enable 3D Tilt</span>
                </label>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs text-muted-foreground font-medium">
                  <span>Particle Density</span>
                  <span>{formData.interactiveConfig?.particlesCount || 30}</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={80}
                  value={formData.interactiveConfig?.particlesCount || 30}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      interactiveConfig: {
                        ...prev.interactiveConfig,
                        particlesCount: parseInt(e.target.value, 10),
                      },
                    }))
                  }
                  className="w-full accent-primary cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs text-muted-foreground font-medium">
                  <span>Tilt Responsiveness</span>
                  <span>{formData.interactiveConfig?.tiltStrength || 40}°</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={70}
                  value={formData.interactiveConfig?.tiltStrength || 40}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      interactiveConfig: {
                        ...prev.interactiveConfig,
                        tiltStrength: parseInt(e.target.value, 10),
                      },
                    }))
                  }
                  className="w-full accent-primary cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Live Preview Column */}
          <div className="space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Real-Time Visual Preview
            </span>

            <div
              className={`w-full aspect-[4/5] rounded-[2.5rem] bg-gradient-to-br ${
                formData.theme?.bgGradient || "from-emerald-500/20 to-teal-500/20"
              } border border-white/10 p-8 flex flex-col items-center justify-center text-center space-y-4 relative overflow-hidden shadow-2xl`}
              style={{
                boxShadow: `0 25px 60px -15px ${
                  formData.theme?.cardGlow || "rgba(16, 185, 129, 0.2)"
                }`,
              }}
            >
              {/* Particle Mock visual */}
              <div className="absolute inset-0 pointer-events-none opacity-30">
                <div className="w-32 h-32 rounded-full bg-primary/20 blur-2xl absolute -top-10 -left-10" />
                <div className="w-40 h-40 rounded-full bg-accent/20 blur-3xl absolute -bottom-10 -right-10" />
              </div>

              <div
                className="p-5 rounded-2xl bg-background/60 backdrop-blur-md border border-white/10 shadow-lg"
                style={{ color: formData.theme?.accentColor || "#10b981" }}
              >
                <ImageIcon className="w-10 h-10" />
              </div>

              <h3 className="text-3xl font-display font-black tracking-tight text-white max-w-xs">
                {formData.title || "Poster Title"}
              </h3>

              <p className="text-xs text-white/70 max-w-xs font-medium">
                {formData.description || "Poster interactive preview description."}
              </p>

              <div className="pt-4 flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-white/10 text-white/80 text-[10px] font-bold uppercase tracking-widest border border-white/10">
                  {formData.category || "Celebration"}
                </span>
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold uppercase tracking-widest border border-emerald-500/30">
                  {formData.interactiveConfig?.particlesCount || 30} Particles
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
          <button
            onClick={onClose}
            className="px-6 py-3 rounded-2xl text-xs font-bold text-muted-foreground hover:bg-white/5 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-8 py-3 bg-primary text-primary-foreground rounded-2xl text-xs font-black uppercase tracking-wider hover:scale-105 active:scale-95 transition-all shadow-lg shadow-primary/25 disabled:opacity-50"
          >
            {saving ? "Saving Poster..." : "Save & Compile"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
