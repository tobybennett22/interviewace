"use client";

import { useState, useMemo, useEffect } from "react";
import {
  BookOpen,
  Search,
  Sparkles,
  Loader2,
  Copy,
  Check,
  CheckCircle2,
  Circle,
  AlertTriangle,
  Target,
  Lightbulb,
  Shuffle,
  ChevronLeft,
  ChevronRight,
  Radio,
  Link2,
  MessageSquareQuote,
  ArrowRight,
  X,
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
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  CLASSIC_INTERVIEW_QUESTIONS,
  CLASSIC_QUESTION_CATEGORIES,
  type ClassicQuestionCategory,
  type ClassicQuestionDifficulty,
} from "@/lib/classic-questions";
import {
  tailorClassicAnswer,
  type TailorClassicAnswerOutput,
} from "@/ai/flows/tailor-classic-answer";

interface ClassicQuestionsPanelProps {
  jobTitle: string;
  companyName: string;
  userProfile: string;
  userSkills: string[];
  jobDescription: string;
  isCvSynced: boolean;
  onPracticeQuestion: (questionText: string) => void;
}

const PREPARED_STORAGE_KEY = "interviewace_classic_prepared_v1";

function difficultyBadgeClass(diff: ClassicQuestionDifficulty): string {
  switch (diff) {
    case "Curveball":
      return "border-amber-500/40 text-amber-700 dark:text-amber-400 bg-amber-500/10";
    case "Tricky":
      return "border-purple-500/40 text-purple-700 dark:text-purple-400 bg-purple-500/10";
    case "Essential":
    default:
      return "border-primary/40 text-primary bg-primary/10";
  }
}

export function ClassicQuestionsPanel({
  jobTitle,
  companyName,
  userProfile,
  userSkills,
  jobDescription,
  isCvSynced,
  onPracticeQuestion,
}: ClassicQuestionsPanelProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    ClassicQuestionCategory | "All"
  >("All");
  const [selectedId, setSelectedId] = useState<string>(
    CLASSIC_INTERVIEW_QUESTIONS[0].id
  );
  const [preparedIds, setPreparedIds] = useState<string[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [tailoredByKey, setTailoredByKey] = useState<
    Record<string, TailorClassicAnswerOutput>
  >({});
  const [isTailoring, setIsTailoring] = useState(false);

  const { toast } = useToast();

  // Load prepared question checkmarks & optional ?q=<slug-or-number> deep link
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(PREPARED_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setPreparedIds(parsed);
      }
    } catch {
      // ignore storage errors
    }

    const params = new URLSearchParams(window.location.search);
    const qParam = params.get("q")?.trim().toLowerCase();
    if (qParam) {
      const found = CLASSIC_INTERVIEW_QUESTIONS.find(
        (item) =>
          item.id.toLowerCase() === qParam || String(item.number) === qParam
      );
      if (found) setSelectedId(found.id);
    }
  }, []);

  const togglePrepared = (id: string) => {
    setPreparedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      try {
        window.localStorage.setItem(PREPARED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const filteredQuestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CLASSIC_INTERVIEW_QUESTIONS.filter((item) => {
      const matchesCat =
        selectedCategory === "All" || item.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        String(item.number) === q ||
        item.category.toLowerCase().includes(q) ||
        item.difficulty.toLowerCase().includes(q) ||
        item.whatTheyTest.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedCategory]);

  const selectedQuestion = useMemo(() => {
    return (
      CLASSIC_INTERVIEW_QUESTIONS.find((q) => q.id === selectedId) ||
      filteredQuestions[0] ||
      CLASSIC_INTERVIEW_QUESTIONS[0]
    );
  }, [filteredQuestions, selectedId]);

  const currentIndexInFiltered = filteredQuestions.findIndex(
    (q) => q.id === selectedQuestion.id
  );

  const effectiveRole =
    jobTitle && jobTitle !== "Select Your Target Role"
      ? jobTitle
      : "General Professional";

  const tailorCacheKey = `${selectedQuestion.id}::${effectiveRole}::${companyName.trim()}`;
  const currentTailored = tailoredByKey[tailorCacheKey];

  const handleCopy = (text: string, id: string, label?: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
    if (label) {
      toast({
        title: "Copied to Clipboard",
        description: label,
      });
    }
  };

  const handleCopyQuestionLink = () => {
    if (typeof window === "undefined") return;
    const url = new URL("/common-questions", window.location.origin);
    url.searchParams.set("q", selectedQuestion.id);
    if (jobTitle && jobTitle !== "Select Your Target Role") {
      url.searchParams.set("role", jobTitle);
    }
    handleCopy(
      url.toString(),
      `link-${selectedQuestion.id}`,
      `Direct link copied for #${selectedQuestion.number}: "${selectedQuestion.question}"`
    );
  };

  const handleRandomQuestion = (onlyCurveballs = false) => {
    const pool = onlyCurveballs
      ? CLASSIC_INTERVIEW_QUESTIONS.filter((q) => q.difficulty === "Curveball")
      : filteredQuestions.length > 0
      ? filteredQuestions
      : CLASSIC_INTERVIEW_QUESTIONS;
    const candidates = pool.filter((q) => q.id !== selectedQuestion.id);
    const pickFrom = candidates.length > 0 ? candidates : pool;
    const randomItem = pickFrom[Math.floor(Math.random() * pickFrom.length)];
    if (randomItem) {
      setSelectedId(randomItem.id);
    }
  };

  const handleGenerateTailoredAnswer = async () => {
    setIsTailoring(true);
    try {
      const result = await tailorClassicAnswer({
        question: selectedQuestion.question,
        jobTitle: effectiveRole,
        companyName: companyName.trim() || undefined,
        userProfile: userProfile || undefined,
        userSkills: userSkills.length > 0 ? userSkills : undefined,
        jobDescription: jobDescription || undefined,
      });
      setTailoredByKey((prev) => ({
        ...prev,
        [tailorCacheKey]: result,
      }));
      toast({
        title: "Personalized Answer Ready",
        description: `Tailored #${selectedQuestion.number} for ${effectiveRole}${
          companyName.trim() ? ` at ${companyName.trim()}` : ""
        }.`,
      });
    } catch (error) {
      console.error("Failed to tailor classic answer:", error);
      toast({
        variant: "destructive",
        title: "Could Not Tailor Answer",
        description:
          error instanceof Error
            ? error.message
            : "Please try again in a moment.",
      });
    } finally {
      setIsTailoring(false);
    }
  };

  const handleNavigate = (dir: -1 | 1) => {
    const list =
      filteredQuestions.length > 0
        ? filteredQuestions
        : CLASSIC_INTERVIEW_QUESTIONS;
    const idx = list.findIndex((q) => q.id === selectedQuestion.id);
    if (idx === -1) {
      setSelectedId(list[0].id);
      return;
    }
    const nextIdx = (idx + dir + list.length) % list.length;
    setSelectedId(list[nextIdx].id);
  };

  const isSelectedPrepared = preparedIds.includes(selectedQuestion.id);

  return (
    <div className="flex-1 overflow-y-auto p-3 sm:p-5 min-h-0">
      <div className="max-w-7xl mx-auto space-y-4">
        {/* Top Header, Search & Category Filter Card */}
        <Card>
          <CardHeader className="py-3.5 px-4 sm:px-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-primary shrink-0" />
                  35 Classic &amp; Curveball Interview Questions — Best Answers
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Proven answer formulas, ready-to-adapt scripts, AI personalization for{" "}
                  <strong className="text-foreground">{effectiveRole}</strong>
                  {companyName.trim() ? ` at ${companyName.trim()}` : ""}, and 1-click live mock practice.
                </CardDescription>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="secondary"
                  className="text-xs px-2.5 py-1 font-medium"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 mr-1.5 text-primary" />
                  {preparedIds.length} / {CLASSIC_INTERVIEW_QUESTIONS.length} Prepared
                </Badge>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 text-xs"
                  onClick={() => handleRandomQuestion(false)}
                >
                  <Shuffle className="mr-1.5 h-3.5 w-3.5 text-primary" />
                  Random Q
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 text-xs"
                  onClick={() => handleRandomQuestion(true)}
                >
                  <Sparkles className="mr-1.5 h-3.5 w-3.5 text-amber-500" />
                  Random Curveball
                </Button>
              </div>
            </div>

            {/* Search & Category Pills */}
            <div className="flex flex-col md:flex-row md:items-center gap-2.5 pt-1 border-t border-border/60">
              <div className="relative w-full md:w-72 shrink-0">
                <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search 35 questions (e.g. weakness, angry, lucky)..."
                  className="h-8 text-xs pl-8 pr-7"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    title="Clear search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant={selectedCategory === "All" ? "default" : "outline"}
                  className="h-7 px-2.5 text-[11px]"
                  onClick={() => setSelectedCategory("All")}
                >
                  All ({CLASSIC_INTERVIEW_QUESTIONS.length})
                </Button>
                {CLASSIC_QUESTION_CATEGORIES.map((cat) => {
                  const count = CLASSIC_INTERVIEW_QUESTIONS.filter(
                    (q) => q.category === cat
                  ).length;
                  return (
                    <Button
                      key={cat}
                      type="button"
                      size="sm"
                      variant={selectedCategory === cat ? "default" : "outline"}
                      className="h-7 px-2.5 text-[11px]"
                      onClick={() => setSelectedCategory(cat)}
                    >
                      {cat} ({count})
                    </Button>
                  );
                })}
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Split Two-Column Question Navigator + Detailed Answer Playbook */}
        <div className="grid lg:grid-cols-12 gap-4 items-start">
          {/* Left Column: 35-Question List */}
          <Card className="lg:col-span-4 overflow-hidden">
            <CardHeader className="py-2.5 px-3.5 border-b bg-muted/30">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold">
                  Questions ({filteredQuestions.length})
                </span>
                <span className="text-[11px] text-muted-foreground">
                  Click any to view best answers
                </span>
              </div>
            </CardHeader>
            <div className="max-h-[420px] lg:max-h-[calc(100vh-290px)] overflow-y-auto p-1.5 space-y-1">
              {filteredQuestions.length === 0 ? (
                <div className="p-6 text-center text-xs text-muted-foreground space-y-2">
                  <p>No questions matched &ldquo;{searchQuery}&rdquo;.</p>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs"
                    onClick={() => {
                      setSearchQuery("");
                      setSelectedCategory("All");
                    }}
                  >
                    Reset Filters
                  </Button>
                </div>
              ) : (
                filteredQuestions.map((item) => {
                  const isActive = item.id === selectedQuestion.id;
                  const isDone = preparedIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className={`w-full text-left px-2.5 py-2 rounded-md border transition-all flex items-start gap-2 ${
                        isActive
                          ? "border-primary bg-primary/10 shadow-xs"
                          : "border-transparent hover:bg-muted/70"
                      }`}
                    >
                      <span
                        className={`text-[11px] font-bold w-5 shrink-0 mt-0.5 ${
                          isActive ? "text-primary" : "text-muted-foreground"
                        }`}
                      >
                        {item.number}.
                      </span>
                      <div className="min-w-0 flex-1 space-y-1">
                        <p
                          className={`text-xs leading-snug ${
                            isActive ? "font-semibold text-foreground" : "font-medium"
                          }`}
                        >
                          {item.question}
                        </p>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`text-[9px] px-1.5 py-0 rounded border font-medium ${difficultyBadgeClass(
                              item.difficulty
                            )}`}
                          >
                            {item.difficulty}
                          </span>
                          <span className="text-[10px] text-muted-foreground truncate">
                            {item.category}
                          </span>
                        </div>
                      </div>
                      {isDone && (
                        <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </Card>

          {/* Right Column: Selected Question Best-Answer Playbook */}
          <div className="lg:col-span-8 space-y-4">
            <Card>
              <CardHeader className="py-4 px-4 sm:px-5 border-b space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="default" className="text-[11px] font-bold">
                      Question #{selectedQuestion.number} of{" "}
                      {CLASSIC_INTERVIEW_QUESTIONS.length}
                    </Badge>
                    <Badge variant="secondary" className="text-[11px]">
                      {selectedQuestion.category}
                    </Badge>
                    <Badge
                      variant="outline"
                      className={`text-[11px] ${difficultyBadgeClass(
                        selectedQuestion.difficulty
                      )}`}
                    >
                      {selectedQuestion.difficulty}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-xs"
                      onClick={handleCopyQuestionLink}
                      title="Copy direct shareable link to this question"
                    >
                      {copiedId === `link-${selectedQuestion.id}` ? (
                        <Check className="h-3.5 w-3.5 mr-1 text-primary" />
                      ) : (
                        <Link2 className="h-3.5 w-3.5 mr-1" />
                      )}
                      Copy Link
                    </Button>
                    <Button
                      type="button"
                      variant={isSelectedPrepared ? "secondary" : "outline"}
                      size="sm"
                      className="h-7 px-2.5 text-xs"
                      onClick={() => togglePrepared(selectedQuestion.id)}
                    >
                      {isSelectedPrepared ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 mr-1 text-primary" />
                          Prepared
                        </>
                      ) : (
                        <>
                          <Circle className="h-3.5 w-3.5 mr-1" />
                          Mark Prepared
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="text-lg sm:text-xl font-bold tracking-tight text-foreground">
                    &ldquo;{selectedQuestion.question}&rdquo;
                  </h2>
                  <Button
                    type="button"
                    size="sm"
                    className="h-8 text-xs shrink-0"
                    onClick={() => onPracticeQuestion(selectedQuestion.question)}
                  >
                    <Radio className="mr-1.5 h-3.5 w-3.5" />
                    Practice Live Now
                    <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                  </Button>
                </div>

                {/* Why Interviewers Ask This */}
                <div className="p-3 rounded-lg bg-primary/5 border border-primary/25 text-xs leading-relaxed">
                  <span className="font-semibold text-primary uppercase tracking-wider text-[10px] flex items-center gap-1 mb-0.5">
                    <Target className="h-3.5 w-3.5" />
                    What the Interviewer Is Really Testing
                  </span>
                  <p className="text-foreground">{selectedQuestion.whatTheyTest}</p>
                </div>
              </CardHeader>

              <CardContent className="p-4 sm:p-5 space-y-5">
                {/* AI Role-Personalized Answer Box */}
                <div className="rounded-lg border border-primary/30 bg-card p-3.5 sm:p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5" />
                        AI-Tailored Answer for {effectiveRole}
                        {companyName.trim() ? ` (${companyName.trim()})` : ""}
                      </h3>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {isCvSynced
                          ? "Uses your synced CV, skills, and target role to draft a natural 60-second script."
                          : "Generates a ready-to-speak script customized to your target role and skills."}
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant={currentTailored ? "outline" : "default"}
                      className="h-7 text-xs shrink-0"
                      disabled={isTailoring}
                      onClick={handleGenerateTailoredAnswer}
                    >
                      {isTailoring ? (
                        <>
                          <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                          Tailoring...
                        </>
                      ) : (
                        <>
                          <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                          {currentTailored
                            ? "Regenerate Tailored Script"
                            : "Personalize for My Role"}
                        </>
                      )}
                    </Button>
                  </div>

                  {currentTailored && (
                    <div className="space-y-2.5 pt-2 border-t border-border/60">
                      <div className="relative p-3 rounded-md bg-muted/40 text-xs sm:text-sm leading-relaxed text-foreground pr-10">
                        &ldquo;{currentTailored.tailoredAnswer}&rdquo;
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 absolute top-2 right-2"
                          onClick={() =>
                            handleCopy(
                              currentTailored.tailoredAnswer,
                              `tailored-${selectedQuestion.id}`,
                              "Copied your AI-tailored answer."
                            )
                          }
                          title="Copy tailored answer"
                        >
                          {copiedId === `tailored-${selectedQuestion.id}` ? (
                            <Check className="h-3.5 w-3.5 text-primary" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </Button>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-2 text-[11px]">
                        <div className="p-2.5 rounded-md bg-primary/5 border border-primary/20">
                          <span className="font-semibold text-primary block mb-0.5">
                            Delivery Tip:
                          </span>
                          <span className="text-foreground">
                            {currentTailored.keyDeliveryTip}
                          </span>
                        </div>
                        <div className="p-2.5 rounded-md bg-muted/50 border">
                          <span className="font-semibold text-foreground block mb-0.5">
                            Likely Follow-Up Probe:
                          </span>
                          <span className="text-muted-foreground">
                            &ldquo;{currentTailored.likelyFollowUp}&rdquo;
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* 3-Step Winning Formula */}
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Lightbulb className="h-3.5 w-3.5 text-primary" />
                    3-Step Winning Answer Formula
                  </h3>
                  <ol className="grid sm:grid-cols-3 gap-2">
                    {selectedQuestion.formulaSteps.map((step, idx) => (
                      <li
                        key={idx}
                        className="p-2.5 rounded-lg border bg-muted/25 text-xs leading-relaxed"
                      >
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-primary/15 text-primary font-bold text-[11px] mb-1">
                          {idx + 1}
                        </span>
                        <p className="text-foreground">{step}</p>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Best Sample Answers */}
                <div className="space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <MessageSquareQuote className="h-3.5 w-3.5 text-primary" />
                    Best Example Answers (Ready to Adapt)
                  </h3>
                  <div className="space-y-3">
                    {selectedQuestion.bestAnswers.map((sample, idx) => {
                      const copyKey = `sample-${selectedQuestion.id}-${idx}`;
                      return (
                        <div
                          key={idx}
                          className="p-3.5 rounded-lg border bg-card space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <Badge
                              variant="outline"
                              className="text-[10px] border-primary/40 text-primary"
                            >
                              Option {idx + 1}: {sample.angle}
                            </Badge>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-6 px-2 text-[11px]"
                              onClick={() =>
                                handleCopy(
                                  sample.script,
                                  copyKey,
                                  `Copied Option ${idx + 1} answer script.`
                                )
                              }
                            >
                              {copiedId === copyKey ? (
                                <>
                                  <Check className="h-3 w-3 mr-1 text-primary" />
                                  Copied
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3 mr-1" />
                                  Copy Script
                                </>
                              )}
                            </Button>
                          </div>
                          <p className="text-xs sm:text-sm leading-relaxed text-foreground">
                            &ldquo;{sample.script}&rdquo;
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Mistakes to Avoid */}
                <div className="p-3.5 rounded-lg border border-destructive/25 bg-destructive/5 space-y-1.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-destructive flex items-center gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Common Mistakes to Avoid
                  </h3>
                  <ul className="space-y-1 text-xs leading-relaxed">
                    {selectedQuestion.avoidTips.map((tip, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-destructive font-bold">✕</span>
                        <span className="text-foreground">{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Prev / Next Footer Navigation */}
                <div className="flex items-center justify-between pt-3 border-t">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 text-xs"
                    onClick={() => handleNavigate(-1)}
                  >
                    <ChevronLeft className="h-3.5 w-3.5 mr-1" />
                    Previous Question
                  </Button>
                  <span className="text-[11px] text-muted-foreground hidden sm:inline">
                    {currentIndexInFiltered >= 0
                      ? `${currentIndexInFiltered + 1} of ${filteredQuestions.length} shown`
                      : `Question #${selectedQuestion.number} of ${CLASSIC_INTERVIEW_QUESTIONS.length}`}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 text-xs"
                    onClick={() => handleNavigate(1)}
                  >
                    Next Question
                    <ChevronRight className="h-3.5 w-3.5 ml-1" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
