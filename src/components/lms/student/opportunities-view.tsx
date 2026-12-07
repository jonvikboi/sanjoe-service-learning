"use client";

import * as React from "react";
import { Award, Calendar, CheckCircle2, MapPin, Search, Sparkles } from "lucide-react";
import { OpportunityItem } from "@/types";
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
import { cn } from "@/lib/utils";

const CATEGORIES = ["ALL", "Competition", "Olympiad", "Workshop", "Scholarship"] as const;

export function StudentOpportunitiesView({
  initialOpportunities,
}: {
  initialOpportunities: OpportunityItem[];
}) {
  const [selectedCategory, setSelectedCategory] = React.useState<string>("ALL");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [detailItem, setDetailItem] = React.useState<OpportunityItem | null>(null);
  const [savedIds, setSavedIds] = React.useState<string[]>([]);
  const [banner, setBanner] = React.useState<string | null>(null);

  const filtered = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return initialOpportunities.filter((item) => {
      if (selectedCategory !== "ALL" && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.organizer.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [initialOpportunities, selectedCategory, searchQuery]);

  const handleBookmark = (item: OpportunityItem) => {
    setSavedIds((prev) =>
      prev.includes(item.id) ? prev : [...prev, item.id]
    );
    setBanner(`Saved "${item.title}" to your interest list.`);
    setDetailItem(null);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <LmsPageHeader
        badge="Career Corner & Scholarships"
        title="Competitions, Olympiads & Workshops"
        description="Explore verified school-level scholarships, science Olympiads, and weekend STEM workshops curated by faculty."
        backHref="/student/dashboard"
      />

      {banner && (
        <StatusBanner
          type="success"
          message={banner}
          onDismiss={() => setBanner(null)}
        />
      )}

      {/* Category Filter + Search */}
      <div className="rounded-2xl border border-[#E6D9D4] bg-white p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => (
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
              {cat === "ALL" ? "All Opportunities" : cat}
            </button>
          ))}
        </div>

        <div className="w-full lg:w-72">
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search scholarships or events..."
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No opportunities match your filter"
          description="Try switching categories or clearing your search input."
          actionLabel="Show All"
          onAction={() => {
            setSelectedCategory("ALL");
            setSearchQuery("");
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((item) => {
            const isSaved = savedIds.includes(item.id);
            return (
              <Card key={item.id} className="flex flex-col justify-between">
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="navy" size="sm">
                        {item.category}
                      </Badge>
                      <Badge
                        variant={item.status === "CLOSING_SOON" ? "terracotta" : "success"}
                        size="sm"
                        dot
                      >
                        Due: {item.deadline}
                      </Badge>
                    </div>
                    {isSaved && (
                      <Badge variant="pink" size="sm">
                        Saved
                      </Badge>
                    )}
                  </div>

                  <CardTitle className="mt-3 text-lg">{item.title}</CardTitle>
                  <p className="text-xs font-medium text-[#2C5D7D] mt-1">
                    {item.organizer}
                  </p>
                </CardHeader>

                <CardContent className="space-y-3">
                  <p className="text-xs sm:text-sm text-[#556579] leading-relaxed">
                    {item.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#64748B] pt-1">
                    <span className="inline-flex items-center gap-1">
                      <Award className="h-3.5 w-3.5 text-[#C75A4B]" />
                      {item.eligibility}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#2C5D7D]" />
                      {item.mode}
                    </span>
                  </div>
                </CardContent>

                <CardFooter className="pt-4 border-t border-[#FAF7F3] flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#12324D]">
                    {item.badge}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setDetailItem(item)}
                  >
                    View Details &amp; Apply
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      {/* Opportunity Detail Modal */}
      <Dialog
        open={Boolean(detailItem)}
        onOpenChange={(open) => {
          if (!open) setDetailItem(null);
        }}
      >
        <DialogContent className="max-w-lg">
          {detailItem && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="navy" size="sm">
                    {detailItem.category}
                  </Badge>
                  <Badge variant="terracotta" size="sm">
                    Deadline: {detailItem.deadline}
                  </Badge>
                </div>
                <DialogTitle className="pt-2">{detailItem.title}</DialogTitle>
                <DialogDescription>{detailItem.organizer}</DialogDescription>
              </DialogHeader>

              <div className="mt-4 space-y-4 text-sm">
                <p className="text-xs sm:text-sm text-[#1F2328] leading-relaxed">
                  {detailItem.description}
                </p>

                <div className="rounded-2xl border border-[#E6D9D4] bg-[#FAF7F3] p-4 space-y-2 text-xs">
                  <div className="flex items-center gap-2 font-semibold text-[#12324D]">
                    <Calendar className="h-3.5 w-3.5 text-[#C75A4B]" />
                    <span>Eligibility: {detailItem.eligibility}</span>
                  </div>
                  <p className="font-bold uppercase tracking-wider text-[#2C5D7D] pt-2">
                    How to Participate
                  </p>
                  <ul className="space-y-1.5">
                    {detailItem.stepsToApply.map((step, i) => (
                      <li key={i} className="flex items-start gap-2 text-[#1F2328]">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDetailItem(null)}
                >
                  Close
                </Button>
                <Button type="button" onClick={() => handleBookmark(detailItem)}>
                  Express Interest / Save
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
