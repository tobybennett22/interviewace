"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Mic,
  MicOff,
  Settings,
  Sparkles,
  FileText,
  Radio,
  CheckCircle2,
  Briefcase,
  Wand2,
  Loader2,
  Moon,
  Sun,
  Eye,
  EyeOff,
  History,
  ClipboardPaste,
  ChevronDown,
  Compass,
  BookOpen,
  ShieldCheck,
  Share2,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { User } from "firebase/auth";
import { JOB_ROLE_PRESETS } from "@/lib/job-roles";
import { AuthControl } from "@/components/interview/auth-dialog";

export type ActiveTab =
  | "interview"
  | "cv-reviewer"
  | "prep-brief"
  | "classic-questions"
  | "history";

interface HeaderProps {
  isInterviewing: boolean;
  onToggleInterview: () => void;
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  selectedJobId: string;
  jobTitle: string;
  companyName: string;
  userProfile: string;
  userSkills: string[];
  jobDescription: string;
  mustHaveRequirements: string[];
  isCvSynced: boolean;
  isGeneratingJobProfile: boolean;
  isParsingPosting: boolean;
  savedSessionCount: number;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  prompterMode: boolean;
  onTogglePrompterMode: () => void;
  onCopyShareLink: () => void;
  user: User | null;
  isAuthLoading: boolean;
  isSyncingCloud: boolean;
  isAuthDialogOpen: boolean;
  onAuthDialogOpenChange: (open: boolean) => void;
  onSelectJobPreset: (jobId: string) => void;
  onGenerateCustomJob: (customTitle: string) => void;
  onImportJobPosting: (rawText: string) => Promise<void>;
  onOpenOnboarding: () => void;
  onUpdateContext: (data: {
    jobTitle?: string;
    companyName?: string;
    userProfile?: string;
    userSkills?: string[];
    jobDescription?: string;
  }) => void;
}

export function Header({
  isInterviewing,
  onToggleInterview,
  activeTab,
  onTabChange,
  selectedJobId,
  jobTitle,
  companyName,
  userProfile,
  userSkills,
  jobDescription,
  mustHaveRequirements,
  isCvSynced,
  isGeneratingJobProfile,
  isParsingPosting,
  savedSessionCount,
  darkMode,
  onToggleDarkMode,
  prompterMode,
  onTogglePrompterMode,
  onCopyShareLink,
  user,
  isAuthLoading,
  isSyncingCloud,
  isAuthDialogOpen,
  onAuthDialogOpenChange,
  onSelectJobPreset,
  onGenerateCustomJob,
  onImportJobPosting,
  onOpenOnboarding,
  onUpdateContext,
}: HeaderProps) {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isJobPopoverOpen, setIsJobPopoverOpen] = useState(false);
  const [copiedShareLink, setCopiedShareLink] = useState(false);
  const [rawPostingText, setRawPostingText] = useState("");
  const [customRoleInput, setCustomRoleInput] = useState("");

  const [draftJobTitle, setDraftJobTitle] = useState(jobTitle);
  const [draftCompanyName, setDraftCompanyName] = useState(companyName);
  const [draftProfile, setDraftProfile] = useState(userProfile);
  const [draftSkills, setDraftSkills] = useState(userSkills.join(", "));
  const [draftJobDesc, setDraftJobDesc] = useState(jobDescription);

  const handleOpenSettings = (open: boolean) => {
    if (open) {
      setDraftJobTitle(jobTitle);
      setDraftCompanyName(companyName);
      setDraftProfile(userProfile);
      setDraftSkills(userSkills.join(", "));
      setDraftJobDesc(jobDescription);
    }
    setIsSettingsOpen(open);
  };

  const handleSaveSettings = () => {
    onUpdateContext({
      jobTitle: draftJobTitle.trim() || "Custom Role",
      companyName: draftCompanyName.trim(),
      userProfile: draftProfile.trim(),
      userSkills: draftSkills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      jobDescription: draftJobDesc.trim(),
    });
    setIsSettingsOpen(false);
  };

  const handleCustomRoleSubmit = () => {
    if (!customRoleInput.trim() || isGeneratingJobProfile) return;
    onGenerateCustomJob(customRoleInput.trim());
    setCustomRoleInput("");
    setIsJobPopoverOpen(false);
  };

  const handleImportSubmit = async () => {
    if (!rawPostingText.trim() || isParsingPosting) return;
    await onImportJobPosting(rawPostingText.trim());
    setRawPostingText("");
    setIsImportOpen(false);
    setIsJobPopoverOpen(false);
  };

  return (
    <header className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-2 border-b bg-card">
      {/* Left: Compact Brand + Nav + Target Job Popover */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0">
        <Link href="/" className="flex items-center gap-1.5 shrink-0 hover:opacity-85">
          <Sparkles className="text-primary w-5 h-5" />
          <h1 className="text-base font-bold font-headline tracking-tight">
            InterviewAce
          </h1>
        </Link>

        {/* Shareable Route Navigation */}
        <nav className="flex items-center gap-0.5 bg-muted p-0.5 rounded-md">
          <Button
            asChild
            variant={activeTab === "interview" && !prompterMode ? "default" : "ghost"}
            size="sm"
            className="h-7 text-xs font-medium px-2"
          >
            <Link href="/">
              <Radio className="mr-1 h-3.5 w-3.5" />
              Interview
            </Link>
          </Button>
          <Button
            asChild
            variant={activeTab === "cv-reviewer" ? "default" : "ghost"}
            size="sm"
            className="h-7 text-xs font-medium px-2"
          >
            <Link href="/cv-kit">
              <FileText className="mr-1 h-3.5 w-3.5" />
              CV Kit
              {isCvSynced && (
                <CheckCircle2 className="ml-1 h-3 w-3 text-accent-foreground" />
              )}
            </Link>
          </Button>
          <Button
            asChild
            variant={activeTab === "prep-brief" ? "default" : "ghost"}
            size="sm"
            className="h-7 text-xs font-medium px-2"
          >
            <Link href="/prep-brief">
              <Compass className="mr-1 h-3.5 w-3.5" />
              Prep Brief
            </Link>
          </Button>
          <Button
            asChild
            variant={activeTab === "classic-questions" ? "default" : "ghost"}
            size="sm"
            className="h-7 text-xs font-medium px-2"
            title="35 Classic & Curveball Interview Questions — Best Answers"
          >
            <Link href="/common-questions">
              <BookOpen className="mr-1 h-3.5 w-3.5" />
              35 Q&amp;A
            </Link>
          </Button>
          <Button
            asChild
            variant={activeTab === "history" ? "default" : "ghost"}
            size="sm"
            className="h-7 text-xs font-medium px-2"
          >
            <Link href="/history">
              <History className="mr-1 h-3.5 w-3.5" />
              History
              {savedSessionCount > 0 && (
                <Badge
                  variant="secondary"
                  className="ml-1 px-1 py-0 text-[10px] h-4"
                >
                  {savedSessionCount}
                </Badge>
              )}
            </Link>
          </Button>
        </nav>

        {/* Compact Single-Row Target Job Picker Popover */}
        {!prompterMode && (
          <Popover open={isJobPopoverOpen} onOpenChange={setIsJobPopoverOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-7 px-2.5 text-xs bg-background max-w-[230px] sm:max-w-[270px] justify-between gap-1.5"
                title="Change target job role or import a job ad"
              >
                <span className="flex items-center gap-1.5 truncate">
                  {isGeneratingJobProfile || isParsingPosting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-primary shrink-0" />
                  ) : (
                    <Briefcase className="h-3.5 w-3.5 text-primary shrink-0" />
                  )}
                  <span className="truncate font-medium">{jobTitle}</span>
                </span>
                <ChevronDown className="h-3 w-3 opacity-60 shrink-0" />
              </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-80 sm:w-96 p-3.5 space-y-3">
              <div className="space-y-1">
                <p className="text-xs font-semibold flex items-center gap-1.5">
                  <Briefcase className="h-3.5 w-3.5 text-primary" />
                  Target Career & Job Role
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Choose a career path, type any job title, or paste a full job ad.
                </p>
              </div>

              {/* Career Dropdown */}
              <div className="space-y-1">
                <Label className="text-[11px] text-muted-foreground">
                  Career Path Presets
                </Label>
                <Select
                  value={selectedJobId}
                  onValueChange={(val) => {
                    onSelectJobPreset(val);
                    if (val !== "custom") setIsJobPopoverOpen(false);
                  }}
                >
                  <SelectTrigger className="h-8 text-xs bg-background">
                    <SelectValue placeholder="Choose Career Path..." />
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
                    <SelectItem value="custom" className="text-xs font-medium">
                      {selectedJobId === "custom"
                        ? `Custom: ${jobTitle}`
                        : "Custom Job Role..."}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Free-Text Any Job */}
              <div className="space-y-1">
                <Label className="text-[11px] text-muted-foreground">
                  Or Type Any Job Title
                </Label>
                <div className="flex items-center gap-1.5">
                  <Input
                    value={customRoleInput}
                    onChange={(e) => setCustomRoleInput(e.target.value)}
                    placeholder="e.g. Pediatric Nurse, Chef, Lawyer..."
                    className="h-8 text-xs"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleCustomRoleSubmit();
                      }
                    }}
                  />
                  <Button
                    size="sm"
                    className="h-8 px-2.5 text-xs shrink-0"
                    disabled={!customRoleInput.trim() || isGeneratingJobProfile}
                    onClick={handleCustomRoleSubmit}
                  >
                    {isGeneratingJobProfile ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <>
                        <Wand2 className="h-3 w-3 mr-1" />
                        Set
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {/* Import Full Job Ad Button */}
              <div className="pt-2 border-t flex items-center justify-between gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full h-8 text-xs"
                  onClick={() => setIsImportOpen(true)}
                >
                  <ClipboardPaste className="h-3.5 w-3.5 mr-1.5 text-primary" />
                  Paste / Import Full Job Posting
                </Button>
              </div>

              {mustHaveRequirements.length > 0 && (
                <p className="text-[10px] text-primary font-medium">
                  ✓ {mustHaveRequirements.length} must-have criteria active from job ad
                </p>
              )}
            </PopoverContent>
          </Popover>
        )}
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-1.5">
        <Button
          asChild
          variant={prompterMode ? "default" : "outline"}
          size="sm"
          className="h-7 text-xs px-2"
          title="Discreet Teleprompter Mode (/teleprompter)"
        >
          <Link href={prompterMode ? "/" : "/teleprompter"}>
            {prompterMode ? (
              <>
                <EyeOff className="mr-1 h-3.5 w-3.5" />
                Exit Prompter
              </>
            ) : (
              <>
                <Eye className="sm:mr-1 h-3.5 w-3.5" />
                <span className="hidden sm:inline">Prompter</span>
              </>
            )}
          </Link>
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={() => {
            onCopyShareLink();
            setCopiedShareLink(true);
            setTimeout(() => setCopiedShareLink(false), 1800);
          }}
          title="Copy direct shareable link to this page & role"
        >
          {copiedShareLink ? (
            <Check className="w-4 h-4 text-primary" />
          ) : (
            <Share2 className="w-4 h-4" />
          )}
          <span className="sr-only">Copy share link</span>
        </Button>

        <Button
          onClick={onToggleInterview}
          variant={isInterviewing ? "destructive" : "default"}
          size="sm"
          className="h-7 px-3 text-xs"
        >
          {isInterviewing ? (
            <MicOff className="mr-1.5 h-3.5 w-3.5" />
          ) : (
            <Mic className="mr-1.5 h-3.5 w-3.5" />
          )}
          {isInterviewing ? "End Interview" : "Start Mic"}
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={onToggleDarkMode}
          title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {darkMode ? (
            <Sun className="w-4 h-4" />
          ) : (
            <Moon className="w-4 h-4" />
          )}
          <span className="sr-only">Toggle theme</span>
        </Button>

        <AuthControl
          user={user}
          isAuthLoading={isAuthLoading}
          isSyncingCloud={isSyncingCloud}
          open={isAuthDialogOpen}
          onOpenChange={onAuthDialogOpenChange}
          onOpenHistory={() => onTabChange("history")}
        />

        <Dialog open={isSettingsOpen} onOpenChange={handleOpenSettings}>
          <DialogTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              title="Target Job & Profile Settings"
            >
              <Settings className="w-4 h-4" />
              <span className="sr-only">Settings</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Target Job & Candidate Context</DialogTitle>
              <DialogDescription>
                Auto-saved locally. Customize your target role, company, and background.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3.5 py-2">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="job-title">Target Job Title</Label>
                  <Input
                    id="job-title"
                    value={draftJobTitle}
                    onChange={(e) => setDraftJobTitle(e.target.value)}
                    placeholder="e.g. Registered Nurse..."
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="company-name">Company (Optional)</Label>
                  <Input
                    id="company-name"
                    value={draftCompanyName}
                    onChange={(e) => setDraftCompanyName(e.target.value)}
                    placeholder="e.g. Mayo Clinic, Acme Co..."
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="job-desc">Target Job Description</Label>
                <Textarea
                  id="job-desc"
                  rows={4}
                  value={draftJobDesc}
                  onChange={(e) => setDraftJobDesc(e.target.value)}
                  placeholder="Paste the target job description or key requirements..."
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="profile-summary">
                  Candidate Profile / CV Summary
                </Label>
                <Textarea
                  id="profile-summary"
                  rows={3}
                  value={draftProfile}
                  onChange={(e) => setDraftProfile(e.target.value)}
                  placeholder="Describe your background, years of experience, and top achievements..."
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="candidate-skills">
                  Key Skills (comma-separated)
                </Label>
                <Input
                  id="candidate-skills"
                  value={draftSkills}
                  onChange={(e) => setDraftSkills(e.target.value)}
                  placeholder="Project Management, Customer Service, Budgeting..."
                />
              </div>
            </div>
            <DialogFooter className="flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-2 border-t">
              <div className="flex items-center gap-3 text-xs">
                <Link
                  href="/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-muted-foreground hover:text-primary underline"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Privacy Policy
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setIsSettingsOpen(false);
                    onOpenOnboarding();
                  }}
                  className="text-primary hover:underline font-medium"
                >
                  Re-open Setup Wizard
                </button>
              </div>
              <div className="flex items-center gap-2 justify-end">
                <Button variant="outline" onClick={() => setIsSettingsOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSaveSettings}>Save Context</Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Import Job Ad Dialog */}
        <Dialog open={isImportOpen} onOpenChange={setIsImportOpen}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Import Full Job Posting or Notes</DialogTitle>
              <DialogDescription>
                Paste any job listing from LinkedIn, Indeed, or a recruiter email. The AI
                will extract the role title, must-have criteria, ATS keywords, and tailored
                interview questions.
              </DialogDescription>
            </DialogHeader>
            <div className="py-2 space-y-2">
              <Textarea
                rows={8}
                value={rawPostingText}
                onChange={(e) => setRawPostingText(e.target.value)}
                placeholder="Paste the full job ad text here..."
                className="text-xs"
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsImportOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleImportSubmit}
                disabled={!rawPostingText.trim() || isParsingPosting}
              >
                {isParsingPosting ? (
                  <>
                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                    Extracting Role Intel...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                    Extract & Configure Role
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </header>
  );
}
