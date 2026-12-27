"use client";

import { useState } from "react";
import {
  Mic,
  MicOff,
  MonitorSpeaker,
  Sparkles,
  Loader2,
  Eye,
  Trash2,
  Timer,
  Hand,
  Lightbulb,
  BookOpen,
  Tag,
  Send,
  AlertCircle,
  Check,
  AArrowUp,
  AArrowDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

export interface AudioInputDeviceOption {
  deviceId: string;
  label: string;
}

interface PrompterPanelProps {
  jobTitle: string;
  talkingPoints: string[];
  keywords: string[];
  exampleStories: string[];
  isLoading: boolean;
  latestQuestion?: string;

  // Live Audio & Teleprompter Controls
  isListening: boolean;
  audioSource: "mic" | "tab";
  isSpeechDetected: boolean;
  micLevel: number;
  micError: string | null;
  audioDevices: AudioInputDeviceOption[];
  selectedMicId: string;
  onSelectMicId: (id: string) => void;
  onStartMic: () => void;
  onStartTabAudio: () => void;
  onStopListening: () => void;

  // Live streaming captions + turn controls
  liveCaption: string;
  onLiveCaptionChange: (text: string) => void;
  onClearLiveCaption: () => void;
  onTriggerCuesFromCaption: () => void;
  usingBrowserSpeech: boolean;
  autoSendVoice: boolean;
  onToggleAutoSendVoice: () => void;
  silenceCountdownSec: number | null;
  micSpeaker: "user" | "interviewer";
  onToggleMicSpeaker: () => void;
  onFlushAudioSegment: () => void;
}

const FONT_SIZES = [
  { label: "S", pointClass: "text-sm", storyClass: "text-xs" },
  { label: "M", pointClass: "text-base", storyClass: "text-sm" },
  { label: "L", pointClass: "text-lg sm:text-xl", storyClass: "text-base" },
  { label: "XL", pointClass: "text-xl sm:text-2xl", storyClass: "text-lg" },
];

export function PrompterPanel({
  jobTitle,
  talkingPoints,
  keywords,
  exampleStories,
  isLoading,
  latestQuestion,
  isListening,
  audioSource,
  isSpeechDetected,
  micLevel,
  micError,
  audioDevices,
  selectedMicId,
  onSelectMicId,
  onStartMic,
  onStartTabAudio,
  onStopListening,
  liveCaption,
  onLiveCaptionChange,
  onClearLiveCaption,
  onTriggerCuesFromCaption,
  usingBrowserSpeech,
  autoSendVoice,
  onToggleAutoSendVoice,
  silenceCountdownSec,
  micSpeaker,
  onToggleMicSpeaker,
  onFlushAudioSegment,
}: PrompterPanelProps) {
  const [fontIdx, setFontIdx] = useState(2); // Default "L" for crisp webcam glanceability
  const [selectedStoryIdx, setSelectedStoryIdx] = useState(0);

  const fontCfg = FONT_SIZES[fontIdx] || FONT_SIZES[2];
  const activeStory =
    exampleStories[selectedStoryIdx] ?? exampleStories[0] ?? null;

  // 5-bar visual mic meter thresholds
  const meterBars = [12, 28, 46, 66, 84];

  const handlePrimarySend = () => {
    if (liveCaption.trim()) {
      onTriggerCuesFromCaption();
    } else if (isListening) {
      onFlushAudioSegment();
    }
  };

  return (
    <div className="col-span-full flex flex-col min-w-0 min-h-0 h-full overflow-hidden max-w-5xl w-full mx-auto">
      <Card className="flex-1 min-h-0 min-w-0 flex flex-col overflow-hidden border-primary/40 shadow-lg">
        {/* Top Live Teleprompter Control Bar */}
        <CardHeader className="py-2.5 px-4 border-b bg-primary/5 shrink-0 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Title + Role + Live Audio Level Indicator */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5">
                <Eye className="h-4 w-4 text-primary" />
                <CardTitle className="text-sm sm:text-base font-semibold">
                  Live Teleprompter
                </CardTitle>
              </div>
              <Badge variant="secondary" className="text-[11px]">
                {jobTitle}
              </Badge>

              {/* Animated Real-Time Audio Level Equalizer */}
              {isListening && (
                <div className="flex items-center gap-2 px-2.5 py-1 rounded-full border bg-background">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isSpeechDetected
                        ? "bg-primary animate-pulse"
                        : "bg-muted-foreground/40"
                    }`}
                  />
                  <div
                    className="flex items-end gap-0.5 h-3.5"
                    title={`Audio input level: ${micLevel}%`}
                  >
                    {meterBars.map((threshold, idx) => (
                      <div
                        key={idx}
                        className={`w-1 rounded-sm transition-all duration-75 ${
                          micLevel >= threshold
                            ? "bg-primary"
                            : "bg-muted-foreground/25"
                        }`}
                        style={{ height: `${35 + idx * 15}%` }}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] font-medium">
                    {audioSource === "tab" ? "Tab Audio" : "Mic"}:{" "}
                    {isSpeechDetected
                      ? silenceCountdownSec !== null && autoSendVoice
                        ? `Updating in ${silenceCountdownSec}s...`
                        : "Hearing speech"
                      : "Listening..."}
                  </span>
                </div>
              )}
            </div>

            {/* Right Controls: Mic / Tab Audio / Device Picker / Font Size */}
            <div className="flex flex-wrap items-center gap-1.5">
              {/* Microphone Device Picker */}
              {audioDevices.length > 0 && (
                <Select
                  value={selectedMicId || "default"}
                  onValueChange={(val) =>
                    onSelectMicId(val === "default" ? "" : val)
                  }
                >
                  <SelectTrigger
                    className="h-7 w-[150px] sm:w-[180px] text-[11px] bg-background"
                    title="Select which microphone to use"
                  >
                    <SelectValue placeholder="Default Microphone" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default" className="text-xs">
                      Default Microphone
                    </SelectItem>
                    {audioDevices.map((d) => (
                      <SelectItem
                        key={d.deviceId}
                        value={d.deviceId}
                        className="text-xs"
                      >
                        {d.label || `Microphone (${d.deviceId.slice(0, 6)})`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              {/* Start / Stop Audio Capture */}
              {!isListening ? (
                <>
                  <Button
                    size="sm"
                    variant="default"
                    className="h-7 px-2.5 text-xs"
                    onClick={onStartMic}
                  >
                    <Mic className="mr-1 h-3.5 w-3.5" />
                    Start Mic
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 px-2.5 text-xs bg-background"
                    onClick={onStartTabAudio}
                    title="Capture audio directly from a Zoom, Google Meet, or Teams browser tab"
                  >
                    <MonitorSpeaker className="mr-1 h-3.5 w-3.5 text-primary" />
                    Hear Meeting Tab
                  </Button>
                </>
              ) : (
                <Button
                  size="sm"
                  variant="destructive"
                  className="h-7 px-2.5 text-xs"
                  onClick={onStopListening}
                >
                  <MicOff className="mr-1 h-3.5 w-3.5" />
                  Stop Audio
                </Button>
              )}

              {/* Auto vs Manual Cue Mode */}
              <Button
                size="sm"
                variant="outline"
                className="h-7 px-2 text-[11px] bg-background"
                onClick={onToggleAutoSendVoice}
                title={
                  autoSendVoice
                    ? "Auto mode: updates cues after 4.5s pause"
                    : "Manual mode: keeps listening until you click Get Cues Now"
                }
              >
                {autoSendVoice ? (
                  <>
                    <Timer className="mr-1 h-3 w-3 text-primary" />
                    Auto (4.5s)
                  </>
                ) : (
                  <>
                    <Hand className="mr-1 h-3 w-3 text-primary" />
                    Manual
                  </>
                )}
              </Button>

              {/* Speaker Mode (You / Interviewee vs Interviewer) */}
              <Button
                size="sm"
                variant="outline"
                className="h-7 px-2 text-[11px] bg-background"
                onClick={onToggleMicSpeaker}
                title="Switch whether you are recording your own answer (Interviewee) or listening to the Interviewer's question"
              >
                Hearing:{" "}
                {micSpeaker === "interviewer"
                  ? "Interviewer"
                  : "You (Interviewee)"}
              </Button>

              {/* Font Size Adjuster */}
              <div className="flex items-center border rounded-md bg-background">
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7"
                  disabled={fontIdx <= 0}
                  onClick={() => setFontIdx((i) => Math.max(0, i - 1))}
                  title="Smaller teleprompter text"
                >
                  <AArrowDown className="h-3.5 w-3.5" />
                </Button>
                <span className="text-[10px] font-semibold px-1 text-muted-foreground">
                  {fontCfg.label}
                </span>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7"
                  disabled={fontIdx >= FONT_SIZES.length - 1}
                  onClick={() =>
                    setFontIdx((i) => Math.min(FONT_SIZES.length - 1, i + 1))
                  }
                  title="Larger teleprompter text"
                >
                  <AArrowUp className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </div>

          {/* Microphone Error Banner (if permission denied or device busy) */}
          {micError && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-destructive/10 border border-destructive/30 text-xs text-destructive">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{micError}</span>
            </div>
          )}

          {/* Live Caption & Instant Trigger Strip */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="relative flex-1 flex items-center">
              <Input
                value={liveCaption}
                onChange={(e) => onLiveCaptionChange(e.target.value)}
                placeholder={
                  isListening
                    ? usingBrowserSpeech && audioSource === "mic"
                      ? "Live captions appear here as words are spoken — or type/edit a question and press Enter..."
                      : "Audio is recording — speak or let the interviewer ask, then click 'Get Cues Now'..."
                    : "Click 'Start Mic' or 'Hear Meeting Tab' above, or type the interviewer's question here and press Enter..."
                }
                className="h-8 text-xs bg-background pr-8"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handlePrimarySend();
                  }
                }}
              />
              {liveCaption && (
                <button
                  type="button"
                  onClick={onClearLiveCaption}
                  className="absolute right-2 text-muted-foreground hover:text-foreground"
                  title="Clear live caption"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <Button
              size="sm"
              variant="default"
              className="h-8 px-3 text-xs shrink-0"
              disabled={isLoading || (!liveCaption.trim() && !isListening)}
              onClick={handlePrimarySend}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  Generating Cues...
                </>
              ) : liveCaption.trim() ? (
                <>
                  <Send className="mr-1.5 h-3.5 w-3.5" />
                  Get Cues Now
                </>
              ) : (
                <>
                  <Check className="mr-1.5 h-3.5 w-3.5" />
                  Done Listening → Get Cues
                </>
              )}
            </Button>
          </div>
        </CardHeader>

        {/* Main Glanceable Teleprompter Body */}
        <CardContent className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* Active Question Banner */}
          {latestQuestion && (
            <div className="px-4 py-2.5 rounded-lg bg-muted/50 border text-xs sm:text-sm">
              <span className="font-semibold text-primary mr-1.5">
                Active Question:
              </span>
              <span className="text-foreground">{latestQuestion}</span>
            </div>
          )}

          {/* Talking Points (Large High-Contrast Teleprompter Cards) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                Key Talking Points
              </h3>
              {isLoading && (
                <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Loader2 className="h-3 w-3 animate-spin text-primary" />
                  Refreshing cues...
                </span>
              )}
            </div>

            {isLoading && talkingPoints.length === 0 ? (
              <div className="space-y-3">
                <Skeleton className="h-16 w-full rounded-xl" />
                <Skeleton className="h-16 w-full rounded-xl" />
                <Skeleton className="h-16 w-5/6 rounded-xl" />
              </div>
            ) : talkingPoints.length > 0 ? (
              <div className="space-y-2.5">
                {talkingPoints.map((point, i) => (
                  <div
                    key={i}
                    className="p-3.5 sm:p-4 rounded-xl border-l-4 border-l-primary border bg-card shadow-sm"
                  >
                    <p
                      className={`${fontCfg.pointClass} font-medium leading-snug text-foreground`}
                    >
                      {point}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 border border-dashed rounded-xl bg-muted/20 px-4">
                <Lightbulb className="mx-auto h-9 w-9 text-primary/60 mb-2.5" />
                <p className="text-sm font-medium text-foreground">
                  Teleprompter Ready for {jobTitle}
                </p>
                <p className="text-xs text-muted-foreground max-w-md mx-auto mt-1 leading-relaxed">
                  Click <strong>Start Mic</strong> (to hear your room/voice) or{" "}
                  <strong>Hear Meeting Tab</strong> (to listen directly to a
                  Zoom/Teams/Meet browser tab). When a question finishes, click{" "}
                  <strong>Get Cues Now</strong> (or switch to{" "}
                  <strong>Auto 4.5s</strong>) for instant glanceable bullet cues.
                </p>
              </div>
            )}
          </div>

          {/* Keywords & STAR Stories Side-by-Side on Wide Screens */}
          {(keywords.length > 0 || exampleStories.length > 0) && (
            <div className="grid md:grid-cols-12 gap-4 pt-2 border-t">
              {/* Power Keywords */}
              {keywords.length > 0 && (
                <div className="md:col-span-5 space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Tag className="h-3.5 w-3.5 text-primary" />
                    Power Keywords to Mention
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {keywords.map((keyword, i) => (
                      <Badge
                        key={i}
                        variant="secondary"
                        className="text-xs sm:text-sm px-2.5 py-1 bg-accent/25 text-accent-foreground border border-accent/40"
                      >
                        {keyword}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Switchable STAR Story Cues */}
              {exampleStories.length > 0 && (
                <div
                  className={`${
                    keywords.length > 0 ? "md:col-span-7" : "md:col-span-12"
                  } space-y-2`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                      <BookOpen className="h-3.5 w-3.5 text-primary" />
                      STAR Story Cue
                    </h3>
                    {exampleStories.length > 1 && (
                      <div className="flex items-center gap-1">
                        {exampleStories.map((_, idx) => (
                          <Button
                            key={idx}
                            size="sm"
                            variant={
                              selectedStoryIdx === idx ? "default" : "outline"
                            }
                            className="h-5 px-2 text-[10px]"
                            onClick={() => setSelectedStoryIdx(idx)}
                          >
                            Story {idx + 1}
                          </Button>
                        ))}
                      </div>
                    )}
                  </div>
                  {activeStory && (
                    <div className="p-3.5 rounded-lg border bg-muted/30">
                      <p
                        className={`${fontCfg.storyClass} leading-relaxed text-foreground`}
                      >
                        {activeStory}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
