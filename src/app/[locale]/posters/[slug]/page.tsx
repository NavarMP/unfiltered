"use client";

import { useEffect, useRef, useState, use } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { notFound } from "next/navigation";
import { ArrowLeft, Sparkles, Share2, Check, Download } from "lucide-react";
import { Link } from "@/i18n/routing";
import { Poster } from "@/types";

export default function PosterPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLHeadingElement>(null);

  const [poster, setPoster] = useState<Poster | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [errorNotFound, setErrorNotFound] = useState(false);

  useEffect(() => {
    async function fetchPoster() {
      try {
        setLoading(true);
        const res = await fetch(`/api/posters/${slug}?incrementView=true`);
        if (res.ok) {
          const data = await res.json();
          if (data.poster) {
            setPoster(data.poster);
            return;
          }
        }
        setErrorNotFound(true);
      } catch (err) {
        // Fallback for offline demo
        if (slug === "eid-mubarak-2026") {
          setPoster({
            title: "Eid Mubarak 2026",
            slug: "eid-mubarak-2026",
            description: "A spiritual celebration of faith and unity.",
            content: "Wishing you a day filled with laughter, love, and the blessings of Allah.",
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
          });
        } else {
          setErrorNotFound(true);
        }
      } finally {
        setLoading(false);
      }
    }

    fetchPoster();
  }, [slug]);

  // GSAP 3D Tilt & Floating Particle Physics
  useEffect(() => {
    if (!poster || !containerRef.current) return;

    const tilt = poster.interactiveConfig?.tiltStrength || 40;
    const enable3D = poster.interactiveConfig?.enable3D !== false;

    const ctx = gsap.context(() => {
      if (enable3D) {
        const handleMouseMove = (e: MouseEvent) => {
          const { clientX, clientY } = e;
          const { innerWidth, innerHeight } = window;
          const xPos = (clientX / innerWidth - 0.5) * tilt;
          const yPos = (clientY / innerHeight - 0.5) * tilt;

          gsap.to(containerRef.current, {
            rotateY: xPos,
            rotateX: -yPos,
            duration: 0.5,
            ease: "power2.out",
          });
        };

        window.addEventListener("mousemove", handleMouseMove);
        return () => window.removeEventListener("mousemove", handleMouseMove);
      }

      gsap.to(".floating-shape", {
        y: "random(-40, 40)",
        x: "random(-40, 40)",
        duration: "random(2.5, 4.5)",
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: 0.2,
      });
    });

    return () => ctx.revert();
  }, [poster]);

  const copyUrl = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (errorNotFound) {
    return notFound();
  }

  if (loading || !poster) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="flex items-center gap-3 text-muted-foreground text-sm font-bold uppercase tracking-widest animate-pulse">
          <Sparkles className="w-5 h-5 text-primary" />
          <span>Hydrating 3D Showcase...</span>
        </div>
      </div>
    );
  }

  const bgGradient =
    poster.theme?.bgGradient || "from-[#1a1a1a] to-[#0a0a0a]";
  const accentColor = poster.theme?.accentColor || "#10b981";

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Top Navigation Bar */}
      <div className="flex items-center justify-between">
        <Link
          href="/posters"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/40 hover:bg-secondary border border-white/5 text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Exhibits</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={copyUrl}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/40 hover:bg-secondary border border-white/5 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Share2 className="w-3.5 h-3.5" />
            )}
            <span>{copied ? "Link Copied" : "Share Exhibit"}</span>
          </button>
        </div>
      </div>

      {/* 3D Perspective Container */}
      <div className="perspective-1000 min-h-[75vh] flex items-center justify-center p-2">
        <motion.div
          ref={containerRef}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease: "circOut" }}
          style={{
            transformStyle: "preserve-3d",
            boxShadow: `0 30px 80px -20px ${poster.theme?.cardGlow || "rgba(0,0,0,0.6)"}`,
          }}
          className={`relative w-full max-w-4xl aspect-[4/5] md:aspect-video rounded-[3rem] overflow-hidden bg-gradient-to-br ${bgGradient} border border-white/10 flex flex-col items-center justify-center text-center p-8 md:p-16`}
        >
          {/* Dynamic Floating Particles */}
          <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
            <div
              className="floating-shape absolute top-10 left-10 w-44 h-44 blur-3xl rounded-full opacity-40"
              style={{ backgroundColor: accentColor }}
            />
            <div className="floating-shape absolute bottom-16 right-10 w-56 h-56 bg-primary/20 blur-3xl rounded-full opacity-40" />
          </div>

          {/* Dynamic Typography & Content */}
          <div
            style={{ transform: "translateZ(50px)" }}
            className="relative z-10 space-y-6 max-w-2xl mx-auto"
          >
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-[11px] font-black uppercase tracking-[0.25em]"
              style={{ color: accentColor }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{poster.category || "Special Exhibit"}</span>
            </motion.div>

            <h1
              ref={textRef}
              className="text-5xl md:text-8xl font-black italic tracking-tighter text-white drop-shadow-2xl leading-none"
            >
              {poster.title}
            </h1>

            {poster.description && (
              <p className="text-lg md:text-xl text-white/80 font-light italic leading-relaxed">
                "{poster.description}"
              </p>
            )}

            {poster.content && (
              <p className="text-sm md:text-base text-white/60 max-w-lg mx-auto font-medium">
                {poster.content}
              </p>
            )}
          </div>

          {/* Dynamic Glassmorphic Overlay border */}
          <div className="absolute inset-0 bg-white/[0.03] backdrop-blur-[1px] pointer-events-none border border-white/10 m-4 rounded-[2.5rem]" />
        </motion.div>
      </div>
    </div>
  );
}
