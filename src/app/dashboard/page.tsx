"use client";

import { useEffect, useState } from "react";
import { signOut } from "next-auth/react"; // ✅ logout ke liye
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Gym {
  _id: string;
  gymname: string;
}

export default function DashboardPage() {
  const [gym, setGym] = useState<Gym | null>(null);
  const [membersCount, setMembersCount] = useState(0);
  const [equipmentCount, setEquipmentCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // 🔹 Fetch Gym
        const gymRes = await fetch("/api/gym");
        const gymJson = await gymRes.json();

        const gymData = gymJson?.data;

        if (!gymData?._id) {
          setLoading(false);
          return;
        }

        setGym(gymData);

        // 🔹 Fetch Members
        const memberRes = await fetch("/api/gym-member");

        if (memberRes.ok) {
          const memberJson = await memberRes.json();
          setMembersCount(memberJson.data?.length || 0);
        }

        // 🔹 Fetch Equipment
        const equipmentRes = await fetch("/api/equipment");

        if (equipmentRes.ok) {
          const equipmentJson = await equipmentRes.json();
          setEquipmentCount(equipmentJson.data?.length || 0);
        }
      } catch (error) {
        console.error("Dashboard fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) return <p>Loading...</p>;

  return (
    <div className="space-y-6">
      
      {/* 🔥 Header + Logout */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Dashboard</h1>

        <button
          onClick={() =>
            signOut({ callbackUrl: "/sign-in" }) // logout ke baad redirect
          }
          className="px-4 py-2 bg-red-400 text-white rounded hover:bg-red-500"
        >
          SignOut
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        
        {/* Gym */}
        <Card>
          <CardHeader>
            <CardTitle>Gym Status</CardTitle>
          </CardHeader>
          <CardContent>
            {gym ? (
              <>
                <p className="text-green-600 font-semibold">
                  {gym.gymname}
                </p>
                <p className="text-sm text-muted-foreground">
                  Active
                </p>
              </>
            ) : (
              <p className="text-red-500">No gym created yet</p>
            )}
          </CardContent>
        </Card>

        {/* Members */}
        <Card>
          <CardHeader>
            <CardTitle>Members</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{membersCount}</p>
            <p className="text-sm text-muted-foreground">
              Total Members
            </p>
          </CardContent>
        </Card>

        {/* Equipment */}
        <Card>
          <CardHeader>
            <CardTitle>Equipment</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{equipmentCount}</p>
            <p className="text-sm text-muted-foreground">
              Total Equipment
            </p>
          </CardContent>
        </Card>

        {/* Plans */}
        <Card>
          <CardHeader>
            <CardTitle>Plans</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">--</p>
            <p className="text-sm text-muted-foreground">
              Coming Soon
            </p>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
