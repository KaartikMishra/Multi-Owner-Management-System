"use client";

import { signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Dumbbell, Library, GraduationCap, LogOut, Menu, X, User } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const navItems = [
    { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { name: "Gym Management", href: "/dashboard/gym", icon: Dumbbell },
    { name: "Library Management", href: "/dashboard/library", icon: Library },
    { name: "Coaching Institute", href: "/dashboard/institute", icon: GraduationCap },
];

export function DashboardShell({
    children,
    user
}: {
    children: React.ReactNode,
    user: any
}) {
    const pathname = usePathname();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="flex min-h-screen bg-slate-50 font-sans">

            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/50 md:hidden animate-in fade-in"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={cn(
                "fixed inset-y-0 left-0 z-50 w-64 bg-slate-950 text-slate-300 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 flex flex-col shadow-xl md:shadow-none",
                sidebarOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                <div className="flex h-16 shrink-0 items-center justify-between px-6 bg-slate-950 border-b border-slate-800/60">
                    <div className="flex items-center gap-2">
                        <div className="h-6 w-6 rounded bg-indigo-500 flex items-center justify-center">
                            <LayoutDashboard className="h-4 w-4 text-white" />
                        </div>
                        <span className="text-lg font-bold text-white tracking-tight">SaaS Portal</span>
                    </div>
                    <button className="md:hidden p-1 text-slate-400 hover:text-white" onClick={() => setSidebarOpen(false)}>
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
                        const Icon = item.icon;
                        return (
                            <a
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                                    isActive
                                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-900/20"
                                        : "hover:bg-slate-800/80 hover:text-white text-slate-400"
                                )}
                            >
                                <Icon className={cn("h-5 w-5", isActive ? "text-indigo-100" : "text-slate-500 group-hover:text-slate-300")} />
                                {item.name}
                            </a>
                        );
                    })}
                </nav>

                <div className="shrink-0 p-4 border-t border-slate-800/60 bg-slate-950/50">
                    <div className="flex items-center gap-3 px-2 py-2">
                        <div className="h-9 w-9 rounded-full bg-slate-800 flex items-center justify-center shrink-0 border border-slate-700/50 shadow-inner">
                            <User className="h-4 w-4 text-slate-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-200 truncate">{user?.username || user?.name || "Administrator"}</p>
                            <p className="text-xs text-slate-500 truncate">{user?.email || "admin@saasportal.com"}</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content Wrapper */}
            <div className="flex-1 flex flex-col min-h-screen min-w-0">

                {/* Top Navbar */}
                <header className="h-16 shrink-0 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-6 lg:px-8 z-30 sticky top-0 shadow-sm/50">
                    <div className="flex items-center gap-4">
                        <button className="md:hidden p-2 -ml-2 text-slate-500 hover:text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-md transition-colors" onClick={() => setSidebarOpen(true)}>
                            <Menu className="h-5 w-5" />
                        </button>
                    </div>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => signOut({ callbackUrl: "/sign-in" })}
                            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
                        >
                            <LogOut className="h-4 w-4" />
                            Sign out
                        </button>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 p-4 sm:p-6 lg:p-8 w-full max-w-[1600px] mx-auto overflow-x-hidden">
                    {children}
                </main>
            </div>
        </div>
    );
}
