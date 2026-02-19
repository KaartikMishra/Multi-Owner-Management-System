"use client";

import { useEffect, useState } from "react";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Gym {
  _id: string;
  gymname: string;
}

interface Library {
  _id: string;
  name: string;
}

export default function DashboardPage() {
  const router = useRouter();

  const [gym, setGym] = useState<Gym | null>(null);
  const [library, setLibrary] = useState<Library | null>(null);

  const [membersCount, setMembersCount] = useState(0);
  const [equipmentCount, setEquipmentCount] = useState(0);
  const [studentsCount, setStudentsCount] = useState(0);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // ===============================
        // GYM
        // ===============================
        const gymRes = await fetch("/api/gym");
        if (gymRes.ok) {
          const gymJson = await gymRes.json();
          setGym(gymJson?.data || null);
        }

        // ===============================
        // LIBRARY
        // ===============================
        const libRes = await fetch("/api/library");
        if (libRes.ok) {
          const libJson = await libRes.json();
          setLibrary(libJson?.data || null);
        }

        // ===============================
        // MEMBERS
        // ===============================
        const memberRes = await fetch("/api/gym-member");
        if (memberRes.ok) {
          const memberJson = await memberRes.json();
          setMembersCount(memberJson.data?.length || 0);
        }

        // ===============================
        // EQUIPMENT
        // ===============================
        const equipmentRes = await fetch("/api/equipment");
        if (equipmentRes.ok) {
          const equipmentJson = await equipmentRes.json();
          setEquipmentCount(equipmentJson.data?.length || 0);
        }

        // ===============================
        // STUDENTS (LIBRARY)
        // ===============================
        const studentRes = await fetch("/api/student");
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

  if (loading) return <p className="p-6">Loading...</p>;

  return (
    <div className="space-y-6">

      {/* ================= HEADER ================= */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Dashboard</h1>

        <button
          onClick={() => signOut({ callbackUrl: "/sign-in" })}
          className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
        >
          SignOut
        </button>
      </div>

      {/* ================= MAIN MODULES ================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* ================= GYM ================= */}
        <Card
          className="cursor-pointer hover:shadow-lg transition"
          onClick={() => router.push("/dashboard/gym")}
        >
          <CardHeader>
            <CardTitle>Gym Management</CardTitle>
          </CardHeader>
          <CardContent>
            {gym ? (
              <>
                <p className="text-green-600 font-semibold">{gym.gymname}</p>
                <p className="text-sm text-muted-foreground">Active</p>
                <div className="mt-3 text-sm space-y-1">
                  <p>Total Members: {membersCount}</p>
                  <p>Total Equipment: {equipmentCount}</p>
                </div>
              </>
            ) : (
              <p className="text-red-500">Gym not created</p>
            )}
          </CardContent>
        </Card>

        {/* ================= LIBRARY ================= */}
        <Card
          className="cursor-pointer hover:shadow-lg transition"
          onClick={() => router.push("/dashboard/library")}
        >
          <CardHeader>
            <CardTitle>Library Management</CardTitle>
          </CardHeader>
          <CardContent>
            {library ? (
              <>
                <p className="text-green-600 font-semibold">{library.name}</p>
                <p className="text-sm text-muted-foreground">Active</p>
                <div className="mt-3 text-sm">
                  <p>Total Students: {studentsCount}</p>
                </div>
              </>
            ) : (
              <p className="text-red-500">Library not created</p>
            )}
          </CardContent>
        </Card>

      </div>

    </div>
  );
}
