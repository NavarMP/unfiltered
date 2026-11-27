"use client";

import { useState, useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from "framer-motion";
import {
  Mail,
  Github,
  Globe,
  ExternalLink,
  Laptop,
  PenTool,
  BookOpen,
  Sparkles,
  Layers,
  Compass,
  Code2,
  Cpu,
  Clock,
  Check,
  Send,
  Shield,
  HeartHandshake,
  Feather,
  Terminal,
} from "lucide-react";
import { GithubStars } from "@/components/ui/GithubStars";
import { Link } from "@/i18n/routing";

// Procedural Glassmorphic 3D Monogram Hologram Card Component
function GlassmorphicMonogramCard() {
  const cardRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 150, damping: 15 });
  const mouseYSpring = useSpring(y, { stiffness: 150, damping: 15 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["18deg", "-18deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-18deg", "18deg"]);

  const [timeStr, setTimeStr] = useState<string>("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString("en-GB", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <div className="perspective-1000 flex items-center justify-center py-4">
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        className="relative w-72 sm:w-84 aspect-[4/5] rounded-[3rem] p-8 bg-gradient-to-br from-white/10 via-secondary/40 to-background/60 backdrop-blur-3xl border border-white/20 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.5)] flex flex-col justify-between overflow-hidden group cursor-pointer"
      >
        {/* Holographic Specular Glare */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-700"
          style={{
            transform: "translateZ(50px)",
          }}
        />

        {/* Ambient Top Glow */}
        <div className="absolute -top-16 -right-16 w-44 h-44 bg-primary/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-44 h-44 bg-accent/20 rounded-full blur-3xl pointer-events-none" />

        {/* Header Status Bar */}
        <div
          style={{ transform: "translateZ(30px)" }}
          className="flex items-center justify-between text-xs font-mono text-muted-foreground"
        >
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
              Live Presence
            </span>
          </div>
          <span className="text-[10px] tracking-widest uppercase">UTC+5:30</span>
        </div>

        {/* Procedural Glassmorphic Monogram */}
        <div
          style={{ transform: "translateZ(60px)" }}
          className="my-auto flex flex-col items-center justify-center space-y-4"
        >
          <div className="relative w-32 h-32 rounded-3xl bg-primary/10 border border-white/20 flex items-center justify-center shadow-inner overflow-hidden group-hover:scale-105 transition-transform duration-500">
            {/* Geometric SVG Monogram */}
            <svg
              viewBox="0 0 100 100"
              className="w-24 h-24 text-primary drop-shadow-[0_0_15px_rgba(212,175,55,0.4)]"
              fill="none"
              stroke="currentColor"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {/* Geometric 'M' */}
              <motion.path
                d="M 22 75 L 22 25 L 38 52 L 50 35 L 62 52 L 78 25 L 78 75"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 2.2, ease: "easeInOut" }}
                stroke="url(#monogramGrad)"
              />
              {/* Interlocking 'N' accent */}
              <motion.path
                d="M 32 75 L 68 25"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.8, delay: 0.5, ease: "easeInOut" }}
                stroke="url(#accentGrad)"
                strokeWidth="3.5"
              />
              <defs>
                <linearGradient id="monogramGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#d4af37" />
                  <stop offset="50%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#38bdf8" />
                </linearGradient>
                <linearGradient id="accentGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="100%" stopColor="#d4af37" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          <div className="text-center space-y-1">
            <div className="text-xl font-display font-black tracking-tight text-foreground">
              Muhammed Navar
            </div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-primary">
              Architect & Artisan
            </div>
          </div>
        </div>

        {/* Card Footer: Live Clock */}
        <div
          style={{ transform: "translateZ(25px)" }}
          className="pt-4 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-muted-foreground"
        >
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-primary" />
            <span>{timeStr || "12:00:00"}</span>
          </div>
          <span className="text-[10px] uppercase font-bold tracking-wider text-foreground/70">
            Kerala, IN
          </span>
        </div>
      </motion.div>
    </div>
  );
}

export default function AboutPage() {
  const [copied, setCopied] = useState(false);
  const [activeSkillCategory, setActiveSkillCategory] = useState<"all" | "engineering" | "design" | "research">("all");
  const [thoughtText, setThoughtText] = useState("");
  const [thoughtSent, setThoughtSent] = useState(false);

  // Dynamic Profile from Database with graceful initial state
  const [profile, setProfile] = useState<{
    fullName: string;
    headline: string;
    bio: string;
    email: string;
    location: string;
    skills: { name: string; category: string; level: number }[];
    milestones: { year: string; title: string; description: string; highlight?: string }[];
  }>({
    fullName: "Muhammed Navar",
    headline: "Senior Full-Stack Developer & Creative Designer",
    bio: "Crafting digital experiences where technical rigor meets sacred contemplation, cultural sovereignty, and artistic depth.",
    email: "navarmp@gmail.com",
    location: "Kerala, IN",
    skills: [
      { name: "Next.js 16 & React 19", category: "engineering", level: 98 },
      { name: "Three.js / WebGL / R3F", category: "engineering", level: 92 },
      { name: "TypeScript & Distributed Architecture", category: "engineering", level: 95 },
      { name: "Framer Motion & GSAP", category: "engineering", level: 96 },
      { name: "Database Engineering (Mongo, SQL)", category: "engineering", level: 90 },
      { name: "Editorial & Spatial Typography", category: "design", level: 94 },
      { name: "Design Systems & UI Ergonomics", category: "design", level: 96 },
      { name: "Islamic Geometric Synthesis", category: "design", level: 92 },
      { name: "Theological & Philosophical Inquiry", category: "research", level: 90 },
      { name: "Cultural & Sovereign Analysis", category: "research", level: 88 },
    ],
    milestones: [
      {
        year: "2026",
        title: "Unfiltered Genesis",
        description: "Conceived and launched Unfiltered as an uncompromising sanctuary for authentic thought, spatial posters, and curated essays.",
      },
      {
        year: "2025",
        title: "Digital Craftsmanship & Frontier WebGL",
        description: "Advanced into real-time WebGL shader dynamics, immersive 3D spatial typography, and high-performance cross-platform platforms.",
      },
      {
        year: "2024",
        title: "Full-Stack System Architecture",
        description: "Engineered scalable web applications, real-time microservices, and internationalized multi-tenant publishing platforms.",
      },
      {
        year: "Roots",
        title: "The Meeting of Art and Faith",
        description: "Discovered the timeless synergy between classical Islamic geometry, critical research, and creative digital design.",
      },
    ],
  });

  useEffect(() => {
    async function loadLiveAbout() {
      try {
        const res = await fetch("/api/admin/about");
        if (res.ok) {
          const data = await res.json();
          if (data.profile) {
            setProfile((prev) => ({
              ...prev,
              ...data.profile,
              skills:
                data.profile.skills && data.profile.skills.length > 0
                  ? data.profile.skills
                  : prev.skills,
              milestones:
                data.profile.milestones && data.profile.milestones.length > 0
                  ? data.profile.milestones
                  : prev.milestones,
            }));
          }
        }
      } catch (e) {
        console.warn("Using offline about profile fallback");
      }
    }
    loadLiveAbout();
  }, []);

  const copyEmail = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(profile.email || "navarmp@gmail.com");
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleSendThought = (e: React.FormEvent) => {
    e.preventDefault();
    if (!thoughtText.trim()) return;
    setThoughtSent(true);
    setTimeout(() => {
      setThoughtText("");
      setThoughtSent(false);
    }, 4000);
  };

  const pillars = [
    {
      icon: <Sparkles className="w-6 h-6 text-amber-400" />,
      title: "Faith & Contemplation",
      subtitle: "الإيمان والسكينة",
      desc: "Rooting computational precision in moral and spiritual depth. Rejecting attention extraction in favor of digital spaces that nourish stillness and reflection.",
    },
    {
      icon: <Shield className="w-6 h-6 text-emerald-400" />,
      title: "Heritage & Sovereignty",
      subtitle: "الوطن والأصالة",
      desc: "Preserving historical consciousness in a homogenizing world. Honoring identity, ancestral sacrifice, and the enduring dignity of cultural rootedness.",
    },
    {
      icon: <Cpu className="w-6 h-6 text-blue-400" />,
      title: "Craft & Engineering",
      subtitle: "الصنعة والابتكار",
      desc: "Obsessive mastery of modern software architecture: Next.js 16, React 19, Three.js, WebGL shaders, distributed persistence, and microsecond responsiveness.",
    },
    {
      icon: <BookOpen className="w-6 h-6 text-purple-400" />,
      title: "Lifelong Inquiry",
      subtitle: "البحث والمعرفة",
      desc: "Approaching truth without filters. Investigating the intersections of theology, political philosophy, artificial cognition, and timeless artistic beauty.",
    },
  ];

  const filteredSkills = profile.skills.filter(
    (s) => activeSkillCategory === "all" || s.category === activeSkillCategory
  );

  return (
    <div className="max-w-6xl mx-auto space-y-32 pb-24">
      {/* 1. HERO SECTION: 3D Hologram & Cinematic Header */}
      <section className="relative flex flex-col lg:flex-row items-center justify-between gap-12 pt-6">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="space-y-6 text-center lg:text-left flex-1"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-widest">
            <Feather className="w-3.5 h-3.5" />
            <span>Digital Artisan & Researcher</span>
          </div>

          <h1 className="text-6xl sm:text-7xl lg:text-8xl font-display font-black tracking-tight leading-[0.95]">
            Muhammed <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-emerald-400 to-sky-400">
              Navar
            </span>
          </h1>

          <p className="text-xl sm:text-2xl text-muted-foreground max-w-xl font-medium leading-relaxed">
            {profile.bio || "Crafting digital experiences where technical rigor meets sacred contemplation, cultural sovereignty, and artistic depth."}
          </p>

          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
            <GithubStars />
            <button
              onClick={copyEmail}
              className="px-5 py-2.5 rounded-full bg-secondary/50 hover:bg-secondary border border-white/10 text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-all flex items-center gap-2"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Mail className="w-4 h-4" />}
              <span>{copied ? "Email Copied!" : "navarmp@gmail.com"}</span>
            </button>
          </div>
        </motion.div>

        {/* 3D Procedural Monogram Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, x: 30 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          className="shrink-0"
        >
          <GlassmorphicMonogramCard />
        </motion.div>
      </section>

      {/* 2. THE FOUR PILLARS: Narrative Storytelling */}
      <section className="space-y-12">
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <div className="text-xs font-bold uppercase tracking-widest text-primary flex items-center justify-center gap-2">
            <Compass className="w-4 h-4" />
            <span>Guiding Ethos</span>
          </div>
          <h2 className="text-4xl sm:text-5xl font-display font-black tracking-tight">
            The Four Foundations
          </h2>
          <p className="text-muted-foreground text-base">
            Every line of code and visual artifact produced under Unfiltered is anchored by four timeless principles.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {pillars.map((pillar, i) => (
            <motion.div
              key={pillar.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.6 }}
              className="p-8 sm:p-10 bg-secondary/20 hover:bg-secondary/35 backdrop-blur-xl rounded-[2.5rem] border border-white/5 hover:border-primary/30 transition-all duration-500 space-y-4 shadow-xl group"
            >
              <div className="flex items-center justify-between">
                <div className="p-3.5 bg-background/50 rounded-2xl border border-white/10 group-hover:scale-110 transition-transform">
                  {pillar.icon}
                </div>
                <span className="text-sm font-display text-muted-foreground/60 font-bold tracking-wider">
                  {pillar.subtitle}
                </span>
              </div>
              <h3 className="text-2xl font-display font-bold text-foreground group-hover:text-primary transition-colors">
                {pillar.title}
              </h3>
              <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
                {pillar.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 3. BENTO MATRIX OF MASTERY: Interactive Skills & Capabilities */}
      <section className="space-y-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 border-b border-white/10 pb-8">
          <div className="space-y-2 text-center md:text-left">
            <div className="text-xs font-bold uppercase tracking-widest text-primary flex items-center justify-center md:justify-start gap-2">
              <Layers className="w-4 h-4" />
              <span>Technical & Creative Arsenal</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-display font-black tracking-tight">
              Matrix of Mastery
            </h2>
          </div>

          {/* Skill Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {[
              { id: "all", label: "Full Spectrum" },
              { id: "engineering", label: "Engineering" },
              { id: "design", label: "Design Arts" },
              { id: "research", label: "Research" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveSkillCategory(tab.id as any)}
                className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
                  activeSkillCategory === tab.id
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-105"
                    : "bg-secondary/40 text-muted-foreground hover:bg-secondary hover:text-foreground border border-white/5"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredSkills.map((skill, i) => (
              <motion.div
                key={skill.name}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3, delay: i * 0.04 }}
                className="p-6 bg-secondary/15 hover:bg-secondary/30 backdrop-blur-xl rounded-3xl border border-white/5 hover:border-primary/20 transition-all space-y-4"
              >
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider">
                  <span className="text-muted-foreground capitalize">{skill.category}</span>
                  <span className="text-primary font-mono">{skill.level}%</span>
                </div>
                <div className="text-lg font-display font-bold text-foreground">{skill.name}</div>
                {/* Visual Mastery Bar */}
                <div className="w-full h-1.5 bg-background/50 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${skill.level}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.2, ease: "easeOut" }}
                    className="h-full bg-gradient-to-r from-primary to-emerald-400 rounded-full"
                  />
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </section>

      {/* 4. ODYSSEY TIMELINE */}
      <section className="space-y-12">
        <div className="text-center space-y-4 max-w-xl mx-auto">
          <div className="text-xs font-bold uppercase tracking-widest text-primary flex items-center justify-center gap-2">
            <Clock className="w-4 h-4" />
            <span>Evolutionary Path</span>
          </div>
          <h2 className="text-4xl font-display font-black tracking-tight">The Odyssey</h2>
          <p className="text-muted-foreground text-sm">Key milestones in the crystallization of Unfiltered.</p>
        </div>

        <div className="relative border-l-2 border-white/10 ml-4 sm:ml-32 space-y-10 pl-6 sm:pl-10">
          {profile.milestones.map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.15 }}
              className="relative space-y-2 group"
            >
              {/* Dot */}
              <div className="absolute -left-[31px] sm:-left-[47px] top-1.5 w-4 h-4 rounded-full bg-primary/20 border-2 border-primary group-hover:scale-125 group-hover:bg-primary transition-all duration-300" />
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-primary">
                {item.year}
              </span>
              <h3 className="text-xl font-display font-bold text-foreground">{item.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-xl">
                {item.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 5. TACTILE CONTACT & THOUGHT TRANSMISSION DOCK */}
      <section className="p-8 sm:p-14 bg-gradient-to-br from-primary/10 via-secondary/30 to-background/50 rounded-[3.5rem] border border-primary/20 space-y-12 shadow-2xl relative overflow-hidden">
        <div className="text-center space-y-4 max-w-xl mx-auto relative z-10">
          <h2 className="text-4xl sm:text-5xl font-display font-black tracking-tight">
            Let's Shape the Future.
          </h2>
          <p className="text-muted-foreground text-base">
            Open for high-impact architectural collaborations, creative direction, and meaningful intellectual discussions.
          </p>
        </div>

        {/* Contact Links Bar */}
        <div className="flex flex-wrap justify-center gap-4 relative z-10">
          <button
            onClick={copyEmail}
            className="flex items-center gap-3 px-8 py-4 bg-background/80 hover:bg-background border border-white/10 hover:border-primary rounded-full transition-all duration-300 shadow-xl group"
          >
            {copied ? <Check className="w-5 h-5 text-emerald-400" /> : <Mail className="w-5 h-5 group-hover:text-primary transition-colors" />}
            <span className="font-bold text-sm">{copied ? "Email Copied!" : "navarmp@gmail.com"}</span>
          </button>

          <a
            href="https://navarmp.digibayt.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 px-8 py-4 bg-background/80 hover:bg-background border border-white/10 hover:border-primary rounded-full transition-all duration-300 shadow-xl group"
          >
            <Globe className="w-5 h-5 group-hover:text-primary transition-colors" />
            <span className="font-bold text-sm">Portfolio Hub</span>
            <ExternalLink className="w-4 h-4 opacity-50 group-hover:opacity-100 transition-opacity" />
          </a>

          <a
            href="https://github.com/navarmp"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 px-8 py-4 bg-background/80 hover:bg-background border border-white/10 hover:border-primary rounded-full transition-all duration-300 shadow-xl group"
          >
            <Github className="w-5 h-5 group-hover:text-primary transition-colors" />
            <span className="font-bold text-sm">GitHub</span>
          </a>
        </div>

        {/* Quick Message Transmission Box */}
        <div className="max-w-lg mx-auto relative z-10">
          <form onSubmit={handleSendThought} className="relative">
            <input
              type="text"
              value={thoughtText}
              onChange={(e) => setThoughtText(e.target.value)}
              placeholder="Leave a quick thought or reflection..."
              className="w-full pl-6 pr-32 py-4 bg-background/60 backdrop-blur-xl border border-white/10 rounded-full text-sm font-medium focus:outline-none focus:border-primary/50 transition-colors shadow-inner"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 px-5 py-2.5 bg-primary text-primary-foreground rounded-full text-xs font-black uppercase tracking-wider flex items-center gap-2 hover:scale-105 active:scale-95 transition-all shadow-md"
            >
              <span>{thoughtSent ? "Sent!" : "Transmit"}</span>
              {thoughtSent ? <Check className="w-3.5 h-3.5" /> : <Send className="w-3.5 h-3.5" />}
            </button>
          </form>
          {thoughtSent && (
            <motion.p
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center text-xs text-emerald-400 mt-2 font-medium"
            >
              Thank you for sharing your reflection.
            </motion.p>
          )}
        </div>
      </section>
    </div>
  );
}
