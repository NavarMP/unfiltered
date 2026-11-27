import type { Metadata } from "next";
import { ThemeProvider } from "@/components/ThemeProvider";

export const metadata: Metadata = {
  title: "Admin Workstation | Unfiltered",
  description: "Secure Content Control & Administration Studio",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ThemeProvider defaultTheme="dark" enableSystem={false}>
      <div className="min-h-screen bg-background text-foreground antialiased selection:bg-primary/30 font-inter">
        {children}
      </div>
    </ThemeProvider>
  );
}
