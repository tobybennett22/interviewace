import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles, ShieldCheck, ArrowLeft, Mic, FileText, Database, Lock } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy — InterviewAce",
  description: "How InterviewAce handles your microphone audio, uploaded CVs, and interview history.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-background text-foreground font-body">
      <header className="border-b bg-card px-4 sm:px-6 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 hover:opacity-85">
          <Sparkles className="h-5 w-5 text-primary" />
          <span className="text-base font-bold font-headline tracking-tight">
            InterviewAce
          </span>
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to App
        </Link>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        <div className="space-y-2 border-b pb-5">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
            <ShieldCheck className="h-3.5 w-3.5" />
            Privacy &amp; Data Transparency
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-xs text-muted-foreground">
            Last updated: November 25, 2026
          </p>
        </div>

        <section className="space-y-2 text-sm leading-relaxed text-muted-foreground">
          <p>
            <strong className="text-foreground">InterviewAce</strong> is an AI-powered career
            preparation assistant that helps you review and tailor CVs, draft cover letters,
            prepare for interviews, and practice live mock interviews. This policy explains
            clearly what data is processed, where it is stored, and how you stay in control.
          </p>
        </section>

        <section className="p-4 sm:p-5 rounded-xl border bg-card space-y-2.5">
          <h2 className="text-base font-semibold flex items-center gap-2 text-foreground">
            <Mic className="h-4 w-4 text-primary" />
            1. Microphone &amp; Meeting Tab Audio
          </h2>
          <ul className="list-disc pl-5 space-y-1.5 text-sm text-muted-foreground">
            <li>
              Audio capture is <strong className="text-foreground">never active by default</strong>.
              Your microphone or browser tab audio is only accessed after you explicitly click{" "}
              <strong className="text-foreground">Start Mic</strong> or{" "}
              <strong className="text-foreground">Hear Meeting Tab</strong> and grant browser
              permission.
            </li>
            <li>
              When your browser supports native live captions (Web Speech API), speech-to-text
              runs directly through your browser&apos;s speech engine. When audio clips are
              transcribed via our server action (for example, Meeting Tab audio), audio is sent
              solely for transcription and is <strong className="text-foreground">not permanently stored</strong> as audio files on our servers.
            </li>
            <li>
              If you use Live Teleprompter or Meeting Tab Audio during a call with another
              person, you are responsible for complying with local call-recording and consent
              laws.
            </li>
          </ul>
        </section>

        <section className="p-4 sm:p-5 rounded-xl border bg-card space-y-2.5">
          <h2 className="text-base font-semibold flex items-center gap-2 text-foreground">
            <FileText className="h-4 w-4 text-primary" />
            2. Uploaded CVs, Job Descriptions &amp; AI Processing
          </h2>
          <ul className="list-disc pl-5 space-y-1.5 text-sm text-muted-foreground">
            <li>
              Text or documents you upload (PDF, DOCX, TXT, Markdown, or images) and interview
              responses you submit are sent securely to the Google Gemini API via server actions
              exclusively to generate your CV review, bullet rewrites, cover letter, prep brief,
              live talking points, and interview coaching scores.
            </li>
            <li>
              We do <strong className="text-foreground">not</strong> sell your personal data,
              CVs, or interview transcripts to third parties or advertisers.
            </li>
          </ul>
        </section>

        <section className="p-4 sm:p-5 rounded-xl border bg-card space-y-2.5">
          <h2 className="text-base font-semibold flex items-center gap-2 text-foreground">
            <Database className="h-4 w-4 text-primary" />
            3. Local Guest Storage vs. Signed-In Cloud Sync
          </h2>
          <ul className="list-disc pl-5 space-y-1.5 text-sm text-muted-foreground">
            <li>
              <strong className="text-foreground">Guest Mode (No Account Required):</strong>{" "}
              Your active role, CV drafts, saved CV versions, and interview history are stored
              locally in your browser&apos;s <code className="text-xs">localStorage</code>. Clearing
              your browser data removes them immediately.
            </li>
            <li>
              <strong className="text-foreground">Signed-In Mode (Firebase Auth &amp; Firestore):</strong>{" "}
              If you choose to sign in with Google or Email/Password, we store your display name,
              email address, saved interview sessions, and tailored CV versions in Google Cloud
              Firestore so you can refer back to them across devices.
            </li>
            <li>
              Strict Firestore security rules ensure that only your authenticated account
              (<code className="text-xs">request.auth.uid == userId</code>) can read, update, or
              delete your cloud records.
            </li>
          </ul>
        </section>

        <section className="p-4 sm:p-5 rounded-xl border bg-card space-y-2.5">
          <h2 className="text-base font-semibold flex items-center gap-2 text-foreground">
            <Lock className="h-4 w-4 text-primary" />
            4. Security, Rate Limiting &amp; Your Controls
          </h2>
          <ul className="list-disc pl-5 space-y-1.5 text-sm text-muted-foreground">
            <li>
              To prevent abuse and keep the service fast for everyone, we use lightweight
              in-memory per-IP rate limiting on AI requests. IP addresses are held briefly in
              volatile server memory for rate-limit windows only and are not stored in a database.
            </li>
            <li>
              You can delete any individual interview session or saved CV version at any time
              from the <strong className="text-foreground">History</strong> or{" "}
              <strong className="text-foreground">CV Kit</strong> tabs, or sign out at any time.
            </li>
          </ul>
        </section>

        <div className="pt-4 border-t flex items-center justify-between text-xs text-muted-foreground">
          <span>Questions or data deletion requests? Contact the site administrator.</span>
          <Link href="/" className="text-primary font-medium hover:underline">
            Return to InterviewAce →
          </Link>
        </div>
      </main>
    </div>
  );
}
