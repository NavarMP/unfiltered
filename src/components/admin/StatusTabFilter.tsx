"use client";

import { ContentStatus, StatusCounts } from "@/types";

interface StatusTabFilterProps {
  activeStatus: ContentStatus | "all";
  onChange: (status: ContentStatus | "all") => void;
  counts: StatusCounts;
}

export default function StatusTabFilter({
  activeStatus,
  onChange,
  counts,
}: StatusTabFilterProps) {
  const tabs: {
    id: ContentStatus | "all";
    label: string;
    count: number;
    color: string;
  }[] = [
    { id: "all", label: "All Items", count: counts.all, color: "text-foreground" },
    { id: "published", label: "Published", count: counts.published, color: "text-emerald-400" },
    { id: "draft", label: "Drafts", count: counts.draft, color: "text-amber-400" },
    { id: "archived", label: "Archived", count: counts.archived, color: "text-purple-400" },
    { id: "bin", label: "Recycle Bin", count: counts.bin, color: "text-rose-400" },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2 p-1.5 bg-secondary/30 backdrop-blur-xl border border-white/10 rounded-2xl w-fit">
      {tabs.map((tab) => {
        const isActive = activeStatus === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${
              isActive
                ? "bg-primary text-primary-foreground shadow-md shadow-primary/20 scale-[1.02]"
                : "text-muted-foreground hover:text-foreground hover:bg-white/5"
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-black tracking-tight ${
                isActive
                  ? "bg-primary-foreground/20 text-primary-foreground"
                  : "bg-white/10 text-muted-foreground"
              }`}
            >
              {tab.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
