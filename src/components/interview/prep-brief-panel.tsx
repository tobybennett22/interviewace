"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import {
  Compass,
  Sparkles,
  Loader2,
  Copy,
  Check,
  Printer,
  HelpCircle,
  Target,
  CalendarCheck,
  DollarSign,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  generatePrepBrief,
  type GeneratePrepBriefOutput,
} from "@/ai/flows/generate-prep-brief";
import { suggestCompanies } from "@/ai/flows/suggest-companies";
import { JOB_ROLE_PRESETS } from "@/lib/job-roles";
import { type EmployerEntry } from "@/lib/employers";
import { CompanyAutocomplete } from "@/components/interview/company-autocomplete";

interface PrepBriefPanelProps {
  jobTitle: string;
  companyName: string;
  jobDescription: string;
  userProfile: string;
  prepBrief: GeneratePrepBriefOutput | null;
  onPrepBriefChange: (brief: GeneratePrepBriefOutput | null) => void;
  onCompanyNameChange: (company: string) => void;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function PrepBriefPanel({
  jobTitle,
  companyName,
  jobDescription,
  userProfile,
  prepBrief,
  onPrepBriefChange,
  onCompanyNameChange,
}: PrepBriefPanelProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoadingCompanies, setIsLoadingCompanies] = useState(false);
  const [aiCompanies, setAiCompanies] = useState<EmployerEntry[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const lastFetchedRoleRef = useRef<string>("");
  const { toast } = useToast();

  const matchedPreset = useMemo(
    () =>
      JOB_ROLE_PRESETS.find(
        (r) => r.title.toLowerCase() === jobTitle.toLowerCase()
      ),
    [jobTitle]
  );

  // Reset AI-enriched employers when switching role, and auto-fetch ~30 real employers for custom roles
  useEffect(() => {
    if (!jobTitle || jobTitle === "Select Your Target Role") {
      setAiCompanies([]);
      lastFetchedRoleRef.current = "";
      return;
    }

    if (lastFetchedRoleRef.current !== jobTitle) {
      setAiCompanies([]);
    }

    // Preset roles already have 30+ curated real industry employers locally in employers.ts
    if (matchedPreset) {
      lastFetchedRoleRef.current = jobTitle;
      return;
    }

    if (lastFetchedRoleRef.current === jobTitle) return;
    lastFetchedRoleRef.current = jobTitle;

    let cancelled = false;
    setIsLoadingCompanies(true);
    suggestCompanies({
      jobTitle,
      jobDescription: jobDescription || undefined,
    })
      .then((res) => {
        if (!cancelled && res.companies?.length > 0) {
          setAiCompanies(res.companies);
        }
      })
      .catch((err) => {
        console.error("Failed to suggest real companies:", err);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingCompanies(false);
      });

    return () => {
      cancelled = true;
    };
  }, [jobTitle, jobDescription, matchedPreset]);

  const handleRefreshCompanies = async (searchQuery?: string) => {
    if (!jobTitle || jobTitle === "Select Your Target Role") return;
    setIsLoadingCompanies(true);
    try {
      const res = await suggestCompanies({
        jobTitle,
        jobDescription: jobDescription || undefined,
        searchQuery: searchQuery || undefined,
      });
      if (res.companies?.length > 0) {
        setAiCompanies((prev) => {
          const seen = new Set<string>();
          const merged: EmployerEntry[] = [];
          for (const item of [...res.companies, ...prev]) {
            const key = item.name.trim().toLowerCase();
            if (key && !seen.has(key)) {
              seen.add(key);
              merged.push(item);
            }
          }
          return merged;
        });
        toast({
          title: searchQuery
            ? `Real Employers Found for "${searchQuery}"`
            : `${res.companies.length} Real Employers Loaded`,
          description: `Updated the autocomplete list for ${jobTitle}.`,
        });
      }
    } catch (error) {
      console.error("Failed to fetch companies:", error);
      toast({
        variant: "destructive",
        title: "Could Not Load Companies",
        description:
          error instanceof Error
            ? error.message
            : "Please try again in a moment.",
      });
    } finally {
      setIsLoadingCompanies(false);
    }
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const result = await generatePrepBrief({
        jobTitle,
        companyName: companyName.trim() || undefined,
        jobDescription,
        userProfile,
      });
      onPrepBriefChange(result);
      toast({
        title: "Prep Brief Ready",
        description: `Built your strategic brief & questions to ask for ${jobTitle}${
          companyName.trim() ? ` at ${companyName.trim()}` : ""
        }.`,
      });
    } catch (error) {
      console.error("Failed to generate prep brief:", error);
      toast({
        variant: "destructive",
        title: "Prep Brief Failed",
        description:
          error instanceof Error
            ? error.message
            : "Could not generate the prep brief right now.",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const handlePrintCheatSheet = () => {
    if (!prepBrief) return;
    const win = window.open("", "_blank", "width=850,height=1000");
    if (!win) return;

    const qHtml = prepBrief.smartQuestionsToAsk
      .map(
        (q) =>
          `<li><strong>[${escapeHtml(q.category)}]</strong> ${escapeHtml(
            q.question
          )}<br/><span class="muted">Why it works: ${escapeHtml(
            q.whyItImpresses
          )}</span></li>`
      )
      .join("");

    win.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>Interview Prep Brief - ${escapeHtml(jobTitle)}</title>
  <style>
    @page { size: A4 portrait; margin: 12mm 14mm; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #1f2937; font-size: 11.5px; line-height: 1.42; max-width: 760px; margin: 0 auto; padding: 16px; }
    h1 { font-size: 20px; margin: 0 0 4px 0; color: #111827; }
    .sub { color: #2f6f73; font-weight: 600; margin-bottom: 12px; }
    h2 { font-size: 12px; text-transform: uppercase; letter-spacing: 0.8px; color: #2f6f73; border-bottom: 1.2px solid #cbd5e1; padding-bottom: 3px; margin: 14px 0 6px 0; }
    ul { padding-left: 18px; margin: 4px 0; }
    li { margin-bottom: 5px; }
    .muted { color: #6b7280; font-size: 10.5px; }
    .box { background: #f8fafc; border-left: 3px solid #2f6f73; padding: 8px 12px; margin-bottom: 10px; }
  </style>
</head>
<body>
  <h1>Pre-Interview Prep Brief</h1>
  <div class="sub">${escapeHtml(jobTitle)}${
      companyName.trim() ? ` — ${escapeHtml(companyName.trim())}` : ""
    }</div>
  <div class="box">${escapeHtml(prepBrief.headlineInsight)}</div>
  <h2>What the Hiring Manager Really Needs Solved</h2>
  <ul>${prepBrief.rolePainPoints
    .map((p) => `<li>${escapeHtml(p)}</li>`)
    .join("")}</ul>
  <h2>Smart Questions to Ask the Interviewer</h2>
  <ul>${qHtml}</ul>
  <h2>First 30 / 60 / 90-Day Impact Ideas</h2>
  <ul>${prepBrief.first90DaysFocus
    .map((f) => `<li>${escapeHtml(f)}</li>`)
    .join("")}</ul>
  <h2>Salary &amp; Offer Negotiation Talking Points</h2>
  <ul>${prepBrief.salaryAndOfferTips
    .map((s) => `<li>${escapeHtml(s)}</li>`)
    .join("")}</ul>
  <h2>Red Flags to Watch For</h2>
  <ul>${prepBrief.redFlagsToWatch
    .map((r) => `<li>${escapeHtml(r)}</li>`)
    .join("")}</ul>
  <script>window.onload = () => window.print();</script>
</body>
</html>`);
    win.document.close();
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 min-h-0">
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Top Action & Real Employer Autocomplete Card */}
        <Card>
          <CardHeader className="py-3.5 px-4 sm:px-5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                  <Compass className="h-5 w-5 text-primary" />
                  Pre-Interview Prep Brief &amp; Smart Questions
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Strategic cheat sheet for{" "}
                  <strong className="text-foreground">{jobTitle}</strong> — know
                  what the hiring team cares about and never freeze when asked{" "}
                  <em>&ldquo;Do you have any questions for us?&rdquo;</em>
                </CardDescription>
              </div>

              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <CompanyAutocomplete
                  value={companyName}
                  onChange={onCompanyNameChange}
                  jobTitle={jobTitle}
                  presetCategory={matchedPreset?.category}
                  presetEmployers={matchedPreset?.exampleEmployers}
                  aiCompanies={aiCompanies}
                  isLoadingAiCompanies={isLoadingCompanies}
                  onRefreshAiCompanies={handleRefreshCompanies}
                />
                {prepBrief && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 text-xs"
                    onClick={handlePrintCheatSheet}
                  >
                    <Printer className="mr-1.5 h-3.5 w-3.5" />
                    Print Cheat Sheet
                  </Button>
                )}
                <Button
                  size="sm"
                  className="h-8 text-xs"
                  disabled={isGenerating}
                  onClick={handleGenerate}
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                      Building Brief...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                      {prepBrief ? "Refresh Prep Brief" : "Generate Prep Brief"}
                    </>
                  )}
                </Button>
              </div>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Click or type in the employer box to browse ~30 real matching &amp;
              industry-related employers for{" "}
              <strong className="text-foreground">{jobTitle}</strong> (or leave
              blank for general role prep).
            </p>
          </CardHeader>
        </Card>

        {!prepBrief && !isGenerating ? (
          <Card className="p-10 text-center">
            <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-3">
              <Compass className="h-6 w-6" />
            </div>
            <h3 className="text-base font-semibold">
              Build Your 1-Page Cheat Sheet for {jobTitle}
              {companyName.trim() ? ` at ${companyName.trim()}` : ""}
            </h3>
            <p className="text-xs text-muted-foreground max-w-md mx-auto mt-1.5 leading-relaxed">
              Search or pick from the 30 real employers dropdown above (or leave
              blank for general role prep) and click{" "}
              <strong>Generate Prep Brief</strong> for tailored questions to ask
              your interviewer, hidden pain points, 30/60/90-day ideas, salary
              tips, and red flags to watch for.
            </p>
            <Button size="sm" className="mt-4" onClick={handleGenerate}>
              <Sparkles className="mr-1.5 h-3.5 w-3.5" />
              Generate Prep Brief Now
            </Button>
          </Card>
        ) : isGenerating ? (
          <Card className="p-12 text-center">
            <Loader2 className="h-9 w-9 animate-spin text-primary mx-auto mb-3" />
            <h3 className="text-base font-semibold">
              Researching &amp; Crafting Your {jobTitle} Brief
              {companyName.trim() ? ` for ${companyName.trim()}` : ""}...
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              Analyzing role expectations, smart questions to ask, 90-day impact
              ideas, and compensation angles.
            </p>
          </Card>
        ) : (
          prepBrief && (
            <div className="space-y-5">
              {/* Executive Winning Edge Banner */}
              <Card className="border-primary/40 bg-primary/5">
                <CardContent className="p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-primary mb-1">
                    Top-5% Candidate Edge
                    {companyName.trim() ? ` — ${companyName.trim()}` : ""}
                  </p>
                  <p className="text-sm font-medium leading-relaxed text-foreground">
                    {prepBrief.headlineInsight}
                  </p>
                </CardContent>
              </Card>

              {/* Smart Questions to Ask the Interviewer */}
              <Card>
                <CardHeader className="py-3 px-4 border-b">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <HelpCircle className="h-4 w-4 text-primary" />
                    Smart Questions to Ask the Interviewer
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Pick 2–3 of these when they ask &ldquo;Do you have any
                    questions for us?&rdquo;
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-4 space-y-3">
                  {prepBrief.smartQuestionsToAsk.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-lg border bg-card flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <Badge
                          variant="outline"
                          className="text-[10px] border-primary/40 text-primary"
                        >
                          {item.category}
                        </Badge>
                        <p className="text-sm font-medium text-foreground">
                          &ldquo;{item.question}&rdquo;
                        </p>
                        <p className="text-xs text-muted-foreground">
                          <span className="font-semibold text-foreground">
                            Why it impresses:{" "}
                          </span>
                          {item.whyItImpresses}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 shrink-0"
                        onClick={() => handleCopy(item.question, `sq-${idx}`)}
                        title="Copy question"
                      >
                        {copiedId === `sq-${idx}` ? (
                          <Check className="h-3.5 w-3.5 text-primary" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* 2x2 Strategic Intelligence Grid */}
              <div className="grid md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="py-3 px-4 border-b">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Target className="h-4 w-4 text-primary" />
                      What They Really Need Solved
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4">
                    <ul className="space-y-2 text-xs text-muted-foreground leading-relaxed">
                      {prepBrief.rolePainPoints.map((pt, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-primary font-bold">•</span>
                          <span className="text-foreground">{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="py-3 px-4 border-b">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <CalendarCheck className="h-4 w-4 text-primary" />
                      First 30 / 60 / 90-Day Talking Points
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4">
                    <ul className="space-y-2 text-xs leading-relaxed">
                      {prepBrief.first90DaysFocus.map((pt, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-primary font-bold">
                            {(i + 1) * 30}d:
                          </span>
                          <span className="text-foreground">{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="py-3 px-4 border-b">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-primary" />
                      Salary &amp; Offer Negotiation Angles
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4">
                    <ul className="space-y-2 text-xs leading-relaxed">
                      {prepBrief.salaryAndOfferTips.map((tip, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-primary font-bold">•</span>
                          <span className="text-foreground">{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="py-3 px-4 border-b">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-destructive" />
                      Subtle Red Flags to Watch For
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4">
                    <ul className="space-y-2 text-xs leading-relaxed">
                      {prepBrief.redFlagsToWatch.map((rf, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-destructive font-bold">!</span>
                          <span className="text-foreground">{rf}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}
