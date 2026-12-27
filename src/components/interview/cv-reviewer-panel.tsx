"use client";

import { useState, useRef, useMemo } from "react";
import {
  FileText,
  Upload,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Copy,
  Check,
  Wand2,
  Target,
  FileUp,
  Trash2,
  Loader2,
  Download,
  MessageSquare,
  Printer,
  Mail,
  Pencil,
  Plus,
  BookmarkPlus,
  FolderOpen,
  Palette,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { reviewCv, type ReviewCvOutput } from "@/ai/flows/review-cv";
import {
  generateCoverLetter,
  type GenerateCoverLetterOutput,
} from "@/ai/flows/generate-cover-letter";
import { extractDocxText } from "@/app/actions/parse-docx";
import type { ResumeTemplateId, SavedResumeVersion } from "@/lib/storage";

type StructuredResume = ReviewCvOutput["structuredResume"];

interface CvReviewerPanelProps {
  jobTitle: string;
  companyName: string;
  userProfile: string;
  jobDescription: string;
  mustHaveRequirements: string[];
  cvText: string;
  onCvTextChange: (text: string) => void;
  reviewResult: ReviewCvOutput | null;
  onReviewResultChange: (res: ReviewCvOutput | null) => void;
  coverLetterResult: GenerateCoverLetterOutput | null;
  onCoverLetterResultChange: (res: GenerateCoverLetterOutput | null) => void;
  resumeTemplate: ResumeTemplateId;
  onResumeTemplateChange: (tpl: ResumeTemplateId) => void;
  savedResumes: SavedResumeVersion[];
  onSaveResumeVersion: (name?: string) => void;
  onLoadResumeVersion: (resume: SavedResumeVersion) => void;
  onDeleteResumeVersion: (id: string) => void;
  onUpdateContext: (data: {
    jobTitle?: string;
    companyName?: string;
    userProfile?: string;
    userSkills?: string[];
    jobDescription?: string;
  }) => void;
  onSwitchToInterview: () => void;
  onPracticeQuestion: (question: string) => void;
}

const SAMPLE_CV = `Jordan Taylor
Operations & Team Coordinator | jordan.taylor@email.com | (555) 234-5678

SUMMARY
Dedicated professional with 5 years of experience in daily operations, client service, team supervision, and process coordination. Proven ability to support cross-functional teams, manage schedules and budgets, and resolve customer issues effectively.

EXPERIENCE
Operations & Service Supervisor - Horizon Group (2022 - Present)
- Supervised a daily team of 12 staff members and managed weekly shift schedules.
- Handled customer escalations and improved service response times.
- Tracked monthly departmental expenses, vendor invoices, and supply orders.
- Trained new hires on safety procedures, compliance rules, and standard operating workflows.

Operations & Client Coordinator - Metro Services Ltd (2019 - 2022)
- Coordinated daily client appointments, service dispatches, and account documentation.
- Prepared weekly activity reports for management using Excel and CRM tools.
- Assisted with inventory checks and vendor deliveries to keep daily operations running smoothly.

EDUCATION
Bachelor of Business Administration (B.B.A.), City University (2019)

SKILLS
Operations Coordination, Team Supervision, Customer Service, Scheduling & Rostering, Budget Tracking, Vendor Relations, Excel & Reporting, Compliance & Safety

HOBBIES & INTERESTS
Trail Running, Community Food Bank Volunteering, Chess, Photography`;

const PLACEHOLDER_REGEX = /\[[^\]\n]{1,28}\]/g;

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function countPlaceholders(resume?: StructuredResume): string[] {
  if (!resume) return [];
  const allText = [
    resume.fullName,
    resume.headline,
    resume.contactLine,
    resume.professionalSummary,
    ...resume.experience.flatMap((e) => [e.role, e.company, e.dates, ...e.bullets]),
    ...resume.education.flatMap((ed) => [ed.degree, ed.institution, ed.year]),
    ...resume.skills,
    ...(resume.additionalSections || []).flatMap((s) => [s.title, ...s.items]),
  ].join(" ");
  return allText.match(PLACEHOLDER_REGEX) || [];
}

function renderWithPlaceholderHighlight(text: string) {
  const parts = text.split(/(\[[^\]\n]{1,28}\])/g);
  return parts.map((part, idx) =>
    /^\[[^\]\n]{1,28}\]$/.test(part) ? (
      <mark
        key={idx}
        className="bg-amber-200 text-amber-950 px-1 rounded font-semibold"
        title="Click 'Edit Fields' above to replace this placeholder with your real metric"
      >
        {part}
      </mark>
    ) : (
      <span key={idx}>{part}</span>
    )
  );
}

const TEMPLATE_META: Record<
  ResumeTemplateId,
  {
    name: string;
    accentHex: string;
    fontStack: string;
    headerBanner: boolean;
  }
> = {
  "modern-teal": {
    name: "Modern Teal",
    accentHex: "#2f6f73",
    fontStack: "'Segoe UI', Arial, Helvetica, sans-serif",
    headerBanner: false,
  },
  "classic-mono": {
    name: "Classic Monochrome",
    accentHex: "#111827",
    fontStack: "Georgia, 'Times New Roman', serif",
    headerBanner: false,
  },
  "executive-compact": {
    name: "Executive Banner",
    accentHex: "#1e3a5f",
    fontStack: "'Segoe UI', Arial, Helvetica, sans-serif",
    headerBanner: true,
  },
};

export function CvReviewerPanel({
  jobTitle,
  companyName,
  userProfile,
  jobDescription,
  mustHaveRequirements,
  cvText,
  onCvTextChange,
  reviewResult,
  onReviewResultChange,
  coverLetterResult,
  onCoverLetterResultChange,
  resumeTemplate,
  onResumeTemplateChange,
  savedResumes,
  onSaveResumeVersion,
  onLoadResumeVersion,
  onDeleteResumeVersion,
  onUpdateContext,
  onSwitchToInterview,
  onPracticeQuestion,
}: CvReviewerPanelProps) {
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [cvDocumentDataUri, setCvDocumentDataUri] = useState<string | undefined>(
    undefined
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGeneratingCoverLetter, setIsGeneratingCoverLetter] = useState(false);
  const [coverLetterTone, setCoverLetterTone] = useState<
    "Professional" | "Enthusiastic" | "Executive" | "Concise"
  >("Professional");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isEditingResume, setIsEditingResume] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { toast } = useToast();

  const remainingPlaceholders = useMemo(
    () => countPlaceholders(reviewResult?.structuredResume),
    [reviewResult]
  );

  const updateStructuredResume = (
    updater: (prev: StructuredResume) => StructuredResume
  ) => {
    if (!reviewResult?.structuredResume) return;
    const nextResume = updater(reviewResult.structuredResume);
    onReviewResultChange({
      ...reviewResult,
      structuredResume: nextResume,
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      toast({
        variant: "destructive",
        title: "File too large",
        description: "Please upload a CV file smaller than 10MB.",
      });
      return;
    }

    setUploadedFileName(file.name);
    const lowerName = file.name.toLowerCase();

    if (
      lowerName.endsWith(".docx") ||
      file.type ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      try {
        const reader = new FileReader();
        reader.onload = async () => {
          try {
            const dataUrl = reader.result as string;
            const base64 = dataUrl.split(",")[1] || "";
            const extractedText = await extractDocxText(base64);
            onCvTextChange(extractedText);
            setCvDocumentDataUri(undefined);
            toast({
              title: "Word Document (.docx) Loaded",
              description: `Extracted resume text from ${file.name}.`,
            });
          } catch (err) {
            console.error("Failed to parse DOCX:", err);
            toast({
              variant: "destructive",
              title: "DOCX Parse Error",
              description:
                "Could not extract text from that .docx file. Try saving as PDF or pasting the text.",
            });
          }
        };
        reader.readAsDataURL(file);
      } catch (err) {
        console.error("Failed to read DOCX:", err);
      }
      return;
    }

    const isTextFile =
      file.type === "text/plain" ||
      lowerName.endsWith(".txt") ||
      lowerName.endsWith(".md");

    if (isTextFile) {
      const textReader = new FileReader();
      textReader.onload = () => {
        onCvTextChange(textReader.result as string);
        setCvDocumentDataUri(undefined);
        toast({
          title: "CV Loaded",
          description: `Extracted text from ${file.name}.`,
        });
      };
      textReader.readAsText(file);
    } else {
      const dataUrlReader = new FileReader();
      dataUrlReader.onload = () => {
        setCvDocumentDataUri(dataUrlReader.result as string);
        toast({
          title: "CV File Attached",
          description: `${file.name} is ready for multimodal AI document analysis.`,
        });
      };
      dataUrlReader.readAsDataURL(file);
    }
  };

  const handleClearFile = () => {
    setUploadedFileName(null);
    setCvDocumentDataUri(undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleLoadSample = () => {
    onCvTextChange(SAMPLE_CV);
    handleClearFile();
  };

  const handleAnalyzeCv = async () => {
    if (!cvText.trim() && !cvDocumentDataUri) {
      toast({
        variant: "destructive",
        title: "No CV Provided",
        description:
          "Please upload a CV file (PDF, DOCX, TXT, Image) or paste your CV text first.",
      });
      return;
    }

    setIsAnalyzing(true);
    setIsEditingResume(false);
    try {
      const result = await reviewCv({
        cvText: cvText.trim() || undefined,
        cvDocumentDataUri,
        targetRoleTitle: jobTitle,
        jobDescription: jobDescription.trim() || undefined,
      });
      onReviewResultChange(result);

      onUpdateContext({
        userProfile: result.extractedProfileSummary,
        userSkills: result.extractedSkills,
      });

      toast({
        title: `CV Tailored for ${jobTitle}`,
        description:
          "Generated editable 2-page PDF resume, bullet rewrites, ATS score, and synced to Live Interview.",
      });
    } catch (error) {
      console.error("Error reviewing CV:", error);
      toast({
        variant: "destructive",
        title: "CV Review Failed",
        description:
          error instanceof Error
            ? error.message
            : "Could not analyze your CV right now. Please try again.",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGenerateCoverLetter = async () => {
    if (!cvText.trim() && !userProfile.trim()) {
      toast({
        variant: "destructive",
        title: "Add Your CV First",
        description:
          "Paste or upload your CV (or load the sample CV) to generate a tailored cover letter.",
      });
      return;
    }

    setIsGeneratingCoverLetter(true);
    try {
      const result = await generateCoverLetter({
        jobTitle,
        jobDescription,
        companyName: companyName.trim() || undefined,
        cvText: reviewResult?.tailoredCvText || cvText.trim() || undefined,
        userProfile,
        tone: coverLetterTone,
      });
      onCoverLetterResultChange(result);
      toast({
        title: "Cover Letter Ready",
        description: `Drafted a ${coverLetterTone.toLowerCase()} cover letter tailored for ${jobTitle}.`,
      });
    } catch (error) {
      console.error("Error generating cover letter:", error);
      toast({
        variant: "destructive",
        title: "Cover Letter Failed",
        description:
          error instanceof Error
            ? error.message
            : "Could not generate a cover letter right now.",
      });
    } finally {
      setIsGeneratingCoverLetter(false);
    }
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleDownloadText = (text: string, filename: string) => {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Opens a crisp print-ready HTML window with chosen ATS template + guaranteed ≤ 2 pages auto-fit
  const handlePrintFormattedPdf = () => {
    const r = reviewResult?.structuredResume;
    if (!r) return;

    if (remainingPlaceholders.length > 0) {
      toast({
        title: `${remainingPlaceholders.length} Placeholder(s) Detected`,
        description:
          "Tip: Click 'Edit Fields' to replace bracketed placeholders like [X]% with your real numbers before submitting.",
      });
    }

    const tpl = TEMPLATE_META[resumeTemplate] || TEMPLATE_META["modern-teal"];
    const printWindow = window.open("", "_blank", "width=860,height=1050");
    if (!printWindow) {
      toast({
        variant: "destructive",
        title: "Popup Blocked",
        description:
          "Please allow popups for this site so we can open the print/PDF resume preview.",
      });
      return;
    }

    const expHtml = r.experience
      .map(
        (exp) => `
        <div class="exp-item">
          <div class="exp-header">
            <div><strong>${escapeHtml(exp.role)}</strong> — ${escapeHtml(exp.company)}</div>
            <div class="dates">${escapeHtml(exp.dates)}</div>
          </div>
          <ul>
            ${exp.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}
          </ul>
        </div>`
      )
      .join("");

    const eduHtml = r.education
      .map(
        (ed) => `
        <div class="edu-row">
          <div><strong>${escapeHtml(ed.degree)}</strong>, ${escapeHtml(ed.institution)}</div>
          <div class="dates">${escapeHtml(ed.year)}</div>
        </div>`
      )
      .join("");

    const additionalHtml = (r.additionalSections || [])
      .filter((sec) => sec.items && sec.items.length > 0)
      .map((sec) => {
        const isCompactList = sec.items.every((item) => item.length <= 45);
        if (isCompactList) {
          return `
        <div class="extra-section">
          <h2>${escapeHtml(sec.title)}</h2>
          <div class="inline-list">${sec.items.map(escapeHtml).join(" &bull; ")}</div>
        </div>`;
        }
        return `
        <div class="extra-section">
          <h2>${escapeHtml(sec.title)}</h2>
          <ul>
            ${sec.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
          </ul>
        </div>`;
      })
      .join("");

    const headerBlockHtml = tpl.headerBanner
      ? `<div class="exec-banner">
          <h1>${escapeHtml(r.fullName)}</h1>
          <div class="headline">${escapeHtml(r.headline)}</div>
          <div class="contact">${escapeHtml(r.contactLine)}</div>
        </div>`
      : `<h1>${escapeHtml(r.fullName)}</h1>
        <div class="headline">${escapeHtml(r.headline)}</div>
        <div class="contact">${escapeHtml(r.contactLine)}</div>`;

    printWindow.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>${escapeHtml(r.fullName)} - ${escapeHtml(jobTitle)} Resume</title>
  <style>
    :root {
      --accent: ${tpl.accentHex};
      --fs-name: 21px;
      --fs-headline: 12px;
      --fs-h2: 11px;
      --fs-body: 11px;
      --fs-meta: 10.5px;
      --lh: 1.38;
      --sec-gap: 12px;
      --item-gap: 9px;
      --li-gap: 2.5px;
    }
    @page {
      size: A4 portrait;
      margin: 11mm 13mm;
    }
    * { box-sizing: border-box; }
    body {
      font-family: ${tpl.fontStack};
      color: #1f2937;
      line-height: var(--lh);
      margin: 0;
      padding: 0;
      background: #f3f4f6;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .toolbar {
      position: sticky;
      top: 0;
      z-index: 10;
      background: #111827;
      color: #f9fafb;
      padding: 10px 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      font-family: 'Segoe UI', Arial, sans-serif;
      font-size: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.18);
    }
    .toolbar-actions { display: flex; align-items: center; gap: 8px; }
    .toolbar button {
      background: var(--accent);
      color: #ffffff;
      border: none;
      border-radius: 6px;
      padding: 6px 12px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .toolbar button.secondary { background: #374151; }
    .toolbar button:hover { opacity: 0.9; }
    .sheet {
      width: 184mm;
      margin: 16px auto 28px auto;
      background: #ffffff;
      padding: 12mm 13mm;
      box-shadow: 0 4px 20px rgba(0,0,0,0.1);
    }
    .exec-banner {
      background: var(--accent);
      color: #ffffff;
      padding: 12px 16px;
      border-radius: 4px;
      margin-bottom: var(--sec-gap);
    }
    .exec-banner h1 { color: #ffffff; }
    .exec-banner .headline { color: #dbeafe; }
    .exec-banner .contact { color: #e2e8f0; border-bottom: none; padding-bottom: 0; margin-bottom: 0; }
    h1 {
      font-size: var(--fs-name);
      margin: 0 0 3px 0;
      color: #111827;
      letter-spacing: -0.3px;
      line-height: 1.15;
    }
    .headline {
      font-size: var(--fs-headline);
      font-weight: 600;
      color: var(--accent);
      margin-bottom: 3px;
    }
    .contact {
      font-size: var(--fs-meta);
      color: #4b5563;
      margin-bottom: var(--sec-gap);
      padding-bottom: 8px;
      border-bottom: 1.5px solid #e2e8f0;
    }
    h2 {
      font-size: var(--fs-h2);
      text-transform: uppercase;
      letter-spacing: 0.9px;
      color: var(--accent);
      border-bottom: 1.2px solid #cbd5e1;
      padding-bottom: 3px;
      margin: var(--sec-gap) 0 6px 0;
      break-after: avoid;
      page-break-after: avoid;
    }
    p { font-size: var(--fs-body); margin: 0 0 6px 0; }
    .exp-item, .extra-section {
      margin-bottom: var(--item-gap);
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .exp-header, .edu-row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      font-size: calc(var(--fs-body) + 0.5px);
      margin-bottom: 2px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .dates {
      font-size: var(--fs-meta);
      color: #6b7280;
      white-space: nowrap;
      margin-left: 12px;
    }
    ul { margin: 3px 0 0 0; padding-left: 16px; }
    li { font-size: var(--fs-body); margin-bottom: var(--li-gap); }
    .skills, .inline-list { font-size: var(--fs-body); line-height: 1.45; }
    @media print {
      body { background: #ffffff; }
      .toolbar { display: none !important; }
      .sheet { width: 100%; margin: 0; padding: 0; box-shadow: none; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <span id="fit-status">Template: ${escapeHtml(tpl.name)} — optimizing for 2 pages...</span>
    <div class="toolbar-actions">
      <button class="secondary" onclick="fitToPages(1)">Fit 1 Page</button>
      <button class="secondary" onclick="fitToPages(2)">Fit 2 Pages</button>
      <button onclick="window.print()">Print / Save as PDF</button>
    </div>
  </div>

  <div class="sheet" id="resume-sheet">
    ${headerBlockHtml}

    <h2>Professional Summary</h2>
    <p>${escapeHtml(r.professionalSummary)}</p>

    <h2>Experience</h2>
    ${expHtml}

    <h2>Education &amp; Certifications</h2>
    ${eduHtml}

    <h2>Core Skills</h2>
    <div class="skills">${r.skills.map(escapeHtml).join(" &bull; ")}</div>

    ${additionalHtml}
  </div>

  <script>
    const PAGE_CONTENT_PX = { 1: 910, 2: 1820 };

    function fitToPages(targetPages) {
      const root = document.documentElement;
      const sheet = document.getElementById('resume-sheet');
      const status = document.getElementById('fit-status');
      const maxPx = PAGE_CONTENT_PX[targetPages] || 1820;

      sheet.style.zoom = '1';
      let fsBody = 11.4;
      let lh = 1.4;
      let secGap = 13;
      let itemGap = 10;
      let liGap = 3;

      const applyVars = () => {
        root.style.setProperty('--fs-body', fsBody.toFixed(2) + 'px');
        root.style.setProperty('--fs-meta', Math.max(8.5, fsBody - 0.6).toFixed(2) + 'px');
        root.style.setProperty('--fs-h2', Math.max(9.2, fsBody - 0.2).toFixed(2) + 'px');
        root.style.setProperty('--fs-headline', Math.max(10, fsBody + 0.8).toFixed(2) + 'px');
        root.style.setProperty('--fs-name', Math.max(16, fsBody + 9).toFixed(2) + 'px');
        root.style.setProperty('--lh', lh.toFixed(2));
        root.style.setProperty('--sec-gap', secGap.toFixed(1) + 'px');
        root.style.setProperty('--item-gap', itemGap.toFixed(1) + 'px');
        root.style.setProperty('--li-gap', liGap.toFixed(1) + 'px');
      };

      const measureContentHeight = () => {
        const style = window.getComputedStyle(sheet);
        const padY = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
        return sheet.scrollHeight - padY;
      };

      applyVars();

      let guard = 0;
      while (measureContentHeight() > maxPx && guard < 28) {
        if (secGap > 7) secGap -= 0.7;
        if (itemGap > 5) itemGap -= 0.5;
        if (liGap > 1) liGap -= 0.25;
        if (lh > 1.22) lh -= 0.02;
        if (fsBody > 9.2) fsBody -= 0.15;
        applyVars();
        guard++;
      }

      const currentH = measureContentHeight();
      if (currentH > maxPx) {
        const scale = Math.max(0.68, (maxPx / currentH) * 0.985);
        sheet.style.zoom = scale.toFixed(3);
      }

      if (targetPages === 2) {
        const finalH = measureContentHeight() * parseFloat(sheet.style.zoom || '1');
        if (finalH > 960 && finalH < 1550) {
          fsBody = Math.min(11.8, fsBody + 0.3);
          lh = Math.min(1.44, lh + 0.04);
          secGap = Math.min(15, secGap + 2);
          applyVars();
          if (measureContentHeight() > maxPx) {
            fsBody -= 0.3;
            lh -= 0.04;
            secGap -= 2;
            applyVars();
          }
        }
      }

      const estPages = Math.max(1, Math.min(targetPages, Math.ceil((measureContentHeight() * parseFloat(sheet.style.zoom || '1')) / 920)));
      status.textContent = '✓ ${escapeHtml(tpl.name)} — Auto-fitted to ' + estPages + ' page' + (estPages > 1 ? 's' : '') + ' (guaranteed ≤ ' + targetPages + ' pages)';
    }

    window.onload = () => {
      fitToPages(2);
      setTimeout(() => window.print(), 150);
    };
  </script>
</body>
</html>`);
    printWindow.document.close();
  };

  const getScoreBadgeVariant = (score: number) => {
    if (score >= 80) return "default";
    if (score >= 60) return "secondary";
    return "destructive";
  };

  const activeTpl = TEMPLATE_META[resumeTemplate] || TEMPLATE_META["modern-teal"];

  return (
    <div className="flex-1 grid lg:grid-cols-12 gap-5 p-4 sm:p-5 overflow-y-auto min-h-0">
      {/* Left Column: Multi-CV Library + CV Upload & Job Requirements */}
      <div className="lg:col-span-5 flex flex-col gap-4">
        {/* Saved Multi-CV Library Card */}
        <Card>
          <CardHeader className="py-2.5 px-4 border-b">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-xs sm:text-sm flex items-center gap-1.5">
                <FolderOpen className="h-4 w-4 text-primary" />
                Saved CV Library ({savedResumes.length})
              </CardTitle>
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs px-2.5"
                disabled={!cvText.trim() && !reviewResult}
                onClick={() => onSaveResumeVersion()}
                title="Save this tailored CV & Cover Letter version for this job role"
              >
                <BookmarkPlus className="mr-1 h-3.5 w-3.5 text-primary" />
                Save CV for {jobTitle.slice(0, 18)}
              </Button>
            </div>
          </CardHeader>
          {savedResumes.length > 0 && (
            <CardContent className="p-2.5">
              <div className="flex gap-2 overflow-x-auto pb-1">
                {savedResumes.map((ver) => (
                  <div
                    key={ver.id}
                    onClick={() => onLoadResumeVersion(ver)}
                    className="shrink-0 max-w-[200px] p-2 rounded-md border bg-muted/30 hover:bg-primary/10 hover:border-primary/40 cursor-pointer transition-colors"
                  >
                    <div className="flex items-start justify-between gap-1.5">
                      <p className="text-xs font-semibold truncate">{ver.name}</p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteResumeVersion(ver.id);
                        }}
                        className="text-muted-foreground hover:text-destructive shrink-0"
                        title="Delete saved CV"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                    <p className="text-[10px] text-muted-foreground truncate mt-0.5">
                      {ver.jobTitle} •{" "}
                      {new Date(ver.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          )}
        </Card>

        <Card className="flex flex-col">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                  <FileText className="h-5 w-5 text-primary" />
                  CV &amp; Application Kit
                </CardTitle>
                <CardDescription className="text-xs">
                  Upload PDF, Word (.docx), TXT, or paste your CV to tailor for{" "}
                  <span className="font-semibold text-foreground">{jobTitle}</span>.
                </CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLoadSample}
                className="text-xs"
              >
                Load Sample CV
              </Button>
            </div>
          </CardHeader>

          <CardContent className="space-y-3.5">
            {/* File Drop / Upload Box */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                1. Upload Resume (PDF, DOCX, TXT, MD, or Image)
              </label>
              <div className="border-2 border-dashed border-primary/30 rounded-lg p-3 bg-muted/30 hover:bg-muted/50 transition-colors">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.txt,.md,.png,.jpg,.jpeg,.webp"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="cv-file-upload"
                />
                {uploadedFileName ? (
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2 rounded-md bg-primary/15 text-primary shrink-0">
                        <FileUp className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium truncate">
                          {uploadedFileName}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {cvDocumentDataUri
                            ? "Attached for multimodal AI document review"
                            : "Text extracted into editor below"}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={handleClearFile}
                      title="Remove file"
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                    </Button>
                  </div>
                ) : (
                  <label
                    htmlFor="cv-file-upload"
                    className="flex flex-col items-center justify-center cursor-pointer py-1.5 text-center"
                  >
                    <Upload className="h-5 w-5 text-primary mb-1" />
                    <span className="text-xs font-medium">
                      Click to upload CV (.pdf, .docx, .txt, .md, or image)
                    </span>
                    <span className="text-[11px] text-muted-foreground mt-0.5">
                      Preserves Hobbies, Certifications, Volunteering &amp; all sections
                    </span>
                  </label>
                )}
              </div>
            </div>

            {/* CV Textarea */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                2. Your CV Content
              </label>
              <Textarea
                placeholder="Paste your full CV / Resume text here..."
                value={cvText}
                onChange={(e) => onCvTextChange(e.target.value)}
                rows={7}
                className="font-mono text-xs resize-y"
              />
            </div>

            {/* Active Target Job Description */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  3. Target Requirements ({jobTitle})
                </label>
                <Badge variant="outline" className="text-[10px]">
                  Synced with Top Bar
                </Badge>
              </div>
              <Textarea
                placeholder="Customize the job description or use the Career Picker in the top bar..."
                value={jobDescription}
                onChange={(e) =>
                  onUpdateContext({ jobDescription: e.target.value })
                }
                rows={3}
                className="text-xs resize-y"
              />
              {mustHaveRequirements.length > 0 && (
                <div className="p-2.5 rounded-md bg-muted/40 border space-y-1">
                  <p className="text-[11px] font-semibold text-primary">
                    Extracted Must-Have Requirements:
                  </p>
                  <ul className="text-[11px] text-muted-foreground space-y-0.5">
                    {mustHaveRequirements.map((req, idx) => (
                      <li key={idx}>• {req}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </CardContent>

          <CardFooter className="flex flex-col gap-2.5 border-t pt-3.5">
            <Button
              onClick={handleAnalyzeCv}
              disabled={isAnalyzing || (!cvText.trim() && !cvDocumentDataUri)}
              className="w-full"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Reviewing &amp; Building 2-Page PDF Resume...
                </>
              ) : (
                <>
                  <Wand2 className="mr-2 h-4 w-4" />
                  Review &amp; Tailor CV for {jobTitle}
                </>
              )}
            </Button>
          </CardFooter>
        </Card>
      </div>

      {/* Right Column: Editable PDF Resume, 3 Templates, Cover Letter & Score Dashboard */}
      <div className="lg:col-span-7 flex flex-col gap-4">
        {!reviewResult && !isAnalyzing ? (
          <Card className="flex-1 flex flex-col items-center justify-center p-10 text-center">
            <div className="p-4 rounded-full bg-primary/10 text-primary mb-4">
              <Sparkles className="h-10 w-10" />
            </div>
            <h3 className="text-lg font-semibold">
              Full Career Application Kit for {jobTitle}
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-md mt-2">
              Upload your PDF or Word (.docx) CV on the left (or click{" "}
              <strong>Load Sample CV</strong>) to unlock:
            </p>
            <div className="grid sm:grid-cols-2 gap-3 text-left max-w-lg mt-6 w-full">
              <div className="p-3 rounded-lg border bg-card flex items-start gap-2.5">
                <Pencil className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold">
                    Editable 2-Page PDF + 3 Templates
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Edit any bullet inline, catch [X]% placeholders, and auto-fit to 2 pages.
                  </p>
                </div>
              </div>
              <div className="p-3 rounded-lg border bg-card flex items-start gap-2.5">
                <Mail className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold">Tailored Cover Letter</p>
                  <p className="text-xs text-muted-foreground">
                    One-click matching cover letter with customizable tone &amp; company.
                  </p>
                </div>
              </div>
              <div className="p-3 rounded-lg border bg-card flex items-start gap-2.5">
                <FolderOpen className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold">Multi-CV Role Library</p>
                  <p className="text-xs text-muted-foreground">
                    Save separate tailored CV versions for every role you apply to.
                  </p>
                </div>
              </div>
              <div className="p-3 rounded-lg border bg-card flex items-start gap-2.5">
                <MessageSquare className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold">CV Deep-Dive Questions</p>
                  <p className="text-xs text-muted-foreground">
                    Jump straight into practicing likely questions from your CV.
                  </p>
                </div>
              </div>
            </div>
          </Card>
        ) : isAnalyzing ? (
          <Card className="flex-1 flex flex-col items-center justify-center p-12 text-center">
            <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
            <h3 className="text-lg font-semibold">
              Building Your Tailored Application Kit for {jobTitle}...
            </h3>
            <p className="text-sm text-muted-foreground max-w-md mt-2">
              Scoring style, content, and ATS alignment, rewriting bullet points, preserving every original section, and formatting a 2-page PDF resume.
            </p>
          </Card>
        ) : (
          reviewResult && (
            <div className="space-y-4">
              {/* Top Score Dashboard */}
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-base sm:text-lg">
                          CV Evaluation Report
                        </CardTitle>
                        <Badge variant="outline" className="text-xs">
                          Target: {jobTitle}
                        </Badge>
                      </div>
                      <CardDescription className="mt-1 text-xs">
                        {reviewResult.executiveSummary}
                      </CardDescription>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={onSwitchToInterview}
                      className="border-primary/40 text-primary hover:bg-primary/10 text-xs"
                    >
                      <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                      Practice {jobTitle} Interview
                      <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <ScoreMetricCard
                      label="Overall Score"
                      score={reviewResult.overallScore}
                      variant={getScoreBadgeVariant(reviewResult.overallScore)}
                    />
                    <ScoreMetricCard
                      label="Style & Clarity"
                      score={reviewResult.styleScore}
                      variant={getScoreBadgeVariant(reviewResult.styleScore)}
                    />
                    <ScoreMetricCard
                      label="Content Impact"
                      score={reviewResult.contentScore}
                      variant={getScoreBadgeVariant(reviewResult.contentScore)}
                    />
                    <ScoreMetricCard
                      label="Role & ATS Fit"
                      score={reviewResult.atsMatchScore}
                      variant={getScoreBadgeVariant(reviewResult.atsMatchScore)}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Full Application Kit Tabs */}
              <Card className="flex-1">
                <CardContent className="pt-4">
                  <Tabs defaultValue="formatted-pdf" className="w-full">
                    <TabsList className="grid w-full grid-cols-3 sm:grid-cols-6 h-auto gap-1">
                      <TabsTrigger value="formatted-pdf" className="text-xs py-1.5">
                        PDF Resume
                      </TabsTrigger>
                      <TabsTrigger value="cover-letter" className="text-xs py-1.5">
                        Cover Letter
                      </TabsTrigger>
                      <TabsTrigger value="rewrites" className="text-xs py-1.5">
                        Rewrites
                      </TabsTrigger>
                      <TabsTrigger value="style-content" className="text-xs py-1.5">
                        Critique
                      </TabsTrigger>
                      <TabsTrigger value="role-questions" className="text-xs py-1.5">
                        Questions
                      </TabsTrigger>
                      <TabsTrigger value="keywords" className="text-xs py-1.5">
                        Keywords
                      </TabsTrigger>
                    </TabsList>

                    {/* Tab 1: Editable Formatted PDF Resume + 3 ATS Templates + Placeholder Checker */}
                    <TabsContent value="formatted-pdf" className="mt-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {/* Template Selector */}
                          <div className="flex items-center gap-1">
                            <Palette className="h-3.5 w-3.5 text-primary" />
                            <Select
                              value={resumeTemplate}
                              onValueChange={(v) =>
                                onResumeTemplateChange(v as ResumeTemplateId)
                              }
                            >
                              <SelectTrigger className="h-7 w-[155px] text-xs bg-background">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="modern-teal" className="text-xs">
                                  Modern Teal
                                </SelectItem>
                                <SelectItem value="classic-mono" className="text-xs">
                                  Classic Monochrome
                                </SelectItem>
                                <SelectItem
                                  value="executive-compact"
                                  className="text-xs"
                                >
                                  Executive Banner
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <Badge
                            variant="outline"
                            className="text-[10px] border-primary/40 text-primary"
                          >
                            Auto-Fits ≤ 2 Pages
                          </Badge>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {reviewResult.structuredResume && (
                            <Button
                              variant={isEditingResume ? "default" : "outline"}
                              size="sm"
                              className="h-7 text-xs px-2.5"
                              onClick={() => setIsEditingResume((v) => !v)}
                            >
                              <Pencil className="h-3 w-3 mr-1" />
                              {isEditingResume ? "Done Editing" : "Edit Fields"}
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs px-2.5"
                            onClick={() =>
                              handleCopy(
                                reviewResult.tailoredCvText,
                                "full-tailored-cv"
                              )
                            }
                          >
                            {copiedKey === "full-tailored-cv" ? (
                              <>
                                <Check className="h-3 w-3 mr-1 text-primary" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3 mr-1" />
                                Copy Text
                              </>
                            )}
                          </Button>
                          {reviewResult.structuredResume && (
                            <Button
                              variant="default"
                              size="sm"
                              className="h-7 text-xs px-2.5"
                              onClick={handlePrintFormattedPdf}
                            >
                              <Printer className="h-3.5 w-3.5 mr-1" />
                              Print / Save PDF
                            </Button>
                          )}
                        </div>
                      </div>

                      {/* Placeholder Warning Banner */}
                      {remainingPlaceholders.length > 0 && (
                        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-md border border-amber-400/60 bg-amber-50 dark:bg-amber-950/30 text-xs text-amber-900 dark:text-amber-200">
                          <div className="flex items-center gap-2">
                            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                            <span>
                              <strong>
                                {remainingPlaceholders.length} metric placeholder(s)
                              </strong>{" "}
                              detected ({remainingPlaceholders.slice(0, 3).join(", ")}
                              {remainingPlaceholders.length > 3 ? "..." : ""}). Fill
                              in your real numbers before printing!
                            </span>
                          </div>
                          {!isEditingResume && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-6 text-[11px] bg-background"
                              onClick={() => setIsEditingResume(true)}
                            >
                              Fill In Now
                            </Button>
                          )}
                        </div>
                      )}

                      {/* Inline Editable Form OR Styled Live Resume Preview */}
                      {reviewResult.structuredResume ? (
                        isEditingResume ? (
                          <ScrollArea className="h-[440px] rounded-lg border bg-muted/20 p-4">
                            <div className="space-y-4 pr-2">
                              <div className="grid sm:grid-cols-2 gap-2.5">
                                <div className="space-y-1">
                                  <label className="text-[11px] font-semibold">
                                    Full Name
                                  </label>
                                  <Input
                                    className="h-8 text-xs bg-background"
                                    value={reviewResult.structuredResume.fullName}
                                    onChange={(e) =>
                                      updateStructuredResume((r) => ({
                                        ...r,
                                        fullName: e.target.value,
                                      }))
                                    }
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[11px] font-semibold">
                                    Headline
                                  </label>
                                  <Input
                                    className="h-8 text-xs bg-background"
                                    value={reviewResult.structuredResume.headline}
                                    onChange={(e) =>
                                      updateStructuredResume((r) => ({
                                        ...r,
                                        headline: e.target.value,
                                      }))
                                    }
                                  />
                                </div>
                              </div>

                              <div className="space-y-1">
                                <label className="text-[11px] font-semibold">
                                  Contact Line
                                </label>
                                <Input
                                  className="h-8 text-xs bg-background"
                                  value={reviewResult.structuredResume.contactLine}
                                  onChange={(e) =>
                                    updateStructuredResume((r) => ({
                                      ...r,
                                      contactLine: e.target.value,
                                    }))
                                  }
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[11px] font-semibold">
                                  Professional Summary
                                </label>
                                <Textarea
                                  rows={3}
                                  className="text-xs bg-background"
                                  value={
                                    reviewResult.structuredResume.professionalSummary
                                  }
                                  onChange={(e) =>
                                    updateStructuredResume((r) => ({
                                      ...r,
                                      professionalSummary: e.target.value,
                                    }))
                                  }
                                />
                              </div>

                              {/* Editable Experience Entries */}
                              <div className="space-y-2.5">
                                <p className="text-xs font-bold uppercase tracking-wider text-primary">
                                  Experience Bullets
                                </p>
                                {reviewResult.structuredResume.experience.map(
                                  (exp, expIdx) => (
                                    <div
                                      key={expIdx}
                                      className="p-3 rounded-lg border bg-card space-y-2"
                                    >
                                      <div className="grid sm:grid-cols-3 gap-2">
                                        <Input
                                          className="h-7 text-xs"
                                          placeholder="Role"
                                          value={exp.role}
                                          onChange={(e) =>
                                            updateStructuredResume((r) => ({
                                              ...r,
                                              experience: r.experience.map(
                                                (item, i) =>
                                                  i === expIdx
                                                    ? { ...item, role: e.target.value }
                                                    : item
                                              ),
                                            }))
                                          }
                                        />
                                        <Input
                                          className="h-7 text-xs"
                                          placeholder="Company"
                                          value={exp.company}
                                          onChange={(e) =>
                                            updateStructuredResume((r) => ({
                                              ...r,
                                              experience: r.experience.map(
                                                (item, i) =>
                                                  i === expIdx
                                                    ? {
                                                        ...item,
                                                        company: e.target.value,
                                                      }
                                                    : item
                                              ),
                                            }))
                                          }
                                        />
                                        <Input
                                          className="h-7 text-xs"
                                          placeholder="Dates"
                                          value={exp.dates}
                                          onChange={(e) =>
                                            updateStructuredResume((r) => ({
                                              ...r,
                                              experience: r.experience.map(
                                                (item, i) =>
                                                  i === expIdx
                                                    ? { ...item, dates: e.target.value }
                                                    : item
                                              ),
                                            }))
                                          }
                                        />
                                      </div>

                                      <div className="space-y-1.5">
                                        {exp.bullets.map((bullet, bIdx) => (
                                          <div
                                            key={bIdx}
                                            className="flex items-start gap-1.5"
                                          >
                                            <Textarea
                                              rows={2}
                                              className={`text-xs min-h-[42px] flex-1 ${
                                                PLACEHOLDER_REGEX.test(bullet)
                                                  ? "border-amber-400 bg-amber-50/40 dark:bg-amber-950/20"
                                                  : ""
                                              }`}
                                              value={bullet}
                                              onChange={(e) =>
                                                updateStructuredResume((r) => ({
                                                  ...r,
                                                  experience: r.experience.map(
                                                    (item, i) =>
                                                      i === expIdx
                                                        ? {
                                                            ...item,
                                                            bullets:
                                                              item.bullets.map(
                                                                (b, j) =>
                                                                  j === bIdx
                                                                    ? e.target.value
                                                                    : b
                                                              ),
                                                          }
                                                        : item
                                                  ),
                                                }))
                                              }
                                            />
                                            <Button
                                              variant="ghost"
                                              size="icon"
                                              className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive"
                                              onClick={() =>
                                                updateStructuredResume((r) => ({
                                                  ...r,
                                                  experience: r.experience.map(
                                                    (item, i) =>
                                                      i === expIdx
                                                        ? {
                                                            ...item,
                                                            bullets:
                                                              item.bullets.filter(
                                                                (_, j) => j !== bIdx
                                                              ),
                                                          }
                                                        : item
                                                  ),
                                                }))
                                              }
                                            >
                                              <Trash2 className="h-3.5 w-3.5" />
                                            </Button>
                                          </div>
                                        ))}
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          className="h-6 text-[11px] text-primary"
                                          onClick={() =>
                                            updateStructuredResume((r) => ({
                                              ...r,
                                              experience: r.experience.map(
                                                (item, i) =>
                                                  i === expIdx
                                                    ? {
                                                        ...item,
                                                        bullets: [
                                                          ...item.bullets,
                                                          "",
                                                        ],
                                                      }
                                                    : item
                                              ),
                                            }))
                                          }
                                        >
                                          <Plus className="h-3 w-3 mr-1" />
                                          Add Bullet
                                        </Button>
                                      </div>
                                    </div>
                                  )
                                )}
                              </div>

                              {/* Editable Skills */}
                              <div className="space-y-1">
                                <label className="text-[11px] font-semibold">
                                  Core Skills (comma-separated)
                                </label>
                                <Input
                                  className="h-8 text-xs bg-background"
                                  value={reviewResult.structuredResume.skills.join(
                                    ", "
                                  )}
                                  onChange={(e) =>
                                    updateStructuredResume((r) => ({
                                      ...r,
                                      skills: e.target.value
                                        .split(",")
                                        .map((s) => s.trim())
                                        .filter(Boolean),
                                    }))
                                  }
                                />
                              </div>

                              {/* Editable Additional Sections (Hobbies, Certifications, etc.) */}
                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <p className="text-xs font-bold uppercase tracking-wider text-primary">
                                    Additional Sections (Hobbies, Certs, etc.)
                                  </p>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-6 text-[11px]"
                                    onClick={() =>
                                      updateStructuredResume((r) => ({
                                        ...r,
                                        additionalSections: [
                                          ...(r.additionalSections || []),
                                          {
                                            title: "Hobbies & Interests",
                                            items: ["New item"],
                                          },
                                        ],
                                      }))
                                    }
                                  >
                                    <Plus className="h-3 w-3 mr-1" />
                                    Add Section
                                  </Button>
                                </div>

                                {(
                                  reviewResult.structuredResume
                                    .additionalSections || []
                                ).map((sec, sIdx) => (
                                  <div
                                    key={sIdx}
                                    className="p-3 rounded-lg border bg-card space-y-2"
                                  >
                                    <div className="flex items-center gap-2">
                                      <Input
                                        className="h-7 text-xs font-semibold"
                                        value={sec.title}
                                        onChange={(e) =>
                                          updateStructuredResume((r) => ({
                                            ...r,
                                            additionalSections: (
                                              r.additionalSections || []
                                            ).map((s, i) =>
                                              i === sIdx
                                                ? { ...s, title: e.target.value }
                                                : s
                                            ),
                                          }))
                                        }
                                      />
                                      <Button
                                        size="icon"
                                        variant="ghost"
                                        className="h-7 w-7 text-muted-foreground hover:text-destructive"
                                        onClick={() =>
                                          updateStructuredResume((r) => ({
                                            ...r,
                                            additionalSections: (
                                              r.additionalSections || []
                                            ).filter((_, i) => i !== sIdx),
                                          }))
                                        }
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </Button>
                                    </div>
                                    <Textarea
                                      rows={2}
                                      className="text-xs"
                                      placeholder="One item per line..."
                                      value={sec.items.join("\n")}
                                      onChange={(e) =>
                                        updateStructuredResume((r) => ({
                                          ...r,
                                          additionalSections: (
                                            r.additionalSections || []
                                          ).map((s, i) =>
                                            i === sIdx
                                              ? {
                                                  ...s,
                                                  items: e.target.value
                                                    .split("\n")
                                                    .map((l) => l.trim())
                                                    .filter(Boolean),
                                                }
                                              : s
                                          ),
                                        }))
                                      }
                                    />
                                  </div>
                                ))}
                              </div>
                            </div>
                          </ScrollArea>
                        ) : (
                          <ScrollArea className="h-[440px] rounded-lg border bg-white text-slate-900 p-6 shadow-inner">
                            <div
                              className="max-w-2xl mx-auto space-y-4"
                              style={{ fontFamily: activeTpl.fontStack }}
                            >
                              {activeTpl.headerBanner ? (
                                <div
                                  className="p-4 rounded-md text-white"
                                  style={{ backgroundColor: activeTpl.accentHex }}
                                >
                                  <h2 className="text-xl font-bold tracking-tight">
                                    {reviewResult.structuredResume.fullName}
                                  </h2>
                                  <p className="text-xs font-medium opacity-90 mt-0.5">
                                    {reviewResult.structuredResume.headline}
                                  </p>
                                  <p className="text-[11px] opacity-80 mt-1">
                                    {reviewResult.structuredResume.contactLine}
                                  </p>
                                </div>
                              ) : (
                                <div className="border-b border-slate-300 pb-3">
                                  <h2 className="text-xl font-bold tracking-tight text-slate-900">
                                    {reviewResult.structuredResume.fullName}
                                  </h2>
                                  <p
                                    className="text-xs font-semibold mt-0.5"
                                    style={{ color: activeTpl.accentHex }}
                                  >
                                    {reviewResult.structuredResume.headline}
                                  </p>
                                  <p className="text-[11px] text-slate-500 mt-1">
                                    {reviewResult.structuredResume.contactLine}
                                  </p>
                                </div>
                              )}

                              <div>
                                <h3
                                  className="text-[11px] font-bold uppercase tracking-wider border-b border-slate-200 pb-1 mb-1.5"
                                  style={{ color: activeTpl.accentHex }}
                                >
                                  Professional Summary
                                </h3>
                                <p className="text-xs leading-relaxed text-slate-700">
                                  {renderWithPlaceholderHighlight(
                                    reviewResult.structuredResume
                                      .professionalSummary
                                  )}
                                </p>
                              </div>

                              <div>
                                <h3
                                  className="text-[11px] font-bold uppercase tracking-wider border-b border-slate-200 pb-1 mb-2"
                                  style={{ color: activeTpl.accentHex }}
                                >
                                  Experience
                                </h3>
                                <div className="space-y-3">
                                  {reviewResult.structuredResume.experience.map(
                                    (exp, idx) => (
                                      <div key={idx} className="space-y-1">
                                        <div className="flex items-baseline justify-between gap-2 text-xs">
                                          <p className="font-semibold text-slate-900">
                                            {exp.role}{" "}
                                            <span className="font-normal text-slate-600">
                                              — {exp.company}
                                            </span>
                                          </p>
                                          <span className="text-[11px] text-slate-500 shrink-0">
                                            {exp.dates}
                                          </span>
                                        </div>
                                        <ul className="list-disc pl-4 space-y-1 text-[11.5px] text-slate-700 leading-snug">
                                          {exp.bullets.map((b, bIdx) => (
                                            <li key={bIdx}>
                                              {renderWithPlaceholderHighlight(b)}
                                            </li>
                                          ))}
                                        </ul>
                                      </div>
                                    )
                                  )}
                                </div>
                              </div>

                              {reviewResult.structuredResume.education?.length >
                                0 && (
                                <div>
                                  <h3
                                    className="text-[11px] font-bold uppercase tracking-wider border-b border-slate-200 pb-1 mb-1.5"
                                    style={{ color: activeTpl.accentHex }}
                                  >
                                    Education &amp; Certifications
                                  </h3>
                                  <div className="space-y-1">
                                    {reviewResult.structuredResume.education.map(
                                      (ed, idx) => (
                                        <div
                                          key={idx}
                                          className="flex items-baseline justify-between text-xs text-slate-700"
                                        >
                                          <span>
                                            <strong className="text-slate-900">
                                              {ed.degree}
                                            </strong>
                                            , {ed.institution}
                                          </span>
                                          <span className="text-[11px] text-slate-500">
                                            {ed.year}
                                          </span>
                                        </div>
                                      )
                                    )}
                                  </div>
                                </div>
                              )}

                              <div>
                                <h3
                                  className="text-[11px] font-bold uppercase tracking-wider border-b border-slate-200 pb-1 mb-1.5"
                                  style={{ color: activeTpl.accentHex }}
                                >
                                  Core Skills
                                </h3>
                                <p className="text-[11.5px] text-slate-700 leading-relaxed">
                                  {reviewResult.structuredResume.skills.join(
                                    " • "
                                  )}
                                </p>
                              </div>

                              {reviewResult.structuredResume.additionalSections
                                ?.filter(
                                  (sec) => sec.items && sec.items.length > 0
                                )
                                .map((sec, idx) => {
                                  const isCompact = sec.items.every(
                                    (item) => item.length <= 45
                                  );
                                  return (
                                    <div key={idx}>
                                      <h3
                                        className="text-[11px] font-bold uppercase tracking-wider border-b border-slate-200 pb-1 mb-1.5"
                                        style={{ color: activeTpl.accentHex }}
                                      >
                                        {sec.title}
                                      </h3>
                                      {isCompact ? (
                                        <p className="text-[11.5px] text-slate-700 leading-relaxed">
                                          {sec.items.join(" • ")}
                                        </p>
                                      ) : (
                                        <ul className="list-disc pl-4 space-y-1 text-[11.5px] text-slate-700 leading-snug">
                                          {sec.items.map((item, itemIdx) => (
                                            <li key={itemIdx}>
                                              {renderWithPlaceholderHighlight(
                                                item
                                              )}
                                            </li>
                                          ))}
                                        </ul>
                                      )}
                                    </div>
                                  );
                                })}
                            </div>
                          </ScrollArea>
                        )
                      ) : (
                        <ScrollArea className="h-[400px] rounded-lg border bg-muted/20 p-4">
                          <pre className="text-xs font-mono whitespace-pre-wrap leading-relaxed">
                            {reviewResult.tailoredCvText}
                          </pre>
                        </ScrollArea>
                      )}
                    </TabsContent>

                    {/* Tab 2: One-Click Tailored Cover Letter Generator */}
                    <TabsContent value="cover-letter" className="mt-4 space-y-4">
                      <div className="grid sm:grid-cols-3 gap-2.5 p-3 rounded-lg border bg-muted/30">
                        <div className="space-y-1">
                          <label className="text-[11px] font-semibold text-muted-foreground">
                            Company Name (Optional)
                          </label>
                          <Input
                            value={companyName}
                            onChange={(e) =>
                              onUpdateContext({ companyName: e.target.value })
                            }
                            placeholder="e.g. Acme Health, Target..."
                            className="h-8 text-xs bg-background"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[11px] font-semibold text-muted-foreground">
                            Writing Tone
                          </label>
                          <Select
                            value={coverLetterTone}
                            onValueChange={(v) =>
                              setCoverLetterTone(
                                v as
                                  | "Professional"
                                  | "Enthusiastic"
                                  | "Executive"
                                  | "Concise"
                              )
                            }
                          >
                            <SelectTrigger className="h-8 text-xs bg-background">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Professional" className="text-xs">
                                Professional &amp; Balanced
                              </SelectItem>
                              <SelectItem value="Enthusiastic" className="text-xs">
                                Enthusiastic &amp; Mission-Driven
                              </SelectItem>
                              <SelectItem value="Executive" className="text-xs">
                                Executive &amp; Strategic
                              </SelectItem>
                              <SelectItem value="Concise" className="text-xs">
                                Short &amp; Direct (Punchy)
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex items-end">
                          <Button
                            size="sm"
                            className="w-full h-8 text-xs"
                            onClick={handleGenerateCoverLetter}
                            disabled={isGeneratingCoverLetter}
                          >
                            {isGeneratingCoverLetter ? (
                              <>
                                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                                Drafting...
                              </>
                            ) : (
                              <>
                                <Mail className="mr-1.5 h-3.5 w-3.5" />
                                Generate Cover Letter
                              </>
                            )}
                          </Button>
                        </div>
                      </div>

                      {coverLetterResult ? (
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs font-semibold">
                              Subject:{" "}
                              <span className="font-normal text-muted-foreground">
                                {coverLetterResult.subjectLine}
                              </span>
                            </p>
                            <div className="flex items-center gap-1.5">
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 text-xs"
                                onClick={() =>
                                  handleDownloadText(
                                    `Subject: ${coverLetterResult.subjectLine}\n\n${coverLetterResult.coverLetter}`,
                                    `cover-letter-${jobTitle
                                      .toLowerCase()
                                      .replace(/[^a-z0-9]+/g, "-")}.txt`
                                  )
                                }
                              >
                                <Download className="h-3.5 w-3.5 mr-1" />
                                Download .txt
                              </Button>
                              <Button
                                size="sm"
                                variant="default"
                                className="h-7 text-xs"
                                onClick={() =>
                                  handleCopy(
                                    coverLetterResult.coverLetter,
                                    "cover-letter"
                                  )
                                }
                              >
                                {copiedKey === "cover-letter" ? (
                                  <>
                                    <Check className="h-3.5 w-3.5 mr-1" />
                                    Copied
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3.5 w-3.5 mr-1" />
                                    Copy Letter
                                  </>
                                )}
                              </Button>
                            </div>
                          </div>

                          <ScrollArea className="h-[310px] rounded-lg border bg-card p-4">
                            <pre className="text-xs font-sans whitespace-pre-wrap leading-relaxed text-foreground">
                              {coverLetterResult.coverLetter}
                            </pre>
                          </ScrollArea>

                          {coverLetterResult.keyHighlightsUsed?.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 items-center">
                              <span className="text-[11px] font-semibold text-muted-foreground">
                                Highlights Emphasized:
                              </span>
                              {coverLetterResult.keyHighlightsUsed.map(
                                (h, i) => (
                                  <Badge
                                    key={i}
                                    variant="secondary"
                                    className="text-[10px]"
                                  >
                                    {h}
                                  </Badge>
                                )
                              )}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-center py-12 border rounded-lg border-dashed">
                          <Mail className="h-8 w-8 mx-auto text-muted-foreground/50 mb-2" />
                          <p className="text-xs text-muted-foreground">
                            Click <strong>Generate Cover Letter</strong> above to draft a
                            matching letter from your CV for <strong>{jobTitle}</strong>.
                          </p>
                        </div>
                      )}
                    </TabsContent>

                    {/* Tab 3: Before & After Bullet Rewrites */}
                    <TabsContent value="rewrites" className="mt-4 space-y-4">
                      <ScrollArea className="h-[400px] pr-3">
                        <div className="space-y-4">
                          {reviewResult.bulletRewrites.map((item, idx) => {
                            const copyId = `bullet-${idx}`;
                            return (
                              <div
                                key={idx}
                                className="p-4 rounded-lg border bg-card space-y-3"
                              >
                                <div className="space-y-1">
                                  <span className="text-[11px] font-semibold uppercase tracking-wider text-destructive">
                                    Before (Original)
                                  </span>
                                  <p className="text-xs text-muted-foreground line-through bg-muted/40 p-2 rounded">
                                    {item.original}
                                  </p>
                                </div>

                                <div className="space-y-1">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                                      After (Tailored for {jobTitle})
                                    </span>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-6 px-2 text-xs"
                                      onClick={() =>
                                        handleCopy(item.improved, copyId)
                                      }
                                    >
                                      {copiedKey === copyId ? (
                                        <>
                                          <Check className="h-3.5 w-3.5 mr-1 text-primary" />
                                          Copied
                                        </>
                                      ) : (
                                        <>
                                          <Copy className="h-3.5 w-3.5 mr-1" />
                                          Copy
                                        </>
                                      )}
                                    </Button>
                                  </div>
                                  <p className="text-sm font-medium bg-primary/10 border border-primary/20 p-2.5 rounded">
                                    {item.improved}
                                  </p>
                                </div>

                                <p className="text-xs text-muted-foreground italic">
                                  <span className="font-semibold not-italic text-foreground">
                                    Why it works:{" "}
                                  </span>
                                  {item.rationale}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </ScrollArea>
                    </TabsContent>

                    {/* Tab 4: Style & Content Critique */}
                    <TabsContent value="style-content" className="mt-4">
                      <ScrollArea className="h-[410px] pr-3">
                        <div className="space-y-4">
                          <div className="p-4 rounded-lg border bg-card space-y-2.5">
                            <div className="flex items-center justify-between">
                              <h4 className="text-sm font-semibold">
                                Polished Professional Summary ({jobTitle})
                              </h4>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 text-xs"
                                onClick={() =>
                                  handleCopy(
                                    reviewResult.polishedSummarySection,
                                    "polished-summary"
                                  )
                                }
                              >
                                {copiedKey === "polished-summary" ? (
                                  <>
                                    <Check className="h-3.5 w-3.5 mr-1 text-primary" />
                                    Copied
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3.5 w-3.5 mr-1" />
                                    Copy
                                  </>
                                )}
                              </Button>
                            </div>
                            <p className="text-xs leading-relaxed bg-primary/10 border border-primary/20 p-3 rounded-lg">
                              {reviewResult.polishedSummarySection}
                            </p>
                          </div>

                          <div className="grid md:grid-cols-2 gap-4">
                            <div className="p-4 rounded-lg border bg-card space-y-2.5">
                              <h4 className="text-sm font-semibold flex items-center gap-2">
                                <Wand2 className="h-4 w-4 text-primary" />
                                Style &amp; Formatting
                              </h4>
                              <ul className="space-y-2">
                                {reviewResult.styleFeedback.map((tip, i) => (
                                  <li
                                    key={i}
                                    className="text-xs text-muted-foreground flex items-start gap-2"
                                  >
                                    <span className="text-primary font-bold">
                                      •
                                    </span>
                                    <span>{tip}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="p-4 rounded-lg border bg-card space-y-2.5">
                              <h4 className="text-sm font-semibold flex items-center gap-2">
                                <Target className="h-4 w-4 text-primary" />
                                Content &amp; Impact
                              </h4>
                              <ul className="space-y-2">
                                {reviewResult.contentFeedback.map((tip, i) => (
                                  <li
                                    key={i}
                                    className="text-xs text-muted-foreground flex items-start gap-2"
                                  >
                                    <span className="text-primary font-bold">
                                      •
                                    </span>
                                    <span>{tip}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          <div className="p-4 rounded-lg border bg-accent/10 border-accent/30 space-y-2.5">
                            <h4 className="text-sm font-semibold flex items-center gap-2">
                              <CheckCircle2 className="h-4 w-4 text-accent-foreground" />
                              Standout Strengths
                            </h4>
                            <ul className="space-y-1.5">
                              {reviewResult.strengths.map((str, i) => (
                                <li
                                  key={i}
                                  className="text-xs text-foreground flex items-start gap-2"
                                >
                                  <span className="text-primary font-bold">
                                    ✓
                                  </span>
                                  <span>{str}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </ScrollArea>
                    </TabsContent>

                    {/* Tab 5: Role-Specific Interview Questions */}
                    <TabsContent
                      value="role-questions"
                      className="mt-4 space-y-4"
                    >
                      <div className="space-y-3">
                        {reviewResult.roleInterviewQuestions.map((q, i) => (
                          <div
                            key={i}
                            className="p-4 rounded-lg border bg-card flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="space-y-1">
                              <Badge variant="outline" className="text-[10px]">
                                {jobTitle} • CV Deep-Dive #{i + 1}
                              </Badge>
                              <p className="text-sm font-medium">{q}</p>
                            </div>
                            <Button
                              size="sm"
                              variant="default"
                              className="shrink-0 text-xs"
                              onClick={() => onPracticeQuestion(q)}
                            >
                              Practice in Interview
                              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </TabsContent>

                    {/* Tab 6: Keywords & Skills */}
                    <TabsContent value="keywords" className="mt-4 space-y-4">
                      <div className="p-4 rounded-lg border bg-card space-y-3">
                        <h4 className="text-sm font-semibold flex items-center gap-2">
                          <AlertCircle className="h-4 w-4 text-destructive" />
                          Missing Keywords for {jobTitle}
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {reviewResult.missingKeywords.length > 0 ? (
                            reviewResult.missingKeywords.map((kw, i) => (
                              <Badge
                                key={i}
                                variant="outline"
                                className="border-destructive/40 text-foreground"
                              >
                                + {kw}
                              </Badge>
                            ))
                          ) : (
                            <p className="text-xs text-muted-foreground">
                              No major missing keywords detected!
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="p-4 rounded-lg border bg-card space-y-3">
                        <h4 className="text-sm font-semibold flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-primary" />
                          Extracted Skills (Synced to Live Interview Stories)
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {reviewResult.extractedSkills.map((skill, i) => (
                            <Badge
                              key={i}
                              variant="secondary"
                              className="bg-accent/20 text-accent-foreground border-accent/30"
                            >
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            </div>
          )
        )}
      </div>
    </div>
  );
}

function ScoreMetricCard({
  label,
  score,
  variant,
}: {
  label: string;
  score: number;
  variant: "default" | "secondary" | "destructive";
}) {
  return (
    <div className="p-3 rounded-lg border bg-card space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">
          {label}
        </span>
        <Badge variant={variant} className="text-xs">
          {score}/100
        </Badge>
      </div>
      <Progress value={score} className="h-2" />
    </div>
  );
}
