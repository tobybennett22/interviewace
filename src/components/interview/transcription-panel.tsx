"use client";

import { useState, useRef, useEffect } from "react";
import {
  Loader2,
  Lightbulb,
  FileCheck2,
  RotateCcw,
  Sparkles,
  MessageSquarePlus,
  UserCheck,
  Bot,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Mic,
  Check,
  Volume2,
  VolumeX,
  Award,
  Copy,
  Download,
  Mail,
  CheckCircle2,
  AlertTriangle,
  Hand,
  Timer,
  BookmarkCheck,
  ArrowLeftRight,
  Play,
  Square,
  Gauge,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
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
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { SummarizeInterviewSegmentsOutput } from "@/ai/flows/summarize-interview-segments";
import type { InterviewerStyle } from "@/ai/flows/generate-interview-questions";
import {
  type Message,
  type RoleQuestionOption,
  exportSessionMarkdown,
} from "@/lib/storage";

interface TranscriptionPanelProps {
  transcription: Message[];
  currentInput: string;
  onInputChange: (value: string) => void;
  onSendUserResponse: () => void;
  onAddInterviewerMessage: () => void;
  onAskSpecificQuestion: (questionText: string) => void;
  onAskAiRoleQuestion: () => void;
  onFlipMessageSpeaker: (msgId: string) => void;
  isGeneratingQuestion: boolean;
  roleQuestions: RoleQuestionOption[];
  jobTitle: string;
  isLoading: boolean;
  isInterviewing: boolean;
  isSpeechDetected: boolean;
  micLevel: number;
  autoSendVoice: boolean;
  onToggleAutoSendVoice: () => void;
  silenceCountdownSec: number | null;
  micSpeaker: "user" | "interviewer";
  onToggleMicSpeaker: () => void;
  onFlushAudioSegment: () => void;
  voiceInterviewerEnabled: boolean;
  onToggleVoiceInterviewer: () => void;
  onSpeakText: (text: string) => void;
  interviewScorecard: SummarizeInterviewSegmentsOutput | null;
  isSummarizing: boolean;
  onGenerateSummary: () => void;
  onSaveSession: () => void;
  onResetSession: () => void;
  onOpenCvReviewer: () => void;
  isCvSynced: boolean;

  // Guided Mock Round & 2-Minute Pacing Stopwatch
  mockRoundActive: boolean;
  mockRoundTotal: number;
  mockRoundAnswered: number;
  mockStyle: InterviewerStyle;
  focusWeakSpots: string[];
  answerElapsedSec: number;
  onStartMockRound: (totalQuestions: number, style: InterviewerStyle) => void;
  onStopMockRound: () => void;
}

export function TranscriptionPanel({
  transcription,
  currentInput,
  onInputChange,
  onSendUserResponse,
  onAddInterviewerMessage,
  onAskSpecificQuestion,
  onAskAiRoleQuestion,
  onFlipMessageSpeaker,
  isGeneratingQuestion,
  roleQuestions,
  jobTitle,
  isLoading,
  isInterviewing,
  isSpeechDetected,
  micLevel,
  autoSendVoice,
  onToggleAutoSendVoice,
  silenceCountdownSec,
  micSpeaker,
  onToggleMicSpeaker,
  onFlushAudioSegment,
  voiceInterviewerEnabled,
  onToggleVoiceInterviewer,
  onSpeakText,
  interviewScorecard,
  isSummarizing,
  onGenerateSummary,
  onSaveSession,
  onResetSession,
  onOpenCvReviewer,
  isCvSynced,
  mockRoundActive,
  mockRoundTotal,
  mockRoundAnswered,
  mockStyle,
  focusWeakSpots,
  answerElapsedSec,
  onStartMockRound,
  onStopMockRound,
}: TranscriptionPanelProps) {
  // Start collapsed so the chat feed gets maximum vertical height immediately
  const [showQuestionBank, setShowQuestionBank] = useState(false);
  const [isMockPopoverOpen, setIsMockPopoverOpen] = useState(false);
  const [draftMockCount, setDraftMockCount] = useState<string>("5");
  const [draftMockStyle, setDraftMockStyle] = useState<InterviewerStyle>(
    "Hiring Manager Deep-Dive"
  );
  const [expandedFeedbackIds, setExpandedFeedbackIds] = useState<
    Record<string, boolean>
  >({});
  const [scorecardCollapsed, setScorecardCollapsed] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const feedEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [transcription.length, isLoading, isGeneratingQuestion]);

  const toggleFeedbackExpand = (msgId: string) => {
    setExpandedFeedbackIds((prev) => ({ ...prev, [msgId]: !prev[msgId] }));
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleDownloadReport = () => {
    const md = exportSessionMarkdown(jobTitle, transcription, interviewScorecard);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const safeRole = jobTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    link.download = `interview-report-${safeRole}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const getScoreVariant = (score: number) => {
    if (score >= 80) return "default";
    if (score >= 60) return "secondary";
    return "destructive";
  };

  return (
    <div className="md:col-span-2 flex flex-col gap-2 min-w-0 min-h-[500px] md:min-h-0 md:h-full overflow-hidden">
      {/* Structured Post-Interview Scorecard */}
      {(interviewScorecard || isSummarizing) && (
        <Card className="border-primary/40 bg-primary/5 shrink-0 min-w-0">
          <CardHeader className="py-2 px-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <FileCheck2 className="h-4 w-4 text-primary shrink-0" />
                <CardTitle className="text-xs sm:text-sm font-semibold truncate">
                  Scorecard ({jobTitle})
                </CardTitle>
                {interviewScorecard && (
                  <>
                    <Badge
                      variant={getScoreVariant(
                        interviewScorecard.hireReadinessScore
                      )}
                      className="text-[11px] px-1.5 py-0"
                    >
                      {interviewScorecard.hireReadinessScore}/100
                    </Badge>
                    <Badge variant="outline" className="text-[10px] bg-background">
                      {interviewScorecard.hireRecommendation}
                    </Badge>
                  </>
                )}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {interviewScorecard && (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleDownloadReport}
                      className="h-6 text-[11px] px-2 bg-background"
                    >
                      <Download className="mr-1 h-3 w-3" />
                      Export
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setScorecardCollapsed((c) => !c)}
                      className="h-6 text-xs px-1.5"
                    >
                      {scorecardCollapsed ? (
                        <ChevronDown className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronUp className="h-3.5 w-3.5" />
                      )}
                    </Button>
                  </>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onResetSession}
                  className="h-6 text-[11px] px-2"
                >
                  <RotateCcw className="mr-1 h-3 w-3" />
                  New
                </Button>
              </div>
            </div>
          </CardHeader>

          {!scorecardCollapsed && (
            <CardContent className="py-1.5 px-3.5 pb-2.5">
              {isSummarizing ? (
                <div className="flex items-center gap-2 text-xs text-muted-foreground py-1.5">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                  <span>
                    Scoring hire readiness & drafting your follow-up thank-you email...
                  </span>
                </div>
              ) : (
                interviewScorecard && (
                  <Tabs defaultValue="overview" className="w-full">
                    <TabsList className="grid w-full grid-cols-3 h-7">
                      <TabsTrigger value="overview" className="text-[11px] py-0.5">
                        Overview & Gaps
                      </TabsTrigger>
                      <TabsTrigger value="breakdown" className="text-[11px] py-0.5">
                        Questions ({interviewScorecard.questionBreakdown?.length || 0})
                      </TabsTrigger>
                      <TabsTrigger value="thank-you" className="text-[11px] py-0.5">
                        <Mail className="h-3 w-3 mr-1" />
                        Thank-You Email
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent
                      value="overview"
                      className="mt-2 max-h-40 overflow-y-auto pr-1 space-y-2"
                    >
                      <p className="text-xs leading-relaxed text-foreground">
                        {interviewScorecard.summary}
                      </p>
                      <div className="grid sm:grid-cols-2 gap-2">
                        <div className="p-2 rounded-md border bg-background/80 space-y-1">
                          <p className="text-[11px] font-semibold text-primary flex items-center gap-1">
                            <CheckCircle2 className="h-3 w-3" />
                            Top Strengths
                          </p>
                          <ul className="space-y-0.5 text-[11px] text-muted-foreground">
                            {interviewScorecard.topStrengths.map((s, i) => (
                              <li key={i}>• {s}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="p-2 rounded-md border bg-background/80 space-y-1">
                          <p className="text-[11px] font-semibold text-destructive flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3" />
                            Areas to Improve
                          </p>
                          <ul className="space-y-0.5 text-[11px] text-muted-foreground">
                            {interviewScorecard.areasToImprove.map((a, i) => (
                              <li key={i}>• {a}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent
                      value="breakdown"
                      className="mt-2 max-h-40 overflow-y-auto pr-1 space-y-1.5"
                    >
                      {interviewScorecard.questionBreakdown?.length > 0 ? (
                        interviewScorecard.questionBreakdown.map((qb, i) => (
                          <div
                            key={i}
                            className="p-2 rounded-md border bg-background/80 space-y-1"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-xs font-semibold text-foreground">
                                {qb.question}
                              </p>
                              <Badge
                                variant={getScoreVariant(qb.score)}
                                className="text-[10px] shrink-0"
                              >
                                {qb.score}/100
                              </Badge>
                            </div>
                            <p className="text-[11px] text-muted-foreground">
                              {qb.assessment}
                            </p>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-muted-foreground">
                          Answer questions during the session to populate per-question scores.
                        </p>
                      )}
                    </TabsContent>

                    <TabsContent
                      value="thank-you"
                      className="mt-2 max-h-40 overflow-y-auto pr-1 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-muted-foreground">
                          Personalized to this interview:
                        </span>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-6 px-2 text-[11px] bg-background"
                          onClick={() =>
                            handleCopy(
                              interviewScorecard.thankYouEmail,
                              "thank-you-email"
                            )
                          }
                        >
                          {copiedId === "thank-you-email" ? (
                            <>
                              <Check className="h-3 w-3 mr-1 text-primary" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3 mr-1" />
                              Copy Email
                            </>
                          )}
                        </Button>
                      </div>
                      <pre className="text-xs font-sans whitespace-pre-wrap p-2 rounded-md border bg-background/90 leading-relaxed">
                        {interviewScorecard.thankYouEmail}
                      </pre>
                    </TabsContent>
                  </Tabs>
                )
              )}
            </CardContent>
          )}
        </Card>
      )}

      {/* Main Chat Card */}
      <Card className="flex-1 min-h-0 min-w-0 flex flex-col overflow-hidden">
        {/* Ultra-Slim Single-Row Chat Toolbar */}
        <CardHeader className="py-2 px-3.5 border-b shrink-0 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <CardTitle className="text-sm font-semibold shrink-0">
                Interview Feed
              </CardTitle>

              {/* Collapsible Question Bank Pill */}
              {roleQuestions.length > 0 && (
                <Button
                  variant={showQuestionBank ? "secondary" : "outline"}
                  size="sm"
                  onClick={() => setShowQuestionBank((v) => !v)}
                  className="h-6 px-2 text-[11px]"
                >
                  <HelpCircle className="h-3 w-3 mr-1 text-primary" />
                  Questions ({roleQuestions.length})
                  {showQuestionBank ? (
                    <ChevronUp className="ml-1 h-3 w-3" />
                  ) : (
                    <ChevronDown className="ml-1 h-3 w-3" />
                  )}
                </Button>
              )}

              {/* Live Mic Status & Turn-Taking Controls */}
              {isInterviewing && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full border bg-muted/60">
                    <Mic
                      className={`h-3 w-3 ${
                        isSpeechDetected
                          ? "text-primary animate-pulse"
                          : "text-muted-foreground"
                      }`}
                    />
                    <span className="text-[10px] font-medium">
                      {isSpeechDetected
                        ? silenceCountdownSec !== null && autoSendVoice
                          ? `Sending in ${silenceCountdownSec}s...`
                          : "Listening..."
                        : "Mic Standby"}
                    </span>
                    <div className="w-10 h-1.5 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all duration-100"
                        style={{
                          width: `${Math.min(100, Math.max(4, micLevel))}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Manual vs Auto-Send (4.5s) Toggle */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onToggleAutoSendVoice}
                    className="h-6 px-2 text-[10px]"
                    title={
                      autoSendVoice
                        ? "Auto-sends after 4.5s of silence. Click to switch to Manual (never interrupts)."
                        : "Manual mode: keeps recording until you click Finish. Click to switch to Auto (4.5s)."
                    }
                  >
                    {autoSendVoice ? (
                      <>
                        <Timer className="h-3 w-3 mr-1 text-primary" />
                        Auto (4.5s)
                      </>
                    ) : (
                      <>
                        <Hand className="h-3 w-3 mr-1 text-primary" />
                        Manual Stop
                      </>
                    )}
                  </Button>

                  {/* Who is speaking on mic: You (Interviewee) vs Interviewer */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onToggleMicSpeaker}
                    className="h-6 px-2 text-[10px]"
                    title="Choose whether the microphone is capturing your answer (Interviewee) or the interviewer's question"
                  >
                    Mic: {micSpeaker === "user" ? "You (Interviewee)" : "Interviewer"}
                  </Button>

                  {isSpeechDetected && (
                    <Button
                      variant="default"
                      size="sm"
                      onClick={onFlushAudioSegment}
                      className="h-6 px-2 text-[10px]"
                    >
                      <Check className="mr-1 h-3 w-3" />
                      Done Speaking
                    </Button>
                  )}
                </div>
              )}
            </div>

            {/* Right Action Buttons */}
            <div className="flex items-center gap-1.5">
              <Button
                variant={voiceInterviewerEnabled ? "secondary" : "ghost"}
                size="sm"
                onClick={onToggleVoiceInterviewer}
                className="h-7 text-xs px-2"
                title="Have the AI Interviewer read questions out loud"
              >
                {voiceInterviewerEnabled ? (
                  <>
                    <Volume2 className="mr-1 h-3.5 w-3.5 text-primary" />
                    <span className="hidden sm:inline">Voice ON</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="mr-1 h-3.5 w-3.5 text-muted-foreground" />
                    <span className="hidden sm:inline">Voice OFF</span>
                  </>
                )}
              </Button>

              {/* Guided Mock Round Popover */}
              {!mockRoundActive ? (
                <Popover
                  open={isMockPopoverOpen}
                  onOpenChange={setIsMockPopoverOpen}
                >
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 text-xs px-2 border-primary/40 text-primary hover:bg-primary/10"
                      title="Start a guided timed mock interview round with automatic follow-up probing & scorecard"
                    >
                      <Play className="mr-1 h-3 w-3" />
                      Mock Round
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent align="end" className="w-72 p-3.5 space-y-3">
                    <div>
                      <p className="text-xs font-semibold">
                        Start Guided Mock Interview
                      </p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        Auto-advances with realistic follow-up probes, a 2-minute
                        pacing timer, and an automatic Scorecard at the end.
                      </p>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-muted-foreground">
                        Round Length
                      </label>
                      <Select
                        value={draftMockCount}
                        onValueChange={setDraftMockCount}
                      >
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="3" className="text-xs">
                            Quick Screen (3 Questions)
                          </SelectItem>
                          <SelectItem value="5" className="text-xs">
                            Standard Round (5 Questions)
                          </SelectItem>
                          <SelectItem value="8" className="text-xs">
                            Full Panel Deep-Dive (8 Questions)
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-muted-foreground">
                        Interviewer Style
                      </label>
                      <Select
                        value={draftMockStyle}
                        onValueChange={(v) =>
                          setDraftMockStyle(v as InterviewerStyle)
                        }
                      >
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Friendly Screen" className="text-xs">
                            Friendly Screen
                          </SelectItem>
                          <SelectItem
                            value="Hiring Manager Deep-Dive"
                            className="text-xs"
                          >
                            Hiring Manager Deep-Dive
                          </SelectItem>
                          <SelectItem
                            value="Tough / Curveball"
                            className="text-xs"
                          >
                            Tough / Curveball
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <Button
                      size="sm"
                      className="w-full h-8 text-xs"
                      onClick={() => {
                        setIsMockPopoverOpen(false);
                        onStartMockRound(
                          Number(draftMockCount) || 5,
                          draftMockStyle
                        );
                      }}
                    >
                      <Play className="mr-1.5 h-3.5 w-3.5" />
                      Launch {draftMockCount}-Question Mock Round
                    </Button>
                  </PopoverContent>
                </Popover>
              ) : (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={onStopMockRound}
                  className="h-7 text-xs px-2"
                >
                  <Square className="mr-1 h-3 w-3" />
                  End Round
                </Button>
              )}

              <Button
                variant="default"
                size="sm"
                onClick={onAskAiRoleQuestion}
                disabled={isGeneratingQuestion || isLoading}
                className="h-7 text-xs px-2.5"
              >
                {isGeneratingQuestion ? (
                  <>
                    <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />
                    Asking...
                  </>
                ) : (
                  <>
                    <Bot className="mr-1 h-3.5 w-3.5" />
                    AI Ask Question
                  </>
                )}
              </Button>

              {transcription.length > 0 && !isInterviewing && (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onSaveSession}
                    className="h-7 text-xs px-2"
                    title="Save this interview to History so you can revisit it later"
                  >
                    <BookmarkCheck className="mr-1 h-3 w-3 text-primary" />
                    Save
                  </Button>
                  {!interviewScorecard && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={onGenerateSummary}
                      disabled={isSummarizing}
                      className="h-7 text-xs px-2"
                    >
                      <Sparkles className="mr-1 h-3 w-3 text-primary" />
                      Scorecard
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onResetSession}
                    className="h-7 text-xs px-1.5"
                    title="Clear transcript"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Slim Active Mock Round Progress & 2-Minute Pacing Timer */}
          {(mockRoundActive || (transcription.length > 0 && answerElapsedSec > 0)) && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-border/60 text-[11px]">
              <div className="flex flex-wrap items-center gap-2">
                {mockRoundActive && (
                  <>
                    <Badge variant="default" className="text-[10px] px-1.5 py-0">
                      Mock Q{Math.min(mockRoundAnswered + 1, mockRoundTotal)} /{" "}
                      {mockRoundTotal}
                    </Badge>
                    <span className="font-medium text-foreground">
                      {mockStyle}
                    </span>
                    {focusWeakSpots.length > 0 && (
                      <Badge
                        variant="outline"
                        className="text-[10px] border-destructive/40 text-destructive"
                      >
                        Drilling Weak Spots
                      </Badge>
                    )}
                  </>
                )}
              </div>

              {answerElapsedSec > 0 && (
                <div
                  className={`flex items-center gap-1 font-mono font-semibold ${
                    answerElapsedSec >= 135
                      ? "text-destructive"
                      : answerElapsedSec >= 105
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-muted-foreground"
                  }`}
                  title="Recommended interview answer length is 1–2 minutes"
                >
                  <Timer className="h-3 w-3" />
                  <span>
                    {Math.floor(answerElapsedSec / 60)}:
                    {String(answerElapsedSec % 60).padStart(2, "0")} / 2:00
                    target
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Expandable Question Bank Drawer (Collapsed by default to maximize chat height) */}
          {showQuestionBank && roleQuestions.length > 0 && (
            <div className="pt-2 border-t border-border/60 grid grid-cols-1 sm:grid-cols-3 gap-2">
              {roleQuestions.slice(0, 3).map((rq, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={isLoading || isGeneratingQuestion}
                  onClick={() => {
                    setShowQuestionBank(false);
                    onAskSpecificQuestion(rq.question);
                  }}
                  title={rq.whyAsked || rq.question}
                  className="text-left min-w-0 p-2 rounded-md border bg-muted/40 hover:bg-primary/10 hover:border-primary/40 transition-colors disabled:opacity-50"
                >
                  <Badge
                    variant="outline"
                    className="text-[9px] px-1.5 py-0 mb-1 border-primary/30 text-primary"
                  >
                    {rq.category}
                  </Badge>
                  <p className="text-xs line-clamp-2 break-words text-foreground font-medium">
                    {rq.question}
                  </p>
                </button>
              ))}
            </div>
          )}
        </CardHeader>

        {/* Maximized Scrollable Message Feed */}
        <CardContent className="flex-1 min-h-0 min-w-0 overflow-y-auto px-4 py-3">
          <div className="space-y-3.5 w-full min-w-0">
            {transcription.map((msg) => {
              const isExpanded = expandedFeedbackIds[msg.id] ?? false;
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col w-full min-w-0 ${
                    msg.sender === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[88%] sm:max-w-[80%] px-3.5 py-2.5 rounded-lg shadow-sm break-words ${
                      msg.sender === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-card border text-card-foreground"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 mb-0.5">
                      <p className="text-[11px] font-semibold opacity-85">
                        {msg.sender === "user"
                          ? "You (Interviewee)"
                          : `Interviewer (${jobTitle})`}
                      </p>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onFlipMessageSpeaker(msg.id)}
                          title={
                            msg.sender === "user"
                              ? "Switch speaker to Interviewer"
                              : "Switch speaker to You (Interviewee) & grade answer"
                          }
                          className="opacity-55 hover:opacity-100 transition-opacity"
                        >
                          <ArrowLeftRight className="h-3 w-3" />
                        </button>
                        {msg.sender === "interviewer" && (
                          <button
                            type="button"
                            onClick={() => onSpeakText(msg.text)}
                            title="Read question aloud"
                            className="opacity-60 hover:opacity-100 transition-opacity"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
                      {msg.text}
                    </p>
                  </div>

                  {/* Inline Per-Answer Coaching Card */}
                  {msg.sender === "user" && msg.isEvaluating && (
                    <div className="mt-1 flex items-center gap-1.5 text-[11px] text-muted-foreground px-2">
                      <Loader2 className="h-3 w-3 animate-spin text-primary" />
                      <span>Coach is grading your answer & STAR structure...</span>
                    </div>
                  )}

                  {msg.sender === "user" && msg.evaluation && (
                    <div className="mt-1.5 w-full max-w-[88%] sm:max-w-[80%] rounded-lg border border-primary/30 bg-card/90 p-2.5 shadow-sm space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Award className="h-3.5 w-3.5 text-primary" />
                          <span className="text-xs font-semibold">Score:</span>
                          <Badge
                            variant={getScoreVariant(
                              msg.evaluation.overallScore
                            )}
                            className="text-[11px] px-1.5 py-0"
                          >
                            {msg.evaluation.overallScore}/100
                          </Badge>
                          <Badge
                            variant="outline"
                            className="text-[10px] px-1.5 py-0"
                          >
                            {msg.evaluation.verdict}
                          </Badge>
                        </div>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleFeedbackExpand(msg.id)}
                          className="h-6 px-2 text-[11px] text-primary"
                        >
                          {isExpanded ? (
                            <>
                              Hide Coaching <ChevronUp className="ml-1 h-3 w-3" />
                            </>
                          ) : (
                            <>
                              Coaching & Stronger Answer{" "}
                              <ChevronDown className="ml-1 h-3 w-3" />
                            </>
                          )}
                        </Button>
                      </div>

                      {/* Delivery, Pacing & Filler-Word Analytics Strip */}
                      {msg.deliveryMetrics && (
                        <div className="flex flex-wrap items-center gap-1.5 text-[10px] pt-0.5">
                          <span className="inline-flex items-center gap-1 text-muted-foreground">
                            <Gauge className="h-3 w-3 text-primary" />
                            {msg.deliveryMetrics.wordCount} words
                          </span>
                          {msg.deliveryMetrics.durationSec && (
                            <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                              {msg.deliveryMetrics.durationSec}s
                              {msg.deliveryMetrics.wordsPerMinute
                                ? ` (${msg.deliveryMetrics.wordsPerMinute} WPM)`
                                : ""}
                            </Badge>
                          )}
                          <Badge
                            variant="outline"
                            className={`text-[10px] px-1.5 py-0 ${
                              msg.deliveryMetrics.fillerCount > 0
                                ? "border-amber-400 text-amber-700 dark:text-amber-300 bg-amber-50/50 dark:bg-amber-950/30"
                                : "border-primary/40 text-primary"
                            }`}
                            title={
                              msg.deliveryMetrics.fillerWordsFound.length > 0
                                ? `Detected: ${msg.deliveryMetrics.fillerWordsFound.join(", ")}`
                                : "Clean delivery with zero filler words!"
                            }
                          >
                            {msg.deliveryMetrics.fillerCount === 0
                              ? "0 fillers ✓"
                              : `${msg.deliveryMetrics.fillerCount} filler${
                                  msg.deliveryMetrics.fillerCount > 1 ? "s" : ""
                                }: ${msg.deliveryMetrics.fillerWordsFound
                                  .slice(0, 2)
                                  .join(", ")}`}
                          </Badge>
                          <Badge
                            variant={
                              msg.deliveryMetrics.pacingLabel === "Ideal Pace"
                                ? "secondary"
                                : "outline"
                            }
                            className="text-[10px] px-1.5 py-0"
                          >
                            {msg.deliveryMetrics.pacingLabel}
                          </Badge>
                        </div>
                      )}

                      <div className="grid grid-cols-3 gap-2">
                        <div className="space-y-0.5">
                          <div className="flex justify-between text-[10px] text-muted-foreground">
                            <span>Clarity</span>
                            <span className="font-semibold text-foreground">
                              {msg.evaluation.clarityScore}
                            </span>
                          </div>
                          <Progress
                            value={msg.evaluation.clarityScore}
                            className="h-1.5"
                          />
                        </div>
                        <div className="space-y-0.5">
                          <div className="flex justify-between text-[10px] text-muted-foreground">
                            <span>Relevance</span>
                            <span className="font-semibold text-foreground">
                              {msg.evaluation.relevanceScore}
                            </span>
                          </div>
                          <Progress
                            value={msg.evaluation.relevanceScore}
                            className="h-1.5"
                          />
                        </div>
                        <div className="space-y-0.5">
                          <div className="flex justify-between text-[10px] text-muted-foreground">
                            <span>STAR Impact</span>
                            <span className="font-semibold text-foreground">
                              {msg.evaluation.starScore}
                            </span>
                          </div>
                          <Progress
                            value={msg.evaluation.starScore}
                            className="h-1.5"
                          />
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="pt-2 border-t space-y-2 text-xs">
                          <div className="grid sm:grid-cols-2 gap-2">
                            <div className="space-y-1">
                              <p className="font-semibold text-primary text-[11px]">
                                ✓ What Worked
                              </p>
                              <ul className="space-y-0.5 text-muted-foreground">
                                {msg.evaluation.whatWorked.map((w, idx) => (
                                  <li key={idx}>• {w}</li>
                                ))}
                              </ul>
                            </div>
                            <div className="space-y-1">
                              <p className="font-semibold text-destructive text-[11px]">
                                ↗ How to Strengthen
                              </p>
                              <ul className="space-y-0.5 text-muted-foreground">
                                {msg.evaluation.improvements.map((imp, idx) => (
                                  <li key={idx}>• {imp}</li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          <div className="p-2.5 rounded-md bg-primary/10 border border-primary/20 space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-semibold text-primary">
                                Stronger Way to Say It
                              </span>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-5 px-1.5 text-[10px]"
                                onClick={() =>
                                  handleCopy(
                                    msg.evaluation!.strongerVersion,
                                    `stronger-${msg.id}`
                                  )
                                }
                              >
                                {copiedId === `stronger-${msg.id}` ? (
                                  <>
                                    <Check className="h-3 w-3 mr-1 text-primary" />
                                    Copied
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3 w-3 mr-1" />
                                    Copy
                                  </>
                                )}
                              </Button>
                            </div>
                            <p className="text-xs leading-relaxed text-foreground">
                              {msg.evaluation.strongerVersion}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {(isLoading || isGeneratingQuestion) && (
              <div className="flex justify-center items-center p-3">
                <Loader2 className="animate-spin h-4 w-4 text-primary shrink-0" />
                <p className="ml-2 text-xs text-muted-foreground">
                  {isGeneratingQuestion
                    ? `AI Interviewer is crafting a ${jobTitle} question...`
                    : `AI Co-pilot is generating ${jobTitle} talking points & STAR stories...`}
                </p>
              </div>
            )}

            {!isInterviewing && transcription.length === 0 && (
              <div className="space-y-3 mt-1">
                <Alert>
                  <Lightbulb className="h-4 w-4" />
                  <AlertTitle>
                    Ready to Practice for{" "}
                    <span className="text-primary">{jobTitle}</span>
                  </AlertTitle>
                  <AlertDescription className="text-xs leading-relaxed mt-1">
                    • Change your career anytime via the{" "}
                    <strong>{jobTitle}</strong> picker in the top bar.
                    <br />• Click <strong>AI Ask Question</strong> or{" "}
                    <strong>Questions ({roleQuestions.length})</strong> above, or
                    click <strong>Start Mic</strong> to speak (uses{" "}
                    <strong>Manual Stop</strong> by default so it never cuts you
                    off mid-sentence—or switch to <strong>Auto 4.5s</strong>).
                    <br />• Visit{" "}
                    <button
                      type="button"
                      onClick={onOpenCvReviewer}
                      className="underline font-semibold text-primary hover:opacity-80"
                    >
                      CV Kit
                    </button>{" "}
                    to upload a PDF/DOCX CV, export a formatted PDF resume, and
                    generate a tailored cover letter.
                  </AlertDescription>
                </Alert>

                {!isCvSynced && (
                  <div className="p-3.5 rounded-lg border border-dashed bg-muted/30 flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <p className="text-xs font-semibold">
                        Tailor your CV, Cover Letter & Answers for {jobTitle}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Upload your CV (PDF, DOCX, TXT) so all coaching uses your real experience.
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs"
                      onClick={onOpenCvReviewer}
                    >
                      Open CV Kit
                    </Button>
                  </div>
                )}
              </div>
            )}

            <div ref={feedEndRef} />
          </div>
        </CardContent>

        {/* Compact Single-Row Input Bar */}
        <CardFooter className="border-t p-2.5 px-3 shrink-0 bg-card">
          <div className="flex flex-col sm:flex-row w-full items-stretch sm:items-center gap-2">
            <Textarea
              placeholder={`Type a ${jobTitle} question (Enter) or your answer (Shift+Enter for new line)...`}
              value={currentInput}
              onChange={(e) => onInputChange(e.target.value)}
              className="flex-1 min-h-[42px] max-h-24 resize-y text-sm py-2"
              rows={1}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  onAddInterviewerMessage();
                }
              }}
            />
            <div className="flex items-center gap-1.5 shrink-0">
              <Button
                onClick={onAddInterviewerMessage}
                disabled={!currentInput.trim() || isLoading}
                variant="default"
                size="sm"
                className="flex-1 sm:flex-none h-8 text-xs px-2.5"
              >
                <MessageSquarePlus className="mr-1 h-3.5 w-3.5" />
                Interviewer
              </Button>
              <Button
                onClick={onSendUserResponse}
                disabled={!currentInput.trim() || isLoading}
                variant="outline"
                size="sm"
                className="flex-1 sm:flex-none h-8 text-xs px-2.5"
              >
                <UserCheck className="mr-1 h-3.5 w-3.5" />
                My Answer
              </Button>
            </div>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
