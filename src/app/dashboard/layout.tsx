// dashboard-layout.tsx
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";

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
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className="w-64 bg-gray-900 text-white p-5">
          <h2 className="text-xl font-bold mb-6">Gym Dashboard</h2>

          <nav className="space-y-3">
            <a href="/dashboard" className="block hover:text-gray-300">
              Dashboard
            </a>
            <a href="/dashboard/gym" className="block hover:text-gray-300">
              Gym
            </a>
            <a href="/dashboard/members" className="block hover:text-gray-300">
              Members
            </a>

            {/* 🔥 Equipment tab added */}
            <a href="/dashboard/equipment" className="block hover:text-gray-300">
              Equipment
            </a>
          </nav>
        </aside>

        {/* Main content */}
        <main className="flex-1 bg-gray-100 p-6">{children}</main>
      </div>
    );
  } catch (error) {
    console.error("Dashboard layout error:", error);
    redirect("/sign-in");
  }
}
