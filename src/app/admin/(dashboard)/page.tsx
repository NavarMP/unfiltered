"use client";

import { useState, useEffect, useRef, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  FileText,
  Image as ImageIcon,
  User,
  UploadCloud,
  Plus,
  Search,
  Edit2,
  Trash2,
  LogOut,
  Sparkles,
  Check,
  Eye,
  EyeOff,
  Archive,
  RotateCcw,
  Tag,
  Clock,
  ArrowUpDown,
  RefreshCw,
  ExternalLink,
  SlidersHorizontal,
  Bookmark,
  CheckSquare,
  Square,
  AlertTriangle,
  Download,
  List,
  Grid,
  ShieldCheck,
  KeyRound,
  ShieldAlert,
} from "lucide-react";
import {
  Article,
  Poster,
  ContentStatus,
  AdminStats,
  StatusCounts,
  BulkActionType,
  AboutProfile,
  ConversionResult,
} from "@/types";
import StatusTabFilter from "@/components/admin/StatusTabFilter";
import FloatingBulkBar from "@/components/admin/FloatingBulkBar";
import PosterTunerModal from "@/components/admin/PosterTunerModal";

export default function AdminDashboard() {
  const router = useRouter();
  const { data: session, status } = useSession({
    required: true,
    onUnauthenticated() {
      router.replace("/admin/login");
    },
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();

  // Navigation state
  const [activeTab, setActiveTab] = useState<
    "overview" | "articles" | "posters" | "about" | "ingest" | "security"
  >("overview");

  // Security & Password states
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [pwdMsg, setPwdMsg] = useState<{ text: string; error: boolean } | null>(null);
  const [pwdLoading, setPwdLoading] = useState(false);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);

  const fetchAuditLogs = async () => {
    try {
      setLoadingLogs(true);
      const res = await fetch("/api/admin/audit-logs");
      if (res.ok) {
        const data = await res.json();
        setAuditLogs(data.logs || []);
      }
    } catch {
      // ignore
    } finally {
      setLoadingLogs(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg(null);
    if (newPassword !== confirmNewPassword) {
      setPwdMsg({ text: "New passwords do not match.", error: true });
      return;
    }
    try {
      setPwdLoading(true);
      const res = await fetch("/api/admin/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update password");
      setPwdMsg({ text: "Password updated successfully!", error: false });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      fetchAuditLogs();
    } catch (err: any) {
      setPwdMsg({ text: err.message, error: true });
    } finally {
      setPwdLoading(false);
    }
  };

  // Lifecycle Status Filter state
  const [activeStatus, setActiveStatus] = useState<ContentStatus | "all">("all");

  // Stats state
  const [stats, setStats] = useState<AdminStats>({
    totalArticles: 0,
    publishedArticles: 0,
    draftArticles: 0,
    archivedArticles: 0,
    binArticles: 0,
    totalPosters: 0,
    publishedPosters: 0,
    draftPosters: 0,
    archivedPosters: 0,
    binPosters: 0,
    totalWords: 0,
    dbStatus: "connected",
  });

  // Query & Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [sortField, setSortField] = useState<string>("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(15);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  // Entities state
  const [articles, setArticles] = useState<Article[]>([]);
  const [posters, setPosters] = useState<Poster[]>([]);
  const [articleCounts, setArticleCounts] = useState<StatusCounts>({
    all: 0,
    published: 0,
    draft: 0,
    archived: 0,
    bin: 0,
  });
  const [posterCounts, setPosterCounts] = useState<StatusCounts>({
    all: 0,
    published: 0,
    draft: 0,
    archived: 0,
    bin: 0,
  });

  // Selection state for Bulk Actions
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isProcessingBulk, setIsProcessingBulk] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Modals & Editors state
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<Partial<Article> | null>(null);
  const [isPosterTunerOpen, setIsPosterTunerOpen] = useState(false);
  const [editingPoster, setEditingPoster] = useState<Partial<Poster> | null>(null);
  const [posterViewMode, setPosterViewMode] = useState<"grid" | "table">("grid");

  // Ingestion state
  const [isConverting, setIsConverting] = useState(false);
  const [conversionPreview, setConversionPreview] = useState<ConversionResult | null>(null);

  // About Profile state
  const [aboutProfile, setAboutProfile] = useState<AboutProfile>({
    fullName: "Muhammed Navar",
    headline: "Senior Full-Stack Developer & Creative Designer",
    bio: "Architecting resilient digital platforms and contemplative software interfaces.",
    email: "",
    location: "Kerala, India",
    socialLinks: { github: "" },
    skills: [],
    milestones: [],
  });
  const [savingAbout, setSavingAbout] = useState(false);

  // 1. Data Fetcher
  const loadData = async () => {
    try {
      // Build query string
      const params = new URLSearchParams({
        admin: "true",
        status: activeStatus,
        page: page.toString(),
        limit: limit.toString(),
        sort: sortField,
        order: sortOrder,
      });

      if (searchQuery.trim()) params.set("search", searchQuery.trim());
      if (selectedCategory !== "all") params.set("category", selectedCategory);

      // Concurrent fetch
      const [statsRes, articlesRes, postersRes, aboutRes] = await Promise.all([
        fetch("/api/admin/stats").then((r) => r.json()).catch(() => null),
        fetch(`/api/articles?${params.toString()}`).then((r) => r.json()).catch(() => null),
        fetch(`/api/posters?${params.toString()}`).then((r) => r.json()).catch(() => null),
        fetch("/api/admin/about").then((r) => r.json()).catch(() => null),
      ]);

      if (statsRes && !statsRes.error) setStats(statsRes);

      if (articlesRes?.success) {
        setArticles(articlesRes.articles || []);
        if (articlesRes.counts) setArticleCounts(articlesRes.counts);
        if (activeTab === "articles") {
          setTotalPages(articlesRes.pagination?.totalPages || 1);
          setTotalRecords(articlesRes.pagination?.total || 0);
        }
      }

      if (postersRes?.success) {
        setPosters(postersRes.posters || []);
        if (postersRes.counts) setPosterCounts(postersRes.counts);
        if (activeTab === "posters") {
          setTotalPages(postersRes.pagination?.totalPages || 1);
          setTotalRecords(postersRes.pagination?.total || 0);
        }
      }

      if (aboutRes?.profile) {
        setAboutProfile(aboutRes.profile);
      }
    } catch (e) {
      console.warn("Failed to load admin live data:", e);
    }
  };

  useEffect(() => {
    setSelectedIds([]); // Clear selection on filter/tab change
    loadData();
  }, [activeTab, activeStatus, selectedCategory, sortField, sortOrder, page, limit]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      loadData();
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // 2. Selection Handlers
  const currentItems = activeTab === "articles" ? articles : posters;

  const handleToggleSelect = (id?: string) => {
    if (!id) return;
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAllPage = () => {
    const allPageIds = currentItems
      .map((item) => item._id)
      .filter(Boolean) as string[];

    const allSelected = allPageIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !allPageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...allPageIds])));
    }
  };

  // 3. Bulk Action Execution
  const handleBulkAction = async (action: BulkActionType) => {
    if (selectedIds.length === 0) return;
    try {
      setIsProcessingBulk(true);
      const endpoint = activeTab === "articles" ? "/api/articles/bulk" : "/api/posters/bulk";

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ids: selectedIds }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setStatusMessage(data.message || `Bulk ${action} executed successfully`);
        setSelectedIds([]);
        loadData();
      } else {
        alert("Bulk action error: " + (data.message || "Operation failed"));
      }
    } catch (err: any) {
      alert("Bulk execution failed: " + err.message);
    } finally {
      setIsProcessingBulk(false);
    }
  };

  // 4. Single Item Lifecycle Actions
  const handlePatchStatus = async (
    endpoint: "articles" | "posters",
    id: string,
    status: ContentStatus
  ) => {
    try {
      const res = await fetch(`/api/${endpoint}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setStatusMessage(`Item status updated to ${status}`);
        loadData();
      }
    } catch (e) {
      alert("Status update failed");
    }
  };

  const handleTogglePin = async (
    endpoint: "articles" | "posters",
    id: string,
    currentPinned?: boolean
  ) => {
    try {
      const res = await fetch(`/api/${endpoint}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPinned: !currentPinned }),
      });
      if (res.ok) {
        setStatusMessage(!currentPinned ? "Pinned to top" : "Unpinned");
        loadData();
      }
    } catch (e) {
      alert("Pin action failed");
    }
  };

  const handleDeleteSingle = async (
    endpoint: "articles" | "posters",
    id: string,
    permanent: boolean = false
  ) => {
    const confirmPrompt = permanent
      ? "Permanently delete this item? This CANNOT be undone!"
      : "Move this item to the Recycle Bin?";

    if (!confirm(confirmPrompt)) return;

    try {
      const res = await fetch(`/api/${endpoint}/${id}?permanent=${permanent}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStatusMessage(data.message);
        loadData();
      }
    } catch (e) {
      alert("Delete failed");
    }
  };

  const handleEmptyBin = async () => {
    const isArticles = activeTab === "articles";
    const binCount = isArticles ? articleCounts.bin : posterCounts.bin;
    if (binCount === 0) return;

    if (
      !confirm(
        `Are you sure you want to permanently delete all ${binCount} item(s) in the Recycle Bin? This action is permanent and irreversible.`
      )
    )
      return;

    try {
      const endpoint = isArticles ? "/api/articles/bulk" : "/api/posters/bulk";
      const binItems = isArticles ? articles : posters;
      const ids = binItems.map((i) => i._id).filter(Boolean) as string[];

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "deletePermanent", ids }),
      });

      if (res.ok) {
        setStatusMessage("Recycle bin emptied successfully");
        loadData();
      }
    } catch (e) {
      alert("Failed to empty recycle bin");
    }
  };

  // 5. Save Article from Editor
  const handleSaveArticle = async () => {
    if (!editingArticle?.title || !editingArticle?.content) {
      alert("Title and content are required.");
      return;
    }

    try {
      const isNew = !editingArticle._id || editingArticle._id.startsWith("mock-");
      const url = isNew ? "/api/articles" : `/api/articles/${editingArticle._id}`;
      const method = isNew ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingArticle),
      });

      if (res.ok) {
        setIsEditorOpen(false);
        setEditingArticle(null);
        setStatusMessage(isNew ? "Article published!" : "Article saved!");
        loadData();
      }
    } catch (e) {
      alert("Failed to save article");
    }
  };

  // 6. Save Poster from Tuner
  const handleSavePoster = async (posterData: Partial<Poster>) => {
    const isNew = !posterData._id || posterData._id.startsWith("poster-");
    const url = isNew ? "/api/posters" : `/api/posters/${posterData._id}`;
    const method = isNew ? "POST" : "PUT";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(posterData),
    });

    if (res.ok) {
      setIsPosterTunerOpen(false);
      setEditingPoster(null);
      setStatusMessage(isNew ? "Poster generated!" : "Poster updated!");
      loadData();
    } else {
      const err = await res.json();
      throw new Error(err.error || "Failed to save poster");
    }
  };

  // 7. Save About Profile
  const handleSaveAbout = async () => {
    try {
      setSavingAbout(true);
      const res = await fetch("/api/admin/about", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(aboutProfile),
      });
      if (res.ok) {
        setStatusMessage("Curator profile and milestones updated live!");
      }
    } catch (e) {
      alert("Failed to save profile");
    } finally {
      setSavingAbout(false);
    }
  };

  // 8. Export Selected Data as JSON
  const handleExportSelected = () => {
    const selectedData = currentItems.filter(
      (item) => item._id && selectedIds.includes(item._id)
    );
    const blob = new Blob([JSON.stringify(selectedData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `unfiltered-${activeTab}-export-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // 9. Document Ingestion
  const handleFileUpload = async (file: File) => {
    try {
      setIsConverting(true);
      setStatusMessage(null);
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/admin/convert", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to convert file");
      setConversionPreview(data.result);
    } catch (err: any) {
      alert("Conversion error: " + err.message);
    } finally {
      setIsConverting(false);
    }
  };

  const handleSaveConvertedArticle = async (autoPublish: boolean = false) => {
    if (!conversionPreview) return;
    try {
      const payload: Partial<Article> = {
        title: conversionPreview.extracted.title,
        slug: conversionPreview.extracted.slug,
        content: conversionPreview.extracted.content,
        excerpt: conversionPreview.extracted.excerpt,
        category: conversionPreview.extracted.category,
        tags: conversionPreview.extracted.tags,
        readingTime: conversionPreview.extracted.readingTime,
        coverImage: conversionPreview.extracted.coverImage,
        status: autoPublish ? "published" : "draft",
        published: autoPublish,
      };

      const res = await fetch("/api/articles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setStatusMessage(`Successfully converted article: "${payload.title}"`);
        setConversionPreview(null);
        loadData();
      }
    } catch (e) {
      alert("Failed to save converted article");
    }
  };

  const isBinActive = activeStatus === "bin";

  const sidebarItems = [
    { id: "overview", label: "Command Overview", icon: <LayoutDashboard className="w-5 h-5" /> },
    {
      id: "articles",
      label: "Articles Studio",
      icon: <FileText className="w-5 h-5" />,
      badge: articleCounts.all,
    },
    {
      id: "posters",
      label: "Posters Studio",
      icon: <ImageIcon className="w-5 h-5" />,
      badge: posterCounts.all,
    },
    { id: "ingest", label: "Universal Ingest", icon: <UploadCloud className="w-5 h-5" /> },
    { id: "security", label: "Security & Admins", icon: <ShieldCheck className="w-5 h-5" /> },
    { id: "about", label: "Curator Profile", icon: <User className="w-5 h-5" /> },
  ];

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center text-primary animate-pulse shadow-lg shadow-primary/20">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
            Verifying secure workstation access...
          </p>
        </div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="flex flex-col lg:flex-row min-h-[88vh] bg-secondary/15 backdrop-blur-2xl rounded-[3rem] border border-white/10 overflow-hidden shadow-2xl relative">
      {/* Sidebar */}
      <aside className="w-full lg:w-72 border-b lg:border-b-0 lg:border-r border-white/10 p-6 md:p-8 flex flex-col gap-8 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground font-black text-xl shadow-lg shadow-primary/30">
              U
            </div>
            <div>
              <span className="font-display font-black text-xl tracking-tighter uppercase text-foreground">
                Workstation
              </span>
              <div className="text-[10px] font-bold uppercase tracking-widest text-primary flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live Control
              </div>
            </div>
          </div>
        </div>

        {/* Navigation items */}
        <nav className="flex flex-col gap-2">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id as any);
                setPage(1);
              }}
              className={`flex items-center justify-between px-5 py-3.5 rounded-2xl font-bold text-sm transition-all duration-300 ${
                activeTab === item.id
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-[1.02]"
                  : "hover:bg-primary/10 text-muted-foreground hover:text-foreground"
              }`}
            >
              <div className="flex items-center gap-3.5">
                {item.icon}
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && (
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-black ${
                    activeTab === item.id
                      ? "bg-primary-foreground/20 text-primary-foreground"
                      : "bg-white/10 text-muted-foreground"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Quick Ingest Button */}
        <div className="p-4 bg-primary/5 rounded-2xl border border-primary/20 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-primary uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>Universal Ingest</span>
          </div>
          <p className="text-[11px] text-muted-foreground leading-tight">
            Drop .md, .docx, or .pdf to convert into dynamic content.
          </p>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-2.5 bg-primary/20 hover:bg-primary text-primary hover:text-primary-foreground rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Upload Document</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".md,.markdown,.docx,.pdf,.txt,image/*"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleFileUpload(e.target.files[0]);
              }
            }}
          />
        </div>

        {/* Auth / Profile & Logout */}
        <div className="mt-auto pt-6 border-t border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold uppercase">
              {(session?.user?.name || session?.user?.email || "AD").slice(0, 2).toUpperCase()}
            </div>
            <div className="text-left">
              <div className="text-xs font-bold text-foreground">Admin Session</div>
              <div className="text-[10px] text-muted-foreground truncate max-w-[120px]" title={session?.user?.email || ""}>
                {session?.user?.email || "Authenticated"}
              </div>
            </div>
          </div>

          <button
            onClick={async () => {
              try {
                await signOut({ redirect: false });
              } catch (err) {
                console.error("Logout error:", err);
              }
              window.location.href = "/admin/login";
            }}
            title="Log Out"
            className="p-2.5 hover:bg-destructive/10 text-destructive rounded-xl transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Main Workstation Canvas */}
      <main className="flex-1 p-6 md:p-10 space-y-8 overflow-y-auto pb-28">
        {/* Header bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/5">
          <div>
            <h1 className="text-3xl md:text-4xl font-display font-black capitalize tracking-tight">
              {activeTab === "overview" && "Command Overview"}
              {activeTab === "articles" && "Articles Studio"}
              {activeTab === "posters" && "Posters Studio"}
              {activeTab === "ingest" && "Universal Ingestion"}
              {activeTab === "security" && "Security & Credentials"}
              {activeTab === "about" && "Curator Profile Studio"}
            </h1>
            <p className="text-sm text-muted-foreground font-medium">
              Enterprise lifecycle management, reactive 3D tuning, and atomic bulk operations.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={loadData}
              title="Refresh Data"
              className="p-3 bg-secondary/40 hover:bg-secondary rounded-full border border-white/10 text-muted-foreground hover:text-foreground transition-all"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            {activeTab === "articles" && (
              <button
                onClick={() => {
                  setEditingArticle({
                    title: "",
                    slug: "",
                    content: "",
                    excerpt: "",
                    category: "religion",
                    tags: ["article"],
                    status: "published",
                    published: true,
                    readingTime: 3,
                  });
                  setIsEditorOpen(true);
                }}
                className="flex items-center gap-2 px-5 py-3 bg-primary text-primary-foreground rounded-full text-xs font-black uppercase tracking-wider hover:scale-105 active:scale-95 transition-all shadow-lg shadow-primary/25"
              >
                <Plus className="w-4 h-4" />
                <span>New Article</span>
              </button>
            )}

            {activeTab === "posters" && (
              <div className="flex items-center gap-2">
                <div className="flex p-1 bg-secondary/40 border border-white/10 rounded-2xl">
                  <button
                    onClick={() => setPosterViewMode("grid")}
                    className={`p-2 rounded-xl transition-colors ${
                      posterViewMode === "grid"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Grid className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setPosterViewMode("table")}
                    className={`p-2 rounded-xl transition-colors ${
                      posterViewMode === "table"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>

                <button
                  onClick={() => {
                    setEditingPoster(null);
                    setIsPosterTunerOpen(true);
                  }}
                  className="flex items-center gap-2 px-5 py-3 bg-primary text-primary-foreground rounded-full text-xs font-black uppercase tracking-wider hover:scale-105 active:scale-95 transition-all shadow-lg shadow-primary/25"
                >
                  <Plus className="w-4 h-4" />
                  <span>Design Poster</span>
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Status Toast Alert */}
        {statusMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-between text-emerald-400 text-sm font-medium"
          >
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4" />
              <span>{statusMessage}</span>
            </div>
            <button
              onClick={() => setStatusMessage(null)}
              className="text-xs hover:underline text-emerald-300"
            >
              Dismiss
            </button>
          </motion.div>
        )}

        {/* TAB 1: OVERVIEW */}
        {activeTab === "overview" && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  label: "Total Articles",
                  value: stats.totalArticles,
                  sub: `${stats.publishedArticles} Live • ${stats.draftArticles} Drafts • ${stats.binArticles} in Bin`,
                  color: "text-blue-400",
                },
                {
                  label: "Total Posters",
                  value: stats.totalPosters,
                  sub: `${stats.publishedPosters} Published • Parametric 3D`,
                  color: "text-purple-400",
                },
                {
                  label: "Total Archive Words",
                  value: stats.totalWords.toLocaleString(),
                  sub: "Depth of thought",
                  color: "text-emerald-400",
                },
                {
                  label: "Database Engine",
                  value: stats.dbStatus.toUpperCase(),
                  sub: stats.dbStatus === "connected" ? "MongoDB Atlas (Online)" : "Connection Offline",
                  color: stats.dbStatus === "connected" ? "text-emerald-400" : "text-destructive",
                },
              ].map((stat, i) => (
                <div
                  key={i}
                  className="p-6 bg-secondary/20 border border-white/5 rounded-3xl space-y-2 hover:bg-secondary/30 transition-colors shadow-lg"
                >
                  <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                    {stat.label}
                  </span>
                  <div className={`text-3xl font-display font-black ${stat.color}`}>
                    {stat.value}
                  </div>
                  <div className="text-xs text-muted-foreground/80 font-medium">{stat.sub}</div>
                </div>
              ))}
            </div>

            {/* Quick Ingest Dropzone */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                  handleFileUpload(e.dataTransfer.files[0]);
                }
              }}
              className="p-10 border-2 border-dashed border-white/10 hover:border-primary/40 rounded-[2.5rem] bg-secondary/10 flex flex-col items-center justify-center text-center space-y-4 transition-all duration-300"
            >
              <div className="p-4 bg-primary/10 rounded-2xl text-primary">
                <UploadCloud className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-bold">Universal Document Ingestion</h3>
                <p className="text-sm text-muted-foreground max-w-md">
                  Drag and drop any Markdown (.md), Word (.docx), or PDF to instantly extract, clean, and convert into an article.
                </p>
              </div>
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isConverting}
                className="px-6 py-3 bg-secondary hover:bg-primary/20 text-foreground rounded-full text-xs font-bold uppercase tracking-wider transition-colors"
              >
                {isConverting ? "Extracting..." : "Browse Local Files"}
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: ARTICLES STUDIO */}
        {activeTab === "articles" && (
          <div className="space-y-6">
            {/* Status Filter Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <StatusTabFilter
                activeStatus={activeStatus}
                onChange={(s) => {
                  setActiveStatus(s);
                  setPage(1);
                }}
                counts={articleCounts}
              />

              {isBinActive && articleCounts.bin > 0 && (
                <button
                  onClick={handleEmptyBin}
                  className="flex items-center gap-2 px-4 py-2 bg-destructive/10 hover:bg-destructive/20 text-destructive border border-destructive/20 rounded-xl text-xs font-bold transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Empty Bin ({articleCounts.bin})</span>
                </button>
              )}
            </div>

            {/* Bin Advisory Banner */}
            {isBinActive && (
              <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center gap-3 text-rose-300 text-xs font-medium">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>
                  Items in the Recycle Bin are hidden from the public site and will be permanently removed after 30 days. You can restore them anytime.
                </span>
              </div>
            )}

            {/* Filter & Search Bar */}
            <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-secondary/20 p-4 rounded-3xl border border-white/5">
              {/* Search */}
              <div className="relative w-full md:w-80">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search articles..."
                  className="w-full pl-11 pr-4 py-2.5 bg-secondary/50 border border-white/10 rounded-xl text-xs font-medium focus:outline-none focus:border-primary transition-colors"
                />
              </div>

              {/* Category Pills */}
              <div className="flex flex-wrap gap-1.5 w-full md:w-auto">
                {["all", "religion", "country", "politics", "technology", "research", "life"].map(
                  (cat) => (
                    <button
                      key={cat}
                      onClick={() => {
                        setSelectedCategory(cat);
                        setPage(1);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-colors ${
                        selectedCategory === cat
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "bg-secondary/40 text-muted-foreground hover:bg-secondary"
                      }`}
                    >
                      {cat}
                    </button>
                  )
                )}
              </div>

              {/* Sort selector */}
              <div className="flex items-center gap-2">
                <select
                  value={sortField}
                  onChange={(e) => setSortField(e.target.value)}
                  className="px-3 py-2 bg-secondary/50 border border-white/10 rounded-xl text-xs font-bold focus:outline-none focus:border-primary transition-colors"
                >
                  <option value="createdAt">Date Created</option>
                  <option value="views">Most Viewed</option>
                  <option value="readingTime">Reading Time</option>
                  <option value="title">Title (A-Z)</option>
                </select>

                <button
                  onClick={() => setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"))}
                  title="Toggle Ascending/Descending"
                  className="p-2 bg-secondary/50 hover:bg-secondary border border-white/10 rounded-xl text-muted-foreground hover:text-foreground transition-colors"
                >
                  <ArrowUpDown className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Articles Table */}
            <div className="bg-secondary/20 border border-white/5 rounded-3xl overflow-hidden shadow-xl">
              <table className="w-full text-left">
                <thead className="bg-secondary/40 border-b border-white/10 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-6 py-4 w-12 text-center">
                      <button onClick={handleSelectAllPage} title="Select All On Page">
                        {articles.length > 0 &&
                        articles.every((a) => a._id && selectedIds.includes(a._id)) ? (
                          <CheckSquare className="w-4 h-4 text-primary" />
                        ) : (
                          <Square className="w-4 h-4 text-muted-foreground" />
                        )}
                      </button>
                    </th>
                    <th className="px-6 py-4 font-bold">Article Details</th>
                    <th className="px-6 py-4 font-bold">Category</th>
                    <th className="px-6 py-4 font-bold">Engagement</th>
                    <th className="px-6 py-4 font-bold">Status</th>
                    <th className="px-6 py-4 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-sm">
                  {articles.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                        No articles found in this category or status.
                      </td>
                    </tr>
                  ) : (
                    articles.map((art) => {
                      const isSelected = !!art._id && selectedIds.includes(art._id);
                      return (
                        <tr
                          key={art.slug}
                          className={`hover:bg-primary/5 transition-colors group ${
                            isSelected ? "bg-primary/10" : ""
                          }`}
                        >
                          <td className="px-6 py-4 text-center">
                            <button onClick={() => handleToggleSelect(art._id)}>
                              {isSelected ? (
                                <CheckSquare className="w-4 h-4 text-primary" />
                              ) : (
                                <Square className="w-4 h-4 text-muted-foreground" />
                              )}
                            </button>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              {art.isPinned && (
                                <span className="p-1 rounded bg-amber-500/20 text-amber-300">
                                  <Bookmark className="w-3 h-3 fill-current" />
                                </span>
                              )}
                              <div className="font-bold text-foreground text-sm leading-snug">
                                {art.title}
                              </div>
                            </div>
                            <div className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                              {art.excerpt}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="px-3 py-1 bg-primary/10 text-primary border border-primary/20 text-[10px] font-black uppercase rounded-full">
                              {art.category}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-xs text-muted-foreground font-medium">
                            <div>{art.views || 0} views</div>
                            <div className="text-[10px]">{art.readingTime || 4} min read</div>
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`px-3 py-1 text-[10px] font-black uppercase rounded-full border ${
                                art.status === "published"
                                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                  : art.status === "archived"
                                  ? "bg-purple-500/10 text-purple-400 border-purple-500/20"
                                  : art.status === "bin"
                                  ? "bg-rose-500/10 text-rose-400 border-rose-500/20"
                                  : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                              }`}
                            >
                              {art.status || "Draft"}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {!isBinActive ? (
                                <>
                                  <button
                                    onClick={() => handleTogglePin("articles", art._id!, art.isPinned)}
                                    title={art.isPinned ? "Unpin" : "Pin to top"}
                                    className={`p-2 rounded-lg transition-colors ${
                                      art.isPinned
                                        ? "text-amber-400 bg-amber-500/10"
                                        : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                                    }`}
                                  >
                                    <Bookmark className="w-3.5 h-3.5" />
                                  </button>

                                  <Link
                                    href={`/articles/${art.slug}`}
                                    target="_blank"
                                    title="View Live"
                                    className="p-2 hover:bg-primary/10 text-muted-foreground hover:text-primary rounded-lg transition-colors"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                  </Link>

                                  <button
                                    onClick={() => {
                                      setEditingArticle(art);
                                      setIsEditorOpen(true);
                                    }}
                                    title="Edit Article"
                                    className="p-2 hover:bg-blue-500/10 text-blue-400 rounded-lg transition-colors"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>

                                  <button
                                    onClick={() =>
                                      handlePatchStatus(
                                        "articles",
                                        art._id!,
                                        art.status === "archived" ? "draft" : "archived"
                                      )
                                    }
                                    title={art.status === "archived" ? "Unarchive" : "Archive"}
                                    className="p-2 hover:bg-purple-500/10 text-purple-400 rounded-lg transition-colors"
                                  >
                                    <Archive className="w-3.5 h-3.5" />
                                  </button>

                                  <button
                                    onClick={() => handleDeleteSingle("articles", art._id!, false)}
                                    title="Move to Bin"
                                    className="p-2 hover:bg-destructive/10 text-destructive rounded-lg transition-colors"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    onClick={() =>
                                      handlePatchStatus("articles", art._id!, "draft")
                                    }
                                    title="Restore from Bin"
                                    className="flex items-center gap-1 px-3 py-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl text-xs font-bold hover:bg-emerald-500/20 transition-colors"
                                  >
                                    <RotateCcw className="w-3 h-3" />
                                    <span>Restore</span>
                                  </button>

                                  <button
                                    onClick={() => handleDeleteSingle("articles", art._id!, true)}
                                    title="Permanently Delete"
                                    className="p-2 bg-destructive/10 hover:bg-destructive text-destructive hover:text-destructive-foreground rounded-lg transition-colors"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>

              {/* Pagination bar */}
              <div className="p-4 bg-secondary/40 border-t border-white/5 flex items-center justify-between text-xs text-muted-foreground font-medium">
                <div>
                  Showing {articles.length} of {totalRecords} articles
                </div>
                <div className="flex items-center gap-2">
                  <button
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="px-3 py-1.5 bg-secondary/50 rounded-lg border border-white/10 disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <span className="px-2 font-bold text-foreground">
                    {page} / {totalPages}
                  </span>
                  <button
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="px-3 py-1.5 bg-secondary/50 rounded-lg border border-white/10 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: POSTERS STUDIO */}
        {activeTab === "posters" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <StatusTabFilter
                activeStatus={activeStatus}
                onChange={(s) => {
                  setActiveStatus(s);
                  setPage(1);
                }}
                counts={posterCounts}
              />

              {isBinActive && posterCounts.bin > 0 && (
                <button
                  onClick={handleEmptyBin}
                  className="flex items-center gap-2 px-4 py-2 bg-destructive/10 hover:bg-destructive/20 text-destructive border border-destructive/20 rounded-xl text-xs font-bold transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Empty Bin ({posterCounts.bin})</span>
                </button>
              )}
            </div>

            {/* Poster Grid View */}
            {posterViewMode === "grid" ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {posters.map((poster) => {
                  const isSelected = !!poster._id && selectedIds.includes(poster._id);
                  return (
                    <div
                      key={poster.slug}
                      className={`p-6 bg-secondary/20 border rounded-3xl space-y-4 transition-all flex flex-col justify-between relative group ${
                        isSelected
                          ? "border-primary bg-primary/5"
                          : "border-white/10 hover:border-primary/40"
                      }`}
                    >
                      {/* Checkbox select */}
                      <button
                        onClick={() => handleToggleSelect(poster._id)}
                        className="absolute top-4 left-4 z-10 p-1.5 bg-background/80 backdrop-blur-md rounded-lg"
                      >
                        {isSelected ? (
                          <CheckSquare className="w-4 h-4 text-primary" />
                        ) : (
                          <Square className="w-4 h-4 text-muted-foreground" />
                        )}
                      </button>

                      <div className="space-y-3">
                        <div
                          className={`h-36 rounded-2xl bg-gradient-to-br ${
                            poster.theme?.bgGradient || "from-emerald-500/20 to-teal-500/20"
                          } flex items-center justify-center border border-white/5 relative overflow-hidden`}
                        >
                          <ImageIcon
                            className="w-10 h-10 transition-transform group-hover:scale-110"
                            style={{ color: poster.theme?.accentColor || "#10b981" }}
                          />
                          <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-black/40 backdrop-blur-md text-[9px] font-black uppercase tracking-wider text-white">
                            {poster.interactiveConfig?.particlesCount || 30} Particles
                          </span>
                        </div>
                        <h3 className="text-xl font-display font-bold leading-tight">
                          {poster.title}
                        </h3>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {poster.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-white/5">
                        <span
                          className={`text-[10px] font-black uppercase tracking-wider ${
                            poster.status === "published"
                              ? "text-emerald-400"
                              : poster.status === "bin"
                              ? "text-rose-400"
                              : "text-amber-400"
                          }`}
                        >
                          {poster.status || "Published"}
                        </span>

                        <div className="flex items-center gap-1.5">
                          {!isBinActive ? (
                            <>
                              <button
                                onClick={() => {
                                  setEditingPoster(poster);
                                  setIsPosterTunerOpen(true);
                                }}
                                title="Edit Poster"
                                className="p-2 hover:bg-blue-500/10 text-blue-400 rounded-lg transition-colors"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>

                              <Link
                                href={`/posters/${poster.slug}`}
                                target="_blank"
                                title="Live Preview"
                                className="p-2 hover:bg-primary/10 text-primary rounded-lg transition-colors"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </Link>

                              <button
                                onClick={() => handleDeleteSingle("posters", poster._id!, false)}
                                title="Move to Bin"
                                className="p-2 hover:bg-destructive/10 text-destructive rounded-lg transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={() => handlePatchStatus("posters", poster._id!, "draft")}
                                title="Restore"
                                className="p-2 hover:bg-emerald-500/10 text-emerald-400 rounded-lg transition-colors"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteSingle("posters", poster._id!, true)}
                                title="Permanently Delete"
                                className="p-2 hover:bg-destructive text-destructive hover:text-destructive-foreground rounded-lg transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Posters Table Mode */
              <div className="bg-secondary/20 border border-white/5 rounded-3xl overflow-hidden shadow-xl">
                <table className="w-full text-left">
                  <thead className="bg-secondary/40 border-b border-white/10 text-xs uppercase tracking-wider text-muted-foreground">
                    <tr>
                      <th className="px-6 py-4 w-12 text-center">
                        <button onClick={handleSelectAllPage}>
                          {posters.length > 0 &&
                          posters.every((p) => p._id && selectedIds.includes(p._id)) ? (
                            <CheckSquare className="w-4 h-4 text-primary" />
                          ) : (
                            <Square className="w-4 h-4 text-muted-foreground" />
                          )}
                        </button>
                      </th>
                      <th className="px-6 py-4 font-bold">Poster Title</th>
                      <th className="px-6 py-4 font-bold">Category</th>
                      <th className="px-6 py-4 font-bold">3D Setup</th>
                      <th className="px-6 py-4 font-bold">Status</th>
                      <th className="px-6 py-4 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-sm">
                    {posters.map((poster) => (
                      <tr key={poster.slug} className="hover:bg-primary/5 transition-colors">
                        <td className="px-6 py-4 text-center">
                          <button onClick={() => handleToggleSelect(poster._id)}>
                            {selectedIds.includes(poster._id!) ? (
                              <CheckSquare className="w-4 h-4 text-primary" />
                            ) : (
                              <Square className="w-4 h-4 text-muted-foreground" />
                            )}
                          </button>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-bold text-foreground">{poster.title}</div>
                          <div className="text-xs text-muted-foreground line-clamp-1">
                            {poster.description}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-3 py-1 bg-primary/10 text-primary border border-primary/20 text-[10px] font-black uppercase rounded-full">
                            {poster.category || "Celebration"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs text-muted-foreground">
                          {poster.interactiveConfig?.particlesCount || 30} particles •{" "}
                          {poster.interactiveConfig?.tiltStrength || 40}° tilt
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-3 py-1 text-[10px] font-black uppercase rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            {poster.status || "Published"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Link
                              href={`/posters/${poster.slug}`}
                              target="_blank"
                              className="p-2 hover:bg-primary/10 text-primary rounded-lg transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Link>
                            <button
                              onClick={() => {
                                setEditingPoster(poster);
                                setIsPosterTunerOpen(true);
                              }}
                              className="p-2 hover:bg-blue-500/10 text-blue-400 rounded-lg transition-colors"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteSingle("posters", poster._id!, false)}
                              className="p-2 hover:bg-destructive/10 text-destructive rounded-lg transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: UNIVERSAL INGEST */}
        {activeTab === "ingest" && (
          <div className="space-y-8 max-w-4xl">
            <div className="p-8 bg-secondary/20 rounded-3xl border border-white/5 space-y-4">
              <h2 className="text-2xl font-display font-bold">Universal Ingestion Pipeline</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Supported formats: <strong>.md, .docx, .pdf, .txt</strong>. Extracted articles preserve Markdown structure, headings, callouts, and auto-computed reading metrics.
              </p>

              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                    handleFileUpload(e.dataTransfer.files[0]);
                  }
                }}
                onClick={() => fileInputRef.current?.click()}
                className="p-12 border-2 border-dashed border-primary/30 rounded-3xl bg-primary/5 flex flex-col items-center justify-center text-center space-y-4 cursor-pointer hover:bg-primary/10 transition-colors"
              >
                <div className="p-4 bg-primary/20 rounded-2xl text-primary">
                  <UploadCloud className="w-10 h-10" />
                </div>
                <div className="space-y-1">
                  <div className="text-base font-bold text-foreground">
                    Click to select or drag and drop file here
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Auto-extracts headings, metadata, and tags.
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: ABOUT PAGE CURATOR */}
        {activeTab === "about" && (
          <div className="space-y-6 max-w-3xl">
            <div className="p-8 bg-secondary/20 rounded-3xl border border-white/5 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-display font-bold">Curator Profile & Milestones</h2>
                  <p className="text-xs text-muted-foreground">
                    Modifications persist directly to MongoDB and instantly update the live About page.
                  </p>
                </div>
                <Link
                  href="/about"
                  target="_blank"
                  className="px-4 py-2 bg-primary/10 hover:bg-primary text-primary hover:text-primary-foreground rounded-full text-xs font-bold transition-colors flex items-center gap-1.5"
                >
                  <span>View Live About</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="space-y-4 text-sm">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Full Name & Title
                  </label>
                  <input
                    type="text"
                    value={aboutProfile.fullName}
                    onChange={(e) =>
                      setAboutProfile((prev) => ({ ...prev, fullName: e.target.value }))
                    }
                    className="w-full px-4 py-3 bg-secondary/40 border border-white/10 rounded-xl focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Headline
                  </label>
                  <input
                    type="text"
                    value={aboutProfile.headline}
                    onChange={(e) =>
                      setAboutProfile((prev) => ({ ...prev, headline: e.target.value }))
                    }
                    className="w-full px-4 py-3 bg-secondary/40 border border-white/10 rounded-xl focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Bio & Philosophy Statement
                  </label>
                  <textarea
                    rows={4}
                    value={aboutProfile.bio}
                    onChange={(e) =>
                      setAboutProfile((prev) => ({ ...prev, bio: e.target.value }))
                    }
                    className="w-full px-4 py-3 bg-secondary/40 border border-white/10 rounded-xl focus:border-primary focus:outline-none text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Public Contact Email
                    </label>
                    <input
                      type="email"
                      value={aboutProfile.email}
                      onChange={(e) =>
                        setAboutProfile((prev) => ({ ...prev, email: e.target.value }))
                      }
                      className="w-full px-4 py-3 bg-secondary/40 border border-white/10 rounded-xl focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Location
                    </label>
                    <input
                      type="text"
                      value={aboutProfile.location || ""}
                      onChange={(e) =>
                        setAboutProfile((prev) => ({ ...prev, location: e.target.value }))
                      }
                      className="w-full px-4 py-3 bg-secondary/40 border border-white/10 rounded-xl focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    onClick={handleSaveAbout}
                    disabled={savingAbout}
                    className="px-6 py-3 bg-primary text-primary-foreground font-black text-xs uppercase tracking-wider rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-lg shadow-primary/20 disabled:opacity-50"
                  >
                    {savingAbout ? "Saving Live Profile..." : "Save Curator Profile"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: SECURITY & CREDENTIALS */}
        {activeTab === "security" && (
          <div className="space-y-8 max-w-5xl">
            {/* Security Posture Overview Banner */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="p-6 bg-secondary/20 border border-white/5 rounded-3xl space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                  Hashing Algorithm
                </span>
                <div className="text-xl font-display font-black text-emerald-400">
                  Bcrypt (Cost 12)
                </div>
                <div className="text-xs text-muted-foreground">Salted one-way stretching</div>
              </div>

              <div className="p-6 bg-secondary/20 border border-white/5 rounded-3xl space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                  Brute-Force Lockout
                </span>
                <div className="text-xl font-display font-black text-blue-400">
                  5 Attempts / 15m
                </div>
                <div className="text-xs text-muted-foreground">Automatic account freeze</div>
              </div>

              <div className="p-6 bg-secondary/20 border border-white/5 rounded-3xl space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                  Endpoint Protection
                </span>
                <div className="text-xl font-display font-black text-purple-400">
                  Active Rate Limiter
                </div>
                <div className="text-xs text-muted-foreground">Sliding window IP throttle</div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Change Password Form */}
              <div className="p-8 bg-secondary/20 rounded-3xl border border-white/5 space-y-6">
                <div>
                  <h3 className="text-xl font-display font-bold">Update Master Password</h3>
                  <p className="text-xs text-muted-foreground">
                    Rotate your administrator password. Requires existing credentials.
                  </p>
                </div>

                {pwdMsg && (
                  <div
                    className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-2 ${
                      pwdMsg.error
                        ? "bg-destructive/10 border border-destructive/20 text-destructive"
                        : "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                    }`}
                  >
                    {pwdMsg.error ? <ShieldAlert className="w-4 h-4 shrink-0" /> : <Check className="w-4 h-4 shrink-0" />}
                    <span>{pwdMsg.text}</span>
                  </div>
                )}

                <form onSubmit={handleChangePassword} className="space-y-4 text-xs font-medium">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                      Current Password
                    </label>
                    <input
                      type="password"
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter existing password"
                      className="w-full px-4 py-3 bg-secondary/40 border border-white/10 rounded-xl focus:border-primary focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                      New Password (min 10 chars)
                    </label>
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new strong password"
                      className="w-full px-4 py-3 bg-secondary/40 border border-white/10 rounded-xl focus:border-primary focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      required
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      placeholder="Repeat new password"
                      className="w-full px-4 py-3 bg-secondary/40 border border-white/10 rounded-xl focus:border-primary focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={pwdLoading}
                    className="w-full py-3.5 bg-primary text-primary-foreground font-black uppercase tracking-wider rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-primary/25 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    <KeyRound className="w-4 h-4" />
                    <span>{pwdLoading ? "Hashing & Saving..." : "Save New Password"}</span>
                  </button>
                </form>
              </div>

              {/* Security Audit Trail */}
              <div className="p-8 bg-secondary/20 rounded-3xl border border-white/5 space-y-6 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-display font-bold">Security Audit Log</h3>
                    <button
                      onClick={fetchAuditLogs}
                      className="text-xs text-primary font-bold hover:underline flex items-center gap-1"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Refresh</span>
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Real-time authentication events, failed attempts, and account locks.
                  </p>
                </div>

                <div className="bg-secondary/30 rounded-2xl border border-white/5 overflow-hidden flex-1 max-h-80 overflow-y-auto divide-y divide-white/5 text-xs">
                  {loadingLogs ? (
                    <div className="p-8 text-center text-muted-foreground">Loading audit logs...</div>
                  ) : auditLogs.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground space-y-2">
                      <ShieldCheck className="w-6 h-6 mx-auto text-emerald-400 opacity-60" />
                      <div>No security incidents or login attempts logged yet.</div>
                      <button
                        onClick={fetchAuditLogs}
                        className="text-primary underline text-xs"
                      >
                        Click to check logs
                      </button>
                    </div>
                  ) : (
                    auditLogs.map((log: any, idx: number) => (
                      <div key={idx} className="p-3.5 flex items-center justify-between">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                log.action === "LOGIN_SUCCESS"
                                  ? "bg-emerald-500/10 text-emerald-400"
                                  : log.action === "ACCOUNT_LOCKED"
                                  ? "bg-red-500/10 text-red-400"
                                  : "bg-amber-500/10 text-amber-400"
                              }`}
                            >
                              {log.action}
                            </span>
                            <span className="font-mono text-muted-foreground text-[11px]">
                              @{log.identifier}
                            </span>
                          </div>
                          <div className="text-[10px] text-muted-foreground">
                            IP: {log.ipAddress}
                          </div>
                        </div>
                        <div className="text-[10px] text-muted-foreground font-mono">
                          {log.createdAt ? new Date(log.createdAt).toLocaleTimeString() : ""}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="text-[11px] text-muted-foreground text-center">
                  Audit logs are immutable and stored in MongoDB.
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Floating Bulk Actions Bar */}
      <FloatingBulkBar
        selectedCount={selectedIds.length}
        activeStatus={activeStatus}
        onAction={handleBulkAction}
        onClear={() => setSelectedIds([])}
        onExport={handleExportSelected}
        isProcessing={isProcessingBulk}
      />

      {/* Poster Tuner Modal */}
      <PosterTunerModal
        isOpen={isPosterTunerOpen}
        onClose={() => {
          setIsPosterTunerOpen(false);
          setEditingPoster(null);
        }}
        onSave={handleSavePoster}
        initialPoster={editingPoster}
      />

      {/* Article Editor Modal */}
      {isEditorOpen && editingArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-4xl max-h-[90vh] bg-secondary/95 border border-white/10 rounded-[2.5rem] p-8 overflow-y-auto space-y-6 shadow-2xl">
            <h2 className="text-2xl font-display font-bold">
              {editingArticle._id ? "Edit Article" : "Compose New Article"}
            </h2>

            <div className="space-y-4">
              <input
                type="text"
                placeholder="Article Title"
                value={editingArticle.title || ""}
                onChange={(e) =>
                  setEditingArticle((prev) => ({ ...prev, title: e.target.value }))
                }
                className="w-full px-4 py-3 bg-secondary/50 border border-white/10 rounded-xl text-lg font-bold"
              />

              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Slug (e.g. faith-tech)"
                  value={editingArticle.slug || ""}
                  onChange={(e) =>
                    setEditingArticle((prev) => ({ ...prev, slug: e.target.value }))
                  }
                  className="w-full px-4 py-3 bg-secondary/50 border border-white/10 rounded-xl text-xs font-mono"
                />

                <select
                  value={editingArticle.category || "religion"}
                  onChange={(e) =>
                    setEditingArticle((prev) => ({
                      ...prev,
                      category: e.target.value as any,
                    }))
                  }
                  className="w-full px-4 py-3 bg-secondary/50 border border-white/10 rounded-xl text-xs font-bold"
                >
                  <option value="religion">Religion</option>
                  <option value="country">Country</option>
                  <option value="politics">Politics</option>
                  <option value="technology">Technology</option>
                  <option value="research">Research</option>
                  <option value="life">Life</option>
                </select>
              </div>

              <textarea
                rows={3}
                placeholder="Short Excerpt"
                value={editingArticle.excerpt || ""}
                onChange={(e) =>
                  setEditingArticle((prev) => ({ ...prev, excerpt: e.target.value }))
                }
                className="w-full px-4 py-3 bg-secondary/50 border border-white/10 rounded-xl text-xs"
              />

              <textarea
                rows={12}
                placeholder="Article Markdown Content..."
                value={editingArticle.content || ""}
                onChange={(e) =>
                  setEditingArticle((prev) => ({ ...prev, content: e.target.value }))
                }
                className="w-full px-4 py-3 bg-secondary/50 border border-white/10 rounded-xl font-mono text-xs"
              />
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-muted-foreground">
                <input
                  type="checkbox"
                  checked={editingArticle.status === "published" || editingArticle.published}
                  onChange={(e) =>
                    setEditingArticle((prev) => ({
                      ...prev,
                      status: e.target.checked ? "published" : "draft",
                      published: e.target.checked,
                    }))
                  }
                  className="w-4 h-4 rounded text-primary"
                />
                <span>Publish Immediately</span>
              </label>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsEditorOpen(false)}
                  className="px-6 py-2.5 rounded-xl text-xs font-bold hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveArticle}
                  className="px-6 py-2.5 bg-primary text-primary-foreground font-black text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-primary/25"
                >
                  Save Article
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Ingestion Preview Modal */}
      {conversionPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-4xl max-h-[90vh] bg-secondary/95 border border-white/10 rounded-[2.5rem] p-8 overflow-y-auto space-y-6 shadow-2xl">
            <h2 className="text-2xl font-display font-bold">Review Extracted Content</h2>
            <div className="space-y-4">
              <input
                type="text"
                value={conversionPreview.extracted.title}
                onChange={(e) =>
                  setConversionPreview((prev: any) => ({
                    ...prev,
                    extracted: { ...prev.extracted, title: e.target.value },
                  }))
                }
                className="w-full px-4 py-3 bg-secondary/50 border border-white/10 rounded-xl font-bold"
              />
              <textarea
                rows={10}
                value={conversionPreview.extracted.content}
                onChange={(e) =>
                  setConversionPreview((prev: any) => ({
                    ...prev,
                    extracted: { ...prev.extracted, content: e.target.value },
                  }))
                }
                className="w-full px-4 py-3 bg-secondary/50 border border-white/10 rounded-xl font-mono text-xs"
              />
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
              <button
                onClick={() => setConversionPreview(null)}
                className="px-6 py-2.5 rounded-xl text-xs font-bold hover:bg-white/5"
              >
                Discard
              </button>
              <button
                onClick={() => handleSaveConvertedArticle(false)}
                className="px-6 py-2.5 bg-secondary text-foreground rounded-xl text-xs font-bold"
              >
                Save as Draft
              </button>
              <button
                onClick={() => handleSaveConvertedArticle(true)}
                className="px-6 py-2.5 bg-primary text-primary-foreground font-bold rounded-xl text-xs"
              >
                Publish Directly
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
