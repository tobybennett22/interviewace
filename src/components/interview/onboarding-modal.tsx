"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Briefcase,
  Building2,
  FileText,
  Radio,
  Compass,
  BookOpen,
  ShieldCheck,
  Loader2,
  ClipboardPaste,
  LogIn,
  ArrowRight,
  Mic,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { JOB_ROLE_PRESETS } from "@/lib/job-roles";
import type { ActiveTab } from "@/components/interview/header";

export interface OnboardingSubmission {
  mode: "preset" | "custom" | "posting";
  presetId?: string;
  customJobTitle?: string;
  rawPostingText?: string;
  companyName?: string;
  startingTab: ActiveTab;
}

interface OnboardingModalProps {
  open: boolean;
  defaultStartingTab?: ActiveTab;
  isSubmitting: boolean;
  isSignedIn: boolean;
  onComplete: (submission: OnboardingSubmission) => Promise<void>;
  onSkip: () => void;
  onOpenSignIn: () => void;
}

const POPULAR_QUICK_ROLES = [
  { label: "Registered Nurse", presetId: "registered-nurse" },
  { label: "Project & Ops Manager", presetId: "project-operations-manager" },
  { label: "Financial Analyst", presetId: "financial-analyst-accountant" },
  { label: "Sales Executive", presetId: "sales-account-executive" },
  { label: "Teacher / Educator", presetId: "teacher-educator" },
  { label: "Retail / Hospitality Mgr", presetId: "retail-hospitality-manager" },
  { label: "Software / IT Engineer", presetId: "software-it-engineer" },
  { label: "Skilled Trades / Tech", presetId: "skilled-trades-technician" },
];

export function OnboardingModal({
  open,
  defaultStartingTab = "interview",
  isSubmitting,
  isSignedIn,
  onComplete,
  onSkip,
  onOpenSignIn,
}: OnboardingModalProps) {
  const [inputMode, setInputMode] = useState<"role" | "posting">("role");
  const [typedRole, setTypedRole] = useState("");
  const [selectedPresetId, setSelectedPresetId] = useState<string>("");
  const [rawPosting, setRawPosting] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [startingTab, setStartingTab] = useState<ActiveTab>(
    defaultStartingTab === "history" ? "interview" : defaultStartingTab
  );

  const canSubmit =
    inputMode === "posting"
      ? rawPosting.trim().length >= 15
      : typedRole.trim().length > 0 || selectedPresetId.length > 0;

  const handleQuickChip = (presetId: string, label: string) => {
    setSelectedPresetId(presetId);
    setTypedRole(label);
    setInputMode("role");
  };

  const handlePresetDropdown = (presetId: string) => {
    setSelectedPresetId(presetId);
    const preset = JOB_ROLE_PRESETS.find((r) => r.id === presetId);
    if (preset) {
      setTypedRole(preset.title);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || isSubmitting) return;

    if (inputMode === "posting") {
      await onComplete({
        mode: "posting",
        rawPostingText: rawPosting.trim(),
        companyName: companyName.trim() || undefined,
        startingTab,
      });
      return;
    }

    const matchedPreset = JOB_ROLE_PRESETS.find(
      (r) =>
        r.id === selectedPresetId &&
        r.title.toLowerCase() === typedRole.trim().toLowerCase()
    );

    if (matchedPreset) {
      await onComplete({
        mode: "preset",
        presetId: matchedPreset.id,
        companyName: companyName.trim() || undefined,
        startingTab,
      });
    } else if (typedRole.trim()) {
      await onComplete({
        mode: "custom",
        customJobTitle: typedRole.trim(),
        companyName: companyName.trim() || undefined,
        startingTab,
      });
    } else if (selectedPresetId) {
      await onComplete({
        mode: "preset",
        presetId: selectedPresetId,
        companyName: companyName.trim() || undefined,
        startingTab,
      });
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !isSubmitting) {
          onSkip();
        }
      }}
    >
      <DialogContent className="sm:max-w-xl max-h-[92vh] overflow-y-auto p-5 sm:p-6">
        <DialogHeader className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 pr-6">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-primary/15 text-primary">
                <Sparkles className="h-5 w-5" />
              </div>
              <DialogTitle className="text-lg sm:text-xl font-bold">
                Welcome to InterviewAce
              </DialogTitle>
            </div>
            {!isSignedIn && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 text-xs text-primary px-2"
                onClick={onOpenSignIn}
              >
                <LogIn className="mr-1 h-3.5 w-3.5" />
                Sign In
              </Button>
            )}
          </div>
          <DialogDescription className="text-xs sm:text-sm">
            Tell us what role you&apos;re targeting so we can tailor your CV
            review, prep brief, and live interview questions from the start.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          {/* Mode Switch: Type/Pick a Job Role vs Paste Full Job Ad */}
          <div className="flex items-center gap-1.5 bg-muted p-1 rounded-lg">
            <button
              type="button"
              onClick={() => setInputMode("role")}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md text-xs font-medium transition-colors ${
                inputMode === "role"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Briefcase className="h-3.5 w-3.5 text-primary" />
              Enter or Pick a Job Role
            </button>
            <button
              type="button"
              onClick={() => setInputMode("posting")}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md text-xs font-medium transition-colors ${
                inputMode === "posting"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <ClipboardPaste className="h-3.5 w-3.5 text-primary" />
              Paste a Full Job Ad
            </button>
          </div>

          {inputMode === "role" ? (
            <div className="space-y-3">
              <div className="grid sm:grid-cols-12 gap-2.5">
                <div className="sm:col-span-7 space-y-1">
                  <Label htmlFor="onboard-role" className="text-xs font-semibold">
                    Target Job Title / Career Path *
                  </Label>
                  <Input
                    id="onboard-role"
                    autoFocus
                    value={typedRole}
                    onChange={(e) => {
                      setTypedRole(e.target.value);
                      setSelectedPresetId("");
                    }}
                    placeholder="e.g. Pediatric Nurse, Chef, Accountant, Teacher..."
                    className="h-9 text-sm"
                  />
                </div>
                <div className="sm:col-span-5 space-y-1">
                  <Label
                    htmlFor="onboard-company"
                    className="text-xs font-semibold flex items-center gap-1"
                  >
                    <Building2 className="h-3 w-3 text-muted-foreground" />
                    Company (Optional)
                  </Label>
                  <Input
                    id="onboard-company"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. NHS, Tesco, Acme..."
                    className="h-9 text-sm"
                  />
                </div>
              </div>

              {/* Popular Multi-Industry Quick Chips */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-medium text-muted-foreground">
                  Popular career paths (or browse all in dropdown below):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {POPULAR_QUICK_ROLES.map((item) => {
                    const active = selectedPresetId === item.presetId;
                    return (
                      <Badge
                        key={item.presetId}
                        variant={active ? "default" : "outline"}
                        onClick={() => handleQuickChip(item.presetId, item.label)}
                        className="cursor-pointer text-[11px] px-2 py-0.5 hover:border-primary/60 transition-colors"
                      >
                        {item.label}
                      </Badge>
                    );
                  })}
                </div>
              </div>

              {/* Full Preset Dropdown */}
              <div className="space-y-1">
                <Select
                  value={selectedPresetId}
                  onValueChange={handlePresetDropdown}
                >
                  <SelectTrigger className="h-8 text-xs bg-muted/30">
                    <SelectValue placeholder="Or browse all career presets by industry..." />
                  </SelectTrigger>
                  <SelectContent>
                    {JOB_ROLE_PRESETS.map((role) => (
                      <SelectItem
                        key={role.id}
                        value={role.id}
                        className="text-xs"
                      >
                        <span className="font-medium">{role.title}</span>{" "}
                        <span className="text-muted-foreground">
                          ({role.category})
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="onboard-posting" className="text-xs font-semibold">
                Paste Job Description / Listing *
              </Label>
              <Textarea
                id="onboard-posting"
                rows={5}
                value={rawPosting}
                onChange={(e) => setRawPosting(e.target.value)}
                placeholder="Paste the job advert from Indeed, LinkedIn, NHS Jobs, etc. — we'll extract the job title, company, must-have skills, and tailored questions automatically..."
                className="text-xs"
              />
            </div>
          )}

          {/* Choose Starting Goal */}
          <div className="space-y-1.5 pt-1">
            <Label className="text-xs font-semibold">
              What would you like to do first?
            </Label>
            <div className="grid sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setStartingTab("interview")}
                className={`p-2.5 rounded-lg border text-left transition-all ${
                  startingTab === "interview"
                    ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                    : "bg-card hover:bg-muted/50"
                }`}
              >
                <Radio className="h-4 w-4 text-primary mb-1" />
                <p className="text-xs font-semibold">Practice Interview</p>
                <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">
                  Mock rounds, STAR grading &amp; live teleprompter
                </p>
              </button>

              <button
                type="button"
                onClick={() => setStartingTab("cv-reviewer")}
                className={`p-2.5 rounded-lg border text-left transition-all ${
                  startingTab === "cv-reviewer"
                    ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                    : "bg-card hover:bg-muted/50"
                }`}
              >
                <FileText className="h-4 w-4 text-primary mb-1" />
                <p className="text-xs font-semibold">Tailor My CV</p>
                <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">
                  Upload PDF/DOCX, 2-page PDF export &amp; cover letter
                </p>
              </button>

              <button
                type="button"
                onClick={() => setStartingTab("prep-brief")}
                className={`p-2.5 rounded-lg border text-left transition-all ${
                  startingTab === "prep-brief"
                    ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                    : "bg-card hover:bg-muted/50"
                }`}
              >
                <Compass className="h-4 w-4 text-primary mb-1" />
                <p className="text-xs font-semibold">Prep Cheat Sheet</p>
                <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">
                  Smart questions to ask, pain points &amp; salary tips
                </p>
              </button>

              <button
                type="button"
                onClick={() => setStartingTab("classic-questions")}
                className={`p-2.5 rounded-lg border text-left transition-all ${
                  startingTab === "classic-questions"
                    ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                    : "bg-card hover:bg-muted/50"
                }`}
              >
                <BookOpen className="h-4 w-4 text-primary mb-1" />
                <p className="text-xs font-semibold">35 Classic Q&amp;As</p>
                <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">
                  Best answers for weakness, strength &amp; curveballs
                </p>
              </button>
            </div>
          </div>

          {/* Privacy, Audio & Storage Transparency Box */}
          <div className="p-3 rounded-lg bg-muted/40 border text-[11px] text-muted-foreground space-y-1.5 leading-relaxed">
            <div className="flex items-center gap-1.5 font-semibold text-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-primary shrink-0" />
              Your Privacy &amp; Audio Controls
            </div>
            <p className="flex items-start gap-1.5">
              <Mic className="h-3 w-3 text-primary shrink-0 mt-0.5" />
              <span>
                Microphone &amp; tab audio stay <strong>off</strong> until you
                explicitly start them. CVs and answers are used only for your AI
                coaching; guest data stays in your browser, or sign in to sync
                privately to your account.
              </span>
            </p>
            <p>
              By continuing, you acknowledge our{" "}
              <Link
                href="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary font-semibold underline hover:opacity-80"
              >
                Privacy Policy &amp; Data Handling Notice
              </Link>
              .
            </p>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-xs text-muted-foreground"
              disabled={isSubmitting}
              onClick={onSkip}
            >
              Skip for now
            </Button>
            <Button
              type="submit"
              size="sm"
              className="h-9 px-4 text-xs font-semibold"
              disabled={!canSubmit || isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  Tailoring Workspace for Your Role...
                </>
              ) : (
                <>
                  Personalize &amp; Get Started
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
