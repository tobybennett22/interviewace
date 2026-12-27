export interface DeliveryMetrics {
  wordCount: number;
  fillerCount: number;
  fillerWordsFound: string[];
  durationSec: number | null;
  wordsPerMinute: number | null;
  pacingLabel:
    | "Ideal Pace"
    | "Too Brief"
    | "Slightly Fast"
    | "Slightly Slow"
    | "Running Long";
}

const FILLER_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: "um", regex: /\bu+m+\b/gi },
  { label: "uh", regex: /\bu+h+\b/gi },
  { label: "like", regex: /\blike\b/gi },
  { label: "basically", regex: /\bbasically\b/gi },
  { label: "actually", regex: /\bactually\b/gi },
  { label: "literally", regex: /\bliterally\b/gi },
  { label: "you know", regex: /\byou know\b/gi },
  { label: "sort of", regex: /\bsort of\b/gi },
  { label: "kind of", regex: /\bkind of\b/gi },
  { label: "i mean", regex: /\bi mean\b/gi },
];

export function analyzeDelivery(
  text: string,
  durationSec?: number | null
): DeliveryMetrics {
  const words = text
    .trim()
    .split(/\s+/)
    .filter((w) => w.replace(/[^a-zA-Z0-9]/g, "").length > 0);
  const wordCount = words.length;

  let fillerCount = 0;
  const foundSet: string[] = [];

  for (const { label, regex } of FILLER_PATTERNS) {
    const matches = text.match(regex);
    if (matches && matches.length > 0) {
      fillerCount += matches.length;
      foundSet.push(`${label} (${matches.length})`);
    }
  }

  const validDuration =
    typeof durationSec === "number" && durationSec >= 2
      ? Math.round(durationSec)
      : null;

  const wordsPerMinute =
    validDuration && wordCount > 0
      ? Math.round((wordCount / validDuration) * 60)
      : null;

  let pacingLabel: DeliveryMetrics["pacingLabel"] = "Ideal Pace";
  if (wordCount < 22) {
    pacingLabel = "Too Brief";
  } else if (wordCount > 260 || (validDuration && validDuration > 135)) {
    pacingLabel = "Running Long";
  } else if (wordsPerMinute && wordsPerMinute > 175) {
    pacingLabel = "Slightly Fast";
  } else if (wordsPerMinute && wordsPerMinute < 95) {
    pacingLabel = "Slightly Slow";
  }

  return {
    wordCount,
    fillerCount,
    fillerWordsFound: foundSet,
    durationSec: validDuration,
    wordsPerMinute,
    pacingLabel,
  };
}
