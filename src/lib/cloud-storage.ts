import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type {
  PersistedWorkspaceState,
  SavedInterviewSession,
  SavedResumeVersion,
} from "@/lib/storage";

export type CloudUserProfileData = Omit<
  PersistedWorkspaceState,
  "savedSessions" | "savedResumes" | "darkMode" | "voiceInterviewerEnabled"
>;

// Firestore throws if any nested object contains `undefined`.
function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === "object") {
    const cleaned: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        cleaned[k] = stripUndefined(v);
      }
    }
    return cleaned as T;
  }
  return value;
}

export async function loadUserProfileFromCloud(
  uid: string
): Promise<Partial<CloudUserProfileData> | null> {
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;
  return snap.data() as Partial<CloudUserProfileData>;
}

export async function saveUserProfileToCloud(
  uid: string,
  profile: CloudUserProfileData
): Promise<void> {
  const sanitized = stripUndefined({
    ...profile,
    updatedAt: new Date().toISOString(),
  });
  await setDoc(doc(db, "users", uid), sanitized, { merge: true });
}

export async function loadUserSessionsFromCloud(
  uid: string
): Promise<SavedInterviewSession[]> {
  const sessionsRef = collection(db, "users", uid, "sessions");
  const q = query(sessionsRef, orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as SavedInterviewSession);
}

export async function saveSessionToCloud(
  uid: string,
  session: SavedInterviewSession
): Promise<void> {
  const sanitized = stripUndefined({
    ...session,
    messages: session.messages.map((m) => ({
      ...m,
      isEvaluating: false,
    })),
  });
  await setDoc(doc(db, "users", uid, "sessions", session.id), sanitized);
}

export async function deleteSessionFromCloud(
  uid: string,
  sessionId: string
): Promise<void> {
  await deleteDoc(doc(db, "users", uid, "sessions", sessionId));
}

export async function loadUserResumesFromCloud(
  uid: string
): Promise<SavedResumeVersion[]> {
  const resumesRef = collection(db, "users", uid, "resumes");
  const q = query(resumesRef, orderBy("updatedAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as SavedResumeVersion);
}

export async function saveResumeToCloud(
  uid: string,
  resume: SavedResumeVersion
): Promise<void> {
  const sanitized = stripUndefined(resume);
  await setDoc(doc(db, "users", uid, "resumes", resume.id), sanitized);
}

export async function deleteResumeFromCloud(
  uid: string,
  resumeId: string
): Promise<void> {
  await deleteDoc(doc(db, "users", uid, "resumes", resumeId));
}
