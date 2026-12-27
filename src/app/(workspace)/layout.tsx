import { InterviewAceWorkspace } from "@/components/interview/interview-ace-workspace";

export default function WorkspaceLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <InterviewAceWorkspace />
      {children}
    </>
  );
}
