"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import {
  deleteResumeFromCloud,
  deleteSessionFromCloud,
  loadUserProfileFromCloud,
  loadUserResumesFromCloud,
  loadUserSessionsFromCloud,
  saveResumeToCloud,
  saveSessionToCloud,
  saveUserProfileToCloud,
} from "@/lib/cloud-storage";
import { useToast } from "@/hooks/use-toast";
import { suggestTalkingPoints } from "@/ai/flows/suggest-talking-points";
import { generateExampleStories } from "@/ai/flows/generate-example-stories";
import {
  summarizeInterviewSegments,
  type SummarizeInterviewSegmentsOutput,
} from "@/ai/flows/summarize-interview-segments";
import { transcribeAudio } from "@/ai/flows/transcribe-audio";
import {
  generateInterviewQuestions,
  type InterviewerStyle,
} from "@/ai/flows/generate-interview-questions";
import { generateJobProfile } from "@/ai/flows/generate-job-profile";
import { evaluateAnswer } from "@/ai/flows/evaluate-answer";
import { parseJobPosting } from "@/ai/flows/parse-job-posting";
import type { ReviewCvOutput } from "@/ai/flows/review-cv";
import type { GenerateCoverLetterOutput } from "@/ai/flows/generate-cover-letter";
import type { GeneratePrepBriefOutput } from "@/ai/flows/generate-prep-brief";
import { Header, type ActiveTab } from "@/components/interview/header";
import { TranscriptionPanel } from "@/components/interview/transcription-panel";
import { SuggestionPanel } from "@/components/interview/suggestion-panel";
import {
  PrompterPanel,
  type AudioInputDeviceOption,
} from "@/components/interview/prompter-panel";
import { CvReviewerPanel } from "@/components/interview/cv-reviewer-panel";
import { PrepBriefPanel } from "@/components/interview/prep-brief-panel";
import { ClassicQuestionsPanel } from "@/components/interview/classic-questions-panel";
import { HistoryPanel } from "@/components/interview/history-panel";
import {
  OnboardingModal,
  type OnboardingSubmission,
} from "@/components/interview/onboarding-modal";
import { JOB_ROLE_PRESETS } from "@/lib/job-roles";
import { analyzeDelivery } from "@/lib/speech-metrics";
import {
  loadWorkspaceState,
  saveWorkspaceState,
  type Message,
  type ResumeTemplateId,
  type RoleQuestionOption,
  type SavedInterviewSession,
  type SavedResumeVersion,
} from "@/lib/storage";

const INITIAL_PRESET = JOB_ROLE_PRESETS[0];

const DEFAULT_PROFILE =
  "Experienced professional with a strong track record in operations, stakeholder communication, problem solving, and delivering measurable results across cross-functional teams.";

// Ignore silent/filler hallucinations like "Mm.", "m", "Hmm", "Uh"
const NOISE_ONLY_REGEX = /^(m+|h*m+|u+h+|u+m+|a+h+|o+h+|\.+|\s+)$/i;

function isMeaningfulSpeech(text?: string | null): boolean {
  if (!text) return false;
  const cleaned = text.trim().replace(/[.,!?'"()-]/g, "").trim();
  if (cleaned.length < 3) return false;
  if (NOISE_ONLY_REGEX.test(cleaned)) return false;
  return true;
}

function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// Minimal TypeScript interface for Browser Web Speech API (Chrome/Edge/Safari)
interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [altIndex: number]: { transcript: string };
    };
  };
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

function pickSupportedRecorderMimeType(): string | undefined {
  if (typeof MediaRecorder === "undefined") return undefined;
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus",
  ];
  return candidates.find((t) => MediaRecorder.isTypeSupported(t));
}

function tabToPath(tab: ActiveTab): string {
  switch (tab) {
    case "cv-reviewer":
      return "/cv-kit";
    case "prep-brief":
      return "/prep-brief";
    case "classic-questions":
      return "/common-questions";
    case "history":
      return "/history";
    case "interview":
    default:
      return "/";
  }
}

function pathToTab(pathname: string): ActiveTab {
  if (pathname.startsWith("/cv-kit")) return "cv-reviewer";
  if (pathname.startsWith("/prep-brief")) return "prep-brief";
  if (pathname.startsWith("/common-questions")) return "classic-questions";
  if (pathname.startsWith("/history")) return "history";
  return "interview";
}

export function InterviewAceWorkspace() {
  const pathname = usePathname() || "/";
  const router = useRouter();

  const activeTab: ActiveTab = pathToTab(pathname);
  const prompterMode = pathname.startsWith("/teleprompter");

  const setActiveTab = useCallback(
    (tab: ActiveTab) => {
      const target = tabToPath(tab);
      if (pathname !== target) {
        router.push(target);
      }
    },
    [pathname, router]
  );

  const [hasHydrated, setHasHydrated] = useState(false);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);
  const [isAuthDialogOpen, setIsAuthDialogOpen] = useState(false);

  const [darkMode, setDarkMode] = useState(false);
  const [voiceInterviewerEnabled, setVoiceInterviewerEnabled] = useState(false);

  // Live Interview & Teleprompter Audio state
  const [isInterviewing, setIsInterviewing] = useState(false);
  const [audioSource, setAudioSource] = useState<"mic" | "tab">("mic");
  const [audioDevices, setAudioDevices] = useState<AudioInputDeviceOption[]>(
    []
  );
  const [selectedMicId, setSelectedMicId] = useState<string>("");
  const [micError, setMicError] = useState<string | null>(null);
  const [liveCaption, setLiveCaption] = useState<string>("");
  const [usingBrowserSpeech, setUsingBrowserSpeech] = useState(false);
  const [isSpeechDetected, setIsSpeechDetected] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  // Default to Manual Stop so the co-pilot NEVER cuts off a user mid-question or mid-answer
  const [autoSendVoice, setAutoSendVoice] = useState(false);
  const [silenceCountdownSec, setSilenceCountdownSec] = useState<number | null>(
    null
  );
  const [micSpeaker, setMicSpeaker] = useState<"user" | "interviewer">("user");
  const [transcription, setTranscription] = useState<Message[]>([]);
  const [currentInput, setCurrentInput] = useState("");

  // Job Picker & Candidate Context (prompted on initial load before falling back to preset)
  const [selectedJobId, setSelectedJobId] = useState<string>("");
  const [jobTitle, setJobTitle] = useState<string>("Select Your Target Role");
  const [companyName, setCompanyName] = useState<string>("");
  const [jobDescription, setJobDescription] = useState<string>("");
  const [mustHaveRequirements, setMustHaveRequirements] = useState<string[]>(
    []
  );
  const [userProfile, setUserProfile] = useState<string>(DEFAULT_PROFILE);
  const [userSkills, setUserSkills] = useState<string[]>(
    INITIAL_PRESET.keySkills
  );
  const [isCvSynced, setIsCvSynced] = useState(false);
  const [isGeneratingJobProfile, setIsGeneratingJobProfile] = useState(false);
  const [isParsingPosting, setIsParsingPosting] = useState(false);

  // CV, Multi-CV Library, Cover Letter & Prep Brief Persisted State
  const [cvText, setCvText] = useState<string>("");
  const [reviewResult, setReviewResult] = useState<ReviewCvOutput | null>(null);
  const [coverLetterResult, setCoverLetterResult] =
    useState<GenerateCoverLetterOutput | null>(null);
  const [resumeTemplate, setResumeTemplate] =
    useState<ResumeTemplateId>("modern-teal");
  const [savedResumes, setSavedResumes] = useState<SavedResumeVersion[]>([]);
  const [prepBriefResult, setPrepBriefResult] =
    useState<GeneratePrepBriefOutput | null>(null);

  // Guided Mock Round & 2-Minute Pacing Timer State
  const [mockRoundActive, setMockRoundActive] = useState(false);
  const [mockRoundTotal, setMockRoundTotal] = useState(5);
  const [mockRoundAnswered, setMockRoundAnswered] = useState(0);
  const [mockStyle, setMockStyle] = useState<InterviewerStyle>(
    "Hiring Manager Deep-Dive"
  );
  const [focusWeakSpots, setFocusWeakSpots] = useState<string[]>([]);
  const [answerElapsedSec, setAnswerElapsedSec] = useState(0);

  // Role-specific Question Bank
  const [roleQuestions, setRoleQuestions] = useState<RoleQuestionOption[]>(
    INITIAL_PRESET.starterQuestions.map((q, idx) => ({
      category:
        idx === 0
          ? "Role Expertise"
          : idx === 1
          ? "Scenario Challenge"
          : "Behavioral (STAR)",
      question: q,
    }))
  );
  const [isGeneratingQuestion, setIsGeneratingQuestion] = useState(false);

  // AI Co-pilot state
  const [talkingPoints, setTalkingPoints] = useState<string[]>([]);
  const [keywords, setKeywords] = useState<string[]>([]);
  const [exampleStories, setExampleStories] = useState<string[]>([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);

  // Post-Interview Scorecard & Saved History
  const [interviewScorecard, setInterviewScorecard] =
    useState<SummarizeInterviewSegmentsOutput | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [savedSessions, setSavedSessions] = useState<SavedInterviewSession[]>(
    []
  );

  const { toast } = useToast();

  // Refs for MediaRecorder, Stream, Web Speech API & RMS VAD
  const isInterviewingRef = useRef(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const activeStreamRef = useRef<MediaStream | null>(null);
  const speechRecognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const finalSpeechTextRef = useRef<string>("");
  const liveCaptionRef = useRef<string>("");
  const skipNextBlobTranscribeRef = useRef(false);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const vadIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const hasSpokenInSegmentRef = useRef(false);
  const lastSpeechTimeRef = useRef<number>(0);
  const segmentStartTimeRef = useRef<number>(0);
  const recorderMimeTypeRef = useRef<string>("audio/webm");

  const transcriptionRef = useRef<Message[]>([]);
  const currentSessionIdRef = useRef<string | null>(null);
  const cloudHydratedUidRef = useRef<string | null>(null);
  const savedSessionsRef = useRef<SavedInterviewSession[]>(savedSessions);
  const savedResumesRef = useRef<SavedResumeVersion[]>(savedResumes);
  const mockRoundActiveRef = useRef(mockRoundActive);
  const mockRoundTotalRef = useRef(mockRoundTotal);
  const mockRoundAnsweredRef = useRef(mockRoundAnswered);
  const mockStyleRef = useRef<InterviewerStyle>(mockStyle);
  const focusWeakSpotsRef = useRef<string[]>(focusWeakSpots);
  const answerStartedAtRef = useRef<number | null>(null);
  const userRef = useRef<User | null>(user);
  const jobTitleRef = useRef(jobTitle);
  const companyNameRef = useRef(companyName);
  const userProfileRef = useRef(userProfile);
  const userSkillsRef = useRef(userSkills);
  const jobDescriptionRef = useRef(jobDescription);
  const voiceEnabledRef = useRef(voiceInterviewerEnabled);
  const autoSendVoiceRef = useRef(autoSendVoice);
  const micSpeakerRef = useRef(micSpeaker);
  const talkingPointsRef = useRef(talkingPoints);
  const keywordsRef = useRef(keywords);

  useEffect(() => {
    transcriptionRef.current = transcription;
  }, [transcription]);
  useEffect(() => {
    savedSessionsRef.current = savedSessions;
  }, [savedSessions]);
  useEffect(() => {
    savedResumesRef.current = savedResumes;
  }, [savedResumes]);
  useEffect(() => {
    mockRoundActiveRef.current = mockRoundActive;
  }, [mockRoundActive]);
  useEffect(() => {
    mockRoundTotalRef.current = mockRoundTotal;
  }, [mockRoundTotal]);
  useEffect(() => {
    mockRoundAnsweredRef.current = mockRoundAnswered;
  }, [mockRoundAnswered]);
  useEffect(() => {
    mockStyleRef.current = mockStyle;
  }, [mockStyle]);
  useEffect(() => {
    focusWeakSpotsRef.current = focusWeakSpots;
  }, [focusWeakSpots]);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  // 2-minute live pacing stopwatch while waiting for candidate response after an interviewer question
  const lastMsgSender =
    transcription.length > 0
      ? transcription[transcription.length - 1].sender
      : null;

  useEffect(() => {
    if (
      activeTab !== "interview" ||
      lastMsgSender !== "interviewer" ||
      isGeneratingQuestion ||
      interviewScorecard
    ) {
      answerStartedAtRef.current = null;
      setAnswerElapsedSec(0);
      return;
    }

    answerStartedAtRef.current = Date.now();
    setAnswerElapsedSec(1);
    const id = setInterval(() => {
      if (answerStartedAtRef.current) {
        setAnswerElapsedSec(
          Math.max(1, Math.floor((Date.now() - answerStartedAtRef.current) / 1000))
        );
      }
    }, 1000);
    return () => clearInterval(id);
  }, [activeTab, lastMsgSender, transcription.length, isGeneratingQuestion, interviewScorecard]);
  useEffect(() => {
    jobTitleRef.current = jobTitle;
  }, [jobTitle]);
  useEffect(() => {
    companyNameRef.current = companyName;
  }, [companyName]);
  useEffect(() => {
    userProfileRef.current = userProfile;
  }, [userProfile]);
  useEffect(() => {
    userSkillsRef.current = userSkills;
  }, [userSkills]);
  useEffect(() => {
    jobDescriptionRef.current = jobDescription;
  }, [jobDescription]);
  useEffect(() => {
    voiceEnabledRef.current = voiceInterviewerEnabled;
  }, [voiceInterviewerEnabled]);
  useEffect(() => {
    autoSendVoiceRef.current = autoSendVoice;
    if (!autoSendVoice) setSilenceCountdownSec(null);
  }, [autoSendVoice]);
  useEffect(() => {
    micSpeakerRef.current = micSpeaker;
  }, [micSpeaker]);
  useEffect(() => {
    liveCaptionRef.current = liveCaption;
  }, [liveCaption]);

  // Enumerate available audio input devices (microphones)
  const refreshAudioDevices = useCallback(async () => {
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.enumerateDevices
    ) {
      return;
    }
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const inputs = devices
        .filter((d) => d.kind === "audioinput" && d.deviceId)
        .map((d, idx) => ({
          deviceId: d.deviceId,
          label: d.label || `Microphone ${idx + 1}`,
        }));
      setAudioDevices(inputs);
    } catch {
      // Ignore permission/enumeration errors before mic is granted
    }
  }, []);

  useEffect(() => {
    refreshAudioDevices();
  }, [refreshAudioDevices]);
  useEffect(() => {
    talkingPointsRef.current = talkingPoints;
  }, [talkingPoints]);
  useEffect(() => {
    keywordsRef.current = keywords;
  }, [keywords]);

  // Hydrate persisted workspace state from localStorage on mount
  useEffect(() => {
    const saved = loadWorkspaceState();
    if (saved) {
      if (saved.selectedJobId) setSelectedJobId(saved.selectedJobId);
      if (saved.jobTitle) setJobTitle(saved.jobTitle);
      if (typeof saved.companyName === "string")
        setCompanyName(saved.companyName);
      if (saved.jobDescription) setJobDescription(saved.jobDescription);
      if (Array.isArray(saved.mustHaveRequirements))
        setMustHaveRequirements(saved.mustHaveRequirements);
      if (saved.userProfile) setUserProfile(saved.userProfile);
      if (Array.isArray(saved.userSkills) && saved.userSkills.length > 0)
        setUserSkills(saved.userSkills);
      if (typeof saved.isCvSynced === "boolean")
        setIsCvSynced(saved.isCvSynced);
      if (typeof saved.cvText === "string") setCvText(saved.cvText);
      if (saved.reviewResult) setReviewResult(saved.reviewResult);
      if (saved.coverLetterResult)
        setCoverLetterResult(saved.coverLetterResult);
      if (saved.resumeTemplate) setResumeTemplate(saved.resumeTemplate);
      if (Array.isArray(saved.savedResumes)) setSavedResumes(saved.savedResumes);
      if (saved.prepBriefResult) setPrepBriefResult(saved.prepBriefResult);
      if (Array.isArray(saved.roleQuestions) && saved.roleQuestions.length > 0)
        setRoleQuestions(saved.roleQuestions);
      if (Array.isArray(saved.savedSessions))
        setSavedSessions(saved.savedSessions);
      if (typeof saved.voiceInterviewerEnabled === "boolean")
        setVoiceInterviewerEnabled(saved.voiceInterviewerEnabled);
      if (typeof saved.darkMode === "boolean") setDarkMode(saved.darkMode);

      if (saved.hasCompletedOnboarding || (saved.jobTitle && saved.jobTitle !== "Select Your Target Role")) {
        setHasCompletedOnboarding(true);
        setIsOnboardingOpen(false);
      } else {
        setIsOnboardingOpen(true);
      }
    } else {
      // First-time visitor: prompt for their target job role on initial page load
      setIsOnboardingOpen(true);
    }

    // Check for shareable URL query params (?role=...&company=...)
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const sharedRole = params.get("role")?.trim();
      const sharedCompany = params.get("company")?.trim();
      if (sharedCompany) setCompanyName(sharedCompany);
      if (sharedRole) {
        const presetMatch = JOB_ROLE_PRESETS.find(
          (r) =>
            r.id.toLowerCase() === sharedRole.toLowerCase() ||
            r.title.toLowerCase() === sharedRole.toLowerCase()
        );
        if (presetMatch) {
          setSelectedJobId(presetMatch.id);
          setJobTitle(presetMatch.title);
          setJobDescription(presetMatch.jobDescription);
          setUserSkills(presetMatch.keySkills);
          setRoleQuestions(
            presetMatch.starterQuestions.map((q, idx) => ({
              category:
                idx === 0
                  ? "Role Expertise"
                  : idx === 1
                  ? "Scenario Challenge"
                  : "Behavioral (STAR)",
              question: q,
            }))
          );
        } else {
          setSelectedJobId("custom");
          setJobTitle(sharedRole);
        }
        setHasCompletedOnboarding(true);
        setIsOnboardingOpen(false);
      }
    }

    setHasHydrated(true);
  }, []);

  // Subscribe to Firebase Auth state & sync Firestore history + CV profile on sign-in
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setIsAuthLoading(false);

      if (!firebaseUser) {
        cloudHydratedUidRef.current = null;
        return;
      }

      setIsSyncingCloud(true);
      try {
        const [cloudProfile, cloudSessions, cloudResumes] = await Promise.all([
          loadUserProfileFromCloud(firebaseUser.uid),
          loadUserSessionsFromCloud(firebaseUser.uid),
          loadUserResumesFromCloud(firebaseUser.uid),
        ]);

        // Hydrate cloud profile / CV kit if present
        if (cloudProfile) {
          if (cloudProfile.selectedJobId)
            setSelectedJobId(cloudProfile.selectedJobId);
          if (cloudProfile.jobTitle) {
            setJobTitle(cloudProfile.jobTitle);
            setHasCompletedOnboarding(true);
            setIsOnboardingOpen(false);
          }
          if (typeof cloudProfile.companyName === "string")
            setCompanyName(cloudProfile.companyName);
          if (cloudProfile.jobDescription)
            setJobDescription(cloudProfile.jobDescription);
          if (Array.isArray(cloudProfile.mustHaveRequirements))
            setMustHaveRequirements(cloudProfile.mustHaveRequirements);
          if (cloudProfile.userProfile)
            setUserProfile(cloudProfile.userProfile);
          if (
            Array.isArray(cloudProfile.userSkills) &&
            cloudProfile.userSkills.length > 0
          ) {
            setUserSkills(cloudProfile.userSkills);
          }
          if (typeof cloudProfile.isCvSynced === "boolean")
            setIsCvSynced(cloudProfile.isCvSynced);
          if (typeof cloudProfile.cvText === "string")
            setCvText(cloudProfile.cvText);
          if (cloudProfile.reviewResult !== undefined)
            setReviewResult(cloudProfile.reviewResult);
          if (cloudProfile.coverLetterResult !== undefined)
            setCoverLetterResult(cloudProfile.coverLetterResult);
          if (cloudProfile.resumeTemplate)
            setResumeTemplate(cloudProfile.resumeTemplate);
          if (cloudProfile.prepBriefResult !== undefined)
            setPrepBriefResult(cloudProfile.prepBriefResult);
          if (
            Array.isArray(cloudProfile.roleQuestions) &&
            cloudProfile.roleQuestions.length > 0
          ) {
            setRoleQuestions(cloudProfile.roleQuestions);
          }
        }

        // Merge cloud sessions + guest local sessions
        const cloudIds = new Set(cloudSessions.map((s) => s.id));
        const localOnly = savedSessionsRef.current.filter(
          (s) => !cloudIds.has(s.id)
        );
        const merged = [...cloudSessions, ...localOnly]
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          )
          .slice(0, 50);
        setSavedSessions(merged);

        if (localOnly.length > 0) {
          await Promise.allSettled(
            localOnly.map((s) => saveSessionToCloud(firebaseUser.uid, s))
          );
        }

        // Merge cloud saved CV library + local guest saved CVs
        const cloudResumeIds = new Set(cloudResumes.map((r) => r.id));
        const localOnlyResumes = savedResumesRef.current.filter(
          (r) => !cloudResumeIds.has(r.id)
        );
        const mergedResumes = [...cloudResumes, ...localOnlyResumes]
          .sort(
            (a, b) =>
              new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
          )
          .slice(0, 20);
        setSavedResumes(mergedResumes);

        if (localOnlyResumes.length > 0) {
          await Promise.allSettled(
            localOnlyResumes.map((r) => saveResumeToCloud(firebaseUser.uid, r))
          );
        }

        cloudHydratedUidRef.current = firebaseUser.uid;
      } catch (err) {
        console.error("Error syncing Firebase cloud data:", err);
      } finally {
        setIsSyncingCloud(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // Debounced auto-save of user's CV & career profile to Cloud Firestore when signed in
  useEffect(() => {
    if (!user || cloudHydratedUidRef.current !== user.uid) return;
    const timer = setTimeout(() => {
      saveUserProfileToCloud(user.uid, {
        selectedJobId,
        jobTitle,
        companyName,
        jobDescription,
        mustHaveRequirements,
        userProfile,
        userSkills,
        isCvSynced,
        cvText,
        reviewResult,
        coverLetterResult,
        resumeTemplate,
        prepBriefResult,
        roleQuestions,
      }).catch((err) =>
        console.error("Failed to sync user profile to Firestore:", err)
      );
    }, 1200);
    return () => clearTimeout(timer);
  }, [
    user,
    selectedJobId,
    jobTitle,
    companyName,
    jobDescription,
    mustHaveRequirements,
    userProfile,
    userSkills,
    isCvSynced,
    cvText,
    reviewResult,
    coverLetterResult,
    resumeTemplate,
    prepBriefResult,
    roleQuestions,
  ]);

  // Sync Dark Mode class on <html>
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", darkMode);
    }
  }, [darkMode]);

  // Auto-save workspace to localStorage whenever key state updates
  useEffect(() => {
    if (!hasHydrated) return;
    saveWorkspaceState({
      selectedJobId,
      jobTitle,
      companyName,
      jobDescription,
      mustHaveRequirements,
      userProfile,
      userSkills,
      isCvSynced,
      cvText,
      reviewResult,
      coverLetterResult,
      resumeTemplate,
      savedResumes,
      prepBriefResult,
      roleQuestions,
      savedSessions,
      voiceInterviewerEnabled,
      darkMode,
      hasCompletedOnboarding,
    });
  }, [
    hasHydrated,
    selectedJobId,
    jobTitle,
    companyName,
    jobDescription,
    mustHaveRequirements,
    userProfile,
    userSkills,
    isCvSynced,
    cvText,
    reviewResult,
    coverLetterResult,
    resumeTemplate,
    savedResumes,
    prepBriefResult,
    roleQuestions,
    savedSessions,
    voiceInterviewerEnabled,
    darkMode,
    hasCompletedOnboarding,
  ]);

  // Browser Text-to-Speech for Spoken Voice Interviewer
  const speakText = useCallback((text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find(
          (v) =>
            v.lang.startsWith("en") &&
            (v.name.includes("Google") ||
              v.name.includes("Natural") ||
              v.name.includes("Samantha") ||
              v.name.includes("Aria"))
        ) || voices.find((v) => v.lang.startsWith("en"));
      if (preferred) utterance.voice = preferred;
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.error("TTS failed:", e);
    }
  }, []);

  const maybeSpeakQuestion = useCallback(
    (text: string) => {
      if (voiceEnabledRef.current) {
        speakText(text);
      }
    },
    [speakText]
  );

  const stopAudioMonitoring = useCallback(() => {
    if (vadIntervalRef.current) {
      clearInterval(vadIntervalRef.current);
      vadIntervalRef.current = null;
    }
    if (speechRecognitionRef.current) {
      try {
        speechRecognitionRef.current.onend = null;
        speechRecognitionRef.current.stop();
      } catch {
        // Ignore if already stopped
      }
      speechRecognitionRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    if (activeStreamRef.current) {
      activeStreamRef.current.getTracks().forEach((track) => track.stop());
      activeStreamRef.current = null;
    }
    setUsingBrowserSpeech(false);
    hasSpokenInSegmentRef.current = false;
    setIsSpeechDetected(false);
    setSilenceCountdownSec(null);
    setMicLevel(0);
  }, []);

  const handleSelectJobPreset = (jobId: string) => {
    setSelectedJobId(jobId);
    setMustHaveRequirements([]);
    const preset = JOB_ROLE_PRESETS.find((r) => r.id === jobId);
    if (preset) {
      setJobTitle(preset.title);
      setJobDescription(preset.jobDescription);
      if (!isCvSynced) {
        setUserSkills(preset.keySkills);
      }
      setRoleQuestions(
        preset.starterQuestions.map((q, idx) => ({
          category:
            idx === 0
              ? "Role Expertise"
              : idx === 1
              ? "Scenario Challenge"
              : "Behavioral (STAR)",
          question: q,
        }))
      );
      toast({
        title: `Target Career: ${preset.title}`,
        description: `Loaded ${preset.category} requirements & question bank.`,
      });
    }
  };

  const handleGenerateCustomJob = async (customTitle: string) => {
    if (!customTitle.trim()) return;
    setIsGeneratingJobProfile(true);
    setMustHaveRequirements([]);
    try {
      const profile = await generateJobProfile({
        jobTitle: customTitle.trim(),
      });
      setSelectedJobId("custom");
      setJobTitle(profile.normalizedTitle);
      setJobDescription(profile.jobDescription);
      if (!isCvSynced && profile.keySkills.length > 0) {
        setUserSkills(profile.keySkills);
      }
      if (profile.starterQuestions && profile.starterQuestions.length > 0) {
        setRoleQuestions(profile.starterQuestions);
      }
      toast({
        title: `Target Career Set: ${profile.normalizedTitle}`,
        description: `Generated ${profile.category} job requirements, key skills, and interview questions.`,
      });
    } catch (error) {
      console.error("Error generating custom job profile:", error);
      setSelectedJobId("custom");
      setJobTitle(customTitle.trim());
      toast({
        title: `Target Career Set: ${customTitle.trim()}`,
        description:
          "You can edit the job description in Settings or CV & Application Kit.",
      });
    } finally {
      setIsGeneratingJobProfile(false);
    }
  };

  const handleImportJobPosting = async (rawText: string) => {
    setIsParsingPosting(true);
    try {
      const parsed = await parseJobPosting({ rawPostingText: rawText });
      setSelectedJobId("custom");
      setJobTitle(parsed.jobTitle);
      if (parsed.companyName) setCompanyName(parsed.companyName);
      setJobDescription(parsed.cleanJobDescription);
      setMustHaveRequirements(parsed.mustHaveRequirements || []);
      if (!isCvSynced && parsed.keySkills?.length > 0) {
        setUserSkills(parsed.keySkills);
      }
      if (parsed.starterQuestions?.length > 0) {
        setRoleQuestions(parsed.starterQuestions);
      }
      toast({
        title: `Imported: ${parsed.jobTitle}`,
        description: `Extracted ${parsed.mustHaveRequirements?.length || 0} must-haves, ${parsed.keySkills?.length || 0} ATS keywords, and tailored interview questions.`,
      });
    } catch (error) {
      console.error("Error parsing job posting:", error);
      toast({
        variant: "destructive",
        title: "Import Failed",
        description: "Could not parse that job posting right now.",
      });
    } finally {
      setIsParsingPosting(false);
    }
  };

  const handleUpdateContext = (data: {
    jobTitle?: string;
    companyName?: string;
    userProfile?: string;
    userSkills?: string[];
    jobDescription?: string;
  }) => {
    if (data.jobTitle !== undefined) setJobTitle(data.jobTitle);
    if (data.companyName !== undefined) setCompanyName(data.companyName);
    if (data.userProfile !== undefined) {
      setUserProfile(data.userProfile);
      setIsCvSynced(true);
    }
    if (data.userSkills !== undefined) setUserSkills(data.userSkills);
    if (data.jobDescription !== undefined) setJobDescription(data.jobDescription);
  };

  const formatTranscriptContext = (messages: Message[]) =>
    messages
      .slice(-6)
      .map(
        (m) =>
          `${m.sender === "interviewer" ? "Interviewer" : "Candidate"}: ${m.text}`
      )
      .join("\n");

  const runSuggestionsForContext = useCallback(async (messages: Message[]) => {
    const contextText = formatTranscriptContext(messages);
    const roleHeader = `Target Role: ${jobTitleRef.current}\nJob Description: ${jobDescriptionRef.current}`;
    const fullContextForStories = `${roleHeader}\nCandidate Profile: ${userProfileRef.current}\nRecent Conversation:\n${contextText}`;

    setIsLoadingSuggestions(true);
    try {
      const [talkingPointsRes, storiesRes] = await Promise.allSettled([
        suggestTalkingPoints({
          interviewContext: `Target Role: ${jobTitleRef.current}\n${contextText}`,
          userProfile: userProfileRef.current,
          jobDescription: `${jobTitleRef.current} — ${jobDescriptionRef.current}`,
        }),
        generateExampleStories({
          interviewContext: fullContextForStories,
          userSkills: userSkillsRef.current,
        }),
      ]);

      if (talkingPointsRes.status === "fulfilled" && talkingPointsRes.value) {
        setTalkingPoints(talkingPointsRes.value.talkingPoints);
        setKeywords((prev) =>
          [...new Set([...talkingPointsRes.value.keywords, ...prev])].slice(
            0,
            12
          )
        );
      }

      if (storiesRes.status === "fulfilled" && storiesRes.value) {
        setExampleStories(storiesRes.value.exampleStories);
      }
    } catch (error) {
      console.error("Error generating AI suggestions:", error);
    } finally {
      setIsLoadingSuggestions(false);
    }
  }, []);

  // Score an individual candidate response in real time
  const evaluateUserMessage = useCallback(
    async (userMsgId: string, answerText: string, priorMessages: Message[]) => {
      const lastInterviewerMsg = [...priorMessages]
        .reverse()
        .find((m) => m.sender === "interviewer");
      const questionContext =
        lastInterviewerMsg?.text ||
        `General interview question for ${jobTitleRef.current}`;

      try {
        const evalResult = await evaluateAnswer({
          jobTitle: jobTitleRef.current,
          jobDescription: jobDescriptionRef.current,
          question: questionContext,
          candidateAnswer: answerText,
          userProfile: userProfileRef.current,
        });

        setTranscription((prev) =>
          prev.map((m) =>
            m.id === userMsgId
              ? { ...m, evaluation: evalResult, isEvaluating: false }
              : m
          )
        );
      } catch (err) {
        console.error("Failed to evaluate candidate answer:", err);
        setTranscription((prev) =>
          prev.map((m) =>
            m.id === userMsgId ? { ...m, isEvaluating: false } : m
          )
        );
      }
    },
    []
  );

  const handleAskAiRoleQuestion = useCallback(
    async (options?: {
      styleOverride?: InterviewerStyle;
      roundProgressOverride?: string;
      weakSpotsOverride?: string[];
      overrideHistory?: Message[];
    }) => {
      setIsGeneratingQuestion(true);
      try {
        const baseMessages = options?.overrideHistory ?? transcriptionRef.current;
        const historyText = formatTranscriptContext(baseMessages);
        const activeStyle = options?.styleOverride ?? mockStyleRef.current;
        const activeWeakSpots =
          options?.weakSpotsOverride ?? focusWeakSpotsRef.current;
        const roundProgress =
          options?.roundProgressOverride ??
          (mockRoundActiveRef.current
            ? `Question ${Math.min(
                mockRoundAnsweredRef.current + 1,
                mockRoundTotalRef.current
              )} of ${mockRoundTotalRef.current}`
            : undefined);

        const res = await generateInterviewQuestions({
          jobTitle: jobTitleRef.current,
          jobDescription: jobDescriptionRef.current,
          userProfile: userProfileRef.current,
          userSkills: userSkillsRef.current,
          conversationHistory: historyText || undefined,
          interviewerStyle: activeStyle,
          roundProgress,
          focusWeakSpots:
            activeWeakSpots.length > 0 ? activeWeakSpots : undefined,
        });

        if (res.recommendedQuestions && res.recommendedQuestions.length > 0) {
          setRoleQuestions(res.recommendedQuestions);
        }

        if (res.nextInterviewerQuestion) {
          const spokenText =
            res.interviewerReaction && baseMessages.length > 0
              ? `${res.interviewerReaction}\n\n${res.nextInterviewerQuestion}`
              : res.nextInterviewerQuestion;

          const newMsg: Message = {
            id: makeId(),
            sender: "interviewer",
            text: spokenText,
            timestamp: new Date().toISOString(),
          };
          const updated = [...transcriptionRef.current, newMsg];
          setTranscription(updated);
          maybeSpeakQuestion(spokenText);
          await runSuggestionsForContext(updated);
        }
      } catch (error) {
        console.error("Error generating role interview question:", error);
        toast({
          variant: "destructive",
          title: "Question Generator Error",
          description:
            error instanceof Error
              ? error.message
              : "Could not generate a role question right now.",
        });
      } finally {
        setIsGeneratingQuestion(false);
      }
    },
    [maybeSpeakQuestion, runSuggestionsForContext, toast]
  );

  // Ref so appendUserAnswerAndCoach can trigger next mock question / final scorecard without circular deps
  const handleAskAiRoleQuestionRef = useRef(handleAskAiRoleQuestion);
  useEffect(() => {
    handleAskAiRoleQuestionRef.current = handleAskAiRoleQuestion;
  }, [handleAskAiRoleQuestion]);

  const handleGenerateSummaryRef = useRef<
    ((messages?: Message[]) => Promise<void>) | null
  >(null);

  const appendUserAnswerAndCoach = useCallback(
    async (answerText: string) => {
      const prior = transcriptionRef.current;
      const elapsedSec = answerStartedAtRef.current
        ? Math.max(
            2,
            Math.round((Date.now() - answerStartedAtRef.current) / 1000)
          )
        : null;
      const deliveryMetrics = analyzeDelivery(answerText, elapsedSec);

      const newMsg: Message = {
        id: makeId(),
        sender: "user",
        text: answerText,
        timestamp: new Date().toISOString(),
        deliveryMetrics,
        isEvaluating: true,
      };
      const updated = [...prior, newMsg];
      setTranscription(updated);

      // Run real-time answer grading AND co-pilot cues in parallel
      await Promise.allSettled([
        evaluateUserMessage(newMsg.id, answerText, prior),
        runSuggestionsForContext(updated),
      ]);

      // In Guided Mock Round mode, automatically progress or conclude with Scorecard!
      if (mockRoundActiveRef.current) {
        const nextAnswered = mockRoundAnsweredRef.current + 1;
        setMockRoundAnswered(nextAnswered);
        mockRoundAnsweredRef.current = nextAnswered;

        if (nextAnswered >= mockRoundTotalRef.current) {
          setMockRoundActive(false);
          mockRoundActiveRef.current = false;
          toast({
            title: "Mock Round Complete!",
            description:
              "Generating your full Hire-Readiness Scorecard & follow-up email...",
          });
          if (handleGenerateSummaryRef.current) {
            await handleGenerateSummaryRef.current(transcriptionRef.current);
          }
        } else {
          await handleAskAiRoleQuestionRef.current({
            roundProgressOverride: `Question ${nextAnswered + 1} of ${mockRoundTotalRef.current}`,
            overrideHistory: transcriptionRef.current,
          });
        }
      }
    },
    [evaluateUserMessage, runSuggestionsForContext, toast]
  );

  const handleAskSpecificQuestion = useCallback(
    async (questionText: string) => {
      setActiveTab("interview");
      const newMsg: Message = {
        id: makeId(),
        sender: "interviewer",
        text: questionText,
        timestamp: new Date().toISOString(),
      };
      const updated = [...transcriptionRef.current, newMsg];
      setTranscription(updated);
      maybeSpeakQuestion(questionText);
      await runSuggestionsForContext(updated);
    },
    [maybeSpeakQuestion, runSuggestionsForContext]
  );

  const persistSessionRecord = useCallback(
    async (
      messagesToSave: Message[],
      scorecardToSave: SummarizeInterviewSegmentsOutput | null
    ) => {
      if (messagesToSave.length === 0) return;
      const sessionId = currentSessionIdRef.current ?? makeId();
      currentSessionIdRef.current = sessionId;

      const sessionRecord: SavedInterviewSession = {
        id: sessionId,
        createdAt: new Date().toISOString(),
        jobTitle: jobTitleRef.current,
        companyName: companyNameRef.current || undefined,
        messages: messagesToSave.map((m) => ({ ...m, isEvaluating: false })),
        scorecard: scorecardToSave,
        talkingPoints: talkingPointsRef.current,
        keywords: keywordsRef.current,
      };

      setSavedSessions((prev) => {
        const withoutExisting = prev.filter((s) => s.id !== sessionId);
        return [sessionRecord, ...withoutExisting].slice(0, 50);
      });

      if (userRef.current) {
        try {
          await saveSessionToCloud(userRef.current.uid, sessionRecord);
        } catch (err) {
          console.error("Failed to save session to Firestore:", err);
        }
      }
    },
    []
  );

  const handleSaveCurrentSession = useCallback(async () => {
    if (transcriptionRef.current.length === 0) return;
    await persistSessionRecord(transcriptionRef.current, interviewScorecard);
    toast({
      title: userRef.current
        ? "Interview Saved to Cloud Account"
        : "Interview Saved Locally",
      description: userRef.current
        ? "You can reopen this interview anytime from the History tab on any device."
        : "Saved in History. Sign in to sync across devices.",
    });
  }, [interviewScorecard, persistSessionRecord, toast]);

  const handleGenerateSummary = useCallback(
    async (messagesToSummarize?: Message[]) => {
      const targetMessages = messagesToSummarize ?? transcriptionRef.current;
      if (targetMessages.length === 0) return;

      setIsSummarizing(true);
      try {
        const segments = targetMessages.map(
          (m) =>
            `${m.sender === "interviewer" ? "Interviewer" : "Candidate"}: ${m.text}`
        );
        const result = await summarizeInterviewSegments({
          interviewSegments: segments,
          jobTitle: jobTitleRef.current,
          jobDescription: jobDescriptionRef.current,
        });
        setInterviewScorecard(result);

        // Auto-save completed session locally + to Firestore if signed in
        await persistSessionRecord(targetMessages, result);

        toast({
          title: `Scorecard Ready (${result.hireReadinessScore}/100)`,
          description: userRef.current
            ? "Synced to your Cloud History with your follow-up thank-you email."
            : "Saved to Session History with your follow-up thank-you email.",
        });
      } catch (error) {
        console.error("Error summarizing interview:", error);
        toast({
          variant: "destructive",
          title: "Scorecard Error",
          description: "Could not generate the post-interview scorecard.",
        });
      } finally {
        setIsSummarizing(false);
      }
    },
    [persistSessionRecord, toast]
  );

  useEffect(() => {
    handleGenerateSummaryRef.current = handleGenerateSummary;
  }, [handleGenerateSummary]);

  const handleStartMockRound = useCallback(
    async (
      totalQuestions: number,
      style: InterviewerStyle,
      weakSpotsOverride?: string[]
    ) => {
      currentSessionIdRef.current = null;
      setTranscription([]);
      transcriptionRef.current = [];
      setInterviewScorecard(null);
      setTalkingPoints([]);
      setKeywords([]);
      setExampleStories([]);

      setMockRoundTotal(totalQuestions);
      mockRoundTotalRef.current = totalQuestions;
      setMockRoundAnswered(0);
      mockRoundAnsweredRef.current = 0;
      setMockStyle(style);
      mockStyleRef.current = style;
      const spots = weakSpotsOverride ?? [];
      setFocusWeakSpots(spots);
      focusWeakSpotsRef.current = spots;
      setMockRoundActive(true);
      mockRoundActiveRef.current = true;
      setActiveTab("interview");

      toast({
        title: `Mock Round Started (${totalQuestions} Questions)`,
        description: `Style: ${style}. Answer each question by voice or text—the interviewer will probe and auto-advance.`,
      });

      await handleAskAiRoleQuestion({
        styleOverride: style,
        roundProgressOverride: `Question 1 of ${totalQuestions}`,
        weakSpotsOverride: spots,
        overrideHistory: [],
      });
    },
    [handleAskAiRoleQuestion, toast]
  );

  const handleStopMockRound = useCallback(async () => {
    setMockRoundActive(false);
    mockRoundActiveRef.current = false;
    setFocusWeakSpots([]);
    if (transcriptionRef.current.length > 0 && !interviewScorecard) {
      await handleGenerateSummary(transcriptionRef.current);
    }
  }, [handleGenerateSummary, interviewScorecard]);

  const handleDrillWeakSpots = useCallback(
    async (spots: string[]) => {
      await handleStartMockRound(4, "Tough / Curveball", spots);
    },
    [handleStartMockRound]
  );

  // Multi-CV Library Handlers (Local + Firestore synced)
  const handleSaveResumeVersion = useCallback(
    async (customName?: string) => {
      const name =
        customName?.trim() ||
        `${jobTitle}${companyName.trim() ? ` — ${companyName.trim()}` : ""}`;
      const existing = savedResumesRef.current.find((r) => r.name === name);
      const record: SavedResumeVersion = {
        id: existing?.id ?? makeId(),
        name,
        jobTitle,
        companyName: companyName.trim() || undefined,
        updatedAt: new Date().toISOString(),
        cvText,
        reviewResult,
        coverLetterResult,
        templateId: resumeTemplate,
      };

      setSavedResumes((prev) => {
        const filtered = prev.filter((r) => r.id !== record.id);
        return [record, ...filtered].slice(0, 20);
      });

      if (userRef.current) {
        try {
          await saveResumeToCloud(userRef.current.uid, record);
        } catch (err) {
          console.error("Failed to save CV version to Firestore:", err);
        }
      }

      toast({
        title: `Saved CV: ${name}`,
        description: userRef.current
          ? "Backed up to your Cloud CV Library."
          : "Saved locally. Sign in to sync across devices.",
      });
    },
    [companyName, coverLetterResult, cvText, jobTitle, resumeTemplate, reviewResult, toast]
  );

  const handleLoadResumeVersion = useCallback(
    (resume: SavedResumeVersion) => {
      setJobTitle(resume.jobTitle);
      setCompanyName(resume.companyName || "");
      setCvText(resume.cvText);
      setReviewResult(resume.reviewResult);
      setCoverLetterResult(resume.coverLetterResult);
      setResumeTemplate(resume.templateId || "modern-teal");
      if (resume.reviewResult?.extractedProfileSummary) {
        setUserProfile(resume.reviewResult.extractedProfileSummary);
        setUserSkills(resume.reviewResult.extractedSkills);
        setIsCvSynced(true);
      }
      toast({
        title: `Loaded CV: ${resume.name}`,
        description: "Restored your tailored CV, template, and cover letter.",
      });
    },
    [toast]
  );

  const handleDeleteResumeVersion = useCallback(
    async (id: string) => {
      setSavedResumes((prev) => prev.filter((r) => r.id !== id));
      if (userRef.current) {
        try {
          await deleteResumeFromCloud(userRef.current.uid, id);
        } catch (err) {
          console.error("Failed to delete CV version from Firestore:", err);
        }
      }
      toast({ title: "Saved CV Removed" });
    },
    [toast]
  );

  const commitSpokenText = useCallback(
    async (rawText: string) => {
      const cleaned = rawText.trim();
      if (!isMeaningfulSpeech(cleaned)) {
        setIsLoadingSuggestions(false);
        return;
      }

      if (micSpeakerRef.current === "interviewer") {
        const newMsg: Message = {
          id: makeId(),
          sender: "interviewer",
          text: cleaned,
          timestamp: new Date().toISOString(),
        };
        const updated = [...transcriptionRef.current, newMsg];
        setTranscription(updated);
        await runSuggestionsForContext(updated);
      } else {
        await appendUserAnswerAndCoach(cleaned);
      }
    },
    [appendUserAnswerAndCoach, runSuggestionsForContext]
  );

  const resetLiveSpeechBuffers = useCallback(() => {
    finalSpeechTextRef.current = "";
    liveCaptionRef.current = "";
    setLiveCaption("");
    hasSpokenInSegmentRef.current = false;
    setIsSpeechDetected(false);
    setSilenceCountdownSec(null);
    segmentStartTimeRef.current = Date.now();

    // Restart browser SpeechRecognition cleanly so old finalized results don't linger
    if (speechRecognitionRef.current && isInterviewingRef.current) {
      try {
        speechRecognitionRef.current.stop();
      } catch {
        // onend will restart it automatically
      }
    }
  }, []);

  const handleTriggerCuesFromCaption = useCallback(async () => {
    const captionText = liveCaptionRef.current.trim();
    if (!captionText) return;

    resetLiveSpeechBuffers();

    // Cycle MediaRecorder silently without sending a duplicate audio blob to Gemini
    if (
      isInterviewingRef.current &&
      mediaRecorderRef.current?.state === "recording"
    ) {
      skipNextBlobTranscribeRef.current = true;
      mediaRecorderRef.current.stop();
    }

    await commitSpokenText(captionText);
  }, [commitSpokenText, resetLiveSpeechBuffers]);

  const handleFlushAudioSegment = useCallback(() => {
    // If browser Web Speech API already captured live text, submit it instantly (zero lag!)
    if (liveCaptionRef.current.trim()) {
      handleTriggerCuesFromCaption();
      return;
    }

    // Otherwise flush the MediaRecorder blob to Gemini transcribeAudio
    if (
      isInterviewingRef.current &&
      mediaRecorderRef.current?.state === "recording"
    ) {
      hasSpokenInSegmentRef.current = true;
      mediaRecorderRef.current.stop();
    }
  }, [handleTriggerCuesFromCaption]);

  const stopListening = useCallback(
    async (generateScorecardOnStop: boolean) => {
      isInterviewingRef.current = false;
      setIsInterviewing(false);

      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }

      // If there's an uncommitted live caption when stopping in Teleprompter mode, keep it visible
      if (mediaRecorderRef.current) {
        skipNextBlobTranscribeRef.current = true;
        if (mediaRecorderRef.current.state === "recording") {
          try {
            mediaRecorderRef.current.stop();
          } catch {
            // ignore
          }
        }
        mediaRecorderRef.current = null;
      }

      stopAudioMonitoring();

      if (generateScorecardOnStop && transcriptionRef.current.length > 0) {
        await handleGenerateSummary(transcriptionRef.current);
      }
    },
    [handleGenerateSummary, stopAudioMonitoring]
  );

  const startAudioCapture = useCallback(
    async (mode: "mic" | "tab", explicitDeviceId?: string) => {
      setMicError(null);
      setActiveTab("interview");
      setInterviewScorecard(null);

      // Clean up any previous active session without generating scorecard
      if (isInterviewingRef.current) {
        await stopListening(false);
      }

      try {
        let captureStream: MediaStream;
        let audioOnlyStream: MediaStream;

        if (mode === "tab") {
          if (!navigator.mediaDevices?.getDisplayMedia) {
            throw new Error(
              "Your browser does not support capturing Meeting Tab audio. Use Chrome or Edge, or use Start Mic."
            );
          }
          captureStream = await navigator.mediaDevices.getDisplayMedia({
            audio: true,
            video: true,
          });
          const audioTracks = captureStream.getAudioTracks();
          if (audioTracks.length === 0) {
            captureStream.getTracks().forEach((t) => t.stop());
            throw new Error(
              'No tab audio detected. When selecting your Zoom/Meet/Teams browser tab, make sure "Also share tab audio" is checked.'
            );
          }
          audioOnlyStream = new MediaStream([audioTracks[0]]);
          setAudioSource("tab");
          setMicSpeaker("interviewer");
          micSpeakerRef.current = "interviewer";

          // Stop capture cleanly if the user clicks browser "Stop sharing"
          audioTracks[0].onended = () => {
            stopListening(false);
          };
        } else {
          if (!navigator.mediaDevices?.getUserMedia) {
            throw new Error(
              "Microphone access requires HTTPS or localhost in a modern browser."
            );
          }
          const targetDeviceId = explicitDeviceId ?? selectedMicId;
          const audioConstraints: MediaTrackConstraints = {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
            ...(targetDeviceId ? { deviceId: { exact: targetDeviceId } } : {}),
          };
          captureStream = await navigator.mediaDevices.getUserMedia({
            audio: audioConstraints,
          });
          audioOnlyStream = captureStream;
          setAudioSource("mic");
          // Microphone defaults to capturing You (the Interviewee); tab audio captures the Interviewer
          setMicSpeaker("user");
          micSpeakerRef.current = "user";
          refreshAudioDevices();
        }

        activeStreamRef.current = captureStream;

        const preferredMime = pickSupportedRecorderMimeType();
        recorderMimeTypeRef.current = preferredMime || "audio/webm";
        const mediaRecorder = preferredMime
          ? new MediaRecorder(audioOnlyStream, { mimeType: preferredMime })
          : new MediaRecorder(audioOnlyStream);
        mediaRecorderRef.current = mediaRecorder;
        audioChunksRef.current = [];
        hasSpokenInSegmentRef.current = false;
        skipNextBlobTranscribeRef.current = false;
        finalSpeechTextRef.current = "";
        setLiveCaption("");
        segmentStartTimeRef.current = Date.now();

        // Set up Web Audio API time-domain RMS meter & VAD (ALWAYS resume AudioContext!)
        const audioContext = new AudioContext();
        audioContextRef.current = audioContext;
        if (audioContext.state === "suspended") {
          await audioContext.resume();
        }
        const source = audioContext.createMediaStreamSource(audioOnlyStream);
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 1024;
        source.connect(analyser);
        const timeData = new Uint8Array(analyser.fftSize);

        mediaRecorder.ondataavailable = (event) => {
          if (event.data && event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };

        mediaRecorder.onstop = async () => {
          const chunks = [...audioChunksRef.current];
          const didSpeak = hasSpokenInSegmentRef.current;
          const shouldSkip = skipNextBlobTranscribeRef.current;

          audioChunksRef.current = [];
          skipNextBlobTranscribeRef.current = false;
          hasSpokenInSegmentRef.current = false;
          setIsSpeechDetected(false);
          setSilenceCountdownSec(null);
          segmentStartTimeRef.current = Date.now();

          if (isInterviewingRef.current && mediaRecorderRef.current) {
            try {
              mediaRecorderRef.current.start(500);
            } catch (e) {
              console.error("Could not restart mediaRecorder:", e);
            }
          }

          if (shouldSkip || !didSpeak || chunks.length === 0) return;

          // If browser SpeechRecognition already captured text, prefer that instant text
          if (liveCaptionRef.current.trim()) {
            const textToUse = liveCaptionRef.current.trim();
            resetLiveSpeechBuffers();
            await commitSpokenText(textToUse);
            return;
          }

          const audioBlob = new Blob(chunks, {
            type: recorderMimeTypeRef.current,
          });
          if (audioBlob.size < 1200) return;

          const reader = new FileReader();
          reader.readAsDataURL(audioBlob);
          reader.onloadend = async () => {
            const base64Audio = reader.result as string;
            setIsLoadingSuggestions(true);
            try {
              const transcribeResponse = await transcribeAudio({
                audio: base64Audio,
              });
              const rawText = transcribeResponse?.text?.trim();
              if (rawText) {
                await commitSpokenText(rawText);
              } else {
                setIsLoadingSuggestions(false);
              }
            } catch (error) {
              console.error("Error processing audio chunk:", error);
              setIsLoadingSuggestions(false);
            }
          };
        };

        isInterviewingRef.current = true;
        setIsInterviewing(true);
        mediaRecorder.start(500);

        // Start Browser Web Speech API for real-time word-by-word captions when using Mic
        const SpeechRecCtor =
          mode === "mic" ? getSpeechRecognitionCtor() : null;
        if (SpeechRecCtor) {
          try {
            const recognition = new SpeechRecCtor();
            recognition.continuous = true;
            recognition.interimResults = true;
            recognition.lang = "en-US";

            recognition.onresult = (event) => {
              // Ignore while AI TTS is speaking
              if (
                typeof window !== "undefined" &&
                "speechSynthesis" in window &&
                window.speechSynthesis.speaking
              ) {
                return;
              }
              let interim = "";
              for (let i = event.resultIndex; i < event.results.length; i++) {
                const piece = event.results[i][0]?.transcript || "";
                if (event.results[i].isFinal) {
                  finalSpeechTextRef.current = (
                    finalSpeechTextRef.current +
                    " " +
                    piece
                  ).trim();
                } else {
                  interim += piece;
                }
              }
              const combined = (
                finalSpeechTextRef.current +
                " " +
                interim
              ).trim();
              if (combined) {
                setLiveCaption(combined);
                liveCaptionRef.current = combined;
                hasSpokenInSegmentRef.current = true;
                setIsSpeechDetected(true);
                lastSpeechTimeRef.current = Date.now();
                setSilenceCountdownSec(null);
              }
            };

            recognition.onerror = (ev) => {
              if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
                setUsingBrowserSpeech(false);
              }
            };

            recognition.onend = () => {
              if (isInterviewingRef.current && speechRecognitionRef.current) {
                try {
                  speechRecognitionRef.current.start();
                } catch {
                  // Already running or stopped
                }
              }
            };

            speechRecognitionRef.current = recognition;
            recognition.start();
            setUsingBrowserSpeech(true);
          } catch {
            setUsingBrowserSpeech(false);
          }
        } else {
          setUsingBrowserSpeech(false);
        }

        // Monitor live audio level using accurate time-domain RMS + hysteresis VAD
        const AUTO_SILENCE_MS = 4500;
        const MAX_SEGMENT_MS = 120000;

        vadIntervalRef.current = setInterval(() => {
          if (
            !isInterviewingRef.current ||
            mediaRecorderRef.current?.state !== "recording"
          ) {
            return;
          }

          if (
            typeof window !== "undefined" &&
            "speechSynthesis" in window &&
            window.speechSynthesis.speaking
          ) {
            setMicLevel(0);
            return;
          }

          analyser.getByteTimeDomainData(timeData);
          let sumSq = 0;
          for (let i = 0; i < timeData.length; i++) {
            const norm = (timeData[i] - 128) / 128;
            sumSq += norm * norm;
          }
          const rms = Math.sqrt(sumSq / timeData.length);
          const scaledLevel = Math.min(100, Math.round(rms * 420));
          setMicLevel(scaledLevel);

          const now = Date.now();
          // Hysteresis: 10 to trigger speech on quiet mics, 5 to keep ongoing speech alive
          const levelThreshold = hasSpokenInSegmentRef.current ? 5 : 10;

          if (scaledLevel > levelThreshold) {
            if (!hasSpokenInSegmentRef.current) {
              hasSpokenInSegmentRef.current = true;
              setIsSpeechDetected(true);
            }
            lastSpeechTimeRef.current = now;
            setSilenceCountdownSec(null);
          }

          if (hasSpokenInSegmentRef.current) {
            const silenceDuration = now - lastSpeechTimeRef.current;
            const totalSegmentDuration = now - segmentStartTimeRef.current;

            if (autoSendVoiceRef.current) {
              if (
                silenceDuration >= AUTO_SILENCE_MS ||
                totalSegmentDuration >= MAX_SEGMENT_MS
              ) {
                setSilenceCountdownSec(null);
                if (liveCaptionRef.current.trim()) {
                  handleTriggerCuesFromCaption();
                } else {
                  mediaRecorderRef.current.stop();
                }
              } else if (silenceDuration >= 1000) {
                const remainingSec = Math.ceil(
                  (AUTO_SILENCE_MS - silenceDuration) / 1000
                );
                setSilenceCountdownSec(remainingSec);
              }
            } else if (totalSegmentDuration >= MAX_SEGMENT_MS) {
              mediaRecorderRef.current.stop();
            }
          } else if (now - segmentStartTimeRef.current > 30000) {
            skipNextBlobTranscribeRef.current = true;
            mediaRecorderRef.current.stop();
          }
        }, 120);

        // Only auto-seed an opening interviewer question in standard Interview mode (not Prompter mode)
        if (!prompterMode && transcriptionRef.current.length === 0) {
          const openingQuestion =
            roleQuestions[0]?.question ||
            `Welcome to your ${jobTitle} interview! Can you tell me about your background and why you're a great fit for this role?`;
          const initialMessages: Message[] = [
            {
              id: makeId(),
              sender: "interviewer",
              text: openingQuestion,
              timestamp: new Date().toISOString(),
            },
          ];
          setTranscription(initialMessages);
          maybeSpeakQuestion(openingQuestion);
          runSuggestionsForContext(initialMessages);
        }
      } catch (error) {
        console.error("Error accessing audio capture:", error);
        const msg =
          error instanceof Error
            ? error.message
            : "Could not access microphone. Please check browser permissions and try selecting another mic.";
        setMicError(msg);
        toast({
          variant: "destructive",
          title:
            mode === "tab"
              ? "Tab Audio Capture Failed"
              : "Microphone Access Error",
          description: msg,
        });
      }
    },
    [
      commitSpokenText,
      handleTriggerCuesFromCaption,
      jobTitle,
      maybeSpeakQuestion,
      prompterMode,
      refreshAudioDevices,
      resetLiveSpeechBuffers,
      roleQuestions,
      runSuggestionsForContext,
      selectedMicId,
      stopListening,
      toast,
    ]
  );

  const handleToggleInterview = async () => {
    if (isInterviewing) {
      await stopListening(!prompterMode);
    } else {
      await startAudioCapture("mic");
    }
  };

  const handleSelectMicId = async (deviceId: string) => {
    setSelectedMicId(deviceId);
    if (isInterviewing && audioSource === "mic") {
      await startAudioCapture("mic", deviceId);
    }
  };

  useEffect(() => {
    return () => {
      isInterviewingRef.current = false;
      stopAudioMonitoring();
      if (mediaRecorderRef.current?.stream) {
        mediaRecorderRef.current.stream
          .getTracks()
          .forEach((track) => track.stop());
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [stopAudioMonitoring]);

  const addInterviewerMessage = async () => {
    if (!currentInput.trim()) return;
    const text = currentInput.trim();
    const newMsg: Message = {
      id: makeId(),
      sender: "interviewer",
      text,
      timestamp: new Date().toISOString(),
    };
    const updated = [...transcription, newMsg];
    setTranscription(updated);
    setCurrentInput("");
    maybeSpeakQuestion(text);
    await runSuggestionsForContext(updated);
  };

  const handleSendUserResponse = async () => {
    if (!currentInput.trim()) return;
    const text = currentInput.trim();
    setCurrentInput("");
    await appendUserAnswerAndCoach(text);
  };

  const handleFlipMessageSpeaker = useCallback(
    async (msgId: string) => {
      const target = transcriptionRef.current.find((m) => m.id === msgId);
      if (!target) return;

      const nextSender: "user" | "interviewer" =
        target.sender === "user" ? "interviewer" : "user";

      const priorMessages = transcriptionRef.current.slice(
        0,
        transcriptionRef.current.findIndex((m) => m.id === msgId)
      );

      const updated = transcriptionRef.current.map((m) =>
        m.id === msgId
          ? {
              ...m,
              sender: nextSender,
              evaluation: nextSender === "interviewer" ? undefined : m.evaluation,
              isEvaluating: nextSender === "user" && !m.evaluation,
            }
          : m
      );
      setTranscription(updated);

      if (nextSender === "user" && !target.evaluation) {
        await evaluateUserMessage(msgId, target.text, priorMessages);
      }
    },
    [evaluateUserMessage]
  );

  const handleResetSession = () => {
    currentSessionIdRef.current = null;
    setMockRoundActive(false);
    mockRoundActiveRef.current = false;
    setMockRoundAnswered(0);
    setFocusWeakSpots([]);
    setTranscription([]);
    setCurrentInput("");
    setTalkingPoints([]);
    setKeywords([]);
    setExampleStories([]);
    setInterviewScorecard(null);
  };

  const handleDeleteSavedSession = async (id: string) => {
    setSavedSessions((prev) => prev.filter((s) => s.id !== id));
    if (currentSessionIdRef.current === id) {
      currentSessionIdRef.current = null;
    }
    if (userRef.current) {
      try {
        await deleteSessionFromCloud(userRef.current.uid, id);
      } catch (err) {
        console.error("Failed to delete session from Firestore:", err);
      }
    }
    toast({ title: "Session Deleted" });
  };

  const handleReopenSession = (session: SavedInterviewSession) => {
    currentSessionIdRef.current = session.id;
    setJobTitle(session.jobTitle);
    if (session.companyName) setCompanyName(session.companyName);
    setTranscription(session.messages);
    setInterviewScorecard(session.scorecard);
    setTalkingPoints(session.talkingPoints || []);
    setKeywords(session.keywords || []);
    setActiveTab("interview");
    toast({
      title: `Reopened: ${session.jobTitle}`,
      description: "Loaded previous transcript, answer scores, and co-pilot cues.",
    });
  };

  const handlePracticeRoleAgain = (roleTitle: string) => {
    setActiveTab("interview");
    handleResetSession();
    const match = JOB_ROLE_PRESETS.find((r) => r.title === roleTitle);
    if (match) {
      handleSelectJobPreset(match.id);
    } else {
      handleGenerateCustomJob(roleTitle);
    }
  };

  const handleCompleteOnboarding = async (submission: OnboardingSubmission) => {
    if (submission.companyName) {
      setCompanyName(submission.companyName);
    }

    if (submission.mode === "posting" && submission.rawPostingText) {
      await handleImportJobPosting(submission.rawPostingText);
    } else if (submission.mode === "preset" && submission.presetId) {
      handleSelectJobPreset(submission.presetId);
    } else if (submission.mode === "custom" && submission.customJobTitle) {
      await handleGenerateCustomJob(submission.customJobTitle);
    }

    setHasCompletedOnboarding(true);
    setIsOnboardingOpen(false);
    setActiveTab(submission.startingTab);
  };

  const handleSkipOnboarding = () => {
    // If skipped with no role chosen yet, seed a clean general preset so everything still works
    if (!selectedJobId && jobTitle === "Select Your Target Role") {
      handleSelectJobPreset(INITIAL_PRESET.id);
    }
    setHasCompletedOnboarding(true);
    setIsOnboardingOpen(false);
  };

  const handleCopyShareLink = useCallback(() => {
    if (typeof window === "undefined") return;
    const url = new URL(pathname, window.location.origin);
    if (jobTitle && jobTitle !== "Select Your Target Role") {
      url.searchParams.set("role", jobTitle);
    }
    if (companyName.trim()) {
      url.searchParams.set("company", companyName.trim());
    }
    navigator.clipboard.writeText(url.toString());
    toast({
      title: "Shareable Link Copied",
      description: `Copied direct link to ${url.pathname}${url.search}`,
    });
  }, [companyName, jobTitle, pathname, toast]);

  const latestInterviewerQuestion = [...transcription]
    .reverse()
    .find((m) => m.sender === "interviewer")?.text;

  return (
    <div className="flex flex-col min-h-screen md:h-dvh bg-background text-foreground font-body overflow-x-hidden">
      <Header
        isInterviewing={isInterviewing}
        onToggleInterview={handleToggleInterview}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        selectedJobId={selectedJobId}
        jobTitle={jobTitle}
        companyName={companyName}
        userProfile={userProfile}
        userSkills={userSkills}
        jobDescription={jobDescription}
        mustHaveRequirements={mustHaveRequirements}
        isCvSynced={isCvSynced}
        isGeneratingJobProfile={isGeneratingJobProfile}
        isParsingPosting={isParsingPosting}
        savedSessionCount={savedSessions.length}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        prompterMode={prompterMode}
        onTogglePrompterMode={() =>
          router.push(prompterMode ? "/" : "/teleprompter")
        }
        onCopyShareLink={handleCopyShareLink}
        user={user}
        isAuthLoading={isAuthLoading}
        isSyncingCloud={isSyncingCloud}
        isAuthDialogOpen={isAuthDialogOpen}
        onAuthDialogOpenChange={setIsAuthDialogOpen}
        onSelectJobPreset={handleSelectJobPreset}
        onGenerateCustomJob={handleGenerateCustomJob}
        onImportJobPosting={handleImportJobPosting}
        onOpenOnboarding={() => setIsOnboardingOpen(true)}
        onUpdateContext={handleUpdateContext}
      />

      <OnboardingModal
        open={isOnboardingOpen}
        defaultStartingTab={activeTab}
        isSubmitting={isGeneratingJobProfile || isParsingPosting}
        isSignedIn={Boolean(user)}
        onComplete={handleCompleteOnboarding}
        onSkip={handleSkipOnboarding}
        onOpenSignIn={() => {
          setIsOnboardingOpen(false);
          setIsAuthDialogOpen(true);
        }}
      />

      {activeTab === "cv-reviewer" ? (
        <CvReviewerPanel
          jobTitle={jobTitle}
          companyName={companyName}
          userProfile={userProfile}
          jobDescription={jobDescription}
          mustHaveRequirements={mustHaveRequirements}
          cvText={cvText}
          onCvTextChange={setCvText}
          reviewResult={reviewResult}
          onReviewResultChange={setReviewResult}
          coverLetterResult={coverLetterResult}
          onCoverLetterResultChange={setCoverLetterResult}
          resumeTemplate={resumeTemplate}
          onResumeTemplateChange={setResumeTemplate}
          savedResumes={savedResumes}
          onSaveResumeVersion={handleSaveResumeVersion}
          onLoadResumeVersion={handleLoadResumeVersion}
          onDeleteResumeVersion={handleDeleteResumeVersion}
          onUpdateContext={handleUpdateContext}
          onSwitchToInterview={() => setActiveTab("interview")}
          onPracticeQuestion={handleAskSpecificQuestion}
        />
      ) : activeTab === "prep-brief" ? (
        <PrepBriefPanel
          jobTitle={jobTitle}
          companyName={companyName}
          jobDescription={jobDescription}
          userProfile={userProfile}
          prepBrief={prepBriefResult}
          onPrepBriefChange={setPrepBriefResult}
          onCompanyNameChange={setCompanyName}
        />
      ) : activeTab === "classic-questions" ? (
        <ClassicQuestionsPanel
          jobTitle={jobTitle}
          companyName={companyName}
          userProfile={userProfile}
          userSkills={userSkills}
          jobDescription={jobDescription}
          isCvSynced={isCvSynced}
          onPracticeQuestion={handleAskSpecificQuestion}
        />
      ) : activeTab === "history" ? (
        <HistoryPanel
          user={user}
          isSyncingCloud={isSyncingCloud}
          onOpenAuthDialog={() => setIsAuthDialogOpen(true)}
          sessions={savedSessions}
          onDeleteSession={handleDeleteSavedSession}
          onReopenSession={handleReopenSession}
          onPracticeRoleAgain={handlePracticeRoleAgain}
          onDrillWeakSpots={handleDrillWeakSpots}
          onStartNewInterview={() => setActiveTab("interview")}
        />
      ) : (
        <main className="flex-1 min-h-0 min-w-0 grid md:grid-cols-3 md:grid-rows-[minmax(0,1fr)] gap-3 p-2 sm:p-3 overflow-y-auto md:overflow-hidden">
          {prompterMode ? (
            <PrompterPanel
              jobTitle={jobTitle}
              talkingPoints={talkingPoints}
              keywords={keywords}
              exampleStories={exampleStories}
              isLoading={isLoadingSuggestions}
              latestQuestion={latestInterviewerQuestion}
              isListening={isInterviewing}
              audioSource={audioSource}
              isSpeechDetected={isSpeechDetected}
              micLevel={micLevel}
              micError={micError}
              audioDevices={audioDevices}
              selectedMicId={selectedMicId}
              onSelectMicId={handleSelectMicId}
              onStartMic={() => startAudioCapture("mic")}
              onStartTabAudio={() => startAudioCapture("tab")}
              onStopListening={() => stopListening(false)}
              liveCaption={liveCaption}
              onLiveCaptionChange={(text) => {
                setLiveCaption(text);
                finalSpeechTextRef.current = text;
              }}
              onClearLiveCaption={resetLiveSpeechBuffers}
              onTriggerCuesFromCaption={handleTriggerCuesFromCaption}
              usingBrowserSpeech={usingBrowserSpeech}
              autoSendVoice={autoSendVoice}
              onToggleAutoSendVoice={() => setAutoSendVoice((v) => !v)}
              silenceCountdownSec={silenceCountdownSec}
              micSpeaker={micSpeaker}
              onToggleMicSpeaker={() =>
                setMicSpeaker((s) => (s === "user" ? "interviewer" : "user"))
              }
              onFlushAudioSegment={handleFlushAudioSegment}
            />
          ) : (
            <>
              <TranscriptionPanel
                transcription={transcription}
                currentInput={currentInput}
                onInputChange={setCurrentInput}
                onSendUserResponse={handleSendUserResponse}
                onAddInterviewerMessage={addInterviewerMessage}
                onAskSpecificQuestion={handleAskSpecificQuestion}
                onAskAiRoleQuestion={() => handleAskAiRoleQuestion()}
                onFlipMessageSpeaker={handleFlipMessageSpeaker}
                isGeneratingQuestion={isGeneratingQuestion}
                roleQuestions={roleQuestions}
                jobTitle={jobTitle}
                isLoading={isLoadingSuggestions}
                isInterviewing={isInterviewing}
                isSpeechDetected={isSpeechDetected}
                micLevel={micLevel}
                autoSendVoice={autoSendVoice}
                onToggleAutoSendVoice={() => setAutoSendVoice((v) => !v)}
                silenceCountdownSec={silenceCountdownSec}
                micSpeaker={micSpeaker}
                onToggleMicSpeaker={() =>
                  setMicSpeaker((s) => (s === "user" ? "interviewer" : "user"))
                }
                onFlushAudioSegment={handleFlushAudioSegment}
                voiceInterviewerEnabled={voiceInterviewerEnabled}
                onToggleVoiceInterviewer={() =>
                  setVoiceInterviewerEnabled((v) => !v)
                }
                onSpeakText={speakText}
                interviewScorecard={interviewScorecard}
                isSummarizing={isSummarizing}
                onGenerateSummary={() => handleGenerateSummary()}
                onSaveSession={handleSaveCurrentSession}
                onResetSession={handleResetSession}
                onOpenCvReviewer={() => setActiveTab("cv-reviewer")}
                isCvSynced={isCvSynced}
                mockRoundActive={mockRoundActive}
                mockRoundTotal={mockRoundTotal}
                mockRoundAnswered={mockRoundAnswered}
                mockStyle={mockStyle}
                focusWeakSpots={focusWeakSpots}
                answerElapsedSec={answerElapsedSec}
                onStartMockRound={(total, style) =>
                  handleStartMockRound(total, style)
                }
                onStopMockRound={handleStopMockRound}
              />
              <SuggestionPanel
                talkingPoints={talkingPoints}
                keywords={keywords}
                exampleStories={exampleStories}
                isLoading={isLoadingSuggestions}
                isInterviewing={isInterviewing || transcription.length > 0}
              />
            </>
          )}
        </main>
      )}
    </div>
  );
}
