"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import {
  Building2,
  ChevronDown,
  X,
  Loader2,
  Sparkles,
  Check,
  Search,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  getEmployersForRoleAndQuery,
  type EmployerEntry,
} from "@/lib/employers";

interface CompanyAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  jobTitle: string;
  presetCategory?: string;
  presetEmployers?: string[];
  aiCompanies: EmployerEntry[];
  isLoadingAiCompanies: boolean;
  onRefreshAiCompanies: (searchQuery?: string) => void;
}

function highlightMatch(text: string, query: string) {
  const q = query.trim();
  if (!q) return text;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <strong className="text-primary font-bold">
        {text.slice(idx, idx + q.length)}
      </strong>
      {text.slice(idx + q.length)}
    </>
  );
}

export function CompanyAutocomplete({
  value,
  onChange,
  jobTitle,
  presetCategory,
  presetEmployers,
  aiCompanies,
  isLoadingAiCompanies,
  onRefreshAiCompanies,
}: CompanyAutocompleteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const { matches, related, combined, detectedSector } = useMemo(
    () =>
      getEmployersForRoleAndQuery({
        jobTitle,
        query: value,
        aiCompanies,
        presetCategory,
        presetEmployers,
        limit: 30,
      }),
    [aiCompanies, jobTitle, presetCategory, presetEmployers, value]
  );

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setHighlightedIdx(0);
  }, [value, combined.length]);

  useEffect(() => {
    if (!isOpen) return;
    const el = optionRefs.current[highlightedIdx];
    if (el) {
      el.scrollIntoView({ block: "nearest" });
    }
  }, [highlightedIdx, isOpen]);

  const handleSelect = (name: string) => {
    onChange(name);
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      setIsOpen(true);
      return;
    }
    if (!isOpen) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIdx((prev) =>
        combined.length > 0 ? (prev + 1) % combined.length : 0
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIdx((prev) =>
        combined.length > 0 ? (prev - 1 + combined.length) % combined.length : 0
      );
    } else if (e.key === "Enter") {
      if (combined[highlightedIdx]) {
        e.preventDefault();
        handleSelect(combined[highlightedIdx].name);
      } else {
        setIsOpen(false);
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  const trimmedValue = value.trim();
  const exactMatchExists = combined.some(
    (e) => e.name.toLowerCase() === trimmedValue.toLowerCase()
  );

  const renderEmployerRow = (
    emp: EmployerEntry,
    flatIdx: number,
    shouldHighlight: boolean
  ) => {
    const isSelected = trimmedValue.toLowerCase() === emp.name.toLowerCase();
    const isActive = flatIdx === highlightedIdx;
    return (
      <button
        key={`${emp.name}-${flatIdx}`}
        ref={(el) => {
          optionRefs.current[flatIdx] = el;
        }}
        type="button"
        onMouseEnter={() => setHighlightedIdx(flatIdx)}
        onClick={() => handleSelect(emp.name)}
        className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs flex flex-col gap-0.5 transition-colors ${
          isActive ? "bg-primary/15 text-foreground" : "hover:bg-muted/70"
        }`}
      >
        <div className="flex items-center justify-between gap-2 w-full">
          <span className="flex items-center gap-1.5 min-w-0 truncate">
            {isSelected ? (
              <Check className="h-3.5 w-3.5 text-primary shrink-0" />
            ) : (
              <Building2 className="h-3 w-3 text-muted-foreground/70 shrink-0" />
            )}
            <span className="truncate font-medium">
              {shouldHighlight ? highlightMatch(emp.name, value) : emp.name}
            </span>
          </span>
          <Badge
            variant="secondary"
            className="text-[9px] px-1.5 py-0 font-normal shrink-0"
          >
            {emp.sector}
          </Badge>
        </div>
        {emp.whyRelevant && (
          <p className="text-[10px] text-muted-foreground pl-5 line-clamp-1">
            {emp.whyRelevant}
          </p>
        )}
      </button>
    );
  };

  return (
    <div ref={containerRef} className="relative w-full sm:w-[295px]">
      <div className="relative flex items-center">
        <Building2 className="h-3.5 w-3.5 text-primary absolute left-2.5 pointer-events-none" />
        <Input
          value={value}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search or pick a real employer (30)..."
          className="h-8 text-xs pl-8 pr-12 bg-background"
          role="combobox"
          aria-expanded={isOpen}
          aria-autocomplete="list"
        />
        <div className="absolute right-1.5 flex items-center gap-0.5">
          {value && (
            <button
              type="button"
              onClick={() => {
                onChange("");
                setIsOpen(true);
              }}
              className="p-0.5 text-muted-foreground hover:text-foreground"
              title="Clear employer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsOpen((o) => !o)}
            className="p-0.5 text-muted-foreground hover:text-foreground"
            title="Toggle real employers dropdown"
          >
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${
                isOpen ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {/* Autocomplete Dropdown Panel (~30 Real Employers: Matches + Industry-Related) */}
      {isOpen && (
        <div className="absolute left-0 right-0 sm:w-[375px] sm:right-0 sm:left-auto mt-1.5 z-50 rounded-lg border bg-popover text-popover-foreground shadow-xl overflow-hidden">
          {/* Sticky Dropdown Header */}
          <div className="flex items-center justify-between gap-2 px-3 py-2 border-b bg-muted/50 text-[11px]">
            <span className="font-medium text-muted-foreground flex items-center gap-1.5 truncate">
              <Search className="h-3 w-3 text-primary shrink-0" />
              {trimmedValue
                ? `${matches.length} matches • ${combined.length} total employers`
                : `Top ${combined.length} real employers (${detectedSector || jobTitle})`}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isLoadingAiCompanies}
              onClick={() => onRefreshAiCompanies(trimmedValue || undefined)}
              className="h-6 px-2 text-[10px] text-primary shrink-0"
              title="Ask AI to fetch 30 real employers tailored to this exact role or search"
            >
              {isLoadingAiCompanies ? (
                <>
                  <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                  Loading...
                </>
              ) : (
                <>
                  <Sparkles className="mr-1 h-3 w-3" />
                  AI Refresh 30
                </>
              )}
            </Button>
          </div>

          {/* Scrollable ~30 Employer Results */}
          <div className="max-h-80 overflow-y-auto p-1">
            {/* Option to use user's custom typed company if not an exact match */}
            {trimmedValue && !exactMatchExists && (
              <div className="flex items-center gap-1 px-1 pb-1 mb-1 border-b">
                <button
                  type="button"
                  onClick={() => handleSelect(trimmedValue)}
                  className="flex-1 min-w-0 text-left px-2 py-1.5 rounded-md text-xs hover:bg-primary/10 flex items-center justify-between gap-2"
                >
                  <span className="truncate">
                    Use:{" "}
                    <strong className="text-primary">
                      &ldquo;{trimmedValue}&rdquo;
                    </strong>
                  </span>
                  <Badge variant="outline" className="text-[9px] shrink-0">
                    Custom
                  </Badge>
                </button>
                {matches.length === 0 && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 px-2 text-[10px] shrink-0"
                    disabled={isLoadingAiCompanies}
                    onClick={() => onRefreshAiCompanies(trimmedValue)}
                  >
                    <Sparkles className="mr-1 h-3 w-3 text-primary" />
                    AI Search
                  </Button>
                )}
              </div>
            )}

            {/* Option to clear / keep generic */}
            {trimmedValue && (
              <button
                type="button"
                onClick={() => handleSelect("")}
                className="w-full text-left px-2.5 py-1.5 rounded-md text-[11px] text-muted-foreground hover:bg-muted flex items-center justify-between mb-1"
              >
                <span>General role prep (no specific company)</span>
              </button>
            )}

            {/* Group 1: Matching Employers when typing */}
            {trimmedValue && matches.length > 0 && (
              <div>
                <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary flex items-center justify-between">
                  <span>Matching &ldquo;{trimmedValue}&rdquo;</span>
                  <span>{matches.length}</span>
                </div>
                {matches.map((emp, idx) => renderEmployerRow(emp, idx, true))}
              </div>
            )}

            {/* Empty match hint (while still showing industry-related below) */}
            {trimmedValue && matches.length === 0 && (
              <div className="px-2.5 py-1.5 text-[11px] text-muted-foreground">
                No local directory match for &ldquo;{trimmedValue}&rdquo; — click{" "}
                <strong>AI Search</strong> above or pick an industry employer below.
              </div>
            )}

            {/* Group 2: Industry-Related Real Employers (pads list to ~30 total) */}
            {related.length > 0 && (
              <div className={trimmedValue && matches.length > 0 ? "mt-1.5 pt-1.5 border-t" : ""}>
                <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
                  <span className="truncate">
                    {trimmedValue
                      ? `Industry-Related (${detectedSector || jobTitle})`
                      : `Top Employers — ${detectedSector || jobTitle}`}
                  </span>
                  <span className="shrink-0 ml-2">{related.length}</span>
                </div>
                {related.map((emp, idx) =>
                  renderEmployerRow(emp, matches.length + idx, false)
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
