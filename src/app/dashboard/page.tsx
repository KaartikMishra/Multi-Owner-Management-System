"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dumbbell, Library as LibraryIcon, GraduationCap, Users, Package, Settings, ArrowRight, Activity, Plus } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useSession } from "next-auth/react";

interface Gym { _id: string; gymname: string; }
interface Library { _id: string; name: string; }
interface Institute { _id: string; name: string; }

export default function DashboardPage() {
  const router = useRouter();
  const { data: session } = useSession();

  const [gym, setGym] = useState<Gym | null>(null);
  const [library, setLibrary] = useState<Library | null>(null);
  const [institute, setInstitute] = useState<Institute | null>(null);

  const [membersCount, setMembersCount] = useState(0);
  const [equipmentCount, setEquipmentCount] = useState(0);
  const [studentsCount, setStudentsCount] = useState(0);
  const [instStudentsCount, setInstStudentsCount] = useState(0);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [gymRes, libRes, instRes, memberRes, equipmentRes, studentRes] = await Promise.all([
          fetch("/api/gym"),
          fetch("/api/library"),
          fetch("/api/institute"),
          fetch("/api/gym-member"),
          fetch("/api/equipment"),
          fetch("/api/student"),
        ]);

        if (gymRes.ok) {
          const gymJson = await gymRes.json();
          setGym(gymJson?.data || null);
        }
        if (libRes.ok) {
          const libJson = await libRes.json();
          setLibrary(libJson?.data || null);
        }
        if (instRes.ok) {
          const instJson = await instRes.json();
          setInstitute(instJson?.data || null);
          if (instJson?.data?._id) {
            const instStudentRes = await fetch(`/api/institute-student?instituteId=${instJson.data._id}`);
            if (instStudentRes.ok) {
              const instStudentJson = await instStudentRes.json();
              setInstStudentsCount(instStudentJson.data?.length || 0);
            }
          }
        }
        if (memberRes.ok) {
          const memberJson = await memberRes.json();
          setMembersCount(memberJson.data?.length || 0);
        }
        if (equipmentRes.ok) {
          const equipmentJson = await equipmentRes.json();
          setEquipmentCount(equipmentJson.data?.length || 0);
        }
        if (studentRes.ok) {
          const studentJson = await studentRes.json();
          setStudentsCount(studentJson.data?.length || 0);
        }
      } catch (error) {
        console.error("Dashboard fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-8 animate-in fade-in">
        <div>
          <Skeleton className="h-10 w-64 mb-2" />
          <Skeleton className="h-5 w-96" />
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-56 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  const activeModules = [gym, library, institute].filter(Boolean).length;
  const totalUsersManaged = membersCount + studentsCount + instStudentsCount;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">

      {/* ================= HEADER ================= */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Welcome back, {session?.user?.name?.split(' ')[0] || "Admin"}
          </h1>
          <p className="text-slate-500 mt-1">Here is the overview of your SaaS management systems.</p>
        </div>
      </div>

      {/* ================= TOP STATS ROW ================= */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-none shadow-sm bg-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-slate-500">Total System Users</CardTitle>
            <div className="p-2 bg-indigo-50 rounded-md">
              <Users className="h-4 w-4 text-indigo-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{totalUsersManaged}</div>
            <p className="text-xs text-slate-500 mt-1">Across all deployed modules</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-slate-500">Active Modules</CardTitle>
            <div className="p-2 bg-emerald-50 rounded-md">
              <Activity className="h-4 w-4 text-emerald-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{activeModules} / 3</div>
            <p className="text-xs text-slate-500 mt-1">Currently configured apps</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-slate-500">Physical Assets</CardTitle>
            <div className="p-2 bg-orange-50 rounded-md">
              <Package className="h-4 w-4 text-orange-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{equipmentCount}</div>
            <p className="text-xs text-slate-500 mt-1">Tracked equipment pieces</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-slate-500">System Status</CardTitle>
            <div className="p-2 bg-slate-100 rounded-md">
              <Settings className="h-4 w-4 text-slate-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">Healthy</div>
            <p className="text-xs text-slate-500 mt-1">All services operational</p>
          </CardContent>
        </Card>
      </div>

      <div className="w-full h-px bg-slate-200 my-6" />

      {/* ================= MODULE CARDS GRID ================= */}
      <div>
        <h2 className="text-xl font-semibold text-slate-900 mb-4">Your Applications</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

          {/* GYM CARD */}
          <Card
            className="group relative overflow-hidden border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all duration-300 bg-white flex flex-col cursor-pointer"
            onClick={() => router.push("/dashboard/gym")}
          >
            <div className="absolute top-0 left-0 w-1 h-full bg-blue-500" />
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <div className="p-2 w-fit rounded-lg bg-blue-50 mb-3 text-blue-600 group-hover:scale-110 transition-transform">
                    <Dumbbell className="h-5 w-5" />
                  </div>
                  <CardTitle>Gym Management</CardTitle>
                </div>
                {gym && <span className="px-2 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200">Deployed</span>}
              </div>
              <CardDescription className="mt-2 line-clamp-2 text-slate-500">
                Manage memberships, trainers, attendance, and equipment inventory for your fitness center.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              {gym ? (
                <div className="space-y-3 mt-2">
                  <p className="text-sm font-medium text-slate-900">{gym.gymname}</p>
                  <div className="flex gap-4">
                    <div className="flex flex-col">
                      <span className="text-xs text-slate-500">Members</span>
                      <span className="font-semibold text-slate-700">{membersCount}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs text-slate-500">Equipment</span>
                      <span className="font-semibold text-slate-700">{equipmentCount}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <p className="text-sm font-medium text-slate-500 mb-3">Not Configured</p>
                  <Button variant="outline" size="sm" className="h-8 text-xs">
                    <Plus className="h-3 w-3 mr-1" /> Setup Gym
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* LIBRARY CARD */}
          <Card
            className="group relative overflow-hidden border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all duration-300 bg-white flex flex-col cursor-pointer"
            onClick={() => router.push("/dashboard/library")}
          >
            <div className="absolute top-0 left-0 w-1 h-full bg-amber-500" />
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <div className="p-2 w-fit rounded-lg bg-amber-50 mb-3 text-amber-600 group-hover:scale-110 transition-transform">
                    <LibraryIcon className="h-5 w-5" />
                  </div>
                  <CardTitle>Library Management</CardTitle>
                </div>
                {library && <span className="px-2 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200">Deployed</span>}
              </div>
              <CardDescription className="mt-2 line-clamp-2 text-slate-500">
                Librarian tools for tracking books, calculating fines, and managing student borrow records.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              {library ? (
                <div className="space-y-3 mt-2">
                  <p className="text-sm font-medium text-slate-900">{library.name}</p>
                  <div className="flex gap-4">
                    <div className="flex flex-col">
                      <span className="text-xs text-slate-500">Students</span>
                      <span className="font-semibold text-slate-700">{studentsCount}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <p className="text-sm font-medium text-slate-500 mb-3">Not Configured</p>
                  <Button variant="outline" size="sm" className="h-8 text-xs">
                    <Plus className="h-3 w-3 mr-1" /> Setup Library
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* INSTITUTE CARD */}
          <Card
            className="group relative overflow-hidden border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all duration-300 bg-white flex flex-col cursor-pointer"
            onClick={() => router.push("/dashboard/institute")}
          >
            <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500" />
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <div className="p-2 w-fit rounded-lg bg-indigo-50 mb-3 text-indigo-600 group-hover:scale-110 transition-transform">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <CardTitle>Coaching Institute</CardTitle>
                </div>
                {institute && <span className="px-2 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200">Deployed</span>}
              </div>
              <CardDescription className="mt-2 line-clamp-2 text-slate-500">
                Complete student roster, batch timings, teacher tracking, and automated fees collection.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              {institute ? (
                <div className="space-y-3 mt-2">
                  <p className="text-sm font-medium text-slate-900">{institute.name}</p>
                  <div className="flex gap-4">
                    <div className="flex flex-col">
                      <span className="text-xs text-slate-500">Enrolled Students</span>
                      <span className="font-semibold text-slate-700">{instStudentsCount}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <p className="text-sm font-medium text-slate-500 mb-3">Not Configured</p>
                  <Button variant="outline" size="sm" className="h-8 text-xs">
                    <Plus className="h-3 w-3 mr-1" /> Setup Institute
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

        </div>
      </div>

    </div>
  );
}
