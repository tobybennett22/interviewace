"use client";

import { useState } from "react";
import { Lightbulb, Copy, Check, Eye, Sparkles } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface SuggestionPanelProps {
  talkingPoints: string[];
  keywords: string[];
  exampleStories: string[];
  isLoading: boolean;
  isInterviewing: boolean;
  prompterMode?: boolean;
  latestQuestion?: string;
}

export function SuggestionPanel({
  talkingPoints,
  keywords,
  exampleStories,
  isLoading,
  isInterviewing,
  prompterMode = false,
  latestQuestion,
}: SuggestionPanelProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  // Discreet Teleprompter / Focus Mode for Real Video Interviews
  if (prompterMode) {
    return (
      <div className="col-span-full flex flex-col min-w-0 min-h-0 h-full overflow-hidden max-w-4xl w-full mx-auto">
        <Card className="flex-1 min-h-0 min-w-0 flex flex-col overflow-hidden border-primary/40 shadow-lg">
          <CardHeader className="py-3 px-5 border-b bg-primary/5 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-primary" />
                <CardTitle className="text-base">
                  Discreet Teleprompter Mode
                </CardTitle>
              </div>
              <Badge variant="outline" className="text-[11px] border-primary/40 text-primary">
                Glanceable Live Cues
              </Badge>
            </div>
            {latestQuestion && (
              <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2">
                <span className="font-semibold text-foreground">Current Question: </span>
                {latestQuestion}
              </p>
            )}
          </CardHeader>

          <CardContent className="flex-1 min-h-0 overflow-y-auto p-5 space-y-6">
            {/* High-Contrast Glanceable Talking Points */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                Key Talking Points
              </h3>
              {isLoading && talkingPoints.length === 0 ? (
                <SuggestionSkeleton />
              ) : talkingPoints.length > 0 ? (
                <div className="space-y-3">
                  {talkingPoints.map((point, i) => (
                    <div
                      key={i}
                      className="p-4 rounded-xl border-l-4 border-l-primary border bg-card shadow-sm"
                    >
                      <p className="text-base sm:text-lg font-medium leading-snug text-foreground">
                        {point}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState isInterviewing={isInterviewing} />
              )}
            </div>

            {/* Highlighted Keywords Strip */}
            {keywords.length > 0 && (
              <div className="space-y-2.5 pt-2 border-t">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Power Keywords to Weave In
                </h3>
                <div className="flex flex-wrap gap-2">
                  {keywords.map((keyword, i) => (
                    <Badge
                      key={i}
                      variant="secondary"
                      className="text-sm px-3 py-1 bg-accent/25 text-accent-foreground border border-accent/40"
                    >
                      {keyword}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Quick STAR Story Cue */}
            {exampleStories.length > 0 && (
              <div className="space-y-2.5 pt-2 border-t">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  STAR Story Cue
                </h3>
                <div className="p-4 rounded-lg border bg-muted/30">
                  <p className="text-sm leading-relaxed text-foreground">
                    {exampleStories[0]}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // Standard Co-pilot Sidebar
  return (
    <div className="md:col-span-1 flex flex-col min-w-0 min-h-[380px] md:min-h-0 md:h-full overflow-hidden">
      <Card className="flex-1 min-h-0 min-w-0 flex flex-col overflow-hidden">
        <CardHeader className="py-2 px-3.5 border-b shrink-0">
          <CardTitle className="text-sm font-semibold">AI Co-pilot</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 min-h-0 overflow-hidden px-3.5 pt-2.5 pb-3">
          <Tabs
            defaultValue="talking-points"
            className="flex flex-col h-full min-h-0"
          >
            <TabsList className="grid w-full grid-cols-3 shrink-0">
              <TabsTrigger value="talking-points" className="text-xs">
                Points
              </TabsTrigger>
              <TabsTrigger value="keywords" className="text-xs">
                Keywords
              </TabsTrigger>
              <TabsTrigger value="stories" className="text-xs">
                Stories
              </TabsTrigger>
            </TabsList>
            <ScrollArea className="flex-1 min-h-0 mt-3 -mx-4 px-4">
              <TabsContent value="talking-points" className="space-y-3 pr-2">
                {isLoading && talkingPoints.length === 0 ? (
                  <SuggestionSkeleton />
                ) : talkingPoints.length > 0 ? (
                  talkingPoints.map((point, i) => (
                    <SuggestionCard
                      key={i}
                      text={point}
                      copied={copiedId === `pt-${i}`}
                      onCopy={() => handleCopy(point, `pt-${i}`)}
                    />
                  ))
                ) : (
                  <EmptyState isInterviewing={isInterviewing} />
                )}
              </TabsContent>
              <TabsContent value="keywords" className="pr-2">
                {isLoading && keywords.length === 0 ? (
                  <SuggestionSkeleton />
                ) : keywords.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {keywords.map((keyword, i) => (
                      <Badge
                        key={i}
                        variant="outline"
                        className="bg-accent/20 text-accent-foreground border-accent/30"
                      >
                        {keyword}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <EmptyState isInterviewing={isInterviewing} />
                )}
              </TabsContent>
              <TabsContent value="stories" className="space-y-3 pr-2">
                {isLoading && exampleStories.length === 0 ? (
                  <SuggestionSkeleton />
                ) : exampleStories.length > 0 ? (
                  exampleStories.map((story, i) => (
                    <SuggestionCard
                      key={i}
                      text={story}
                      copied={copiedId === `st-${i}`}
                      onCopy={() => handleCopy(story, `st-${i}`)}
                    />
                  ))
                ) : (
                  <EmptyState isInterviewing={isInterviewing} />
                )}
              </TabsContent>
            </ScrollArea>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

const SuggestionCard = ({
  text,
  copied,
  onCopy,
}: {
  text: string;
  copied: boolean;
  onCopy: () => void;
}) => (
  <div className="group relative p-3.5 bg-card border border-primary/20 rounded-lg shadow-sm hover:shadow-md transition-shadow">
    <p className="text-sm text-foreground pr-7 leading-relaxed">{text}</p>
    <Button
      variant="ghost"
      size="icon"
      onClick={onCopy}
      className="absolute top-2 right-2 h-6 w-6 opacity-60 group-hover:opacity-100"
      title="Copy"
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-primary" />
      ) : (
        <Copy className="h-3.5 w-3.5" />
      )}
    </Button>
  </div>
);

const SuggestionSkeleton = () => (
  <div className="space-y-3 pt-2">
    <Skeleton className="h-16 w-full rounded-lg" />
    <Skeleton className="h-16 w-full rounded-lg" />
    <Skeleton className="h-16 w-11/12 rounded-lg" />
    <Skeleton className="h-16 w-4/5 rounded-lg" />
  </div>
);

const EmptyState = ({ isInterviewing }: { isInterviewing: boolean }) => (
  <div className="text-center py-12">
    <Lightbulb className="mx-auto h-10 w-10 text-muted-foreground/50" />
    <p className="mt-3 text-xs text-muted-foreground px-4">
      {isInterviewing
        ? "Suggestions will appear here as questions and answers flow."
        : "Start an interview or click a question to see tailored cues."}
    </p>
  </div>
);
