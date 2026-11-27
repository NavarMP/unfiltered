"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "@/i18n/routing";
import { Clock, Tag, ArrowRight, Search, Sparkles, BookOpen, ArrowUpDown } from "lucide-react";
import { Article, ArticleCategory } from "@/types";

const INITIAL_ARTICLES: Article[] = [
  {
    title: "The Intersection of Faith and Modern Technology",
    slug: "faith-tech",
    content: "",
    excerpt: "Exploring how digital tools can enhance our spiritual journey without compromising traditional values.",
    category: "religion",
    status: "published",
    published: true,
    readingTime: 4,
    views: 420,
    createdAt: "Oct 24, 2025",
  },
  {
    title: "Preserving National Identity in a Globalized World",
    slug: "national-identity",
    content: "",
    excerpt: "A deep dive into the importance of cultural heritage and the challenges of maintaining a unique national voice.",
    category: "country",
    status: "published",
    published: true,
    readingTime: 6,
    views: 680,
    createdAt: "Nov 12, 2025",
  },
  {
    title: "The Art of Research: A Lifelong Pursuit",
    slug: "art-research",
    content: "",
    excerpt: "Reflecting on the methods and joys of continuous learning and uncovering hidden truths.",
    category: "research",
    status: "published",
    published: true,
    readingTime: 5,
    views: 310,
    createdAt: "Dec 05, 2025",
  },
  {
    title: "Algorithmic Contemplation: Islamic Aesthetics in WebGL",
    slug: "algorithmic-contemplation",
    content: "",
    excerpt: "Examining the mathematical harmony of Islamic geometric design rendered through modern GPU shaders.",
    category: "technology",
    status: "published",
    published: true,
    readingTime: 7,
    views: 890,
    createdAt: "Feb 10, 2026",
  },
];

const CATEGORIES: { label: string; value: ArticleCategory | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Religion", value: "religion" },
  { label: "Country", value: "country" },
  { label: "Politics", value: "politics" },
  { label: "Research", value: "research" },
  { label: "Technology", value: "technology" },
  { label: "Life", value: "life" },
];

export default function ArticlesPage() {
  const [articles, setArticles] = useState<Article[]>(INITIAL_ARTICLES);
  const [selectedCategory, setSelectedCategory] = useState<ArticleCategory | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<string>("createdAt");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadArticles() {
      try {
        setLoading(true);
        const params = new URLSearchParams({
          status: "published",
          sort: sortField,
          order: "desc",
        });
        if (selectedCategory !== "all") params.set("category", selectedCategory);
        if (searchQuery.trim()) params.set("search", searchQuery.trim());

        const res = await fetch(`/api/articles?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          if (data.articles && data.articles.length > 0) {
            setArticles(data.articles);
          }
        }
      } catch (err) {
        console.warn("Using initial articles fallback");
      } finally {
        setLoading(false);
      }
    }
    loadArticles();
  }, [selectedCategory, sortField, searchQuery]);

  return (
    <div className="space-y-16 max-w-5xl mx-auto">
      {/* Header section */}
      <div className="space-y-6 text-center md:text-left">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-widest"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Curated Thought Archive</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-6xl md:text-7xl font-display font-black tracking-tight"
        >
          Articles
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-xl text-muted-foreground max-w-2xl font-medium"
        >
          Deep reflections on faith, sovereignty, cultural preservation, critical research, and the ethical frontier of technology.
        </motion.p>
      </div>

      {/* Search & Filter Bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="space-y-6"
      >
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles by title, concept, or idea..."
              className="w-full pl-16 pr-6 py-4 bg-secondary/30 backdrop-blur-xl border border-white/10 rounded-2xl font-medium text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary/50 transition-colors shadow-lg text-sm"
            />
          </div>

          <select
            value={sortField}
            onChange={(e) => setSortField(e.target.value)}
            className="px-5 py-4 bg-secondary/30 border border-white/10 rounded-2xl text-xs font-bold uppercase tracking-wider text-muted-foreground focus:outline-none focus:border-primary transition-colors"
          >
            <option value="createdAt">Latest First</option>
            <option value="views">Most Viewed</option>
            <option value="readingTime">Reading Time</option>
          </select>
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

      {/* Articles Grid / List */}
      <div className="space-y-6">
        <AnimatePresence mode="popLayout">
          {articles.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-16 text-center bg-secondary/20 rounded-[2.5rem] border border-white/5 space-y-4"
            >
              <Sparkles className="w-8 h-8 text-muted-foreground mx-auto" />
              <div className="text-xl font-bold">No articles found</div>
              <p className="text-muted-foreground max-w-md mx-auto text-sm">
                Try searching for different keywords or select a different category filter above.
              </p>
            </motion.div>
          ) : (
            articles.map((article, i) => (
              <motion.article
                key={article.slug}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: i * 0.05 }}
                className="group relative"
              >
                <Link href={`/articles/${article.slug}`}>
                  <div className="grid md:grid-cols-[1fr_auto] gap-8 items-center p-8 md:p-10 bg-secondary/20 hover:bg-secondary/40 backdrop-blur-xl rounded-[2.5rem] border border-white/5 hover:border-primary/30 transition-all duration-500 shadow-xl group-hover:shadow-primary/5">
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center gap-4 text-xs font-bold uppercase tracking-widest text-primary">
                        <span className="flex items-center gap-1.5 px-3 py-1 bg-primary/10 rounded-full border border-primary/20">
                          <Tag className="w-3.5 h-3.5" />
                          {article.category}
                        </span>
                        <span className="flex items-center gap-1.5 text-muted-foreground font-medium">
                          <Clock className="w-3.5 h-3.5" />
                          {article.readingTime || 5} min read
                        </span>
                        {article.views !== undefined && (
                          <span className="text-muted-foreground/60 text-[11px]">
                            {article.views} views
                          </span>
                        )}
                      </div>

                      <h2 className="text-2xl md:text-3xl font-display font-bold group-hover:text-primary transition-colors duration-300">
                        {article.title}
                      </h2>

                      <p className="text-base text-muted-foreground max-w-2xl line-clamp-2 leading-relaxed">
                        {article.excerpt}
                      </p>
                    </div>

                    <div className="p-5 bg-primary/10 group-hover:bg-primary text-primary group-hover:text-primary-foreground rounded-full group-hover:scale-110 transition-all duration-300 hidden md:flex items-center justify-center">
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                </Link>
              </motion.article>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
