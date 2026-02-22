// dashboard-layout.tsx
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import { DashboardShell } from "@/components/dashboard-shell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      redirect("/sign-in");
    }

    return (
      <DashboardShell user={session.user}>
        {children}
      </DashboardShell>
    );
  } catch (error) {
    console.error("Dashboard layout error:", error);
    redirect("/sign-in");
  }
}
