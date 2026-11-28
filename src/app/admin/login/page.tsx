"use client";

import { useState, useEffect } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, Lock, User, ArrowRight, AlertCircle, Loader2 } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState<"connecting" | "verifying" | "handshake">("connecting");
  const [longWaitNotice, setLongWaitNotice] = useState(false);

  useEffect(() => {
    let t1: NodeJS.Timeout;
    let t2: NodeJS.Timeout;
    let t3: NodeJS.Timeout;

    if (loading) {
      setLoadingStage("connecting");
      setLongWaitNotice(false);

      t1 = setTimeout(() => {
        setLoadingStage("verifying");
      }, 1200);

      t2 = setTimeout(() => {
        setLoadingStage("handshake");
      }, 3500);

      t3 = setTimeout(() => {
        setLongWaitNotice(true);
      }, 5000);
    } else {
      setLongWaitNotice(false);
    }

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [loading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await signIn("credentials", {
        username: username.trim(),
        password,
        redirect: false,
      });

      if (res?.error) {
        setError(res.error);
      } else {
        router.push("/admin");
        router.refresh();
      }
    } catch (err: any) {
      setError("An unexpected authentication error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const getLoadingText = () => {
    switch (loadingStage) {
      case "connecting":
        return "Connecting to Database...";
      case "verifying":
        return "Verifying Credentials...";
      case "handshake":
        return "Authorizing Workstation...";
      default:
        return "Authenticating...";
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md p-8 md:p-10 bg-secondary/30 backdrop-blur-2xl rounded-[2.5rem] border border-white/10 shadow-2xl space-y-8 relative overflow-hidden"
      >
        {/* Glow ambient background */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

        <div className="text-center space-y-3">
          <div className="w-16 h-16 mx-auto rounded-3xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-lg shadow-primary/20">
            <Shield className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-display font-black tracking-tight text-foreground">Admin Gate</h1>
          <p className="text-xs text-muted-foreground">
            Dynamic database authentication with bcrypt salted verification.
          </p>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-destructive/10 border border-destructive/20 rounded-2xl flex flex-col gap-2 text-destructive text-xs"
          >
            <div className="flex items-center gap-2 font-bold">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Authentication Notice</span>
            </div>
            <p className="leading-relaxed opacity-90">{error}</p>
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Username or Email
            </label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                required
                disabled={loading}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username or email"
                className="w-full pl-11 pr-4 py-3.5 bg-background/50 border border-white/10 rounded-2xl text-xs focus:outline-none focus:border-primary transition-colors font-medium text-foreground disabled:opacity-50"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="password"
                required
                disabled={loading}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full pl-11 pr-4 py-3.5 bg-background/50 border border-white/10 rounded-2xl text-xs focus:outline-none focus:border-primary transition-colors font-medium text-foreground disabled:opacity-50"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-primary/25 disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span>{getLoadingText()}</span>
              </>
            ) : (
              <>
                <span>Unlock Workstation</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <AnimatePresence>
            {longWaitNotice && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="text-[11px] text-amber-500/90 text-center leading-normal"
              >
                Database connection taking longer than expected. Resolving cluster handshake...
              </motion.div>
            )}
          </AnimatePresence>
        </form>

        <div className="pt-2 border-t border-white/5 text-center text-[11px] text-muted-foreground">
          Protected by sliding-window rate limiting & brute-force account lockout.
        </div>
      </motion.div>
    </div>
  );
}
