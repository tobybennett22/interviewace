"use client";

import { useState, useMemo } from "react";
import type { User } from "firebase/auth";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import {
  History,
  Trash2,
  Download,
  Copy,
  Check,
  Award,
  TrendingUp,
  Briefcase,
  MessageSquare,
  Mail,
  CheckCircle2,
  AlertTriangle,
  Play,
  Cloud,
  CloudOff,
  LogIn,
  FolderOpen,
  Target,
  BarChart3,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  type SavedInterviewSession,
  exportSessionMarkdown,
} from "@/lib/storage";

interface HistoryPanelProps {
  user: User | null;
  isSyncingCloud: boolean;
  onOpenAuthDialog: () => void;
  sessions: SavedInterviewSession[];
  onDeleteSession: (id: string) => void;
  onReopenSession: (session: SavedInterviewSession) => void;
  onPracticeRoleAgain: (jobTitle: string) => void;
  onDrillWeakSpots: (weakSpots: string[]) => void;
  onStartNewInterview: () => void;
}

export function HistoryPanel({
  user,
  isSyncingCloud,
  onOpenAuthDialog,
  sessions,
  onDeleteSession,
  onReopenSession,
  onPracticeRoleAgain,
  onDrillWeakSpots,
  onStartNewInterview,
}: HistoryPanelProps) {
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(
    sessions[0]?.id ?? null
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const selectedSession =
    sessions.find((s) => s.id === selectedSessionId) ?? sessions[0] ?? null;

  const scoredSessions = sessions.filter(
    (s) => typeof s.scorecard?.hireReadinessScore === "number"
  );
  const avgScore =
    scoredSessions.length > 0
      ? Math.round(
          scoredSessions.reduce(
            (sum, s) => sum + (s.scorecard?.hireReadinessScore ?? 0),
            0
          ) / scoredSessions.length
        )
      : null;
  const bestScore =
    scoredSessions.length > 0
      ? Math.max(
          ...scoredSessions.map((s) => s.scorecard?.hireReadinessScore ?? 0)
        )
      : null;
  const uniqueRoles = new Set(sessions.map((s) => s.jobTitle)).size;

  // Build chronological trend data for Recharts
  const trendData = useMemo(() => {
    const chrono = [...sessions].reverse();
    return chrono
      .map((s, idx) => {
        const evalMsgs = s.messages.filter((m) => m.evaluation);
        const avgClarity =
          evalMsgs.length > 0
            ? Math.round(
                evalMsgs.reduce(
                  (acc, m) => acc + (m.evaluation?.clarityScore ?? 0),
                  0
                ) / evalMsgs.length
              )
            : null;
        const avgStar =
          evalMsgs.length > 0
            ? Math.round(
                evalMsgs.reduce(
                  (acc, m) => acc + (m.evaluation?.starScore ?? 0),
                  0
                ) / evalMsgs.length
              )
            : null;
        const readiness = s.scorecard?.hireReadinessScore ?? null;

        if (readiness === null && avgClarity === null && avgStar === null) {
          return null;
        }
        return {
          label: `#${idx + 1} (${new Date(s.createdAt).toLocaleDateString(
            undefined,
            { month: "short", day: "numeric" }
          )})`,
          role: s.jobTitle,
          Readiness: readiness ?? avgStar ?? avgClarity ?? 0,
          Clarity: avgClarity ?? readiness ?? 0,
          STAR: avgStar ?? readiness ?? 0,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [sessions]);

  // Aggregate recurring weak spots & lowest sub-metric across recent sessions
  const recurringWeakSpots = useMemo(() => {
    const gaps: string[] = [];
    let claritySum = 0;
    let relevanceSum = 0;
    let starSum = 0;
    let evalCount = 0;
    let totalFillers = 0;

    for (const s of sessions.slice(0, 8)) {
      if (s.scorecard?.areasToImprove) {
        for (const area of s.scorecard.areasToImprove.slice(0, 2)) {
          if (!gaps.includes(area)) gaps.push(area);
        }
      }
      for (const m of s.messages) {
        if (m.evaluation) {
          claritySum += m.evaluation.clarityScore;
          relevanceSum += m.evaluation.relevanceScore;
          starSum += m.evaluation.starScore;
          evalCount++;
        }
        if (m.deliveryMetrics) {
          totalFillers += m.deliveryMetrics.fillerCount;
        }
      }
    }

    const insights: string[] = [];
    if (evalCount > 0) {
      const avgC = Math.round(claritySum / evalCount);
      const avgR = Math.round(relevanceSum / evalCount);
      const avgS = Math.round(starSum / evalCount);
      const lowest = Math.min(avgC, avgR, avgS);
      if (lowest < 80) {
        if (lowest === avgS) {
          insights.push(
            `Strengthen STAR structure & measurable outcomes (avg STAR score: ${avgS}/100)`
          );
        } else if (lowest === avgC) {
          insights.push(
            `Tighten answer clarity & conciseness (avg Clarity score: ${avgC}/100)`
          );
        } else {
          insights.push(
            `Tie examples closer to target role requirements (avg Relevance: ${avgR}/100)`
          );
        }
      }
    }
    if (totalFillers >= 4) {
      insights.push(
        `Reduce spoken filler words ("um", "uh", "like") — ${totalFillers} detected across recent answers`
      );
    }

    return [...insights, ...gaps].slice(0, 4);
  }, [sessions]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleDownloadSession = (session: SavedInterviewSession) => {
    const md = exportSessionMarkdown(
      session.jobTitle,
      session.messages,
      session.scorecard
    );
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const safeRole = session.jobTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    link.download = `interview-report-${safeRole}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const getScoreVariant = (score: number) => {
    if (score >= 80) return "default";
    if (score >= 60) return "secondary";
    return "destructive";
  };

  if (sessions.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-6 overflow-y-auto">
        <Card className="max-w-md w-full text-center p-8">
          <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-4">
            <History className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-semibold">No Saved Interview Sessions Yet</h2>
          <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
            Whenever you click <strong>Save</strong>, finish a{" "}
            <strong>Mock Round</strong>, or generate a Post-Interview Scorecard,
            your transcript, STAR answer scores, delivery metrics, and thank-you
            email are tracked here with progress charts.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 mt-5">
            {!user && (
              <Button variant="outline" size="sm" onClick={onOpenAuthDialog}>
                <LogIn className="mr-1.5 h-3.5 w-3.5 text-primary" />
                Sign In to Sync Cloud History
              </Button>
            )}
            <Button size="sm" onClick={onStartNewInterview}>
              <Play className="mr-1.5 h-3.5 w-3.5" />
              Go to Live Interview
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col gap-4 p-4 sm:p-5 overflow-y-auto min-h-0">
      {/* Cloud Auth Sync Banner */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-lg border text-xs shrink-0 ${
          user
            ? "bg-primary/5 border-primary/30"
            : "bg-muted/50 border-dashed"
        }`}
      >
        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Cloud className="h-4 w-4 text-primary shrink-0" />
              <span>
                Signed in as <strong>{user.email || user.displayName}</strong> —
                your previous interviews &amp; CV library are backed up to Firebase Firestore.
                {isSyncingCloud ? " (Syncing...)" : ""}
              </span>
            </>
          ) : (
            <>
              <CloudOff className="h-4 w-4 text-muted-foreground shrink-0" />
              <span>
                Guest mode (saved only on this browser). Sign in to back up and
                refer back to your interviews on any device.
              </span>
            </>
          )}
        </div>
        {!user && (
          <Button
            size="sm"
            variant="default"
            className="h-7 text-xs"
            onClick={onOpenAuthDialog}
          >
            <LogIn className="mr-1.5 h-3.5 w-3.5" />
            Sign In &amp; Sync
          </Button>
        )}
      </div>

      {/* Summary KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
        <Card className="p-3.5 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10 text-primary">
            <History className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground">Sessions Saved</p>
            <p className="text-lg font-bold">{sessions.length}</p>
          </div>
        </Card>
        <Card className="p-3.5 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10 text-primary">
            <TrendingUp className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground">Avg. Readiness</p>
            <p className="text-lg font-bold">
              {avgScore !== null ? `${avgScore}/100` : "—"}
            </p>
          </div>
        </Card>
        <Card className="p-3.5 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-accent/20 text-accent-foreground">
            <Award className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground">Best Score</p>
            <p className="text-lg font-bold">
              {bestScore !== null ? `${bestScore}/100` : "—"}
            </p>
          </div>
        </Card>
        <Card className="p-3.5 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-muted text-foreground">
            <Briefcase className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground">Careers Practiced</p>
            <p className="text-lg font-bold">{uniqueRoles}</p>
          </div>
        </Card>
      </div>

      {/* Recharts Progress Trend + Recurring Weak-Spot Drill Row */}
      {(trendData.length > 0 || recurringWeakSpots.length > 0) && (
        <div className="grid lg:grid-cols-12 gap-4 shrink-0">
          {trendData.length > 0 && (
            <Card className="lg:col-span-7">
              <CardHeader className="py-2.5 px-4 border-b">
                <CardTitle className="text-xs sm:text-sm flex items-center gap-1.5">
                  <BarChart3 className="h-4 w-4 text-primary" />
                  Interview Performance Trend Over Time
                </CardTitle>
              </CardHeader>
              <CardContent className="p-3 h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={trendData}
                    margin={{ top: 6, right: 12, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 10 }}
                      stroke="hsl(var(--muted-foreground))"
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fontSize: 10 }}
                      stroke="hsl(var(--muted-foreground))"
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        borderColor: "hsl(var(--border))",
                        fontSize: "11px",
                        borderRadius: "8px",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "11px" }} />
                    <Area
                      type="monotone"
                      dataKey="Readiness"
                      stroke="hsl(var(--primary))"
                      fill="hsl(var(--primary))"
                      fillOpacity={0.18}
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="STAR"
                      stroke="hsl(var(--accent))"
                      fill="hsl(var(--accent))"
                      fillOpacity={0.12}
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="Clarity"
                      stroke="#6366f1"
                      fill="#6366f1"
                      fillOpacity={0.08}
                      strokeWidth={1.5}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          {recurringWeakSpots.length > 0 && (
            <Card
              className={
                trendData.length > 0 ? "lg:col-span-5" : "lg:col-span-12"
              }
            >
              <CardHeader className="py-2.5 px-4 border-b">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-xs sm:text-sm flex items-center gap-1.5">
                    <Target className="h-4 w-4 text-destructive" />
                    Top Gaps to Drill Next
                  </CardTitle>
                  <Button
                    size="sm"
                    variant="default"
                    className="h-6 px-2.5 text-[11px]"
                    onClick={() => onDrillWeakSpots(recurringWeakSpots)}
                  >
                    <Play className="mr-1 h-3 w-3" />
                    Drill Weak Spots
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-3.5 space-y-2">
                <ul className="space-y-1.5 text-xs">
                  {recurringWeakSpots.map((spot, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-muted-foreground"
                    >
                      <span className="text-destructive font-bold">•</span>
                      <span className="text-foreground leading-snug">{spot}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Master-Detail Split */}
      <div className="flex-1 grid lg:grid-cols-12 gap-4 min-h-[380px]">
        {/* Left List */}
        <Card className="lg:col-span-4 flex flex-col overflow-hidden">
          <CardHeader className="py-3 px-4 border-b">
            <CardTitle className="text-sm">Past Sessions</CardTitle>
            <CardDescription className="text-xs">
              Click any session to review or reopen.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-2 flex-1 overflow-y-auto space-y-1.5">
            {sessions.map((s) => {
              const isSelected = selectedSession?.id === s.id;
              return (
                <div
                  key={s.id}
                  onClick={() => setSelectedSessionId(s.id)}
                  className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-primary/10 border-primary/50"
                      : "bg-card hover:bg-muted/50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">
                        {s.jobTitle}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {new Date(s.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 shrink-0 text-muted-foreground hover:text-destructive"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteSession(s.id);
                      }}
                      title="Delete session"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 mt-2">
                    {s.scorecard && (
                      <Badge
                        variant={getScoreVariant(
                          s.scorecard.hireReadinessScore
                        )}
                        className="text-[10px] px-1.5 py-0"
                      >
                        {s.scorecard.hireReadinessScore}/100
                      </Badge>
                    )}
                    {s.scorecard?.hireRecommendation && (
                      <Badge
                        variant="outline"
                        className="text-[10px] px-1.5 py-0"
                      >
                        {s.scorecard.hireRecommendation}
                      </Badge>
                    )}
                    <span className="text-[10px] text-muted-foreground ml-auto flex items-center gap-1">
                      <MessageSquare className="h-3 w-3" />
                      {s.messages.length} msgs
                    </span>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Right Session Detail */}
        {selectedSession && (
          <Card className="lg:col-span-8 flex flex-col overflow-hidden">
            <CardHeader className="py-3 px-4 border-b">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-base">
                      {selectedSession.jobTitle}
                    </CardTitle>
                    {selectedSession.scorecard && (
                      <Badge
                        variant={getScoreVariant(
                          selectedSession.scorecard.hireReadinessScore
                        )}
                      >
                        {selectedSession.scorecard.hireReadinessScore}/100 •{" "}
                        {selectedSession.scorecard.hireRecommendation}
                      </Badge>
                    )}
                  </div>
                  <CardDescription className="text-xs mt-0.5">
                    Completed on{" "}
                    {new Date(selectedSession.createdAt).toLocaleString()}
                  </CardDescription>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs px-2.5"
                    onClick={() => handleDownloadSession(selectedSession)}
                  >
                    <Download className="mr-1 h-3.5 w-3.5" />
                    Export .md
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="h-7 text-xs px-2.5"
                    onClick={() => onReopenSession(selectedSession)}
                    title="Load this previous interview back into the Live Interview tab to review or continue"
                  >
                    <FolderOpen className="mr-1 h-3.5 w-3.5 text-primary" />
                    Reopen Interview
                  </Button>
                  <Button
                    size="sm"
                    variant="default"
                    className="h-7 text-xs px-2.5"
                    onClick={() =>
                      onPracticeRoleAgain(selectedSession.jobTitle)
                    }
                  >
                    <Play className="mr-1 h-3.5 w-3.5" />
                    New Practice
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-4 flex-1 overflow-y-auto">
              <Tabs defaultValue="scorecard" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="scorecard" className="text-xs">
                    Scorecard &amp; Breakdown
                  </TabsTrigger>
                  <TabsTrigger value="transcript" className="text-xs">
                    Transcript ({selectedSession.messages.length})
                  </TabsTrigger>
                  <TabsTrigger value="email" className="text-xs">
                    <Mail className="h-3.5 w-3.5 mr-1.5" />
                    Thank-You Email
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="scorecard" className="mt-4 space-y-4">
                  {selectedSession.scorecard ? (
                    <>
                      <p className="text-sm leading-relaxed">
                        {selectedSession.scorecard.summary}
                      </p>
                      <div className="grid sm:grid-cols-2 gap-3">
                        <div className="p-3 rounded-lg border bg-card space-y-1.5">
                          <h4 className="text-xs font-semibold text-primary flex items-center gap-1.5">
                            <CheckCircle2 className="h-4 w-4" />
                            Top Strengths
                          </h4>
                          <ul className="space-y-1 text-xs text-muted-foreground">
                            {selectedSession.scorecard.topStrengths.map(
                              (s, i) => (
                                <li key={i}>• {s}</li>
                              )
                            )}
                          </ul>
                        </div>
                        <div className="p-3 rounded-lg border bg-card space-y-1.5">
                          <h4 className="text-xs font-semibold text-destructive flex items-center gap-1.5">
                            <AlertTriangle className="h-4 w-4" />
                            Areas to Improve
                          </h4>
                          <ul className="space-y-1 text-xs text-muted-foreground">
                            {selectedSession.scorecard.areasToImprove.map(
                              (a, i) => (
                                <li key={i}>• {a}</li>
                              )
                            )}
                          </ul>
                        </div>
                      </div>

                      {selectedSession.scorecard.questionBreakdown?.length >
                        0 && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            Question-by-Question Assessment
                          </h4>
                          {selectedSession.scorecard.questionBreakdown.map(
                            (qb, i) => (
                              <div
                                key={i}
                                className="p-3 rounded-lg border bg-muted/30 space-y-1"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <p className="text-xs font-semibold">
                                    {qb.question}
                                  </p>
                                  <Badge
                                    variant={getScoreVariant(qb.score)}
                                    className="text-[10px]"
                                  >
                                    {qb.score}/100
                                  </Badge>
                                </div>
                                <p className="text-xs text-muted-foreground">
                                  {qb.assessment}
                                </p>
                              </div>
                            )
                          )}
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      No scorecard was generated for this session.
                    </p>
                  )}
                </TabsContent>

                <TabsContent value="transcript" className="mt-4 space-y-3">
                  {selectedSession.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`p-3 rounded-lg border ${
                        m.sender === "user"
                          ? "bg-primary/10 border-primary/30"
                          : "bg-card"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-semibold">
                          {m.sender === "user"
                            ? "You (Interviewee)"
                            : "Interviewer"}
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {m.deliveryMetrics && (
                            <Badge variant="outline" className="text-[10px]">
                              {m.deliveryMetrics.wordCount}w •{" "}
                              {m.deliveryMetrics.fillerCount} fillers •{" "}
                              {m.deliveryMetrics.pacingLabel}
                            </Badge>
                          )}
                          {m.evaluation && (
                            <Badge
                              variant={getScoreVariant(
                                m.evaluation.overallScore
                              )}
                              className="text-[10px]"
                            >
                              Score: {m.evaluation.overallScore}/100 •{" "}
                              {m.evaluation.verdict}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <p className="text-xs whitespace-pre-wrap leading-relaxed">
                        {m.text}
                      </p>
                      {m.evaluation && (
                        <div className="mt-2 pt-2 border-t text-[11px] text-muted-foreground">
                          <span className="font-semibold text-primary">
                            Stronger phrasing:{" "}
                          </span>
                          {m.evaluation.strongerVersion}
                        </div>
                      )}
                    </div>
                  ))}
                </TabsContent>

                <TabsContent value="email" className="mt-4 space-y-3">
                  {selectedSession.scorecard?.thankYouEmail ? (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">
                          Follow-up thank-you email personalized to this session:
                        </span>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs"
                          onClick={() =>
                            handleCopy(
                              selectedSession.scorecard!.thankYouEmail,
                              `hist-email-${selectedSession.id}`
                            )
                          }
                        >
                          {copiedId === `hist-email-${selectedSession.id}` ? (
                            <>
                              <Check className="h-3.5 w-3.5 mr-1 text-primary" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5 mr-1" />
                              Copy Email
                            </>
                          )}
                        </Button>
                      </div>
                      <pre className="p-4 rounded-lg border bg-muted/20 text-xs font-sans whitespace-pre-wrap leading-relaxed">
                        {selectedSession.scorecard.thankYouEmail}
                      </pre>
                    </>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      No thank-you email generated for this session.
                    </p>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
