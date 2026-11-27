"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  CheckSquare,
  Eye,
  EyeOff,
  Archive,
  Trash2,
  RotateCcw,
  Download,
  X,
  AlertTriangle,
} from "lucide-react";
import { BulkActionType, ContentStatus } from "@/types";

interface FloatingBulkBarProps {
  selectedCount: number;
  activeStatus: ContentStatus | "all";
  onAction: (action: BulkActionType) => void;
  onClear: () => void;
  onExport: () => void;
  isProcessing?: boolean;
}

export default function FloatingBulkBar({
  selectedCount,
  activeStatus,
  onAction,
  onClear,
  onExport,
  isProcessing = false,
}: FloatingBulkBarProps) {
  if (selectedCount === 0) return null;

  const isBinView = activeStatus === "bin";

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 50, scale: 0.95 }}
        className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-6 py-4 bg-background/90 backdrop-blur-2xl border border-white/15 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] text-foreground max-w-[95vw] overflow-x-auto"
      >
        {/* Selection Count Pill */}
        <div className="flex items-center gap-2 pr-4 border-r border-white/10 shrink-0">
          <div className="w-6 h-6 rounded-lg bg-primary/20 text-primary flex items-center justify-center font-bold text-xs">
            {selectedCount}
          </div>
          <span className="text-xs font-bold text-muted-foreground whitespace-nowrap">
            Selected
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          {!isBinView ? (
            <>
              <button
                onClick={() => onAction("publish")}
                disabled={isProcessing}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 rounded-xl text-xs font-bold transition-colors disabled:opacity-50"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Publish</span>
              </button>

              <button
                onClick={() => onAction("unpublish")}
                disabled={isProcessing}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 rounded-xl text-xs font-bold transition-colors disabled:opacity-50"
              >
                <EyeOff className="w-3.5 h-3.5" />
                <span>Draft</span>
              </button>

              <button
                onClick={() => onAction("archive")}
                disabled={isProcessing}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/20 rounded-xl text-xs font-bold transition-colors disabled:opacity-50"
              >
                <Archive className="w-3.5 h-3.5" />
                <span>Archive</span>
              </button>

              <button
                onClick={() => onAction("bin")}
                disabled={isProcessing}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 rounded-xl text-xs font-bold transition-colors disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Move to Bin</span>
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => onAction("restore")}
                disabled={isProcessing}
                className="flex items-center gap-1.5 px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 rounded-xl text-xs font-bold transition-colors disabled:opacity-50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore Selected</span>
              </button>

              <button
                onClick={() => {
                  if (
                    confirm(
                      `Permanently delete ${selectedCount} selected item(s)? This action CANNOT be undone!`
                    )
                  ) {
                    onAction("deletePermanent");
                  }
                }}
                disabled={isProcessing}
                className="flex items-center gap-1.5 px-4 py-2 bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-xl text-xs font-bold transition-colors disabled:opacity-50"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Delete Permanently</span>
              </button>
            </>
          )}

          <button
            onClick={onExport}
            disabled={isProcessing}
            title="Export Selected Data"
            className="flex items-center gap-1.5 px-3.5 py-2 bg-secondary/50 hover:bg-secondary text-foreground border border-white/10 rounded-xl text-xs font-bold transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export</span>
          </button>
        </div>

        {/* Clear selection */}
        <button
          onClick={onClear}
          title="Deselect All"
          className="p-2 text-muted-foreground hover:text-foreground rounded-xl transition-colors ml-2"
        >
          <X className="w-4 h-4" />
        </button>
      </motion.div>
    </AnimatePresence>
  );
}
