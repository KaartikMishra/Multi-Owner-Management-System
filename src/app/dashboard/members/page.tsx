"use client";

import { useEffect, useState } from "react";
import axios, { AxiosError } from "axios";
import { toast } from "sonner";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Member {
  _id: string;
  name: string;
  phone: string;
  plan: string;
}

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [plan, setPlan] = useState("");

  const fetchMembers = async () => {
    try {
      setLoading(true);
      const res = await axios.get("/api/gym-member");
      setMembers(res.data.data || []);
    } catch (error) {
      toast.error("Failed to load members");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const createMember = async () => {
    if (!name || !phone || !plan) {
      toast.error("All fields required");
      return;
    }

    try {
      setLoading(true);
      await axios.post("/api/gym-member", {
        name,
        phone,
        plan,
      });

      toast.success("Member added");
      setName("");
      setPhone("");
      setPlan("");
      fetchMembers();
    } catch (error) {
      const err = error as AxiosError<any>;
      toast.error(err.response?.data?.message || "Failed to add member");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Gym Members</h1>

      {/* Create Member */}
      <Card>
        <CardHeader>
          <CardTitle>Add Member</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            placeholder="Member name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            placeholder="Phone number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <Input
            placeholder="Plan (Monthly / Yearly)"
            value={plan}
            onChange={(e) => setPlan(e.target.value)}
          />

          <Button onClick={createMember} disabled={loading}>
            {loading ? "Please wait..." : "Add Member"}
          </Button>
        </CardContent>
      </Card>

      {/* Members List */}
      <Card>
        <CardHeader>
          <CardTitle>Members List</CardTitle>
        </CardHeader>
        <CardContent>
          {members.length === 0 ? (
            <p className="text-gray-500">No members found</p>
          ) : (
            <div className="space-y-3">
              {members.map((member) => (
                <div
                  key={member._id}
                  className="flex justify-between items-center border rounded-lg p-3"
                >
                  <div>
                    <p className="font-medium">{member.name}</p>
                    <p className="text-sm text-gray-500">
                      {member.phone} • {member.plan}
                    </p>
                  </div>

                  <Button
                    variant="outline"
                    onClick={() =>
                      (window.location.href = `/dashboard/members/${member._id}`)
                    }
                  >
                    Edit
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
