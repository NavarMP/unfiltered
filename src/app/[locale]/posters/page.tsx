"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "@/i18n/routing";
import { Image as ImageIcon, ArrowRight, Sparkles, Search, Layers } from "lucide-react";
import { Poster, PosterCategory } from "@/types";

const INITIAL_POSTERS: Poster[] = [
  {
    title: "Eid Mubarak 2026",
    slug: "eid-mubarak-2026",
    description: "A spiritual celebration of faith, unity, and timeless light.",
    category: "celebration",
    theme: {
      bgGradient: "from-emerald-500/20 to-teal-500/20",
      accentColor: "#10b981",
      fontStyle: "display",
    },
    interactiveConfig: {
      particlesCount: 30,
      tiltStrength: 40,
      enable3D: true,
    },
    status: "published",
    published: true,
  },
  {
    title: "National Day",
    slug: "national-day",
    description: "Honoring our roots, ancestral sacrifices, and looking to the future.",
    category: "national",
    theme: {
      bgGradient: "from-red-500/20 to-orange-500/20",
      accentColor: "#f97316",
      fontStyle: "display",
    },
    interactiveConfig: {
      particlesCount: 35,
      tiltStrength: 45,
      enable3D: true,
    },
    status: "published",
    published: true,
  },
  {
    title: "Art & Tech",
    slug: "art-tech",
    description: "Where creative geometry meets computational shader precision.",
    category: "art-tech",
    theme: {
      bgGradient: "from-blue-500/20 to-purple-500/20",
      accentColor: "#6366f1",
      fontStyle: "display",
    },
    interactiveConfig: {
      particlesCount: 40,
      tiltStrength: 50,
      enable3D: true,
    },
    status: "published",
    published: true,
  },
];

const CATEGORIES: { label: string; value: PosterCategory | "all" }[] = [
  { label: "All Exhibits", value: "all" },
  { label: "Celebration", value: "celebration" },
  { label: "National", value: "national" },
  { label: "Art & Tech", value: "art-tech" },
  { label: "Culture", value: "culture" },
  { label: "Minimal", value: "minimal" },
];

export default function PostersPage() {
  const [posters, setPosters] = useState<Poster[]>(INITIAL_POSTERS);
  const [selectedCategory, setSelectedCategory] = useState<PosterCategory | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadPosters() {
      try {
        setLoading(true);
        const res = await fetch("/api/posters?status=published");
        if (res.ok) {
          const data = await res.json();
          if (data.posters && data.posters.length > 0) {
            setPosters(data.posters);
          }
        }
      } catch (err) {
        console.warn("Using fallback posters archive");
      } finally {
        setLoading(false);
      }
    }
    loadPosters();
  }, []);

  const filtered = posters.filter((poster) => {
    const matchesCategory =
      selectedCategory === "all" || poster.category === selectedCategory;
    const matchesSearch =
      searchQuery === "" ||
      poster.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (poster.description &&
        poster.description.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-16 max-w-6xl mx-auto">
      {/* Header section */}
      <div className="space-y-6 text-center md:text-left">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-widest"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Interactive 3D Showcases</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-6xl md:text-7xl font-display font-black tracking-tight"
        >
          Posters
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-xl text-muted-foreground max-w-2xl font-medium"
        >
          Immersive, standalone digital experiences crafted for special celebrations, cultural memory, and aesthetic exploration.
        </motion.p>
      </div>

      {/* Search & Category Filter Controls */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="space-y-6"
      >
        <div className="relative">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search posters by theme, celebration, or concept..."
            className="w-full pl-16 pr-6 py-4 bg-secondary/30 backdrop-blur-xl border border-white/10 rounded-2xl font-medium text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary/50 transition-colors shadow-lg text-sm"
          />
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setSelectedCategory(cat.value)}
              className={`px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
                selectedCategory === cat.value
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25 scale-105"
                  : "bg-secondary/40 text-muted-foreground hover:bg-secondary hover:text-foreground border border-white/5"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Posters Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        <AnimatePresence mode="popLayout">
          {filtered.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="col-span-full p-16 text-center bg-secondary/20 rounded-[2.5rem] border border-white/5 space-y-4"
            >
              <Sparkles className="w-8 h-8 text-muted-foreground mx-auto" />
              <div className="text-xl font-bold">No posters found</div>
              <p className="text-muted-foreground max-w-md mx-auto text-sm">
                Try searching for different keywords or explore other categories above.
              </p>
            </motion.div>
          ) : (
            filtered.map((poster, i) => {
              const bgGradient =
                poster.theme?.bgGradient || "from-emerald-500/20 to-teal-500/20";
              const accentColor = poster.theme?.accentColor || "#10b981";

              return (
                <motion.div
                  key={poster.slug}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: i * 0.08 }}
                  className="group relative"
                >
                  <Link href={`/posters/${poster.slug}`}>
                    <div
                      className={`aspect-[4/5] rounded-[2.5rem] bg-gradient-to-br ${bgGradient} border border-white/10 overflow-hidden flex flex-col justify-between p-8 text-center space-y-4 group-hover:scale-[1.02] transition-all duration-500 shadow-xl group-hover:shadow-2xl relative`}
                    >
                      {/* Top Badges */}
                      <div className="flex items-center justify-between w-full">
                        <span className="px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-[10px] font-black uppercase tracking-widest text-white/80">
                          {poster.category || "Celebration"}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-[9px] font-black uppercase tracking-widest text-emerald-300">
                          3D Interactive
                        </span>
                      </div>

                      {/* Center Art Icon */}
                      <div className="space-y-4 my-auto">
                        <div
                          className="w-16 h-16 mx-auto bg-background/50 backdrop-blur-md rounded-2xl flex items-center justify-center group-hover:rotate-12 transition-transform shadow-lg border border-white/10"
                          style={{ color: accentColor }}
                        >
                          <ImageIcon className="w-8 h-8" />
                        </div>
                        <h2 className="text-2xl md:text-3xl font-display font-black text-white tracking-tight">
                          {poster.title}
                        </h2>
                        <p className="text-xs text-white/70 line-clamp-2 max-w-xs mx-auto">
                          {poster.description}
                        </p>
                      </div>

                      {/* Bottom Footer & Arrow */}
                      <div className="flex items-center justify-between w-full pt-4 border-t border-white/10">
                        <span className="text-[10px] font-bold text-white/50 tracking-wider">
                          {poster.interactiveConfig?.particlesCount || 30} Dynamic Particles
                        </span>
                        <div className="p-3 bg-primary text-primary-foreground rounded-full shadow-lg group-hover:scale-110 transition-transform">
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
