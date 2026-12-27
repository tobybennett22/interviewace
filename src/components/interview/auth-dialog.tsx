"use client";

import { useState } from "react";
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
  type User,
} from "firebase/auth";
import {
  LogIn,
  LogOut,
  Loader2,
  Cloud,
  History,
  User as UserIcon,
} from "lucide-react";
import { auth, googleProvider } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";

interface AuthControlProps {
  user: User | null;
  isAuthLoading: boolean;
  isSyncingCloud: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenHistory: () => void;
}

function getFriendlyAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code || "";
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Incorrect email or password. Please try again.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Try signing in instead.";
    case "auth/weak-password":
      return "Please choose a password with at least 6 characters.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/popup-closed-by-user":
      return "Sign-in popup was closed before completing.";
    case "auth/unauthorized-domain":
      return "This domain is not yet authorized for Google Sign-In in Firebase Auth. Use Email/Password or add this domain in Firebase Console → Authentication → Settings → Authorized domains.";
    default:
      return (
        (err as { message?: string })?.message ||
        "Authentication failed. Please try again."
      );
  }
}

export function AuthControl({
  user,
  isAuthLoading,
  isSyncingCloud,
  open,
  onOpenChange,
  onOpenHistory,
}: AuthControlProps) {
  const [authTab, setAuthTab] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { toast } = useToast();

  const resetForm = () => {
    setErrorMessage(null);
    setPassword("");
  };

  const handleGoogleSignIn = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      await signInWithPopup(auth, googleProvider);
      onOpenChange(false);
      toast({
        title: "Signed in with Google",
        description:
          "Your previous interviews, scorecards, and CV kit are now synced to your account.",
      });
    } catch (err) {
      setErrorMessage(getFriendlyAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;

    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      if (authTab === "signup") {
        const cred = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
        if (name.trim()) {
          await updateProfile(cred.user, { displayName: name.trim() });
        }
        toast({
          title: "Account Created",
          description: "Your interviews and CV kit will now sync automatically.",
        });
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        toast({
          title: "Welcome Back",
          description: "Loaded your saved interviews and CV profile.",
        });
      }
      resetForm();
      onOpenChange(false);
    } catch (err) {
      setErrorMessage(getFriendlyAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      toast({
        title: "Signed Out",
        description: "You are now in local guest mode.",
      });
    } catch (err) {
      console.error("Sign out error:", err);
    }
  };

  const initials = (user?.displayName || user?.email || "U")
    .split(/[\s@]+/)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() || "")
    .join("");

  return (
    <>
      {isAuthLoading ? (
        <Button variant="ghost" size="icon" className="h-7 w-7" disabled>
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        </Button>
      ) : user ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-1.5 gap-1.5 rounded-full"
              title={`Signed in as ${user.email || user.displayName}`}
            >
              <Avatar className="h-6 w-6 border border-primary/30">
                <AvatarImage src={user.photoURL || undefined} />
                <AvatarFallback className="text-[10px] bg-primary/15 text-primary font-semibold">
                  {initials || <UserIcon className="h-3 w-3" />}
                </AvatarFallback>
              </Avatar>
              <span className="hidden lg:inline text-xs font-medium max-w-[110px] truncate">
                {user.displayName || user.email?.split("@")[0]}
              </span>
              {isSyncingCloud && (
                <Loader2 className="h-3 w-3 animate-spin text-primary" />
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-xs font-semibold leading-none">
                  {user.displayName || "InterviewAce Member"}
                </p>
                <p className="text-[11px] leading-none text-muted-foreground truncate">
                  {user.email}
                </p>
                <div className="flex items-center gap-1 pt-1 text-[10px] text-primary font-medium">
                  <Cloud className="h-3 w-3" />
                  {isSyncingCloud
                    ? "Syncing interviews..."
                    : "Cloud Sync Active (Firestore)"}
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={onOpenHistory}
              className="text-xs cursor-pointer"
            >
              <History className="mr-2 h-3.5 w-3.5" />
              Previous Interviews & Scorecards
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleSignOut}
              className="text-xs text-destructive focus:text-destructive cursor-pointer"
            >
              <LogOut className="mr-2 h-3.5 w-3.5" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <Button
          variant="outline"
          size="sm"
          className="h-7 px-2.5 text-xs"
          onClick={() => onOpenChange(true)}
        >
          <LogIn className="mr-1 h-3.5 w-3.5 text-primary" />
          Sign In
        </Button>
      )}

      {/* Sign In / Create Account Dialog */}
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (!next) setErrorMessage(null);
          onOpenChange(next);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Cloud className="h-5 w-5 text-primary" />
              Sign In to Sync Your Interviews
            </DialogTitle>
            <DialogDescription className="text-xs">
              Save your previous interviews, STAR answer scores, thank-you emails,
              and tailored CVs securely to your account so you can revisit them
              from any device.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-1">
            <Button
              type="button"
              variant="outline"
              className="w-full h-9 text-xs font-medium"
              disabled={isSubmitting}
              onClick={handleGoogleSignIn}
            >
              {isSubmitting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
              )}
              Continue with Google
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                  Or continue with email
                </span>
              </div>
            </div>

            <Tabs
              value={authTab}
              onValueChange={(v) => {
                setAuthTab(v as "signin" | "signup");
                setErrorMessage(null);
              }}
            >
              <TabsList className="grid w-full grid-cols-2 h-8">
                <TabsTrigger value="signin" className="text-xs">
                  Sign In
                </TabsTrigger>
                <TabsTrigger value="signup" className="text-xs">
                  Create Account
                </TabsTrigger>
              </TabsList>

              <TabsContent value="signin" className="mt-3">
                <form onSubmit={handleEmailAuth} className="space-y-3">
                  <div className="space-y-1">
                    <Label htmlFor="signin-email" className="text-xs">
                      Email
                    </Label>
                    <Input
                      id="signin-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="h-8 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="signin-password" className="text-xs">
                      Password
                    </Label>
                    <Input
                      id="signin-password"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="h-8 text-xs"
                    />
                  </div>
                  {errorMessage && (
                    <p className="text-xs text-destructive">{errorMessage}</p>
                  )}
                  <Button
                    type="submit"
                    className="w-full h-8 text-xs"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                    ) : null}
                    Sign In
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="signup" className="mt-3">
                <form onSubmit={handleEmailAuth} className="space-y-3">
                  <div className="space-y-1">
                    <Label htmlFor="signup-name" className="text-xs">
                      Full Name
                    </Label>
                    <Input
                      id="signup-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Jordan Taylor"
                      className="h-8 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="signup-email" className="text-xs">
                      Email
                    </Label>
                    <Input
                      id="signup-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="h-8 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="signup-password" className="text-xs">
                      Password (min 6 characters)
                    </Label>
                    <Input
                      id="signup-password"
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="h-8 text-xs"
                    />
                  </div>
                  {errorMessage && (
                    <p className="text-xs text-destructive">{errorMessage}</p>
                  )}
                  <Button
                    type="submit"
                    className="w-full h-8 text-xs"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                    ) : null}
                    Create Account & Sync
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
