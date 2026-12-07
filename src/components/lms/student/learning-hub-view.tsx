"use client";

import * as React from "react";
import {
  BookOpen,
  Calculator,
  Clock,
  Compass,
  Languages,
  Search,
  Sparkles,
} from "lucide-react";
import { LearningModuleItem } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { LmsPageHeader } from "@/components/lms/lms-page-header";
import { StatusBanner } from "@/components/lms/status-banner";
import { TextareaField } from "@/components/lms/form-fields";
import { cn } from "@/lib/utils";

export interface LearningHubViewProps {
  hubType: "learning" | "languages" | "math";
  badge: string;
  title: string;
  description: string;
  ctaLabel: string;
  aiEndpointHint: string;
  initialModules: LearningModuleItem[];
}

export function LearningHubView({
  hubType,
  badge,
  title,
  description,
  ctaLabel,
  aiEndpointHint,
  initialModules,
}: LearningHubViewProps) {
  const [modules, setModules] = React.useState<LearningModuleItem[]>(initialModules);
  const [selectedCategory, setSelectedCategory] = React.useState("ALL");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [activeModule, setActiveModule] = React.useState<LearningModuleItem | null>(null);
  const [promptInput, setPromptInput] = React.useState("");
  const [banner, setBanner] = React.useState<string | null>(null);

  const categories = React.useMemo(() => {
    const unique = Array.from(new Set(modules.map((m) => m.category)));
    return ["ALL", ...unique];
  }, [modules]);

  const filtered = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return modules.filter((m) => {
      if (selectedCategory !== "ALL" && m.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.subtitle.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q)
      );
    });
  }, [modules, selectedCategory, searchQuery]);

  const HubIcon =
    hubType === "languages"
      ? Languages
      : hubType === "math"
      ? Calculator
      : Compass;

  const openModuleWorkspace = (mod: LearningModuleItem) => {
    setActiveModule(mod);
    setPromptInput(mod.samplePrompt);
  };

  const handleMarkProgress = (modId: string) => {
    setModules((prev) =>
      prev.map((m) =>
        m.id === modId ? { ...m, progress: Math.min(100, m.progress + 15) } : m
      )
    );
    setBanner("Progress saved! Ready for Member 5 AI Tutor session.");
    setActiveModule(null);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <LmsPageHeader
        badge={badge}
        title={title}
        description={description}
        backHref="/student/dashboard"
      />

      {banner && (
        <StatusBanner
          type="success"
          message={banner}
          onDismiss={() => setBanner(null)}
        />
      )}

      {/* Filter Pills + Search */}
      <div className="rounded-2xl border border-[#E6D9D4] bg-white p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                "rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer",
                selectedCategory === cat
                  ? "bg-[#12324D] text-white"
                  : "bg-[#FAF7F3] text-[#12324D] hover:bg-[#F8DDD9]/70"
              )}
            >
              {cat === "ALL" ? "All Topics" : cat}
            </button>
          ))}
        </div>

        <div className="w-full lg:w-72">
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search modules..."
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>
      </div>

      {/* Modules Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={HubIcon}
          title="No topic modules found"
          description="Try selecting another topic category or clearing the search box."
          actionLabel="Show All Modules"
          onAction={() => {
            setSelectedCategory("ALL");
            setSearchQuery("");
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((mod) => (
            <Card key={mod.id} className="flex flex-col justify-between">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="terracotta" size="sm">
                    {mod.category}
                  </Badge>
                  <Badge variant="outline" size="sm">
                    {mod.level}
                  </Badge>
                </div>

                <CardTitle className="mt-3 text-lg">{mod.title}</CardTitle>
                <p className="text-xs text-[#64748B] leading-relaxed mt-1">
                  {mod.subtitle}
                </p>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="flex items-center gap-4 text-xs text-[#64748B]">
                  <span className="inline-flex items-center gap-1">
                    <BookOpen className="h-3.5 w-3.5 text-[#2C5D7D]" />
                    {mod.lessonsCount} Lessons
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-[#C75A4B]" />
                    {mod.duration}
                  </span>
                </div>

                {/* Progress Indicator */}
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold text-[#12324D] mb-1.5">
                    <span>Module Progress</span>
                    <span className="text-[#C75A4B]">{mod.progress}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#E6D9D4] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#C75A4B] transition-all"
                      style={{ width: `${mod.progress}%` }}
                    />
                  </div>
                </div>

                <ul className="space-y-1.5 pt-1">
                  {mod.highlights.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-center gap-2 text-xs text-[#1F2328]"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[#2C5D7D] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter className="pt-4 border-t border-[#FAF7F3]">
                <Button
                  type="button"
                  className="w-full"
                  leftIcon={<Sparkles className="h-4 w-4" />}
                  onClick={() => openModuleWorkspace(mod)}
                >
                  {ctaLabel}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* AI-Ready Practice Workspace Modal */}
      <Dialog
        open={Boolean(activeModule)}
        onOpenChange={(open) => {
          if (!open) setActiveModule(null);
        }}
      >
        <DialogContent className="max-w-xl">
          {activeModule && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2">
                  <Badge variant="terracotta" size="sm">
                    {activeModule.category}
                  </Badge>
                  <Badge variant="blue" size="sm">
                    AI Integration Ready
                  </Badge>
                </div>
                <DialogTitle className="pt-2">{activeModule.title}</DialogTitle>
                <DialogDescription>{activeModule.subtitle}</DialogDescription>
              </DialogHeader>

              <div className="mt-4 space-y-4">
                <TextareaField
                  label="Practice Prompt / Problem Statement"
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  helperText={`Connects to ${aiEndpointHint} (Member 5 AI Learning Engine).`}
                />

                <div className="rounded-2xl border border-dashed border-[#E6D9D4] bg-[#FAF7F3] p-4 text-xs text-[#556579] space-y-1.5">
                  <p className="font-bold text-[#12324D]">
                    Pedagogical Walkthrough Contract
                  </p>
                  <p>
                    Prompts from this module send only grade-level context and question text
                    (zero student PII) to the server-side AI route handler.
                  </p>
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActiveModule(null)}
                >
                  Close
                </Button>
                <Button
                  type="button"
                  variant="navy"
                  leftIcon={<Sparkles className="h-4 w-4" />}
                  onClick={() => handleMarkProgress(activeModule.id)}
                >
                  Complete Practice Step
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
